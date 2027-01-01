import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {after, test} from "node:test";
import {createServer} from "vite";

const vite = await createServer({configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true}});
after(() => vite.close());
const {
  readNetlist, matchParts, partChoices, customSuggestion, matchingFootprintPicks, rememberedPicks, importRequirements,
} = await vite.ssrLoadModule("/src/integrations/index.ts");
const {readProjectFile} = await vite.ssrLoadModule("/src/project-file/read-project-file.ts");

const radio = {
  id: "radio", name: "Core1262-HF", cols: 7, rows: 8, refPrefix: "U", color: "#123456",
  pins: Array.from({length: 16}, (_, i) => ({at: i < 8 ? [0, i] : [6, 15 - i], label: `IO${i + 1}`})),
};
const library = {customParts: [radio], customIcs: []};
function board(custom) {
  return readProjectFile({
    version: 14, board: {type: "perfboard", cols: 30, rows: 30},
    placedAdvancedComponents: custom ? [{
      ref: "U1", instanceId: "placed-radio", definitionId: "custom", custom, at: [12, 12], rotation: 90,
    }] : [],
  }).project;
}

// Fourteen nets, two unused pads. Pin labels deliberately disagree with the footprint numbers.
const read = readNetlist(`(export (version E)
  (components (comp (ref U1) (value SX1262) (footprint RF:Core1262-HF))
              (comp (ref J1) (value Connector) (footprint Connector:PinHeader_1x14)))
  (nets ${radio.pins.map((_, i) => `(net (name Signal${i + 1})
    (node (ref U1) (pin ${i + 1}) (pinfunction IO${16 - i}))
    ${i < 14 ? `(node (ref J1) (pin ${i + 1}))` : ""})`).join("")}))`, "radio.net");

function checkRadio(result) {
  assert.deepEqual(result.lost, []);
  const {components, nets, unused} = result.requirements;
  const [u, j] = components;
  assert.equal(components.length, 2);
  assert.equal(u.ref, "U1");
  assert.equal(result.padMaps.get("U1").component.id, u.id);
  assert.deepEqual(result.padMaps.get("U1").map, Object.fromEntries(radio.pins.map((_, i) => [i + 1, i + 1])));
  assert.deepEqual(u.part.custom, radio);
  assert.deepEqual(u.pins, radio.pins.map(({label}, i) => ({pin: i + 1, label})));
  assert.equal(nets.length, 14);
  for (const [i, net] of nets.entries()) {
    assert.equal(net.name, `Signal${i + 1}`);
    assert.deepEqual(net.pins, [{componentId: u.id, pin: i + 1}, {componentId: j.id, pin: i + 1}]);
  }
  assert.deepEqual(unused, [15, 16].map(pin => ({componentId: u.id, pin})));
}

test("A saved module can replace a guessed DIP and survives a project round trip", () => {
  const project = board();
  const parts = matchParts(read, project, library);
  assert.equal(parts[0].suggested.part.kind, "ic");
  const pick = partChoices(parts[0]).find(choice => choice.part?.custom?.id === radio.id);
  assert.ok(pick);
  const result = importRequirements(read, parts, {U1: pick}, project);
  assert.equal(result.toPlace, 2);
  checkRadio(result);
  assert.deepEqual(readProjectFile({...project, version: 14, requirements: result.requirements}).project.requirements, result.requirements);
});

test("Only a unique saved match gets a shortcut, and it never replaces the initial pick", () => {
  const other = {...radio, id: "other", name: "Breakout"};
  const match = (...customParts) => matchParts(read, board(), {customParts, customIcs: []})[0];
  const part = match(other, {...radio, name: "Core 1262 HF"});
  assert.deepEqual(customSuggestion(part), {choice: part.customChoices[1], byName: true});
  assert.equal(part.suggested.part.kind, "ic");
  const single = match(other);
  assert.deepEqual(customSuggestion(single), {choice: single.customChoices[0], byName: false});
  assert.equal(customSuggestion({...single, sure: true}), undefined);
  assert.equal(customSuggestion(match(other, {...other, id: "alt"})), undefined);
  assert.equal(customSuggestion(match(radio, {...radio, id: "alt"})), undefined);
  assert.equal(customSuggestion(matchParts(read, board(radio), library)[0]), undefined);
});

test("Applying a footprint choice preserves existing picks, placed modules and each ref's pad map", () => {
  const file = readNetlist(`(export (components
    ${[1,2,3,4,5,6].map(i => `(comp (ref U${i}) (footprint ${i === 4 ? "Other" : "RF"}:Radio))`).join("")})
    (nets (net (name SIG) ${[1,2,3,4,5,6].map(i => `(node (ref U${i}) (pin ${i === 6 ? 17 : i}))`).join("")})))`);
  const project = board(radio);
  const parts = matchParts(file, project, library);
  const picks = {U2: parts[1].customChoices[0], U3: partChoices(parts[2]).find(c => c.key === "skip")};
  const others = matchingFootprintPicks(parts, parts[1], picks);
  assert.deepEqual(others, {U5: parts[4].customChoices[0]});
  assert.deepEqual(others.U5.pads, {5: 5});
  const preview = importRequirements(file, parts, {...picks, ...others}, project);
  assert.equal(preview.padMaps.get("U5").map["5"], 5);
  assert.equal(preview.padMaps.get("U2").map["2"], 2);
  assert.deepEqual(preview.leftOut, ["U3"]);
});

test("An already placed module with the same ref keeps its identity and orientation without a library", () => {
  const project = board(radio);
  const parts = matchParts(read, project);
  assert.equal(parts[0].suggested.key, "board");
  const result = importRequirements(read, parts, {}, project);
  assert.equal(result.onBoard, 1);
  assert.equal(result.toPlace, 1);
  assert.equal(result.requirements.components[0].id, "placed-radio");
  assert.equal(result.requirements.components[0].part.rotation, 90);
  checkRadio(result);
});

test("Only a compatible current library entry is remembered, and a placed module takes priority", () => {
  const parts = matchParts(read, board(), library);
  const pick = parts[0].customChoices[0];
  const remembered = new Map([["RF:Core1262-HF", pick.key]]);
  assert.deepEqual(rememberedPicks(parts, remembered), {U1: pick});
  assert.deepEqual(rememberedPicks(parts, new Map([["Other:Core1262-HF", pick.key]])), {});
  assert.deepEqual(rememberedPicks(matchParts(read, board()), remembered), {});
  assert.deepEqual(rememberedPicks(matchParts(read, board(radio), library), remembered), {});
  const smaller = {...radio, pins: radio.pins.slice(0, 15)};
  const changed = matchParts(read, board(smaller), {customParts: [smaller], customIcs: []});
  assert.deepEqual(rememberedPicks(changed, remembered), {});
  assert.equal(changed[0].onBoard, undefined);
});

test("Spare pins allow explicit reuse. Missing or duplicate pad numbers cannot silently lose nets", () => {
  const project = board(radio);
  function partial(pad) {
    return readNetlist(`(export (components (comp (ref U1) (value SX1262)))
      (nets (net (node (ref U1) (pin 1))) (net (node (ref U1) (pin ${pad})))))`);
  }
  const sparse = partial(16);
  const parts = matchParts(sparse, project, library);
  assert.notEqual(parts[0].suggested.key, "board");
  const reuse = partChoices(parts[0]).find(choice => choice.key === "board");
  assert.ok(reuse);
  const result = importRequirements(sparse, parts, {U1: reuse}, project);
  assert.deepEqual(result.requirements.unused.map(pin => pin.pin), [1, 16]);
  for (const pad of ["17", "01", "A"]) {
    const [part] = matchParts(partial(pad), project, library);
    assert.equal(part.onBoard, undefined);
    assert.deepEqual(part.customChoices, []);
  }
});

test("Custom dev boards retain dimensions, pin names and datasheet, separate from same-named modules", () => {
  const chip = {name: radio.name, widthPin: 8, heightPin: 8, pinDescription: {1: "IN"}, category: "modules.custom", datasheet: "https://example.org/radio"};
  const project = board();
  const parts = matchParts(read, project, {...library, customIcs: [{id: 42, ...chip}]});
  const options = partChoices(parts[0]).filter(choice => choice.group === "custom");
  assert.equal(options.length, 2);
  assert.notEqual(options[0].key, options[1].key);
  const pick = options.find(choice => choice.part.kind === "ic");
  const result = importRequirements(read, parts, {U1: pick}, project);
  assert.deepEqual(result.requirements.components[0].part, {kind: "ic", ...chip});
  assert.deepEqual(result.lost, []);
});

test("Both layouts share one component identity on import, including parts only on the breadboard", () => {
  const project = board();
  project.breadboard = {...board(radio), board: {type: "breadboard", size: "half"}};
  for (const twins of [false, true]) {
    if (twins) project.placedAdvancedComponents = board(radio).placedAdvancedComponents;
    const parts = matchParts(read, project, library);
    assert.equal(parts[0].suggested.key, "board");
    const result = importRequirements(read, parts, {}, project);
    assert.equal(result.requirements.components[0].id, "placed-radio");
    checkRadio(result);
  }
});

test("Replacing an incompatible U1 does not take U2's ref", () => {
  const file = readNetlist(`(export (components (comp (ref U1)) (comp (ref U2)))
    (nets (net (node (ref U1) (pin 17)) (node (ref U2) (pin 1)))))`);
  const project = board(radio);
  const parts = matchParts(file, project);
  const {requirements} = importRequirements(file, parts, {}, project);
  assert.deepEqual(requirements.components.map(c => c.ref), ["U3", "U2", "U1"]);
});

test("No-connect nodes never join a net and repeated unused pins survive a reload", () => {
  const file = readNetlist(`(export (components (comp (ref R1)) (comp (ref R2)) (comp (ref R3)))
    (nets (net (node (ref R1) (pin 1)) (node (ref R2) (pin 1) (pintype passive+no_connect)) (node (ref R3) (pin 1)))
          (net (node (ref R1) (pin 2))) (net (node (ref R1) (pin 2)))))`);
  const project = board();
  const {requirements} = importRequirements(file, matchParts(file, project), {}, project);
  const [a, b, c] = requirements.components;
  assert.deepEqual(requirements.nets[0].pins, [{componentId: a.id, pin: 1}, {componentId: c.id, pin: 1}]);
  assert.deepEqual(requirements.unused, [{componentId: b.id, pin: 1}, {componentId: a.id, pin: 2}]);
  assert.deepEqual(readProjectFile({...project, version: 14, requirements}).project.requirements, requirements);
});

test("The KiCad blinker imports all nets, with LED, diode and capacitor polarity intact", () => {
  const netlist = readNetlist(readFileSync(new URL("../examples/kicad/555-blinker/555-blinker.net", import.meta.url), "utf8"));
  const project = board();
  const result = importRequirements(netlist, matchParts(netlist, project, library), {}, project);
  assert.equal(result.toPlace, 11);
  assert.equal(result.nets, 8);
  assert.deepEqual(result.lost, []);
  const {components, nets} = result.requirements;
  const labels = name => nets.find(net => net.name === name).pins.map(({componentId, pin}) => {
    const part = components.find(c => c.id === componentId);
    return `${part.ref}.${part.pins[pin - 1].label ?? pin}`;
  }).sort();
  assert.deepEqual(labels("GND"), ["C1.-", "C2.2", "C3.-", "C4.2", "D1.K", "J1.2", "U1.GND"]);
  assert.deepEqual(labels("VCC"), ["C3.+", "C4.1", "D2.K", "R1.1", "U1.RESET", "U1.VCC"]);
  assert.deepEqual(labels("VIN"), ["D2.A", "J1.1"]);
});

test("Reimporting a turned 2×3 header keeps its pads on the same physical pins", () => {
  const file = readNetlist(`(export (components (comp (ref J1) (footprint Connector:PinHeader_2x03_P2.54mm_Vertical)))
    (nets ${[1,2,3,4,5,6].map(pin => `(net (node (ref J1) (pin ${pin})))`).join("")}))`);
  const project = board();
  project.placedAdvancedComponents.push({
    ref: "J1", instanceId: "header", definitionId: "header-pins", at: [1, 1], rotation: 0, rows: 2, cols: 3,
  });
  const result = importRequirements(file, matchParts(file, project), {}, project);
  assert.equal(result.onBoard, 1);
  assert.deepEqual(result.requirements.unused.map(p => p.pin), [1, 4, 2, 5, 3, 6]);
});

test("Mixed numeric and named module pads use distinct pins, even with repeated signal names", () => {
  const custom = {id: "odd", name: "Breakout", rows: 3, cols: 3, pins: [
    {at: [2, 0], label: "GND"}, {at: [0, 2], label: "A1"}, {at: [1, 0], label: "GND"},
  ]};
  const file = readNetlist(`(export (components (comp (ref U1)))
    (nets (net (node (ref U1) (pin 3) (pinfunction GND))) (net (node (ref U1) (pin A1) (pinfunction IN)))
          (net (node (ref U1) (pin 1) (pinfunction GND)))))`);
  const project = board(custom);
  const parts = matchParts(file, project, {customParts: [custom], customIcs: []});
  assert.equal(parts[0].suggested.key, "board");
  assert.deepEqual(parts[0].customChoices[0].pads, {"1": 1, "3": 3, A1: 2});
  const result = importRequirements(file, parts, {}, project);
  assert.deepEqual(result.requirements.unused.map(p => p.pin), [3, 2, 1]);
});

test("Invalid and unsupported files are rejected and oversized header guesses stay loadable", () => {
  assert.throws(() => readNetlist("(kicad_sch (version 1))", "file.net"), /Export/);
  assert.throws(() => readNetlist("<?xml version='1.0'?>", "file.net"), /XML/);
  assert.throws(() => readNetlist("(export (components"), /brackets/);
  const file = readNetlist(`(export (components (comp (ref J1) (footprint Connector:PinHeader_1x101_P2.54mm)))
    (nets (net (node (ref J1) (pin 1))) (net (node (ref J1) (pin 101)))))`);
  const project = board();
  const parts = matchParts(file, project);
  assert.equal(parts[0].sure, false);
  assert.equal(parts[0].suggested.key, "row");
  const {requirements} = importRequirements(file, parts, {}, project);
  assert.deepEqual(readProjectFile({...project, version: 14, requirements}).project.requirements, requirements);
});
