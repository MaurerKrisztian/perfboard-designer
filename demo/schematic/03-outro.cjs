const { narrator } = require("../lib/narrator.cjs");
const { openViewer, cleanViewer, canvasMiddle, slowDrag } = require("../lib/moves.cjs");
const ov = require("../lib/overlays.cjs");

module.exports = async (d) => {
  const { page } = d;
  await d.open("555 LED blinker", "examples/perfboard-555-blinker.json");
  await openViewer(d);
  await cleanViewer(page, true);
  await ov.cursor(page, false);
  const { x, y } = await canvasMiddle(page);
  await d.wait(800);
  d.rollCamera();
  const n = narrator(d, "03-outro");
  await n.chapter("555 LED blinker in 3D");
  await d.wait(400);
  await n.line("end");
  const turn = slowDrag(page, { x: x + 64, y: y + 165 }, { x: x - 55, y: y + 178 }, n.left() + 1800);
  await d.wait(1200);
  await ov.shade(page, "full");
  await ov.title(page, { place: "center", title: "Perfboard Designer", url: "perfboarddesigner.com" });
  await turn;
  await n.finish(1950);
};
module.exports.options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
