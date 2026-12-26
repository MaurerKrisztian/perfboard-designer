// Films a scene frame by frame instead of live, for the 3D board: drawing it can take longer than a frame of
// the video lasts, and a live recording then stutters. Once the camera rolls the page's clock stands still
// (performance.now, Date.now, timers, animation frames, CSS transitions), and moves on by exactly one frame of
// the video for each picture taken, however long that takes. So the simulator, the camera's turn and the
// titles all keep perfect time.
//
//   module.exports = async (d) => {
//     const film = await stepped(d);      // before the scene's first d.open()
//     ...d.rollCamera(); d.eachFrame((ms) => ...)...
//     await film.end();                   // last, after n.finish()
//   };
//
// d.wait() takes the pictures, and d.elapsed() counts them, so the narrator works as it does live. What
// happens between two waits happens within one frame, but for d.glideTo(), which glides: pace anything else that
// moves with d.eachFrame(). record.cjs uses the film in place of its own recording (`d.film`).
const { spawn } = require("child_process");
const { once } = require("events");
const fs = require("fs");
const os = require("os");
const path = require("path");

// The page's clock: as it is until stop(), then on by step(ms).
function steppedClock() {
  const real = {
    now: performance.now.bind(performance),
    date: Date.now.bind(Date),
    raf: window.requestAnimationFrame.bind(window),
    after: window.setTimeout.bind(window),
    cancel: window.clearTimeout.bind(window),
  };
  const epoch = real.date() - real.now();
  let still; // the time it stands at, once stopped
  let ahead = 0;
  const now = () => still ?? real.now() + ahead;
  performance.now = now;
  Date.now = () => Math.round(epoch + now());

  let ids = 1e6;
  const frames = new Map();
  let waiting = false;
  const runFrames = () => {
    const due = [...frames.values()];
    frames.clear();
    for (const callback of due) {
      try {
        callback(now());
      } catch (err) {
        reportError(err);
      }
    }
  };
  const awaitFrame = () => {
    if (waiting || still !== undefined || !frames.size) return;
    waiting = true;
    real.raf(() => {
      waiting = false;
      if (still === undefined) runFrames();
      awaitFrame();
    });
  };
  window.requestAnimationFrame = (callback) => {
    frames.set(++ids, callback);
    awaitFrame();
    return ids;
  };
  window.cancelAnimationFrame = (id) => frames.delete(id);

  const timers = new Map();
  const ring = (id) => {
    const timer = timers.get(id);
    if (!timer) return;
    if (timer.every === undefined) timers.delete(id);
    else {
      timer.at = Math.max(timer.at + timer.every, now());
      if (still === undefined) timer.real = real.after(ring, timer.at - now(), id);
    }
    timer.callback(...timer.args);
  };
  const setTimer = (callback, ms, args, every) => {
    const id = ++ids;
    const timer = { at: now() + Math.max(0, Number(ms) || 0), callback, args, every };
    timers.set(id, timer);
    if (still === undefined) timer.real = real.after(ring, timer.at - now(), id);
    return id;
  };
  window.setTimeout = (callback, ms, ...args) => setTimer(callback, ms, args);
  window.setInterval = (callback, ms, ...args) => setTimer(callback, ms, args, Math.max(4, Number(ms) || 0));
  window.clearTimeout = window.clearInterval = (id) => {
    const timer = timers.get(id);
    if (timer) real.cancel(timer.real);
    timers.delete(id);
  };

  // CSS transitions and animations, each held still and moved on with the clock.
  const played = new WeakMap();
  const animate = (ms) => {
    for (const animation of document.getAnimations()) {
      const at = played.has(animation) ? played.get(animation) + ms : ms ? 0 : Number(animation.currentTime) || 0;
      played.set(animation, at);
      const end = animation.effect?.getComputedTiming().endTime ?? 0;
      if (at >= end) animation.finish();
      else {
        animation.pause();
        animation.currentTime = at;
      }
    }
  };

  window.__stepped = {
    stop() {
      still = now();
      for (const timer of timers.values()) real.cancel(timer.real);
      animate(0);
    },
    async step(ms) {
      still += ms;
      const due = [...timers].filter(([, { at }]) => at <= still).sort(([, a], [, b]) => a.at - b.at);
      for (const [id] of due) ring(id);
      runFrames();
      animate(ms);
      // The simulator's worker answers, and the browser shows what was drawn.
      await new Promise((done) => real.raf(() => real.after(done, 0)));
    },
  };
}

async function stepped(d, { fps = 30 } = {}) {
  const { page } = d;
  await page.addInitScript(steppedClock);
  const live = { wait: d.wait, glideTo: d.glideTo };
  // Where the pointer is, for the next glide to start from.
  let pointer = { x: 0, y: 0 };
  const move = page.mouse.move.bind(page.mouse);
  page.mouse.move = (x, y, options) => {
    pointer = { x, y };
    return move(x, y, options);
  };
  const frame = 1000 / fps;
  const file = path.join(fs.mkdtempSync(path.join(process.env.DEMO_VIDEO_TMP || os.tmpdir(), "demo-film-")), "film.mkv");
  const eachFrame = new Set();
  let cdp;
  let encoder;
  let taken = 0;
  let owed = 0;
  let rolling;

  async function take() {
    for (const move of eachFrame) await move(taken * frame);
    await page.evaluate((ms) => window.__stepped.step(ms), frame);
    const { data } = await cdp.send("Page.captureScreenshot", { format: "png", optimizeForSpeed: true });
    if (!encoder.stdin.write(Buffer.from(data, "base64"))) await once(encoder.stdin, "drain");
    taken++;
  }

  d.rollCamera = () => {
    rolling = (async () => {
      cdp = await page.context().newCDPSession(page);
      encoder = spawn(
        "ffmpeg",
        [
          ...["-loglevel", "error", "-y", "-f", "image2pipe", "-c:v", "png", "-framerate", String(fps), "-i", "-"],
          ...["-c:v", "libx264", "-preset", "veryfast", "-crf", "8", "-pix_fmt", "yuv420p", file],
        ],
        { stdio: ["pipe", "inherit", "inherit"] }
      );
      await page.evaluate(() => window.__stepped.stop());
    })();
  };
  d.elapsed = () => taken * frame;
  // Whole frames only; what's left over is waited with the next.
  d.wait = async (ms) => {
    if (!rolling) return live.wait(ms);
    await rolling;
    owed += ms;
    for (; owed >= frame / 2; owed -= frame) await take();
  };
  /** Calls `move(ms)`, ms since the camera rolled, before every frame. Returns a function that ends it. */
  d.eachFrame = (move) => {
    eachFrame.add(move);
    return () => eachFrame.delete(move);
  };

  /** Runs `run` once `ms` more have been filmed. Returns a function that calls it off. */
  d.later = (run, ms) => {
    const at = taken * frame + ms;
    const off = d.eachFrame(async (now) => {
      if (now < at) return;
      off();
      await run();
    });
    return off;
  };
  // A live glide's steps take about 25 ms each.
  d.glideTo = async (x, y, steps = 20) => {
    if (!rolling) return live.glideTo(x, y, steps);
    const from = pointer;
    const frames = Math.max(1, Math.round((steps * 25) / frame));
    for (let i = 1; i <= frames; i++) {
      const t = i / frames;
      const e = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
      await page.mouse.move(from.x + (x - from.x) * e, from.y + (y - from.y) * e);
      await d.wait(frame);
    }
  };

  return {
    async end() {
      encoder.stdin.end();
      const [code] = await once(encoder, "close");
      if (code) throw new Error(`ffmpeg couldn't write the film (${code})`);
      await cdp.detach();
      d.film = file;
    },
  };
}

module.exports = { stepped };
