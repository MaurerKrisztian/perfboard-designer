#!/usr/bin/env node
// Makes the demo video (README.md): the narration with the local text-to-speech, each scene filmed in
// the editor, music under it, all cut together into perfboard-designer-demo.mp4 with subtitles and
// chapters.
//
//   node demo/make.cjs all                 everything (voice lines already made are kept)
//   node demo/make.cjs all --schematic     standalone schematic short, without changing the site
//   node demo/make.cjs all --schematic-tour   from schematic to wired perfboard
//   node demo/make.cjs all --showcase       guided schematic showcase and watch page
//   node demo/make.cjs all --series 00      a video of the tutorial series (series/README.md); 00, the
//                                          complete tour, is the site's demo (web --series 00)
//   node demo/make.cjs voice [id...]       the narration lines missing, or these ones again
//   node demo/make.cjs record [scene...]   film every scene, or these ("03" or "03-check")
//   node demo/make.cjs cut                 the music and the final video, from what's filmed
//   node demo/make.cjs web --series 00     the site's copy of the demo (assets/video/), and the pages showing it
//   node demo/make.cjs web --series 07     likewise a series video's own watch page (06 and 07 have one)
//   node demo/make.cjs web --enclosure     the enclosure watch page, from its finished MP4 and SRT
//
// Options: --browser <chromium>  --url <editor url, else a dev server of its own>
//          --gl gpu|swiftshader (gpu)  --no-music
const { execFileSync, spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const { readWav, writeWav, trimSilence, levelSpeech } = require("./lib/wav.cjs");
const { dropoutFrames } = require("./lib/steady-shot.cjs");
const { videoTime } = require("./lib/narrator.cjs");
const { effectsTrack } = require("./lib/effects.cjs");

const DEMO = __dirname;
const REPO = path.resolve(DEMO, "..");
const { cmd, opts, names } = parseArgs();
const showcase = opts.schematic === "showcase";
// A video of the tutorial series (series/README.md), `--series 00`: its folder series/<id>-<name>/ holds
// its narration.json and scenes/, and the video is written beside its plan, series/<id>-<name>.mp4.
const SERIES = opts.series && seriesFolder(opts.series);
const BUILD = SERIES
  ? path.join(DEMO, "build", "series", opts.series)
  : path.join(DEMO, "build", opts.schematic ? "schematic" : "", showcase ? "show" : "");
const VO = path.join(BUILD, "vo");
const CLIPS = showcase ? BUILD : path.join(BUILD, "clips");
const SCENES = SERIES
  ? path.join(DEMO, "series", SERIES, "scenes")
  : path.join(DEMO, opts.schematic ? "schematic" : "scenes", showcase ? "showcase" : "");
const videos = {
  showcase: { file: "schematic-showcase", title: "Perfboard Designer | Schematic editor showcase",
    scenes: ["../00-intro", "build", "looks", "../02-place", "../03-check", "../04-trace", "../05-edit", "from-board", "inspect"] },
  short: { file: "schematic-editor-demo", title: "Perfboard Designer | Schematic editor",
    scenes: ["00-intro", "01-draw", "02-both", "03-outro"] },
  tour: { file: "schematic-to-perfboard", title: "Perfboard Designer | From schematic to perfboard",
    scenes: ["00-intro", "00-sheet", "01-draw", "02-place", "03-check", "04-trace", "05-edit", "06-flip"] },
};
// The video the site plays as its demo (assets/video/perfboard-designer-demo.*, on the landing page,
// watch/ and the editor's welcome): the series' complete tour. The first demo (no flags) is made as
// before, but stays off the site. `web` is the name the site's copy goes by.
const SITE_DEMO = "00-complete-tour";
// The series' videos with a watch page of their own: the site's copy goes by `web`, the page is
// watch/<web>/, and `poster` is the second of the video its preview picture is taken from.
const SERIES_PAGES = {
  "06-microcontrollers": { web: "microcontrollers", poster: 10 },
  "07-case-designer": { web: "case-designer", poster: 172 },
};
const seriesPage = SERIES_PAGES[SERIES];
const video = opts.enclosure
  ? { file: "3d-enclosure-designer-full", web: "3d-enclosure-designer" }
  : SERIES
    ? { file: SERIES, title: seriesTitle(SERIES), web: seriesPage ? seriesPage.web : SERIES === SITE_DEMO ? "perfboard-designer-demo" : undefined }
    : videos[opts.schematic] ?? { file: "perfboard-designer-demo", title: "Perfboard Designer demo" };
if (showcase) video.web = video.file;
const OUT = SERIES ? path.join(DEMO, "series", SERIES) : path.join(DEMO, video.file);

// The series' folder for an id ("00" → "00-complete-tour").
function seriesFolder(id) {
  const dir = path.join(DEMO, "series");
  const folder = fs.readdirSync(dir).find((f) => f.startsWith(`${id}-`) && fs.statSync(path.join(dir, f)).isDirectory());
  if (!folder) throw new Error(`No folder series/${id}-… for --series ${id}`);
  return folder;
}

// The video's title, for its file's metadata: the plan's heading ("# 00 · The complete tour").
function seriesTitle(folder) {
  const plan = path.join(DEMO, "series", `${folder}.md`);
  const heading = fs.existsSync(plan) && fs.readFileSync(plan, "utf8").match(/^# .*?·\s*(.+)$/m)?.[1];
  return `Perfboard Designer | ${heading || folder}`;
}

// The cut: a crossfade between scenes, a fade in from black and out to it.
const CROSSFADE = 0.5;
const FADE_IN = showcase ? 0.5 : 0.8;
const FADE_OUT = showcase ? 1.2 : 1.6;
const FPS = 30;

function parseArgs() {
  const [cmd = "all", ...rest] = process.argv.slice(2);
  const opts = {};
  const names = [];
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === "--no-music") opts.noMusic = true;
    else if (rest[i] === "--enclosure") opts.enclosure = true;
    else if (rest[i] === "--showcase") opts.schematic = "showcase";
    else if (rest[i] === "--schematic") opts.schematic = "short";
    else if (rest[i] === "--schematic-tour") opts.schematic = "tour";
    else if (rest[i].startsWith("--")) opts[rest[i].slice(2)] = rest[++i];
    else names.push(rest[i]);
  }
  return { cmd, opts, names };
}

const run = (cmd, args, env) => {
  const result = spawnSync(cmd, args, { stdio: "inherit", env: { ...process.env, ...env } });
  if (result.status !== 0) throw new Error(`${cmd} ${args.slice(0, 3).join(" ")}… failed (${result.status})`);
};
const probeDuration = (file) =>
  Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().trim());
// A file's integrated loudness (LUFS), as ffmpeg's loudnorm measures it.
function loudness(file) {
  const result = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", "loudnorm=print_format=json", "-f", "null", "-"]);
  const json = result.stderr.toString().match(/\{[^{}]*"input_i"[^{}]*\}/);
  if (!json) throw new Error(`Couldn't measure the loudness of ${file}`);
  return Number(JSON.parse(json[0]).input_i);
}
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

// ---- Voice -------------------------------------------------------------------------------------

function narration() {
  const dir = SERIES ? path.join(DEMO, "series", SERIES) : opts.schematic ? SCENES : DEMO;
  return JSON.parse(fs.readFileSync(path.join(dir, showcase ? "voice.json" : "narration.json"), "utf8"));
}

// Makes the lines asked for (or those not made yet) with `tts batch`, trims the quiet off both ends of
// every line, and writes each one's length to build/vo/durations.json for the scenes to pace by.
function voice(ids) {
  const script = narration();
  const known = new Set(script.lines.map((l) => l.id));
  for (const id of ids) if (!known.has(id)) throw new Error(`No line "${id}" in narration.json`);
  const todo = script.lines.filter((l) => (ids.length ? ids.includes(l.id) : !fs.existsSync(path.join(VO, `${l.id}.wav`))));
  fs.mkdirSync(VO, { recursive: true });
  if (todo.length) {
    const batch = path.join(BUILD, "tts-batch.json");
    const defaults = { ...script.defaults };
    if (defaults.ref_audio) defaults.ref_audio = path.resolve(REPO, defaults.ref_audio);
    fs.writeFileSync(batch, JSON.stringify({ defaults, lines: todo }, null, 2));
    console.log(`Voicing ${todo.length} line(s): ${todo.map((l) => l.id).join(", ")}`);
    const result = spawnSync("tts", ["batch", batch, "--out-dir", VO], {
      stdio: ["ignore", "inherit", "pipe"],
      env: { ...process.env, TMPDIR: tmpDir() },
    });
    const errors = result.stderr.toString().split("\n").filter((l) => l.includes("FAILED"));
    if (result.status !== 0 || errors.length) throw new Error(`tts failed:\n${errors.join("\n") || result.stderr.toString().slice(-2000)}`);
  }
  const durations = {};
  fs.mkdirSync(path.join(VO, "trimmed"), { recursive: true });
  for (const { id, text } of script.lines) {
    const file = path.join(VO, `${id}.wav`);
    if (!fs.existsSync(file)) throw new Error(`Missing ${file}`);
    const wav = trimSilence(readWav(file));
    writeWav(path.join(VO, "trimmed", `${id}.wav`), wav);
    durations[id] = Number((wav.samples.length / wav.rate).toFixed(3));
    // A take that's far too long or short for its words has likely gone wrong (a stutter, a cut-off).
    const perWord = durations[id] / text.split(/\s+/).length;
    if (perWord > 0.62 || perWord < 0.22) console.warn(`Check ${id}: ${durations[id]} s for its ${text.split(/\s+/).length} words`);
  }
  fs.writeFileSync(path.join(VO, "durations.json"), JSON.stringify(durations, null, 2) + "\n");
  const total = Object.values(durations).reduce((a, b) => a + b, 0);
  console.log(`${script.lines.length} lines, ${total.toFixed(1)} s of narration`);
}

// ---- Record ------------------------------------------------------------------------------------

function sceneFiles() {
  if (video.scenes) return video.scenes.map((name) => name + ".cjs");
  return fs
    .readdirSync(SCENES)
    .filter((f) => /^\d\d-.*\.cjs$/.test(f))
    .sort();
}

function tmpDir() {
  const dir = path.join(BUILD, "tmp");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function record(names, opts) {
  const files = sceneFiles().filter((f) => !names.length || names.some((n) => path.basename(f).startsWith(n)));
  if (!files.length) throw new Error(`No scene matches ${names.join(" ")}`);
  if (!fs.existsSync(path.join(VO, "durations.json"))) voice([]);
  fs.mkdirSync(CLIPS, { recursive: true });
  const gl = opts.gl ?? "gpu";
  // Not TMPDIR, whose path Chromium's own socket must fit in: only the raw videos go to the build folder.
  const env = { DEMO_VIDEO_TMP: tmpDir(), DEMO_BUILD_DIR: BUILD };
  if (showcase) env.DEMO_CLICK_HINTS = "1";
  // On Linux, an NVIDIA card's GL (README.md in tools/demo-video).
  if (gl === "gpu" && process.platform === "linux" && spawnSync("nvidia-smi", ["-L"]).status === 0)
    Object.assign(env, { __NV_PRIME_RENDER_OFFLOAD: "1", __GLX_VENDOR_LIBRARY_NAME: "nvidia" });
  run(
    process.execPath,
    [
      path.join(REPO, "tools/demo-video/record.cjs"),
      ...files.map((f) => path.join(SCENES, f)),
      ...["--out-dir", CLIPS, "--gl", gl],
      ...(opts.browser ? ["--browser", opts.browser] : []),
      ...(opts.url ? ["--url", opts.url] : []),
    ],
    env
  );
}

// ---- Cut ---------------------------------------------------------------------------------------

// A scene's clip with its sped-up stretches (its timeline's `speeds`) played faster: build/clips/
// <scene>.timed.mp4, made again when the clip or its timeline is newer.
function timedClip(name, clip, speeds) {
  if (speeds.every((s) => s.speed === 1)) return clip;
  const out = path.join(CLIPS, `${name}.timed.mp4`);
  const timeline = path.join(BUILD, "timeline", `${name}.json`);
  const newer = (a, b) => fs.statSync(a).mtimeMs > fs.statSync(b).mtimeMs;
  if (fs.existsSync(out) && newer(out, clip) && newer(out, timeline)) return out;
  const parts = speeds.map(({ at, speed }, i) => {
    const end = i + 1 < speeds.length ? `:end=${(speeds[i + 1].at / 1000).toFixed(3)}` : "";
    return `[0:v]trim=start=${(at / 1000).toFixed(3)}${end},setpts=(PTS-STARTPTS)/${speed}[p${i}]`;
  });
  const joined = speeds.map((_, i) => `[p${i}]`).join("");
  execFileSync("ffmpeg", [
    ...["-loglevel", "error", "-y", "-i", clip],
    ...["-filter_complex", `${parts.join(";")};${joined}concat=n=${speeds.length}:v=1:a=0,fps=${FPS}[v]`],
    ...["-map", "[v]", "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", out],
  ]);
  return out;
}

// The scenes as filmed: each clip, its length, where it starts in the video, its lines and chapters
// (times in seconds of the video).
function filmedScenes() {
  let at = 0;
  return sceneFiles().map((file) => {
    const name = path.basename(file, ".cjs");
    const raw = path.join(CLIPS, `${name}.mp4`);
    const timeline = path.join(BUILD, "timeline", `${name}.json`);
    if (!fs.existsSync(raw) || !fs.existsSync(timeline)) throw new Error(`${name} isn't filmed yet: make.cjs record ${name.slice(0, 2)}`);
    const { speeds, lines, chapters, sounds = [], effects = [] } = JSON.parse(fs.readFileSync(timeline, "utf8"));
    const clip = timedClip(name, raw, speeds);
    const duration = probeDuration(clip);
    const start = at;
    at += duration - CROSSFADE;
    const toVideo = (t) => videoTime(speeds, t) / 1000;
    return {
      name,
      clip,
      duration,
      start,
      lines: lines.map((l) => ({ id: l.id, at: toVideo(l.at) })),
      sounds: sounds.map((s) => ({ ...s, at: start + toVideo(s.at), end: start + duration, switches: (s.switches ?? []).map((t) => start + toVideo(t)) })),
      effects: effects.map((e) => ({ sound: e.sound, at: start + toVideo(e.at) })),
      // A chapter at a scene's very start begins as the scene comes in, halfway through the crossfade.
      chapters: chapters.map((c) => ({ title: c.title, at: start + Math.max(toVideo(c.at), start ? CROSSFADE / 2 : 0) })),
    };
  });
}

// Every line of narration placed in the video: its start and end in seconds, its text.
function placedLines(scenes, durations) {
  // What's shown is a line's `subtitle` where it's written differently from how it's said ("555" for
  // "five-five-five").
  const text = Object.fromEntries(narration().lines.map((l) => [l.id, l.subtitle ?? l.text]));
  return scenes.flatMap((s) =>
    s.lines.map(({ id, at }) => ({ id, start: s.start + at, end: s.start + at + durations[id], text: text[id] }))
  );
}

// The narration as one track: each trimmed line where it goes.
function narrationTrack(lines, total, file) {
  const first = readWav(path.join(VO, "trimmed", `${lines[0].id}.wav`));
  const rate = first.rate;
  const samples = new Float32Array(Math.ceil(total * rate));
  for (const line of lines) {
    const wav = readWav(path.join(VO, "trimmed", `${line.id}.wav`));
    if (wav.rate !== rate) throw new Error(`${line.id} is at ${wav.rate} Hz, the others at ${rate}`);
    const at = Math.round(line.start * rate);
    samples.set(levelSpeech(wav.samples, rate).subarray(0, Math.max(0, samples.length - at)), at);
  }
  writeWav(file, { rate, channels: 1, samples });
}

// What the page played in the scenes (lib/sound-tap.cjs) as one track, each stretch brought to its level, and
// the stretches it's heard in, for the music to stop.
function soundTrack(scenes, total, file) {
  const placed = scenes.flatMap((s) => s.sounds);
  if (!placed.length) return { heard: [] };
  const rate = 48000;
  const samples = new Float32Array(Math.ceil(total * rate));
  const heard = [];
  for (const { file: name, at, end, level, switches } of placed) {
    const wav = readWav(path.join(BUILD, "sounds", name));
    const step = Math.round(wav.rate / 50);
    const loud = [];
    for (let i = 0; i + step <= wav.samples.length; i += step) {
      const power = wav.samples.subarray(i, i + step).reduce((sum, v) => sum + v * v, 0) / step;
      if (power > 1e-7 && at + i / wav.rate < end) loud.push({ t: at + i / wav.rate, power });
    }
    if (!loud.length) continue;
    const mean = (some) => some.reduce((sum, l) => sum + l.power, 0) / some.length;
    // Where one stretch ends and the next begins: at a pause, and at each switch, where the level steps the
    // most near when it was clicked.
    const starts = [0];
    for (let k = 1; k < loud.length; k++) if (loud[k].t - loud[k - 1].t > 0.6) starts.push(k);
    for (const t of switches) {
      let best;
      for (let k = 6; k + 6 <= loud.length; k++) {
        if (Math.abs(loud[k].t - t) > 0.35) continue;
        const stepped = Math.abs(Math.log(mean(loud.slice(k, k + 6)) / mean(loud.slice(k - 6, k))));
        if (!best || stepped > best.stepped) best = { k, stepped };
      }
      if (best) starts.push(best.k);
    }
    starts.sort((a, b) => a - b);
    const stretches = starts.map((k, i) => {
      const some = loud.slice(k, starts[i + 1]);
      const loudness = Array.isArray(level) ? level[Math.min(i, level.length - 1)] : level;
      return { t: k ? some[0].t : at, gain: some.length ? 10 ** (loudness / 20) / Math.sqrt(mean(some)) : 1 };
    });
    let gain = stretches[0].gain;
    let stretch = 0;
    for (const { t } of loud) {
      const last = heard[heard.length - 1];
      if (last && t - last[1] < 1.2 && t >= last[0]) last[1] = t + 0.02;
      else heard.push([t, t + 0.02]);
    }
    const from = Math.round(at * rate);
    const until = Math.min(samples.length, Math.round(end * rate));
    for (let i = from; i < until; i++) {
      while (stretch + 1 < stretches.length && i / rate >= stretches[stretch + 1].t) stretch++;
      gain += (stretches[stretch].gain - gain) * 0.004; // in about 5 ms, without a click
      const x = ((i - from) * wav.rate) / rate;
      const k = Math.floor(x);
      if (k + 1 >= wav.samples.length) break;
      // Out with the scene, over the crossfade.
      const fade = Math.min(1, (until - i) / (CROSSFADE * rate));
      samples[i] += (wav.samples[k] + (wav.samples[k + 1] - wav.samples[k]) * (x - k)) * gain * fade;
    }
  }
  writeWav(file, { rate, channels: 1, samples });
  return { heard, file };
}

const srtTime = (s) => {
  const ms = Math.max(0, Math.round(s * 1000));
  const p = (n, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

// Subtitles: a cue per line, a long line split at its sentences (or commas) into cues of its own, each
// shown for its share of the line's time.
function subtitles(lines) {
  const cues = [];
  for (const { start, end, text } of lines) {
    const parts = splitText(text, showcase ? 62 : opts.schematic === "tour" ? 70 : 90);
    const chars = parts.reduce((n, p) => n + p.length, 0);
    let t = start;
    for (const part of parts) {
      const d = ((end - start) * part.length) / chars;
      cues.push({ start: t, end: t + d, text: part });
      t += d;
    }
  }
  // Each held a moment past its words, but never into the next one.
  const end = (c, i) => Math.min(c.end + 0.15, i + 1 < cues.length ? cues[i + 1].start - 0.01 : Infinity);
  return cues.map((c, i) => `${i + 1}\n${srtTime(c.start)} --> ${srtTime(end(c, i))}\n${c.text}\n`).join("\n");
}

function splitText(text, limit) {
  if (text.length <= limit) return [text];
  // Keep the dots inside addresses such as perfboarddesigner.com in the same cue.
  const sentences = text.split(/(?<=[.!?:]["']?)\s+/);
  const out = [];
  for (const s of sentences) {
    const last = out[out.length - 1];
    if (last && last.length + s.length < Math.min(limit, 70)) out[out.length - 1] = `${last} ${s}`;
    else out.push(s);
  }
  return out.flatMap((s) => {
    if (s.length <= (showcase ? limit : 90)) return [s];
    const mid = s.length / 2;
    const commas = [...s.matchAll(/, /g)].map((m) => m.index);
    if (!commas.length) return [s];
    const at = commas.reduce((a, b) => (Math.abs(b - mid) < Math.abs(a - mid) ? b : a));
    return [s.slice(0, at + 1), s.slice(at + 2)];
  });
}

// The video as the filmed scenes make it: where each scene starts, every line of narration placed, the
// chapters (the first at 0), its length in seconds.
function videoPlan() {
  const scenes = filmedScenes();
  const durations = JSON.parse(fs.readFileSync(path.join(VO, "durations.json"), "utf8"));
  const last = scenes[scenes.length - 1];
  const total = last.start + last.duration;
  const lines = placedLines(scenes, durations);
  const chapters = scenes.flatMap((s) => s.chapters);
  // The video starts with a chapter: the first scene's, which may be marked a moment after the camera
  // rolled, if it starts in the first second, else an Intro.
  if (!chapters.length || chapters[0].at >= 1) chapters.unshift({ title: "Intro", at: 0 });
  chapters[0].at = 0;
  return { scenes, total, lines, chapters };
}

function cut(opts) {
  const { scenes, total, lines, chapters } = videoPlan();
  for (const line of lines)
    if (line.end > total) throw new Error(`${line.id} runs past the end of the video`);

  const narrationWav = path.join(BUILD, "narration.wav");
  narrationTrack(lines, total, narrationWav);
  const played = soundTrack(scenes, total, path.join(BUILD, "sounds.wav"));
  // What moves makes a quiet sound (lib/effects.cjs), mixed into the voice's track.
  const effects = scenes.flatMap((s) => s.effects);
  const effectsWav = path.join(BUILD, "effects.wav");
  if (effects.length) writeWav(effectsWav, effectsTrack(effects, total));
  fs.writeFileSync(`${OUT}.srt`, subtitles(lines));

  // Chapters: in the file (ffmetadata) and as a list for a video page's description.
  const chapterList = chapters.map((c) => `${mmss(c.at)} ${c.title}`).join("\n") + "\n";
  fs.writeFileSync(`${OUT}.chapters.txt`, chapterList);
  const meta = path.join(BUILD, "chapters.ffmeta");
  fs.writeFileSync(
    meta,
    `;FFMETADATA1\ntitle=${video.title}\n` +
      chapters
        .map((c, i) => {
          const end = i + 1 < chapters.length ? chapters[i + 1].at : total;
          return `[CHAPTER]\nTIMEBASE=1/1000\nSTART=${Math.round(c.at * 1000)}\nEND=${Math.round(end * 1000)}\ntitle=${c.title}\n`;
        })
        .join("")
  );

  // The music, ducked under each line and swelling into each chapter.
  const musicWav = path.join(BUILD, "music.wav");
  if (!opts.noMusic) {
    fs.writeFileSync(
      path.join(BUILD, "music-cues.json"),
      JSON.stringify({
        seconds: total,
        bpm: showcase ? 102 : undefined,
        ...narration().music,
        silent: played.heard,
        speech: lines.map((l) => [l.start, l.end]),
        chapters: showcase ? [...chapters.slice(1), { at: total - 6, title: "Outro" }] : chapters.slice(1),
      }, null, 2)
    );
    run(process.execPath, [path.join(DEMO, "music.cjs"), path.join(BUILD, "music-cues.json"), musicWav]);
  }

  // The video: the clips crossfaded one into the next, in from black and out to it.
  const inputs = scenes.flatMap((s) => ["-i", s.clip]);
  const n = scenes.length;
  const v = [];
  // The closing card dims the whole board, so even a missing mesh causes little luma change.
  const orbitThreshold = SERIES === SITE_DEMO ? { "00-intro": 0.75, "16-outro": 0.18 } : {};
  scenes.forEach(({ name, clip }, i) => {
    const threshold = orbitThreshold[name];
    const drop = threshold ? dropoutFrames(clip, FPS, threshold) : [];
    // Keep timestamps intact. The second fps filter holds the previous frame across each gap.
    const repair = drop.length ? `select='not(${drop.map(n => `eq(n,${n})`).join("+")})',fps=${FPS},` : "";
    if (drop.length) console.log(`${name}: replaced incomplete frames ${drop.join(", ")}`);
    v.push(`[${i}:v]fps=${FPS},${repair}format=yuv420p,settb=AVTB,setpts=PTS-STARTPTS[v${i}]`);
  });
  let prev = "v0";
  for (let i = 1; i < n; i++) {
    const out = i === n - 1 ? "vx" : `x${i}`;
    v.push(`[${prev}][v${i}]xfade=transition=fade:duration=${CROSSFADE}:offset=${scenes[i].start.toFixed(3)}[${out}]`);
    prev = out;
  }
  if (n === 1) v.push("[v0]null[vx]");
  v.push(`[vx]fade=t=in:st=0:d=${FADE_IN},fade=t=out:st=${(total - FADE_OUT).toFixed(3)}:d=${FADE_OUT}[video]`);

  // The sound: the narration gently compressed, then brought to -16 LUFS with one gain for all of it
  // (each line is leveled already), the music under it, both in stereo, limited.
  const voiceWav = path.join(BUILD, "narration-voice.wav");
  execFileSync("ffmpeg", [
    ...["-loglevel", "error", "-y", "-i", narrationWav],
    ...["-af", "aresample=48000,acompressor=threshold=-24dB:ratio=3:attack=6:release=160:knee=6", "-c:a", "pcm_f32le", voiceWav],
  ]);
  const voiceGain = (-16 - loudness(voiceWav)).toFixed(2);
  // The effects go in after the voice is measured, so they don't change its level.
  const saidWav = effects.length ? path.join(BUILD, "narration-effects.wav") : voiceWav;
  if (effects.length)
    execFileSync("ffmpeg", [
      ...["-loglevel", "error", "-y", "-i", voiceWav, "-i", effectsWav],
      ...["-filter_complex", `[1:a]volume=${(-voiceGain).toFixed(2)}dB[e];[0:a][e]amix=inputs=2:duration=longest:dropout_transition=0:normalize=0`],
      ...["-c:a", "pcm_f32le", saidWav],
    ]);
  const subsIndex = n + (opts.noMusic ? 1 : 2) + (played.file ? 1 : 0);
  const stereo = "aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo";
  const a = [
    ...(played.file
      ? [`[${n}:a]volume=${voiceGain}dB,${stereo}[said]`, `[${subsIndex - 1}:a]${stereo}[played]`, `[said][played]amix=inputs=2:duration=longest:dropout_transition=0:normalize=0[voice]`]
      : [`[${n}:a]volume=${voiceGain}dB,${stereo}[voice]`]),
    ...(opts.noMusic
      ? [`[voice]apad=whole_dur=${total.toFixed(3)}[mix]`]
      : [`[${n + 1}:a]aresample=48000,${stereo}[bed]`, `[voice][bed]amix=inputs=2:duration=longest:dropout_transition=0:normalize=0[mix]`]),
    `[mix]alimiter=limit=0.89:level=false,afade=t=out:st=${(total - FADE_OUT).toFixed(3)}:d=${FADE_OUT},atrim=0:${total.toFixed(3)}[audio]`,
  ];
  const metaIndex = subsIndex + 1;
  execFileSync(
    "ffmpeg",
    [
      ...["-loglevel", "error", "-stats", "-y"],
      ...inputs,
      ...["-i", saidWav],
      ...(opts.noMusic ? [] : ["-i", musicWav]),
      ...(played.file ? ["-i", played.file] : []),
      ...["-i", `${OUT}.srt`, "-i", meta],
      ...["-filter_complex", [...v, ...a].join(";")],
      ...["-map", "[video]", "-map", "[audio]", "-map", `${subsIndex}:s`, "-map_metadata", String(metaIndex), "-map_chapters", String(metaIndex)],
      ...["-c:v", "libx264", "-preset", "slow", "-crf", "21", "-pix_fmt", "yuv420p", "-r", String(FPS)],
      ...["-c:a", "aac", "-b:a", "192k", "-c:s", "mov_text", "-metadata:s:s:0", "language=eng"],
      ...["-movflags", "+faststart", `${OUT}.mp4`],
    ],
    { stdio: "inherit" }
  );
  console.log(`\nWrote ${path.relative(REPO, OUT)}.mp4 (${mmss(total)}), its .srt and .chapters.txt`);
  console.log(chapterList);
}

// ---- Web copy ----------------------------------------------------------------------------------

const SITE = "https://perfboarddesigner.com";
const watchRoute = opts.enclosure ? "/watch/3d-enclosure-designer/" : seriesPage ? `/watch/${seriesPage.web}/` : showcase ? "/watch/schematic-editor/" : "/watch/";
const WATCH_PAGE = path.join(REPO, watchRoute, "index.html");
const LANDING_PAGE = path.join(REPO, "index.html");
const SITEMAP = path.join(REPO, "assets", "sitemap.xml");

// The enclosure walkthrough was edited separately. Its MP4 carries the chapter times and
// the matching SRT supplies the transcript, so publishing it needs no local scene files.
function finishedPlan(srt) {
  const info = JSON.parse(execFileSync("ffprobe", [
    "-v", "error", "-show_chapters", "-show_entries", "format=duration", "-of", "json", `${OUT}.mp4`,
  ]));
  // MP4 chapter times are rounded to milliseconds. Seek just inside the new frame
  // so a paused deep link never shows the previous chapter's caption.
  const chapters = info.chapters.map((c) => ({ at: Math.ceil(Number(c.start_time) * 100) / 100, title: c.tags.title }));
  const lines = srt.trim().split(/\r?\n\r?\n/).map((cue) => {
    const [, time, ...text] = cue.split(/\r?\n/);
    const [h, m, s] = time.split(" --> ")[0].replace(",", ".").split(":").map(Number);
    return { start: h * 3600 + m * 60 + s, text: text.join(" ") };
  });
  return { total: Math.round(Number(info.format.duration)), chapters, lines };
}

// The copy the site plays, in assets/video/ (the site's video/): lighter (the same 1080p, compressed
// harder: about half the size, the same to look at), its poster a frame of the opening title with its
// tags showing (WebP for the pages, JPEG for link previews and the sitemap), its captions as WebVTT.
// Then the pages that show it are brought up to date with it: the watch page's chapters, transcript and
// structured data, its length and size on the watch page and the landing page, its length in the sitemap.
function web() {
  if (!fs.existsSync(`${OUT}.mp4`)) throw new Error("No video yet: make.cjs cut");
  const dir = path.join(REPO, "assets", "video");
  fs.mkdirSync(dir, { recursive: true });
  const base = path.join(dir, video.web);
  const current = fs.existsSync(`${base}.mp4`) && fs.statSync(`${base}.mp4`).mtimeMs > fs.statSync(`${OUT}.mp4`).mtimeMs;
  if (!current) {
    // Keep the previous video playable on the dev server until the new MP4 is complete.
    const staged = path.join(tmpDir(), video.web + ".mp4");
    execFileSync("ffmpeg", [
      ...["-loglevel", "error", "-y", "-i", `${OUT}.mp4`, "-map", "0:v", "-map", "0:a"],
      ...["-c:v", "libx264", "-preset", "slow", "-crf", "26", "-pix_fmt", "yuv420p"],
      ...["-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", staged],
    ]);
    fs.renameSync(staged, `${base}.mp4`);
  }
  const srt = fs.readFileSync(`${OUT}.srt`, "utf8");
  fs.writeFileSync(`${base}.vtt`, "WEBVTT\n\n" + srt.replace(/(\d\d:\d\d:\d\d),(\d\d\d)/g, "$1.$2"));
  const intro = path.join(BUILD, "timeline", "00-intro.json");
  const tags = watchRoute === "/watch/" && fs.existsSync(intro) && JSON.parse(fs.readFileSync(intro, "utf8")).lines.find((l) => l.id === "intro_3");
  const at = opts.enclosure ? 2.45 : showcase ? 1.8 : tags ? tags.at / 1000 + 1.6 : seriesPage?.poster ?? 10;
  // Keep the enclosure's caption bar out of the title image.
  const poster = opts.enclosure ? "crop=1920:960:0:0,pad=1920:1080:0:60:0x0c1716,scale=1280:-2" : "scale=1280:-2";
  for (const [ext, codec] of [["webp", ["-c:v", "libwebp", "-quality", "80"]], ["jpg", ["-q:v", "3"]]])
    execFileSync("ffmpeg", [
      ...["-loglevel", "error", "-y", "-ss", at.toFixed(2), "-i", `${OUT}.mp4`, "-frames:v", "1"],
      ...["-vf", poster, ...codec, `${base}.${ext}`],
    ]);
  const plan = opts.enclosure ? finishedPlan(srt) : seriesPage ? publishedPlan(srt) : videoPlan();
  if (showcase) {
    const trace = plan.scenes.find((scene) => scene.name === "04-trace");
    const preview = trace.start + trace.duration - 1.6;
    execFileSync("ffmpeg", [
      "-loglevel", "error", "-y", "-ss", preview.toFixed(2), "-i", `${OUT}.mp4`, "-frames:v", "1",
      "-vf", "scale=1440:-2", "-c:v", "libwebp", "-quality", "90", path.join(REPO, "assets/images/schematic-and-board.webp"),
    ]);
  }
  const size = `${Math.round(fs.statSync(`${base}.mp4`).size / 1e6)} MB`;
  pages(plan, size);
  console.log(`Wrote ${path.relative(REPO, base)}.mp4 (${size}), its posters and captions, and updated ${watchRoute} and the sitemap`);
}

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// A bit of a page as text: its tags gone, its spacing collapsed, its entities read.
const textOf = (html) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/&(amp|lt|gt|quot|#39|#x27);/g, (_, e) => ({ amp: "&", lt: "<", gt: ">", quot: '"' })[e] ?? "'");
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// Puts `content` between a page's <!-- demo:name --> and <!-- /demo:name --> markers. Lines given as an
// array go on lines of their own, indented as the opening marker is.
function writeBetween(file, name, content) {
  const text = fs.readFileSync(file, "utf8");
  const re = new RegExp(`([ \\t]*)(<!-- demo:${name}\\b[^>]*-->)[\\s\\S]*?(<!-- /demo:${name} -->)`);
  const match = text.match(re);
  if (!match) throw new Error(`${path.relative(REPO, file)} has no <!-- demo:${name} --> markers`);
  const [, indent, open, close] = match;
  const body = Array.isArray(content) ? `\n${content.map((l) => (l ? indent + l : l)).join("\n")}\n${indent}` : content;
  fs.writeFileSync(file, text.replace(re, () => `${indent}${open}${body}${close}`));
}

// The finished series video includes chapter times. Together with its SRT this lets a
// checkout refresh the watch page without the recordings and voice tracks in demo/build.
function publishedPlan(srt) {
  const info = JSON.parse(execFileSync("ffprobe", [
    "-v", "error", "-show_chapters", "-show_entries", "format=duration", "-of", "json", `${OUT}.mp4`,
  ], { encoding: "utf8" }));
  const chapters = info.chapters.map((chapter) => ({ at: Number(chapter.start_time), title: chapter.tags.title }));
  const lines = srt.trim().split(/\r?\n\r?\n/).map((cue) => {
    const [, time, ...text] = cue.split(/\r?\n/);
    const [, h, m, s, ms] = time.match(/^(\d+):(\d+):(\d+),(\d+) -->/);
    return { start: h * 3600 + m * 60 + Number(s) + ms / 1000, text: text.join(" ") };
  });
  return { total: Number(info.format.duration), chapters, lines };
}

function pages({ total, lines, chapters }, size) {
  const seconds = (t) => (opts.enclosure ? t : Math.floor(t));
  // Its length in whole seconds, as a player shows it (4:38 for 278.6 s), the same on every page.
  const length = seconds(total);
  const ends = chapters.map((_, i) => (i + 1 < chapters.length ? chapters[i + 1].at : total));
  const before = fs.readFileSync(WATCH_PAGE, "utf8");
  const said = (i) => lines.filter((l) => l.start >= chapters[i].at - 0.5 && l.start < ends[i] - 0.5).map((l) => l.text).join(" ");

  // The chapters, each a link that plays the video from there (src/watch/watch.ts, or ?t= in the address).
  writeBetween(WATCH_PAGE, "chapters", [
    `<ol class="watch-chapters">`,
    ...chapters.map((c) => `  <li><a href="?t=${seconds(c.at)}" data-seek><span class="chapter-time">${mmss(c.at)}</span> ${esc(c.title)}</a></li>`),
    `</ol>`,
  ]);
  // What's said, chapter by chapter (the subtitles' wording: "555" where the voice says "five-five-five").
  writeBetween(WATCH_PAGE, "transcript", [
    `<div class="watch-transcript">`,
    ...chapters.flatMap((c, i) => {
      const text = said(i);
      return text ? [`  <h3 id="${slug(c.title)}"><a href="?t=${seconds(c.at)}" data-seek>${mmss(c.at)}</a> ${esc(c.title)}</h3>`, `  <p>${esc(text)}</p>`] : [];
    }),
    `</div>`,
  ]);

  // Structured data: the video, its transcript and its chapters as clips, each with a link that starts it
  // there. Its name is the page's heading and its description the page's lead, as written there by hand;
  // it keeps the date it was first published.
  const page = fs.readFileSync(WATCH_PAGE, "utf8");
  const name = textOf(page.match(/<h1>([\s\S]*?)<\/h1>/)[1]);
  const description = textOf(page.match(/<p class="lead">([\s\S]*?)<\/p>/)[1]);
  const uploadDate = page.match(/"uploadDate": "([^"]+)"/)?.[1] ?? new Date().toISOString().replace(/\.\d+Z$/, "+00:00");
  const schema = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name,
    description,
    thumbnailUrl: [`${SITE}/video/${video.web}.jpg`, `${SITE}/video/${video.web}.webp`],
    contentUrl: `${SITE}/video/${video.web}.mp4`,
    uploadDate,
    duration: `PT${Math.floor(length / 60)}M${length % 60}S`,
    inLanguage: "en",
    author: { "@type": "Person", name: "Krisztian Maurer", url: "https://github.com/MaurerKrisztian" },
    transcript: lines.map((l) => l.text).join(" "),
    hasPart: chapters.map((c, i) => ({
      "@type": "Clip",
      name: c.title,
      startOffset: seconds(c.at),
      endOffset: seconds(ends[i]),
      url: `${SITE}${watchRoute}?t=${seconds(c.at)}`,
    })),
  };
  const json = JSON.stringify(schema, null, 2).replace(/<\//g, "<\\/");
  writeBetween(WATCH_PAGE, "jsonld", [`<script type="application/ld+json">`, ...json.split("\n"), `</script>`]);

  for (const file of watchRoute === "/watch/" ? [WATCH_PAGE, LANDING_PAGE] : [WATCH_PAGE]) {
    writeBetween(file, "length", mmss(length));
    writeBetween(file, "size", size);
  }

  if (seriesPage) writeBetween(path.join(REPO, "watch/index.html"), `${seriesPage.web}-length`, mmss(length));

  // The sitemap's entry for the watch page: the video's title, description and length as the page has
  // them, and the page's date, today's if this changed it.
  const sitemap = fs.readFileSync(SITEMAP, "utf8");
  const entry = sitemap.match(/<url>[\s\S]*?<\/url>/g)?.find((item) => item.includes(`<loc>${SITE}${watchRoute}</loc>`));
  if (!entry) throw new Error("The sitemap has no entry for the watch page");
  const set = (xml, tag, value) => {
    const re = new RegExp(`<${tag}>[^<]*</${tag}>`);
    if (!re.test(xml)) throw new Error(`The sitemap's entry for the watch page has no <${tag}>`);
    return xml.replace(re, () => `<${tag}>${value}</${tag}>`);
  };
  let updated = set(entry, "video:title", esc(name));
  updated = set(updated, "video:description", esc(description));
  updated = set(updated, "video:duration", String(length));
  if (fs.readFileSync(WATCH_PAGE, "utf8") !== before) updated = set(updated, "lastmod", today());
  fs.writeFileSync(SITEMAP, sitemap.replace(entry, () => updated));
}

// ---- Main --------------------------------------------------------------------------------------

try {
  if (opts.enclosure && (cmd !== "web" || opts.schematic || opts.series))
    throw new Error("Use make.cjs web --enclosure on its own for the finished enclosure walkthrough.");
  if (cmd === "web" && opts.schematic && !showcase) throw new Error("Use --showcase for the schematic editor watch page.");
  if (cmd === "web" && !video.web)
    throw new Error(
      SERIES
        ? "No web export configured for this series video."
        : "The site's demo is the complete tour now: make.cjs web --series 00 (the first demo stays off the site)."
    );
  if (cmd === "voice") voice(names);
  else if (cmd === "record") record(names, opts);
  else if (cmd === "cut") cut(opts);
  else if (cmd === "web") web();
  else if (cmd === "all") {
    voice([]);
    record([], opts);
    cut(opts);
    if (video.web) web();
  } else throw new Error(`Unknown step "${cmd}": all, voice, record, cut or web`);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
