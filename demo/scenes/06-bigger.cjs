// Bigger boards: the greenhouse controller (sensor modules, a display, a relay, a microcontroller board),
// close in on the flat board and then in 3D; then the LM386 amplifier with its knob, jacks, switch and
// speaker off the board, wired in, close up on the plug and the screw terminal they end in.
const { narrator } = require("../lib/narrator.cjs");
const { zoomAtHole, switchBoard, canvasMiddle, slowDrag } = require("../lib/moves.cjs");

module.exports = async (d) => {
  const { page } = d;
  await d.open("Greenhouse controller", "demo/fixtures/greenhouse-controller.json");
  // The 3D board loads once off camera, so it shows at once later on.
  await page.click("#open3dViewBtn");
  await page.waitForSelector(".board3d-dock");
  await page.click("#open3dViewBtn");
  await d.settled();
  await d.glideTo(700, 420, 1);
  await d.wait(600);
  d.rollCamera();
  const n = narrator(d, "06-bigger");

  await n.chapter("Bigger projects", { num: 8, sub: "Modules, displays, parts on the case" });
  await n.line("big_1");
  await zoomAtHole(d, [30, 18], 3, 180);
  await d.wait(1200);
  await d.click("#open3dViewBtn");
  await d.wait(600);
  const { box } = await canvasMiddle(page, ".board3d-host canvas");
  const bench = { x: box.x + box.width * 0.35, y: box.y + box.height * 0.1 };
  await slowDrag(page, bench, { x: bench.x + 160, y: bench.y + 20 }, 2600);
  await n.done();

  // The amplifier, its case parts round it, in 3D.
  await n.line("big_2");
  await switchBoard(d, "LM386 amplifier", "demo/fixtures/lm386-amp-off-board.json");
  await d.click(page.locator(".board3d-dock [data-view=angled]"));
  await d.wait(1800);
  // Close in on the right edge: the speaker's JST plug and the power wires in the screw terminal.
  const mid = await canvasMiddle(page, ".board3d-host canvas");
  await d.glideTo(mid.x, mid.y, 12);
  await page.mouse.down({ button: "right" });
  await page.mouse.move(mid.x - 140, mid.y + 10, { steps: 40 });
  await page.mouse.up({ button: "right" });
  await d.wait(400);
  const at = await page.evaluate(() => window.__perfboard.holeToScreen(22, 4));
  await d.glideTo(at.x, at.y, 14);
  await page.mouse.down({ button: "middle" });
  await page.mouse.move(mid.x, mid.y, { steps: 40 });
  await page.mouse.up({ button: "middle" });
  await d.wait(300);
  for (let i = 0; i < 4; i++) {
    await page.mouse.wheel(0, -120);
    await d.wait(170);
  }
  await d.glideTo(mid.box.x + mid.box.width - 120, mid.box.y + mid.box.height - 60, 16);
  await n.done(800);
  await d.click(page.locator(".board3d-dock [data-view=angled]"));
  await n.finish(900);
};
module.exports.options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
