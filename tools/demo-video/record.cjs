#!/usr/bin/env node
// Records scenes (scenes/*.cjs) of the editor as MP4s. See README.md.
//   node tools/demo-video/record.cjs scenes/overview.cjs [--out video.mp4] [--size 1280x720] [--url http://localhost:3020/app/]
const { spawn, execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { createDirector, overlays, REPO } = require("./director.cjs");

// How the browser draws WebGL (`--gl`): in software by default, which works anywhere, or on the
// machine's GPU, for the 3D view's clip (README.md).
const GL_ARGS = {
  swiftshader: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  gpu: ["--use-angle=gl", "--enable-gpu", "--ignore-gpu-blocklist"],
};

function args() {
  const argv = process.argv.slice(2);
  const opts = {};
  const scenes = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("--")) opts[argv[i].slice(2)] = argv[++i];
    else scenes.push(argv[i]);
  }
  if (
    !scenes.length ||
    (scenes.length > 1 && opts.out) ||
    (opts.gl && !GL_ARGS[opts.gl])
  ) {
    console.error(
      "Usage: record.cjs <scene.cjs> [--out file.mp4] [--size WxH] [--url editor-url]\n" +
        "       record.cjs <scene.cjs>... --out-dir dir\n" +
        "       [--gl swiftshader|gpu] [--browser path-to-chromium] [--scale 1.5] [--fps 30]"
    );
    process.exit(1);
  }
  const resolveScene = (scene) =>
    path.resolve(fs.existsSync(scene) ? scene : path.join(__dirname, scene));
  return { scenes: scenes.map(resolveScene), opts };
}

async function reachable(url) {
  try {
    return (await fetch(url)).ok;
  } catch {
    return false;
  }
}

// The dev server is needed for window.__perfboard; start one on 3020 unless given a URL.
async function startServer() {
  const url = "http://localhost:3020/app/";
  if (await reachable(url)) return { url, stop() {} };
  const server = spawn("npx", ["vite", "--port", "3020", "--strictPort"], {
    cwd: REPO,
    env: { ...process.env, PERFBOARD_PROJECTS_URL: "off" },
    stdio: "ignore",
    detached: true,
  });
  for (let i = 0; i < 120 && !(await reachable(url)); i++)
    await new Promise((r) => setTimeout(r, 500));
  return { url, stop: () => process.kill(-server.pid) };
}

// A scene module may say how it's filmed: `module.exports.options = {size: "1024x640",
// crop: {x, y, width, height}, width: 800, crf: 28, speed: 2, scale: 1.5, fps: 30}` (crop in page
// pixels, width the output's, speed > 1 to play it faster: the 3D view runs slowly in a headless
// browser; scale draws the page that much sharper, as on a high-density screen, and films it at that
// size: 1280x720 at 1.5 is a 1920x1080 video of the editor laid out as on a 1280x720 screen).
// Command-line options win over them. `endsOnTime: true` ends the clip as the scene ends, without the last
// picture held while the page closes; `filmsItself: true` is a scene that hands over a film of its own
// (`d.film`, a video file: demo/lib/stepped.cjs's, taken frame by frame).
function filmingOptions(scene, opts) {
  const own = scene.options ?? {};
  const [width, height] = (opts.size ?? own.size ?? "1280x720")
    .split("x")
    .map(Number);
  return {
    width,
    height,
    crop: own.crop,
    outWidth: Number(opts.width ?? own.width ?? 0) || undefined,
    crf: String(opts.crf ?? own.crf ?? 23),
    speed: Number(opts.speed ?? own.speed ?? 1),
    scale: Number(opts.scale ?? own.scale ?? 1),
    fps: Number(opts.fps ?? own.fps ?? 0) || undefined,
  };
}

// The browser for a scene. At a scale above 1 the whole browser draws at that density (a context's
// deviceScaleFactor alone doesn't reach the video, which Chromium films at the page's own size), and
// the page takes the window's size, which is fitted to the scene's size once a page is open.
function launch(chromium, opts, scale = 1, size) {
  const sharp =
    scale === 1
      ? []
      : [
          `--force-device-scale-factor=${scale}`,
          `--window-size=${size.width},${size.height + 90}`,
        ];
  return chromium.launch({
    args: [...GL_ARGS[opts.gl ?? "swiftshader"], ...sharp],
    // `--browser`: a Chromium of its own, when Playwright's isn't installed.
    executablePath: opts.browser,
  });
}

// When, in seconds into the raw video, the mark director.cjs's rollCamera() flashes in the page's
// top-left corner goes: the frame the camera rolled at (a moment after it, the mark's length). The
// video starts after the page does, when its first frame comes, so the clock alone can be a second
// or two ahead of it. Looked for round where the clock puts it (`about`); undefined if it isn't there.
function syncTime(webm, scale, about) {
  const FPS = 60;
  const from = Math.max(0, about - 6);
  // The middle of the mark (16 page px square), as one pixel.
  const [size, at] = [Math.max(2, Math.round(8 * scale)), Math.round(4 * scale)];
  let raw;
  try {
    raw = execFileSync(
      "ffmpeg",
      [
        ...["-loglevel", "error", "-ss", from.toFixed(3), "-t", "12", "-i", webm],
        ...["-vf", `fps=${FPS},crop=${size}:${size}:${at}:${at},scale=1:1:flags=area,format=rgb24`],
        ...["-f", "rawvideo", "pipe:1"],
      ],
      { maxBuffer: 1 << 24 }
    );
  } catch {
    return undefined;
  }
  let shown = -1;
  for (let frame = 0; frame * 3 + 2 < raw.length; frame++) {
    const [r, g, b] = raw.subarray(frame * 3, frame * 3 + 3);
    const mark = r > 180 && g < 100 && b > 180;
    if (mark && shown < 0) shown = frame;
    else if (!mark && shown >= 0) return from + frame / FPS;
  }
  return undefined;
}

// Resizes the window round a page until the page is `width` x `height` CSS pixels.
async function fitWindow(page, width, height) {
  const cdp = await page.context().newCDPSession(page);
  const { windowId } = await cdp.send("Browser.getWindowForTarget");
  for (let i = 0; i < 4; i++) {
    const [w, h] = await page.evaluate(() => [innerWidth, innerHeight]);
    if (w === width && h === height) break;
    const { bounds } = await cdp.send("Browser.getWindowBounds", { windowId });
    await cdp.send("Browser.setWindowBounds", {
      windowId,
      bounds: { width: bounds.width + width - w, height: bounds.height + height - h },
    });
    await page.waitForTimeout(150);
  }
  await cdp.detach();
}

async function record(chromium, scenePath, out, baseUrl, opts) {
  const scene = require(scenePath);
  const { width, height, crop, outWidth, crf, speed, scale, fps } =
    filmingOptions(scene, opts);
  // The raw video, until it's converted: in DEMO_VIDEO_TMP if set (a disk with room), else the system's.
  const dir = fs.mkdtempSync(path.join(process.env.DEMO_VIDEO_TMP || os.tmpdir(), "demo-video-"));
  const browser = await launch(chromium, opts, scale, { width, height });
  try {
    const video = {
      width: Math.round(width * scale),
      height: Math.round(height * scale),
    };
    const context = await browser.newContext({
      viewport: scale === 1 ? { width, height } : null,
      // (A scene that films itself, frame by frame, isn't recorded as well.)
      ...(scene.options?.filmsItself ? {} : { recordVideo: { dir, size: video, ...(fps ? { fps } : {}) } }),
    });
    await context.addInitScript(overlays);
    if (scene.options?.verify3d) {
      // Only the two Vite viewer modules in this recording tab use the extra readbacks.
      await context.route(/\/src\/viewer-3d\/(board-stage|viewer-3d)\.ts(\?.*)?$/, async route => {
        const response = await route.fetch();
        const body = (await response.text()).replaceAll(
          "this.renderer.render(this.scene, this.camera)",
          "verifiedRender(this.renderer, this.scene, this.camera)"
        );
        await route.fulfill({ response, body: 'import { verifiedRender } from "/demo/lib/verified-render.js";\n' + body });
      });
    }
    // The video starts with the page, so the clock does too (fitting the window takes a moment).
    const clock = { start: Date.now(), rolledAt: 0, endedAt: undefined };
    const page = await context.newPage();
    if (scale !== 1) await fitWindow(page, width, height);
    const director = createDirector(page, { baseUrl, clock });
    let reloaded = false;
    page.on("framenavigated", (frame) => {
      if (frame === page.mainFrame() && !director.opening) reloaded = true;
    });
    try {
      await scene(director);
      clock.endedAt = director.elapsed();
    } catch (e) {
      // A step that failed because the page reloaded under it: the scene is recorded again.
      if (!reloaded) {
        // What the page showed when the step failed, beside where the video would have gone.
        const still = out.replace(/\.mp4$/, ".failed.png");
        await page.screenshot({ path: still }).then(() => console.error(`The page as the scene failed: ${still}`), () => {});
        throw e;
      }
    }
    await context.close();
    if (reloaded) return false;
    const film = director.film;
    if (scene.options?.filmsItself && !film) throw new Error(`${path.basename(scenePath)} left no film (d.film)`);
    const webm = film ?? path.join(dir, fs.readdirSync(dir)[0]);
    const filters = [];
    if (crop) {
      const [x, y, w, h] = [crop.x, crop.y, crop.width, crop.height].map(
        (v) => Math.round(v * scale)
      );
      filters.push(`crop=${w}:${h}:${x}:${y}`);
    }
    if (speed !== 1) filters.push(`setpts=PTS/${speed}`);
    if (outWidth) filters.push(`scale=${outWidth}:-2:flags=lanczos`);
    // Where the camera rolled: where its mark goes in the video, else (no mark found) by the clock.
    const synced = film ? 0 : syncTime(webm, scale, clock.rolledAt / 1000);
    const start = synced ?? clock.rolledAt / 1000;
    console.log(
      film
        ? `${path.basename(out)}: filmed frame by frame`
        : synced === undefined
        ? `${path.basename(out)}: no roll mark found, cut by the clock at ${start.toFixed(2)} s`
        : `${path.basename(out)}: cut at the roll mark, ${start.toFixed(2)} s (the clock said ${(clock.rolledAt / 1000).toFixed(2)} s)`
    );
    execFileSync("ffmpeg", [
      ...["-loglevel", "error", "-y"],
      ...["-ss", start.toFixed(3), "-i", webm],
      // `endsOnTime`: without the last picture held while the page closes.
      ...(scene.options?.endsOnTime && clock.endedAt ? ["-t", (clock.endedAt / 1000 / speed).toFixed(3)] : []),
      ...(filters.length ? ["-vf", filters.join(",")] : []),
      ...["-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", crf],
      ...["-movflags", "+faststart", out],
    ]);
    // A still of the clip's last frame, the result it shows, beside it: a page shows it before the
    // clip plays (the user guide's <video poster>). image2, as older ffmpegs' own WebP writer ignores
    // -update and makes an animation of every frame it's given, ten times the size.
    const poster = out.replace(/\.mp4$/, ".webp");
    execFileSync("ffmpeg", [
      ...["-loglevel", "error", "-y", "-sseof", "-0.5", "-i", out],
      ...["-update", "1", "-f", "image2", "-c:v", "libwebp", "-quality", "70", poster],
    ]);
    if (film) fs.rmSync(path.dirname(film), { recursive: true, force: true });
    console.log(`Wrote ${out} and its poster`);
    return true;
  } finally {
    await browser.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

// A dev server that has just started prepares its dependencies on the first page load and then
// reloads the page, which would cut into a scene: load the editor once, off camera, first. It can
// still meet a new one later (a dialog's), so a scene the server reloads is recorded again.
async function warmUp(browser, url) {
  const page = await browser.newPage();
  await page.goto(url);
  await page.waitForFunction(
    () => document.documentElement.dataset.editorReady === "true",
    null,
    { timeout: 60000 }
  );
  await page.waitForTimeout(3000);
  await page.close();
}

(async () => {
  const { scenes, opts } = args();
  const { chromium } = require("playwright");
  const server = opts.url ? { url: opts.url, stop() {} } : await startServer();
  try {
    const browser = await launch(chromium, opts);
    try {
      await warmUp(browser, server.url);
    } finally {
      await browser.close();
    }
    // A scene that fails doesn't stop the others: they're filmed, and the run ends saying which failed.
    const failed = [];
    for (const scenePath of scenes) {
      const name = path.basename(scenePath, ".cjs") + ".mp4";
      const out = path.resolve(
        opts.out ?? (opts["out-dir"] ? path.join(opts["out-dir"], name) : name)
      );
      try {
        if (await record(chromium, scenePath, out, server.url, opts)) continue;
        console.log(
          `The dev server reloaded the page; recording ${path.basename(
            scenePath
          )} again.`
        );
        if (!(await record(chromium, scenePath, out, server.url, opts)))
          throw new Error(
            `The dev server kept reloading the page in ${scenePath}`
          );
      } catch (e) {
        console.error(`${path.basename(scenePath)} failed:`, e);
        failed.push(path.basename(scenePath));
      }
    }
    if (failed.length) throw new Error(`Not filmed: ${failed.join(", ")}`);
  } finally {
    server.stop();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
