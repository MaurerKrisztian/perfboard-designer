import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {after, test} from "node:test";
import {createServer} from "vite";
import {BOARDS, DRAWINGS, FRONTS, KICAD, MODULES, REPRESENTATIVE} from "./fixtures/footprints/references.mjs";

// Every fixed-pin part, chip and dev board held to what it really measures, in mm, in all four
// orientations: the numbers in fixtures/footprints/ come from KiCad's libraries and makers' drawings, not
// from the catalog. A part that's in none of the lists there fails, so a new one has to be looked up.

const vite = await createServer({configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true}});
after(() => vite.close());
const load = name => vite.ssrLoadModule(`/src/${name}.ts`);
const {ADVANCED_COMPONENT_DEFINITIONS} = await load("parts/advanced-component-definitions");
const {getIcDefinition, IC_DEFINITIONS} = await load("parts/ic-definitions");
const {advancedDefinitionFor, newFootprint} = await load("parts/custom-parts");
const {FOOTPRINT_CORRECTIONS} = await load("parts/footprint-corrections");
const {SMD_PACKAGES} = await load("parts/smd-packages");
const {HOLE_PITCH_MM} = await load("parts/pitch");
const {partPins} = await load("project-file/pin-positions");

const fixture = name => JSON.parse(readFileSync(new URL(`./fixtures/footprints/${name}.json`, import.meta.url), "utf8"));
const {footprints} = fixture("kicad");
const chips = fixture("chip-pins");
const definitions = new Map(ADVANCED_COMPONENT_DEFINITIONS.map(def => [def.id, def]));

// A lead goes in a hole this far off its own place without being bent.
const FITS = 0.4;
// An outline is right to this: makers' own tolerances and copies of a part differ by about as much.
const BODY = 1;
const ROTATIONS = [0, 90, 180, 270];

const mm = value => value * HOLE_PITCH_MM;
// A quarter turn clockwise as seen on the board, y down: written out here so the catalog's own isn't trusted.
const turn = (points, quarters) => quarters ? turn(points.map(([x, y]) => [-y, x]), quarters - 1) : points;
const boxOf = points => {
  const xs = points.map(([x]) => x), ys = points.map(([, y]) => y);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
const turnBox = ([left, top, right, bottom], quarters) => boxOf(turn([[left, top], [right, bottom]], quarters));
const middle = points => [0, 1].map(axis => points.reduce((sum, point) => sum + point[axis], 0) / points.length);
const EDGES = ["left", "top", "right", "bottom"];

// The part as the board has it: pins and body in mm, as every check and picture sees them.
function placed(id, rotation, footprint = newFootprint({definitionId: id})) {
  const [{pins, body}] = partPins({placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: [
    {ref: "X1", definitionId: id, at: [30, 30], rotation, rows: 1, cols: 1, ...footprint},
  ]});
  return {pins: pins.map(pin => pin.at.map(mm)), numbers: pins.map(pin => pin.pin), body: [body.left, body.top, body.right, body.bottom].map(mm)};
}

// Pins and body against the real ones, laid middle over middle as bent leads would be.
function check(id, {pins, body, size}, {formed = FITS, loose = BODY, open = []}, footprint) {
  for (const rotation of ROTATIONS) {
    const where = `${id} at ${rotation}°`;
    const ours = placed(id, rotation, footprint), real = turn(pins, rotation / 90);
    assert.equal(ours.pins.length, real.length, `${where}: pins`);
    assert.deepEqual(ours.numbers, real.map((_, i) => i + 1), where);
    const from = middle(ours.pins), to = middle(real);
    real.forEach(([x, y], i) => {
      const off = Math.hypot(ours.pins[i][0] - from[0] - x + to[0], ours.pins[i][1] - from[1] - y + to[1]);
      assert.ok(off <= formed, `${where}: pin ${i + 1} is ${off.toFixed(2)} mm from its hole`);
    });
    if (body) {
      const edges = turnBox(body, rotation / 90);
      const skipped = open.length ? turnBox(EDGES.map(edge => edge === open[0] ? 1000 * (edge === "left" || edge === "top" ? -1 : 1) : 0), rotation / 90) : [];
      EDGES.forEach((edge, i) => {
        if (Math.abs(skipped[i] ?? 0) === 1000) return;
        const off = Math.abs(ours.body[i] - from[i % 2] - edges[i] + to[i % 2]);
        assert.ok(off <= loose, `${where}: its ${edge} edge is ${off.toFixed(2)} mm out`);
      });
    }
    if (size) checkSize(where, ours.body, size, rotation, loose);
  }
}

// Which edge both + pads of a converter are along, its input at the left.
function plusEdge(id, footprint) {
  const {pins} = placed(id, 0, footprint);
  const at = name => pins[definitions.get(id).pinLabels.indexOf(name)];
  assert.ok(at("IN+")[0] < at("OUT+")[0] && at("IN+")[0] === at("IN-")[0] && at("OUT+")[0] === at("OUT-")[0], id);
  const edges = ["IN", "OUT"].map(end => at(`${end}+`)[1] < at(`${end}-`)[1] ? "top" : "bottom");
  assert.equal(edges[0], edges[1], id);
  return edges[0];
}

function checkSize(where, [left, top, right, bottom], [width, depth], rotation, loose) {
  const [across, along] = rotation % 180 ? [bottom - top, right - left] : [right - left, bottom - top];
  assert.ok(Math.abs(across - width) <= loose, `${where}: ${across.toFixed(1)} mm wide, not ${width}`);
  if (depth) assert.ok(Math.abs(along - depth) <= loose, `${where}: ${along.toFixed(1)} mm deep, not ${depth}`);
}

test("Every fixed-pin part is held to a source, or listed as one that can't be", () => {
  const lists = [KICAD, DRAWINGS, MODULES].flat().map(({id}) => id).concat(Object.values(REPRESENTATIVE).flat());
  assert.deepEqual([...lists].sort(), [...new Set(lists)].sort(), "listed twice");
  assert.deepEqual([...lists].sort(), [...definitions.keys()].filter(id => !NOT_PARTS.has(id)).sort());
  const ics = [...Object.keys(chips), ...GENERIC_CHIPS, ...BOARDS.map(({id}) => id)];
  assert.deepEqual([...ics].sort(), IC_DEFINITIONS.map(({id}) => id).sort());
});

// Screws and spacers, which have no pins to be wrong.
const NOT_PARTS = new Set([...definitions.values()].filter(def => def.id.includes("spacer")).map(({id}) => id));
// A plain package to name yourself.
const GENERIC_CHIPS = ["dip-14-logic", "dip-16-logic"];

test("What's bent or adapted to the grid says it's approximate, and only that", () => {
  const listed = [...KICAD, ...DRAWINGS, ...MODULES].filter(part => part.approximate).map(({id}) => id)
    .concat(REPRESENTATIVE["approximate, and says so in its name"]);
  const marked = [...definitions.values()].filter(def => def.approximateFootprint);
  assert.deepEqual(marked.map(({id}) => id).sort(), listed.sort());
  for (const {id, name} of marked) assert.match(name, /approximate/i, id);
});

test("Parts match KiCad's footprints, pin for pin, in all four orientations", () => {
  for (const part of KICAD) check(part.id, kicadPart(part), part);
});

function kicadPart({id, footprint, turns, pads}) {
  const {pads: real, body} = footprints[footprint];
  const order = pads ?? placed(id, 0).pins.map((_, i) => String(i + 1));
  const pins = order.map(pad => {
    const [name, nth = 0] = pad.split(":");
    assert.ok(real[name]?.[nth], `${id}: no pad ${pad}`);
    return real[name][nth];
  });
  return {pins: turn(pins, turns), body: body && turnBox(body, turns)};
}

test("Parts match their makers' drawings in all four orientations", () => {
  for (const {id, labels, pins, body, size, order, ...rest} of DRAWINGS) {
    if (labels) assert.deepEqual(definitions.get(id).pinLabels, labels, id);
    // Where the drawing only says where the holes are, whichever pin is in each: its names have their own test.
    const real = order === "any" ? nearestOrder(placed(id, 0).pins, pins) : pins;
    check(id, {pins: real, body, size}, rest);
  }
});

function nearestOrder(ours, real) {
  const from = boxOf(ours), to = boxOf(real);
  const at = ours.map(([x, y]) => real.reduce((best, pin) => {
    const off = ([a, b]) => Math.hypot(x - from[0] - a + to[0], y - from[1] - b + to[1]);
    return off(pin) < off(best) ? pin : best;
  }));
  assert.equal(new Set(at).size, real.length);
  return at;
}

test("Modules have their boards' real size and their headers' order in all four orientations", () => {
  for (const {id, labels, size, header, across, plus, loose = 2} of MODULES) {
    if (plus) assert.equal(plusEdge(id), plus, id);
    if (labels) assert.deepEqual(definitions.get(id).pinLabels, labels, id);
    for (const rotation of ROTATIONS) {
      const {pins, body} = placed(id, rotation), where = `${id} at ${rotation}°`;
      if (size) checkSize(where, body, size, rotation, loose);
      const box = boxOf(pins);
      assert.ok(box[0] >= body[0] - 0.1 && box[1] >= body[1] - 0.1 && box[2] <= body[2] + 0.1 && box[3] <= body[3] + 0.1, `${where}: pins off its board`);
      if (across) assert.ok(Math.abs((rotation % 180 ? box[3] - box[1] : box[2] - box[0]) - across) < 0.1, where);
      // Check every pin along the named edge, in order from left to right.
      if (header) {
        const [first, ...rest] = turn(pins, 4 - rotation / 90);
        const edge = turnBox(body, 4 - rotation / 90)[header === "top" ? 1 : 3];
        assert.ok(Math.abs(edge - first[1]) < 3, `${where}: its header's edge`);
        rest.forEach(([x, y], i) => assert.ok(Math.hypot(x - first[0] - (i + 1) * 2.54, y - first[1]) < 0.01, `${where}: pin ${i + 2}`));
      }
    }
  }
});

test("Converter headers have consecutive 2.54 mm holes and the correct top-view pin order", () => {
  for (const [ids, labels] of [
    [["r-78e3v3", "r-78e5v0", "r-78e12"], ["VIN", "GND", "VOUT"]],
    [["b0505s-1wr3", "b0512s-1wr3"], ["IN-", "IN+", "OUT-", "OUT+"]],
    [["pololu-d24v22f5"], ["PG", "EN", "VIN", "GND", "VOUT"]],
    [["pololu-s7v8f5"], ["VOUT", "GND", "VIN", "SHDN"]],
    [["pololu-u3v16f5"], ["VOUT", "GND", "VIN"]],
    [["mp2315-module"], ["EN", "IN+", "GND", "VO+"]],
  ]) {
    for (const id of ids) {
      assert.deepEqual(definitions.get(id).pinLabels, labels, id);
      check(id, {pins: labels.map((_, i) => [i * 2.54, 0])}, {formed: 0.001});
    }
  }
});

test("Current loop terminals follow the wiring drawings, top to bottom on each side", () => {
  for (const [id, left, right] of [
    ["ctvib01-module", ["VI+", "VI-"], ["VCC", "GND", "OUT"]],
    ["sen0262-module", ["I+", "I-"], ["GND", "VCC", "SIGNAL"]],
  ]) {
    const {pinLabels} = definitions.get(id);
    const {pins} = placed(id, 0);
    const columns = [...new Set(pins.map(([x]) => x))].sort((a, b) => a - b);
    assert.deepEqual(columns.map(x => pins.map(([col, y], i) => ({col, y, label: pinLabels[i]}))
      .filter(pin => pin.col === x).sort((a, b) => a.y - b.y).map(pin => pin.label)), [left, right], id);
  }
});

test("Converter wire legs use the nearest grid spans in all four rotations", () => {
  // Outer holes, one per terminal, from https://github.com/kotakomputer/MP1584EN/blob/master/SRT_MPT1584EN_Module.kicad_mod
  // MT3608 pad centres estimated from https://components101.com/sites/default/files/inline-images/MT3608-Step-Up-Power-Module-Dimensions.png
  // The others' the same way, off the photos beside each one's dimensions on its Components101 page (references.mjs).
  for (const [id, width, depth, plus = "bottom"] of [
    ["mp1584-module", 18.9, 13.4], ["mt3608-module", 31.3, 7.87417], ["mini360-module", 14.9, 8.87], ["xl4015-module", 49.9, 19.4, "top"], ["xl6009-module", 41.3, 16.9, "top"],
  ]) {
    const [x, y] = [width, depth].map(span => mm(Math.round(span / HOLE_PITCH_MM)));
    const minus = plus === "top" ? y : -y;
    check(id, {pins: [[0, 0], [0, minus], [x, 0], [x, minus]]}, {formed: 0.01});
  }
});

test("Every opening, socket and shaft faces out of the side it does on the real part", () => {
  const unsourced = new Set(Object.values(REPRESENTATIVE).flat());
  const ours = [...definitions.values()].filter(def => def.front && !unsourced.has(def.id)).map(def => [def.id, def.front.side]);
  assert.deepEqual(Object.fromEntries(ours), FRONTS);
});

test("Every chip has its KiCad symbol's pins, on a DIP 0.3 inch across, in all four orientations", () => {
  for (const [id, {symbol, pins}] of Object.entries(chips)) {
    const {name, category, widthPin, heightPin, pinDescription} = getIcDefinition(id);
    assert.ok(symbol, id);
    assert.deepEqual(Array.from({length: 2 * heightPin}, (_, i) => pinDescription[i + 1] ?? ""), pins.map(pin => pin.split(" = ").at(-1)), id);
    checkDualRow({id, name, category, widthPin, heightPin, pinDescription}, dipPads(pins.length), id);
  }
  for (const id of GENERIC_CHIPS) checkDualRow(getIcDefinition(id), dipPads(2 * getIcDefinition(id).heightPin), id);
});

// KiCad's DIP: pin 1 top left, down that side and back up the other.
function dipPads(count) {
  const {pads} = footprints[`Package_DIP.pretty/DIP-${count}_W7.62mm`];
  return Array.from({length: count}, (_, i) => pads[i + 1][0]);
}

test("Surface-mount packages are their real size, and reach both holes' pads", () => {
  assert.deepEqual(Object.keys(SMD_PACKAGES).sort(), ["1206", "sod-123"]);
  for (const [id, name] of [["1206", "Resistor_SMD.pretty/R_1206_3216Metric"], ["sod-123", "Diode_SMD.pretty/D_SOD-123"]]) {
    const {length, width, terminal, span} = SMD_PACKAGES[id], {body, pads} = footprints[name];
    // A chip is measured over its caps, which KiCad outlines; a diode over its leads, which end past the body.
    const real = id === "1206" ? body[2] - body[0] : 2 * pads[2][0][0] + terminal;
    assert.ok(Math.abs(length - real) <= 0.15, `${id}: ${length} mm long, not ${real}`);
    assert.ok(Math.abs(width - (body[3] - body[1])) <= 0.25, `${id}: width`);
    // Its ends lie inside the 1.9 mm or so of copper round each hole.
    assert.ok(Math.abs(length - terminal - mm(span)) / 2 < 0.5, `${id}: off its pads`);
  }
});

test("Dev boards' header rows are as far apart as the real ones', with the right pin at each corner", () => {
  for (const {id, across, side, corners, footprint, turns} of BOARDS) {
    const definition = getIcDefinition(id), {pinDescription} = definition;
    const at = [1, side, side + 1, 2 * side].map(pin => pinDescription[pin]);
    assert.deepEqual(at, corners, id);
    let pads = Array.from({length: 2 * side}, (_, i) => i < side ? [0, i * 2.54] : [across, (2 * side - 1 - i) * 2.54]);
    checkDualRow(definition, pads, id);
    if (!footprint) continue;
    const real = footprints[footprint].pads;
    pads = Array.from({length: 2 * side}, (_, i) => real[i + 1][0]);
    // Half round, KiCad's first pin is the one at the bottom right.
    if (turns === 2) pads = turn([...pads.slice(side), ...pads.slice(0, side)], 2);
    checkDualRow(definition, pads, `${id} (KiCad)`);
  }
});

function checkDualRow({name, category, widthPin, heightPin, pinDescription}, real, id) {
  for (const rotation of ROTATIONS) {
    const [{pins}] = partPins({placedStandardComponents: [], placedAdvancedComponents: [], placedIcs: [{
      ref: "U1", name, category, pinDescription, at: [30, 30], rotation,
      widthPin: rotation % 180 ? heightPin : widthPin, heightPin: rotation % 180 ? widthPin : heightPin,
    }]});
    const pads = turn(real, rotation / 90);
    assert.equal(pins.length, pads.length, id);
    pins.forEach(({pin, at}, i) => {
      assert.equal(pin, i + 1, id);
      const off = Math.hypot(...[0, 1].map(axis => mm(at[axis] - pins[0].at[axis]) - pads[i][axis] + pads[0][axis]));
      assert.ok(off <= 0.05, `${id} at ${rotation}°: pin ${pin} is ${off.toFixed(2)} mm out`);
    });
  }
}

test("Every footprint that was corrected really was wrong, and says where it's from", () => {
  for (const [id, {source, problem}] of Object.entries(FOOTPRINT_CORRECTIONS)) {
    assert.match(source.url, /^https:\/\//, id);
    assert.ok(source.title && problem, id);
    const kicad = KICAD.find(part => part.id === id), drawing = DRAWINGS.find(part => part.id === id);
    const {front} = advancedDefinitionFor({definitionId: id, at: [0, 0], rotation: 0});
    // Opening at the wrong end, its outline right.
    if (front && FRONTS[id] && front.side !== FRONTS[id]) continue;
    if (kicad) assert.throws(() => check(id, kicadPart(kicad), kicad, {}), assert.AssertionError, id);
    else if (drawing) assert.throws(() => check(id, drawing, drawing, {}), assert.AssertionError, id);
    else {
      const {size, header, plus, loose = 2} = MODULES.find(part => part.id === id);
      const old = placed(id, 0, {});
      if (plus && plusEdge(id, {}) !== plus) continue;
      // Its header along the wrong edge, else a board of the wrong size.
      if (header === "top" && Math.abs(old.body[1] - old.pins[0][1]) >= 3) continue;
      assert.throws(() => checkSize(id, old.body, size, 0, loose), assert.AssertionError, id);
    }
  }
});

test("A part in a file from before keeps the footprint it was laid out with", () => {
  for (const [id, {pins, body}] of Object.entries(fixture("before-corrections"))) {
    const now = placed(id, 0, {});
    assert.deepEqual(now.pins.map(pin => pin.map(value => Math.round(value / 2.54) - 30)), pins, id);
    body?.forEach((edge, i) => assert.ok(Math.abs(now.body[i] - mm(30) - edge) < 0.02, `${id}: ${EDGES[i]}`));
    if (!FOOTPRINT_CORRECTIONS[id]) assert.deepEqual(placed(id, 0), now, id);
  }
});
