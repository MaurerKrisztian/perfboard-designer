// (The first demo's 3D scene, demo/scenes/03-3d.cjs, as chapters 7 and 8.) The blinker in 3D: one click to the 3D board, turned round from the bench, closer in, the chip picked
// (it lights up and its pins are named); then edited there: a green LED placed at the board's front edge,
// dragged along it and wired to the ground rail; its copper side from below; then Build mode on the 3D
// board, the lowest parts first, each ticked off with a click.
const { narrator } = require("../../../lib/narrator.cjs");
const B = require("../../../lib/blinker.cjs");
const ov = require("../../../lib/overlays.cjs");
const { canvasMiddle, slowDrag, wheelAt, dragPartTo } = require("../../../lib/moves.cjs");

module.exports = async (d) => {
  const { page } = d;
  await d.open("555 blinker", B.blinkerFile());
  // The 3D board loads once off camera, so it shows at once later on.
  await page.click("#open3dViewBtn");
  await page.waitForSelector(".board3d-dock");
  await page.click("#open3dViewBtn");
  await d.settled();
  await d.glideTo(760, 640, 1);
  await d.wait(600);
  d.rollCamera();
  const n = narrator(d, "07-3d");
  const dock = (view) => d.click(page.locator(`.board3d-dock [data-view=${view}]`));
  const at = (ref) => page.evaluate((ref) => window.__perfboard.partToScreen(ref), ref);

  await n.chapter("See it in 3D", { num: 7, sub: "Turn it, edit it, look underneath" });
  await n.line("view3d_1");
  const button = page.locator("#open3dViewBtn");
  await d.glideToElement(button, 26);
  await n.leaving(2900);
  await button.click();
  await d.wait(1200);

  await n.line("view3d_2");
  const { box } = await canvasMiddle(page, ".board3d-host canvas");
  const bench = { x: box.x + box.width * 0.42, y: box.y + box.height * 0.12 };
  await d.glideTo(bench.x, bench.y, 14);
  await slowDrag(page, bench, { x: bench.x + 170, y: bench.y + 34 }, 2000);
  const chip = await at("U1");
  await d.glideTo(chip.x, chip.y, 16);
  await wheelAt(page, chip, 2, 160, 120);
  const picked = await at("U1");
  await d.glideTo(picked.x, picked.y, 10);
  await d.wait(200);
  await page.mouse.down();
  await page.mouse.up();
  await n.done(-300);

  // ---- Edited in 3D: a green LED placed at the front edge, dragged along it, wired to ground ----
  await n.line("view3d_edit_1");
  await d.key("Escape", 200);
  await dock("angled");
  await d.wait(700);
  const front = await page.evaluate(() => window.__perfboard.holeToScreen(12, 12));
  await d.glideTo(front.x, front.y, 14);
  await wheelAt(page, front, 2, 160, 120);
  await d.wait(300);
  await d.pickPart("led");
  // Its cathode first, then its anode: three holes apart, so its leads show and a wire fits beside one.
  await d.clickHole(16, 14);
  await d.clickHole(13, 14);
  await d.click("#selectionBar [data-action=color]");
  await d.click(page.locator("#ledColorMenu button", { hasText: "Green" }));
  await n.line("view3d_edit_2");
  await dragPartTo(d, "D3", "K", [12, 14]);
  await d.key("Escape", 200);
  await ov.keys(page, ["W"], "Wire");
  setTimeout(() => ov.unkeys(page).catch(() => {}), 1500);
  // Its cathode to the ground rail, the solder path along row M.
  await B.drawWire(d, { tool: "w", holes: [[12, 14], [12, 12]] });
  await n.done(200);

  await n.line("view3d_3");
  await d.key("Escape", 200);
  await dock("bottom");
  await d.wait(900);
  const joint = await page.evaluate(() => window.__perfboard.holeToScreen(13, 8));
  await d.glideTo(joint.x, joint.y, 18);
  await d.wait(1400);
  await d.glideToElement(page.locator(".board3d-dock-btn[aria-label='Download the 3D model']"), 22);
  await n.done();
  await dock("angled");

  // ---- Build mode ----
  await n.chapter("Build it step by step", { num: 8, sub: "A guide for the soldering iron" });
  await n.line("build_1");
  await d.click("#buildModeBtn");
  await d.wait(1500);
  await n.line("build_2");
  // The first step's parts, each ticked off with a click on it: the step moves on by itself.
  const first = await page.evaluate(() => window.__perfboard.build().steps[0].items.map((i) => i.name));
  for (const name of first) {
    const p = await at(name);
    if (!p) continue;
    await d.glideTo(p.x, p.y, 14);
    await d.wait(150);
    await page.mouse.down();
    await page.mouse.up();
    await d.wait(450);
  }
  await d.wait(1200);
  await d.click(page.locator(".build-bar button.is-primary"));
  await d.wait(1400);
  await n.done(300);
  await d.click("#buildModeBtn");
  await n.finish(900);
};
module.exports.options = { verify3d: true, size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
