// (The first demo's demo/scenes/05-stripboard.cjs, as chapter 9.) Stripboard: the stripboard 555 blinker, shown first as a perfboard, then switched to stripboard in Setup with
// one click (its strips come back, and the cuts it keeps on its holes), the last cut under the chip made with
// the Cut tool; then its copper side in 3D, strips and cuts and all.
const { narrator } = require("../../../lib/narrator.cjs");
const { readExample, zoomAtHole, canvasMiddle, slowDrag } = require("../../../lib/moves.cjs");

module.exports = async (d) => {
  const { page } = d;
  const file = readExample("examples/stripboard-555-blinker.json");
  // One cut under the chip is left to make on camera.
  file.board.cuts = file.board.cuts.filter(([c, r]) => !(c === 12 && r === 8));
  await d.open("Stripboard blinker", file);
  // The 3D board loads once off camera, so it shows at once later on.
  await page.click("#open3dViewBtn");
  await page.waitForSelector(".board3d-dock");
  await page.click("#open3dViewBtn");
  // A perfboard to begin with: the cuts stay on their holes, hidden, until it's a stripboard again. Its
  // links end in holes that only the strips join, which the Nets panel lists as problems until then:
  // folded, so they're one line for the moment they show.
  await d.openSetup();
  await page.click("#boardTypeSelector button:has-text('Perfboard')");
  await d.closeSetup();
  await d.settled();
  await page.click(".problems-fold > summary");
  await d.glideTo(700, 560, 1);
  await d.wait(600);
  d.rollCamera();
  const n = narrator(d, "08-stripboard");

  await n.chapter("Stripboard too", { num: 9, sub: "Copper strips and cuts" });
  await n.line("strip_1");
  await d.openSetup();
  const strip = page.locator("#boardTypeSelector button", { hasText: "Stripboard" });
  await d.glideToElement(strip, 18);
  await d.wait(250);
  await strip.click();
  await d.wait(700);
  await d.closeSetup();
  await d.wait(300);
  await zoomAtHole(d, [12, 8], 3);
  await d.click(page.locator(".rail-btn", { hasText: "Cut" }));
  await d.clickHole(12, 8);
  await d.wait(600);
  await d.click(page.locator(".rail-btn", { hasText: "Select" }));
  await n.done();

  // Its copper side in 3D.
  await d.key("0", 300);
  await n.line("strip_2");
  await d.click("#open3dViewBtn");
  await d.wait(700);
  await d.click(page.locator(".board3d-dock [data-view=bottom]"));
  await d.wait(900);
  const { box } = await canvasMiddle(page, ".board3d-host canvas");
  // A slow turn from the bench beside the board.
  await slowDrag(page, { x: box.x + box.width * 0.5, y: box.y + box.height * 0.1 }, { x: box.x + box.width * 0.5 + 90, y: box.y + box.height * 0.1 + 25 }, 2600);
  await n.done(400);
  await d.click(page.locator(".board3d-dock [data-view=angled]"));
  await n.finish(1000);
};
module.exports.options = { verify3d: true, size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
