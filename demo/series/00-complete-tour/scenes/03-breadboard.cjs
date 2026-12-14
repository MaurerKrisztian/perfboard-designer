// Try it on a breadboard: the blinker's drawing as 02-labels.cjs leaves it, its breadboard empty. The header's
// Breadboard shows the empty half breadboard's card and every part waiting in To place; a hole pointed at
// lights its strip; the parts placed where the example's breadboard has them (U1 coming turned across the
// channel), two told about and the rest in fast forward; the ratsnest, then Autoroute's jumpers; then the
// chip moved off the channel, flagged, and put back with Ctrl+Z.
const ov = require("../../../lib/overlays.cjs");
const { narrator } = require("../../../lib/narrator.cjs");
const { dragPartTo } = require("../../../lib/moves.cjs");
const T = require("./tour.cjs");

const FAST = 6;

module.exports = async (d) => {
  const { page } = d;
  const breadboard = T.blinker().breadboard;
  await d.open("555 blinker", T.blinkerProject());
  // The parts list isn't needed here: without it the breadboard shows bigger.
  await page.click(".menu-trigger:has-text('View')");
  await page.click("#toggleSidebarBtn");
  await page.click("#showSchematicBtn");
  await d.wait(400);
  await d.key("0", 300);
  const start = await page.locator("#showBreadboardBtn").boundingBox();
  await d.glideTo(start.x + start.width / 2 + 60, start.y + 160, 1);
  await d.wait(600);
  d.rollCamera();
  const n = narrator(d, "03-breadboard");
  const req = () => page.evaluate(() => window.__perfboard.requirements());
  const keycaps = (caps, label, ms) => T.keycaps(page, caps, label, ms);
  // Where the example's breadboard has each part; J1 comes armed as the drawing has it, a quarter turn.
  const where = T.placements(breadboard, { J1: 90 });
  const placeNext = (steps) => T.placeNext(d, where, steps);

  await n.chapter("Try it on a breadboard", { num: 3, sub: "Strips, rails and jumpers" });
  await d.wait(300);
  // ---- The breadboard: every part from the drawing waiting ----
  await n.line("bb_1");
  await d.wait(800);
  await d.click("#showBreadboardBtn");
  await page.waitForSelector(".empty-board-card");
  await d.wait(900);
  await d.glideToElement(page.locator(".reqs-to-place-list"), 22);
  await n.leaving(900);
  await d.click(page.locator(".empty-board-card .empty-board-close"));

  // ---- A hole pointed at lights its strip ----
  await n.line("bb_2");
  for (const [c, r] of [[11, 4], [11, 11], [20, 11], [24, 0]]) {
    const at = await d.hole(c, r);
    await d.glideTo(at.x, at.y, 26);
    await d.wait(650);
  }
  await n.done(100);

  // ---- Placed one after another, the chip across the channel ----
  await n.line("bb_3");
  await d.click(page.locator(".reqs-to-place-head button", { hasText: "Place them" }));
  await d.wait(300);
  for (let i = 0; i < 2; i++) await placeNext();
  await n.done(100);
  await ov.fast(page, "Fast forward");
  n.speed(FAST);
  while ((await req()).placing) await placeNext(10);
  await d.key("Escape", 300);
  await d.settled();
  n.speed(1);
  await ov.unfast(page);
  const placed = await req();
  if (placed.toPlace.length || placed.problems.length) throw new Error(`Not every part went in as planned: ${JSON.stringify(placed)}`);

  // ---- The ratsnest, then Autoroute ----
  await n.line("bb_4");
  const ratsnest = page.locator(".reqs-ratsnest");
  await d.glideToElement(ratsnest, 18);
  await d.wait(200);
  await ratsnest.click();
  await keycaps(["L"], "Ratsnest");
  await d.wait(1600);
  const autoroute = page.locator(".reqs-route .btn-accent", { hasText: "Autoroute" });
  await d.glideToElement(autoroute, 20);
  await n.leaving(3800);
  await autoroute.click();
  await page.waitForSelector(".reqs-route-result");
  await d.settled();
  const routed = await req();
  if (routed.status !== "match") throw new Error(`The breadboard's autoroute left nets unwired: ${JSON.stringify(routed)}`);
  const mid = await d.hole(16, 9);
  await d.glideTo(mid.x, mid.y, 24);
  await n.done(300);

  // ---- The chip off the channel: flagged; Ctrl+Z puts it back ----
  await n.line("bb_5");
  const pin1 = (await page.evaluate(() => window.__perfboard.parts().find((p) => p.ref === "U1").pins.find((p) => p.pin === 1).at));
  // To empty strips up and to the right, all in the upper half: each pin's strip joins it to a pin
  // across from it.
  await dragPartTo(d, "U1", "GND", [pin1[0] + 10, pin1[1] - 4]);
  const problem = page.locator(".problems-fold .polarity-item", { hasText: "share a strip" }).first();
  await problem.waitFor();
  await d.glideToElement(problem, 22);
  await d.wait(1600);
  await keycaps(["Ctrl", "Z"], "Undo", 1600);
  await d.wait(500);
  await d.key("Control+z", 600);
  await d.settled();
  const back = await page.evaluate(() => window.__perfboard.parts().find((p) => p.ref === "U1").pins.find((p) => p.pin === 1).at);
  if (back[0] !== pin1[0] || back[1] !== pin1[1]) throw new Error(`Undo left U1 at ${back}, not ${pin1}`);
  await d.glideTo(mid.x, mid.y, 24);
  await n.finish(900);
};
module.exports.options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
