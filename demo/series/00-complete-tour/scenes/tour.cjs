// What the tour's scenes share: the blinker as each chapter starts it, placing the parts waiting in To
// place where an example has them, keycaps that go away by themselves. (Not a scene: make.cjs films only
// files named NN-name.cjs.)
const B = require("../../../lib/blinker.cjs");
const ov = require("../../../lib/overlays.cjs");
const { readExample } = require("../../../lib/moves.cjs");

const blinker = () => readExample("examples/perfboard-555-blinker.json");
const NO_PARTS = { wires: [], placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: [] };

/**
 * The blinker example with its drawing and as much built as asked: `breadboard` and `board` true keep the
 * example's builds, false leaves them empty (the board keeps its hole notes). Its saved requirements go,
 * since the drawing's connections are the requirements; its description goes unless `description`.
 */
function blinkerProject({ breadboard = false, board = false, description = false } = {}) {
  const example = blinker();
  const project = { ...example, ...(board ? {} : NO_PARTS) };
  if (!breadboard) project.breadboard = { ...example.breadboard, pads: [], ...NO_PARTS };
  delete project.requirements;
  if (!description) delete project.description;
  return project;
}

// The blinker's connections 04-perfboard.cjs leaves unwired and 05-autoroute.cjs routes: U1.3 to R3 and U1.5
// to C2, by their wires' indexes in the example.
const LEFT_TO_ROUTE = [B.wireBetween([10, 8], [8, 10]), B.wireBetween([13, 9], [13, 10])];

/** Keycaps for a moment (`ms`), bottom middle. */
async function keycaps(page, caps, label, ms = 1500) {
  await ov.keys(page, caps, label);
  setTimeout(() => ov.unkeys(page).catch(() => {}), ms);
}

/**
 * Where each part goes, from `layout` (an example's board or breadboard: a project file's part arrays):
 * {ref → {holes (in the order the tool asks for them), turns (R presses before the click)}}. A fixed-pin
 * part comes armed at the rotation it has elsewhere (`start`: ref → rotation), as To place arms it.
 */
function placements(layout, start = {}) {
  const turns = (p) => (((((p.rotation ?? 0) - (start[p.ref] ?? 0)) / 90) % 4) + 4) % 4;
  return new Map([
    ...layout.placedIcs.map((p) => [p.ref, { holes: [p.at], turns: 0 }]),
    ...layout.placedStandardComponents.map((p) => [p.ref, { holes: [p.from, p.to], turns: 0 }]),
    ...layout.placedAdvancedComponents.map((p) => [p.ref, { holes: [p.at], turns: turns(p) }]),
  ]);
}

/** Places the part To place is placing now where `where` (placements()) says. */
async function placeNext(d, where, steps = 16) {
  const { placing } = await d.page.evaluate(() => window.__perfboard.requirements());
  const spot = where.get(placing);
  if (!spot) throw new Error(`No place planned for ${placing}`);
  const first = await d.hole(...spot.holes[0]);
  await d.glideTo(first.x, first.y, steps);
  for (let i = 0; i < spot.turns; i++) await d.key("r", 250);
  for (const [c, r] of spot.holes) await d.clickHole(c, r);
  return placing;
}

/** Where pin `pin` (its number) of part `ref` is on the board showing. */
const pinAt = (d, ref, pin) =>
  d.page.evaluate(([ref, pin]) => window.__perfboard.parts().find((p) => p.ref === ref)?.pins.find((p) => p.pin === pin)?.at, [ref, pin]);

/** Every placed part's pins, as "REF.pin@col,row" strings, sorted: to compare a board with an example's. */
const pinMap = (d) =>
  d.page.evaluate(() =>
    window.__perfboard
      .parts()
      .flatMap((p) => p.pins.map((pin) => `${p.ref}.${pin.pin}@${pin.at}`))
      .sort()
  );

module.exports = { LEFT_TO_ROUTE, blinker, blinkerProject, keycaps, placements, placeNext, pinAt, pinMap, NO_PARTS };
