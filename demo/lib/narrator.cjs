// Paces a scene to its narration. `n.line(id)` starts a line of narration.json as the step it talks
// about starts, and the scene carries on while it's said; the next line waits for this one to end.
// `n.speed(5)` plays what follows five times faster in the video (make.cjs speeds that stretch up),
// `n.chapter(...)` starts a chapter there (its label on screen, and a chapter in the video file).
// Where each happens is written to build/timeline/<scene>.json, which make.cjs cuts by. Times there are
// the director's (ms since the camera rolled), before any speeding up.
const fs = require("fs");
const path = require("path");
const ov = require("./overlays.cjs");

const BUILD = process.env.DEMO_BUILD_DIR || path.join(__dirname, "..", "build");

// Each line's length in seconds, as make.cjs's voice step measured it.
function lineLengths() {
  const file = path.join(BUILD, "vo", "durations.json");
  if (!fs.existsSync(file)) throw new Error(`No ${file}: run "node demo/make.cjs voice" first`);
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

/** The narrator for scene `name`, filmed by director `d`. */
function narrator(d, name) {
  const lengths = lineLengths();
  const lines = [];
  const chapters = [];
  const sounds = [];
  // The stretches played at another speed: from ms `at` on, `speed` times faster.
  const speeds = [{ at: 0, speed: 1 }];
  const speedNow = () => speeds[speeds.length - 1].speed;
  // The video's time (ms) at director time `t`.
  const videoAt = (t) => {
    let v = 0;
    for (let i = 0; i < speeds.length; i++) {
      const from = speeds[i].at;
      const to = i + 1 < speeds.length ? speeds[i + 1].at : Infinity;
      if (t <= from) break;
      v += (Math.min(t, to) - from) / speeds[i].speed;
    }
    return v;
  };
  const videoNow = () => videoAt(d.elapsed());
  // When the line being said ends, plus a breath, in video time.
  let until = 0;
  // Waits until video time `v`, at the speed being filmed now.
  const waitUntil = async (v) => {
    const left = (v - videoNow()) * speedNow();
    if (left > 0) await d.wait(left);
  };
  // Takes the chapter's label away later; a scene filmed frame by frame has a clock of its own for it.
  let keepLabel = () => {};
  const later =
    d.later ??
    ((run, ms) => {
      const timer = setTimeout(run, ms);
      return () => clearTimeout(timer);
    });

  const n = {
    /** Starts line `id` once the one before has been said; `gap` ms of quiet follow it. */
    async line(id, { gap = 350 } = {}) {
      if (!(id in lengths)) throw new Error(`No narration for "${id}" (narration.json, then make.cjs voice)`);
      await waitUntil(until);
      lines.push({ id, at: d.elapsed() });
      until = videoNow() + lengths[id] * 1000 + gap;
    },

    /** Waits until the line being said has ended (and `extra` ms of video more). */
    done: (extra = 0) => waitUntil(until + extra),

    /** How much of the line being said is left, in ms of video. */
    left: () => Math.max(0, until - videoNow()),

    /** Waits until only `ms` of the line being said (and its breath) is left. */
    leaving: (ms) => waitUntil(until - ms),

    /** From here on the video plays `speed` times faster (1: back to normal). */
    speed(speed) {
      speeds.push({ at: d.elapsed(), speed });
    },

    /**
     * Starts a chapter here: `title` in the video's chapters and, given a number, its label on screen
     * (with `sub` under it) for `showFor` ms of video, at the page's edge with `atEdge`.
     */
    async chapter(title, { num, sub, showFor = 4200, atEdge } = {}) {
      if (process.env.DEMO_CLICK_HINTS && !chapters.length) await ov.clickHints(d.page);
      chapters.push({ title, at: d.elapsed() });
      if (num === undefined) return;
      keepLabel();
      await ov.chapter(d.page, num, title, sub, { atEdge });
      keepLabel = later(() => ov.unchapter(d.page).catch(() => {}), showFor * speedNow());
    },

    /**
     * Puts what the page played (sound-tap.cjs's collectSound()) in the video, each stretch of it `level` dB
     * (RMS) loud. `switches` are the moments (d.elapsed()) it changed to another sound without a pause, for
     * each side to be brought to that level on its own; `level` may be a list, one for each stretch in turn.
     */
    sounds(played, level = -25, switches = []) {
      sounds.push(...played.map((sound) => ({ ...sound, level, ...(switches.length ? { switches } : {}) })));
    },

    /** Ends the scene `tail` ms (of video) after the last line, and writes its timeline. */
    async finish(tail = 900) {
      await n.done(tail);
      keepLabel();
      const dir = path.join(BUILD, "timeline");
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(
        path.join(dir, `${name}.json`),
        JSON.stringify({ scene: name, end: d.elapsed(), speeds, lines, chapters, ...(sounds.length ? { sounds } : {}) }, null, 2) + "\n"
      );
    },
  };
  return n;
}

/** Video time (ms) at director time `t`, given a timeline's `speeds`. */
function videoTime(speeds, t) {
  let v = 0;
  for (let i = 0; i < speeds.length; i++) {
    const from = speeds[i].at;
    const to = i + 1 < speeds.length ? speeds[i + 1].at : Infinity;
    if (t <= from) break;
    v += (Math.min(t, to) - from) / speeds[i].speed;
  }
  return v;
}

module.exports = { narrator, lineLengths, videoTime };
