// (The first demo's demo/scenes/10-outro.cjs.) The close: the stereo amplifier in the full-window 3D viewer, turning slowly behind the closing card.
const ov = require("../../../lib/overlays.cjs");
const { narrator } = require("../../../lib/narrator.cjs");
const { openViewer, cleanViewer, canvasMiddle, slowDrag, wheelAt } = require("../../../lib/moves.cjs");

module.exports = async (d) => {
  const { page } = d;
  await d.open("Stereo amplifier", "demo/fixtures/stereo-tda2030a-amplifier.json");
  await openViewer(d);
  await cleanViewer(page, true);
  await ov.cursor(page, false);
  const mid = await canvasMiddle(page);
  await wheelAt(page, mid, 1, 120);
  await d.wait(1500);

  d.rollCamera();
  const n = narrator(d, "16-outro");
  await n.chapter("Outro");
  const turning = slowDrag(page, { x: mid.x + 40, y: mid.y + 200 }, { x: mid.x - 40, y: mid.y + 205 }, 15000);
  await d.wait(300);
  await ov.shade(page, "full");
  await ov.title(page, {
    place: "center",
    title: "Perfboard Designer",
    line: "Draw it, try it, lay it out, check it, then build it.",
    tagList: ["Free", "Open source", "Runs in your browser"],
    url: "perfboarddesigner.com",
  });
  await d.wait(900);
  await n.line("outro_1");
  await turning;
  await n.finish(1500);
};
module.exports.options = { verify3d: true, size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
