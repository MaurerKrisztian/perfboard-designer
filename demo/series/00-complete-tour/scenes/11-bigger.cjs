// Bigger boards, filmed in Focus, where they have the most room: the greenhouse controller (modules, a display, a relay, a microcontroller board), close in
// on the flat board and then turning in 3D; then the stereo amplifier (demo/fixtures/stereo-tda2030a-amplifier.json)
// with its right channel taken off: the left channel box-selected, duplicated, dragged across and nudged the
// last hole into the right channel's place with an arrow key, its copies named on from the board's own
// (labels on); then the board's hole names set as a board lettered along the top prints them.
const assert = require("node:assert/strict");
const { narrator } = require("../../../lib/narrator.cjs");
const { readExample, zoomAtHole, switchBoard, canvasMiddle, slowDrag, wheelAt, dragPartTo } = require("../../../lib/moves.cjs");
const T = require("./tour.cjs");

// The right channel's parts; where its copy goes: the left channel's place moved 33 holes right.
const RIGHT = new Set(["R11", "R12", "R13", "R14", "R15", "R16", "C11", "C12", "C13", "C14", "C15", "C16", "C17", "D11", "D12", "U2", "J2"]);
const SHIFT = 33;

function oneChannel() {
  const amp = readExample("demo/fixtures/stereo-tda2030a-amplifier.json");
  const points = (w) => [w.from, ...(w.via ?? []), w.to];
  const inRight = ([c, r]) => c >= 34 && r <= 17;
  const keep = (list) => list.filter((p) => !RIGHT.has(p.ref));
  return {
    ...amp,
    placedIcs: keep(amp.placedIcs),
    placedStandardComponents: keep(amp.placedStandardComponents),
    placedAdvancedComponents: keep(amp.placedAdvancedComponents),
    // The wires within the right channel go with it; those reaching it from the shared parts stay.
    wires: amp.wires.filter((w) => !points(w).every(inRight)),
  };
}

module.exports = async (d) => {
  const { page } = d;
  await d.open("Greenhouse controller", "demo/fixtures/greenhouse-controller.json");
  // The 3D board loads once off camera, so it shows at once later on.
  await page.click("#open3dViewBtn");
  await page.waitForSelector(".board3d-dock");
  await page.click("#open3dViewBtn");
  await d.settled();
  await d.key("f", 800);
  await d.glideTo(700, 420, 1);
  await d.wait(600);
  d.rollCamera();
  const n = narrator(d, "11-bigger");

  await n.chapter("Bigger boards", { num: 13, sub: "Modules, channels, hole names" });
  // ---- The greenhouse controller, flat and in 3D ----
  await n.line("big_1");
  await zoomAtHole(d, [30, 18], 3, 180);
  await d.wait(1000);
  await d.click("#board3dBtn");
  await d.wait(600);
  const { box } = await canvasMiddle(page, ".board3d-host canvas");
  const bench = { x: box.x + box.width * 0.35, y: box.y + box.height * 0.1 };
  await slowDrag(page, bench, { x: bench.x + 160, y: bench.y + 20 }, 2600);
  await n.done(200);
  await d.click("#layoutViewBtn");

  // ---- A channel selected, duplicated, moved into place ----
  await switchBoard(d, "Stereo amplifier", oneChannel());
  await d.key("0", 500);
  await n.line("big_dup");
  await T.keycaps(page, ["Shift", "drag"], "Select a box", 2200);
  await d.boxSelect([2, 1], [25, 17]);
  await d.wait(500);
  const selected = await page.evaluate(() => window.__perfboard.selection());
  assert.equal(selected.kind, "many");
  assert.equal(selected.parts.length, 17, `The box took ${selected.parts.length} parts`);
  await T.keycaps(page, ["Ctrl", "D"], "Duplicate", 1500);
  await d.wait(300);
  await d.key("Control+d", 900);
  const copies = (await page.evaluate(() => window.__perfboard.selection())).parts;
  const chip = await page.evaluate(
    (copies) => window.__perfboard.parts().find((p) => copies.includes(p.ref) && p.part === "tda2030a").ref,
    copies
  );
  const [col, row] = await T.pinAt(d, "U1", 1);
  // Grabbed by C3's copy, whose body has no wire over it (the chip's has), and dragged across to a hole
  // short of the right channel's place, then the arrow key for the last one.
  const copied = await T.pinAt(d, chip, 1);
  const offset = [copied[0] - col, copied[1] - row];
  const c3 = await T.pinAt(d, "C3", 1);
  const grab = await page.evaluate(
    ([copies, at]) => {
      const part = window.__perfboard.parts().find((p) => copies.includes(p.ref) && p.pins.some((pin) => pin.pin === 1 && pin.at[0] === at[0] && pin.at[1] === at[1]));
      const pin = part.pins.find((pin) => pin.pin === 1);
      return { ref: part.ref, label: pin.label ?? String(pin.pin) };
    },
    [copies, [c3[0] + offset[0], c3[1] + offset[1]]]
  );
  await dragPartTo(d, grab.ref, grab.label, [c3[0] + SHIFT - 1, c3[1]]);
  await T.keycaps(page, ["→"], "Move one hole", 1300);
  await d.wait(250);
  await d.key("ArrowRight", 600);
  const landed = await T.pinAt(d, chip, 1);
  assert.deepEqual(landed, [col + SHIFT, row], `The copy's chip ended at ${landed}`);
  // Their names: the board's own refs, numbered on.
  await d.click(page.locator("button", { hasText: "Labels" }).first());
  const at = await d.hole(col + SHIFT + 5, row + 3);
  await wheelAt(page, at, 1, 160);
  await d.glideTo(at.x + 40, at.y + 20, 18);
  await n.done(700);
  await d.click(page.locator("button", { hasText: "Labels" }).first());
  // Deselected with the bar's button: Escape would leave Focus too.
  await d.click("#selectionBar [data-action=deselect]");
  await d.key("0", 300);

  // ---- Hole names, as the board prints them ----
  await n.line("big_holes");
  await d.openSetup();
  await d.click("#holeNamesBtn");
  await page.waitForSelector(".hole-names-card");
  await d.click(page.locator("#holeNamesLetters button", { hasText: "Columns" }));
  await d.wait(500);
  await d.click(page.locator("#holeNamesRowsFrom button", { hasText: "From the bottom" }));
  await d.glideToElement(page.locator(".hole-names-preview"), 18);
  await n.leaving(900);
  await d.click(page.locator(".hole-names-card button[type=submit]"));
  // Close in on the corner the rows now count from, so its names can be read.
  await zoomAtHole(d, [1, 25], 4, 130);
  await n.finish(1200);
};
module.exports.options = { verify3d: true, size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
