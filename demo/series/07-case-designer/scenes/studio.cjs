// What the 3D shots share: opening the set (../studio/), and calling it from a scene. (Not a scene.)
const fs = require("fs");
const path = require("path");
const { stepped } = require("../../../lib/stepped.cjs");
const { narrator } = require("../../../lib/narrator.cjs");

const options = { scale: 1.5, fps: 30, crf: 14, filmsItself: true, crop: { x: 0, y: 0, width: 1280, height: 720 } };

const C = { slate: "#536880", graphite: "#30343b", chalk: "#e5e3d8", pine: "#268273", lagoon: "#1665ad", terracotta: "#c76134" };
// The board in this video, and what "the real one" measures against its layout (mm).
const BOARD = "rgb-mixer";
const REAL = { realW: 0.9, realD: 0.52, realHoleW: 0.8, realHoleD: 0.52, realT: 1.2 };
const RGB = ["#ff3a2a", "#2dff62", "#3a62ff"];

/** Notes the quiet sounds a scene's moves make (make.cjs mixes them in, lib/effects.cjs makes them). */
function effects(d, name) {
  const list = [];
  return {
    fx: (sound, after = 0) => list.push({ sound, at: d.elapsed() + after }),
    save() {
      const file = path.join(process.env.DEMO_BUILD_DIR, "timeline", `${name}.json`);
      fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file, "utf8")), effects: list }, null, 2) + "\n");
    },
  };
}

/**
 * The set, ready to dress: `s(fn, ...args)` runs `fn(studio, ...args)` on it, `start()` rolls the camera and
 * gives the narrator, `end(tail)` ends the scene.
 */
async function openStudio(d, name) {
  const { page } = d;
  const film = await stepped(d, { fps: Number(process.env.DEMO_FPS) || 30 }); // DEMO_FPS=5 for a quick draft
  await d.blank("Studio", 4, 4);
  const url = new URL("/demo/series/07-case-designer/studio/index.html", page.url()).href;
  d.opening = true;
  await page.goto(url);
  d.opening = false;
  await page.waitForFunction(() => document.documentElement.dataset.studioReady === "true", null, { timeout: 60000 });
  await page.addStyleTag({ content: "#demoCursor { display: none !important; }" });
  const s = (fn, ...args) =>
    page.evaluate(
      // eslint-disable-next-line no-new-func
      ([body, args]) => new Function("studio", "args", `return (${body})(studio, ...args)`)(window.studio, args),
      [fn.toString(), args]
    );
  const sound = effects(d, name);
  let n;
  return {
    s, page, fx: sound.fx,
    async start() {
      // The set drawn as it's dressed, before the clock stops.
      await page.waitForTimeout(600);
      d.rollCamera();
      n = narrator(d, name);
      return n;
    },
    async end(tail) {
      await n.finish(tail);
      sound.save();
      await film.end();
    },
  };
}

module.exports = { options, openStudio, effects, C, BOARD, REAL, RGB };
