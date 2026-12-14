// Lay out the perfboard: the blinker with its drawing and its breadboard built (examples/perfboard-555-blinker.json),
// its perfboard still empty. The header's Perfboard: the parts wait again; U1 placed, then R1 picked from To
// place and placed with two clicks, its bands from its value; the rest where the example has them, in fast
// forward. Then wires: the red link dragged from U1.4 as an L, the yellow link clicked round with W (and
// moved to the solder side, as the example has it), a solder path with S, most of the rest in fast forward,
// leaving U1.3's and U1.5's connections for the autorouter (05-autoroute.cjs). Then Side by side: R2 picked
// on the drawing is picked on the board, and its value changed on the board changes on the drawing.
const ov = require("../../../lib/overlays.cjs");
const { narrator } = require("../../../lib/narrator.cjs");
const B = require("../../../lib/blinker.cjs");
const T = require("./tour.cjs");

const FAST = 5;
const FAST_WIRES = 9;
// The wires laid on camera, told about (by their index in the example), and those left for the autorouter.
const DRAGGED = 6;
const CLICKED = 7;
const SOLDERED = 10;
const LEFT = [8, 12];

module.exports = async (d) => {
  const { page } = d;
  const example = T.blinker();
  await d.open("555 blinker", T.blinkerProject({ breadboard: true }));
  await page.click("#showBreadboardBtn");
  await d.settled();
  const button = await page.locator("#showBoardBtn").boundingBox();
  await d.glideTo(button.x + button.width / 2, button.y + 200, 1);
  await d.wait(600);
  d.rollCamera();
  const n = narrator(d, "04-perfboard");
  const req = () => page.evaluate(() => window.__perfboard.requirements());
  // J1 comes armed as the breadboard has it, upside down.
  const where = T.placements(example, { J1: 180 });
  const wires = B.wireSteps(B.blinkerFile());

  await n.chapter("Lay out the perfboard", { num: 4, sub: "The same parts, ready to solder" });
  await d.wait(300);
  // ---- The same parts, waiting again ----
  await n.line("pb_1");
  await d.wait(700);
  await d.click("#showBoardBtn");
  await d.wait(1000);
  await d.glideToElement(page.locator(".reqs-to-place-list"), 22);
  await n.leaving(1200);
  await d.click(page.locator(".reqs-to-place-head button", { hasText: "Place them" }));
  await T.placeNext(d, where);
  await n.done(100);

  // ---- A resistor: two clicks, its bands from its value ----
  await n.line("pb_2");
  await d.click(page.locator(".reqs-to-place-list li", { hasText: "R1" }).first());
  await T.placeNext(d, where, 20);
  await d.wait(900);
  await n.done(100);
  await ov.fast(page, "Fast forward");
  n.speed(FAST);
  while ((await req()).placing) await T.placeNext(d, where, 10);
  await d.key("Escape", 300);
  await d.settled();
  n.speed(1);
  await ov.unfast(page);
  const placed = await req();
  if (placed.toPlace.length || placed.problems.length) throw new Error(`Not every part went in as planned: ${JSON.stringify(placed)}`);

  // ---- Wires: a drag from a pin, then W ----
  await n.line("pb_3");
  const red = wires[DRAGGED];
  await d.click(`#quickSwatches button[title="${red.color}"]`);
  const [from, bend, to] = red.holes;
  const a = await d.hole(...from);
  await d.glideTo(a.x, a.y, 18);
  await page.mouse.down();
  await d.wait(150);
  for (const at of [bend, to]) {
    const h = await d.hole(...at);
    await d.glideTo(h.x, h.y, 24);
  }
  await d.wait(250);
  await page.mouse.up();
  await d.wait(500);
  await d.key("Escape", 200);
  await T.keycaps(page, ["W"], "Wire");
  await B.drawWire(d, wires[CLICKED]);
  await n.done(100);

  // ---- A solder path ----
  await n.line("pb_4");
  await T.keycaps(page, ["S"], "Solder path");
  await B.drawWire(d, wires[SOLDERED]);
  await n.done(200);

  // Most of the rest, in fast forward (faster: it's wire after wire).
  await ov.fast(page, "Fast forward");
  n.speed(FAST_WIRES);
  for (const w of wires.filter((w) => ![DRAGGED, CLICKED, SOLDERED, ...LEFT].includes(w.index))) await B.drawWire(d, w);
  await B.tidyUp(d);
  await d.settled();
  n.speed(1);
  await ov.unfast(page);
  const wired = await req();
  const unwired = wired.nets.filter((net) => !net.wired).map((net) => net.name ?? net.pins.join(" "));
  if (unwired.length !== 2) throw new Error(`Expected two nets left to wire, not: ${JSON.stringify(unwired)}`);

  // ---- Side by side: picked on one, picked on the other; a value changed on the board ----
  await n.line("pb_5");
  await d.click("#showSplitBtn");
  await d.wait(900);
  // Focus gives both sides the room the panels took.
  await T.keycaps(page, ["F"], "Focus");
  await d.wait(300);
  await d.key("f", 1000);
  const r2 = await page.evaluate(() => window.__perfboard.symbolToScreen("R2"));
  await d.glideTo(r2.x, r2.y, 24);
  await d.wait(250);
  await page.mouse.down();
  await page.mouse.up();
  await d.wait(600);
  const onBoard = await page.evaluate(() => window.__perfboard.partToScreen("R2"));
  await d.glideTo(onBoard.x, onBoard.y, 26);
  await n.done(200);

  await n.line("pb_6");
  await d.clickPart("R2");
  await d.click("#selectionBar [data-action=value]");
  await page.keyboard.press("Control+a");
  await page.keyboard.type("47k", { delay: 160 });
  await d.wait(300);
  await d.key("Enter", 600);
  await d.glideTo(r2.x, r2.y, 26);
  await n.done(900);
  await d.key("Escape", 300);
  await n.finish(600);
};
module.exports.options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
