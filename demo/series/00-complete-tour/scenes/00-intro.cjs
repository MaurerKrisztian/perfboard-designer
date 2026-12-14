// The opening: the greenhouse controller in the full-window 3D viewer, turning slowly under the title, as
// the first demo opens.
const ov = require("../../../lib/overlays.cjs");
const { narrator } = require("../../../lib/narrator.cjs");
const { openViewer, cleanViewer, canvasMiddle, slowDrag, wheelAt } = require("../../../lib/moves.cjs");

module.exports = async (d) => {
  const { page } = d;
  await d.open("Greenhouse controller", "examples/greenhouse-controller.json");
  await openViewer(d);
  await cleanViewer(page, true);
  await ov.cursor(page, false);
  // Off camera: a little further away, so the title has room above the board.
  const mid = await canvasMiddle(page);
  await wheelAt(page, mid, -2, 120);
  await d.wait(1500);

  d.rollCamera();
  const n = narrator(d, "00-intro");
  await n.chapter("Intro");
  // The board turns through the whole opening.
  const turning = slowDrag(page, { x: mid.x - 35, y: mid.y + 200 }, { x: mid.x + 35, y: mid.y + 192 }, 17500);
  await d.wait(500);
  await ov.shade(page, "top");
  await ov.title(page, {
    title: "Perfboard Designer",
    line: "Draw it, try it on a breadboard, build it on perfboard or stripboard",
    tagList: ["Free", "Open source", "Runs in your browser"],
    tagsLater: true,
  });
  await d.wait(700);
  await n.line("intro_1", { gap: 250 });
  await n.line("intro_2");
  await n.line("intro_3");
  await ov.showTags(page);
  await n.leaving(300);
  await ov.untitle(page);
  await ov.unshade(page, "top");
  await turning;
  await n.finish(400);
};
module.exports.options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
