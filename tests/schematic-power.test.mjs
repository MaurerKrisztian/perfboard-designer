import assert from "node:assert/strict";
import {after, test} from "node:test";
import {createServer} from "vite";

// What a schematic's power ports and grounds bring to the board and the breadboard: the connections,
// never a part. Only a power source drawn as a symbol is there to place.

const vite = await createServer({configFile: false, server: {middlewareMode: true, hmr: false}, optimizeDeps: {disabled: true}});
after(() => vite.close());
const load = name => vite.ssrLoadModule(`/src/project-file/${name}.ts`);
const {emptyBreadboard, layoutProject} = await load("layouts");
const {breadboardBoard, breadboardHole} = await load("breadboard");
const {computeNets} = await load("nets");
const {ratsnest} = await load("ratsnest");
const {partsToPlace, placedIds, validateRequirements} = await load("requirements");
const {autoroute, withAdditions} = await load("autoroute/autoroute");
const {emptySchematic} = await load("schematic/schematic-file");
const {symbolPins} = await load("schematic/schematic-symbols");
const {withSchematic} = await load("schematic/schematic-project");
const {IC_DEFINITIONS} = await vite.ssrLoadModule("/src/parts/ic-definitions.ts");

const BUILDS = ["board", "breadboard"];
const resistor = {kind: "standard-component", definitionId: "resistor", value: "470"};
const led = {kind: "standard-component", definitionId: "led", color: "red"};
const battery = {kind: "advanced-component", definitionId: "battery-9v"};

// A symbol with a label on the end of each pin that has one: [kind, name], by pin number.
const LABELS = {VCC: "power", GND: "ground"};
function project(...parts) {
  const schematic = emptySchematic();
  parts.forEach(([ref, part, names], i) => {
    const symbol = {id: ref.toLowerCase(), ref, part, at: [10 + i * 20, 10], rotation: 0};
    schematic.symbols.push(symbol);
    for (const {pin, at} of symbolPins(symbol)) {
      const name = names[pin - 1];
      if (name) schematic.labels.push({kind: LABELS[name] ?? "net", name, at, rotation: 0});
    }
  });
  return withSchematic({
    version: 16, board: {type: "perfboard", cols: 24, rows: 18}, breadboard: emptyBreadboard("half"),
    pads: [], wires: [], placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: [], customIcs: [],
  }, schematic);
}
// Two LEDs, each with its resistor, between the ports: two pins on VCC and two on GND.
const LEDS = [["R1", resistor, ["VCC", "LED1"]], ["D1", led, ["GND", "LED1"]], ["R2", resistor, ["VCC", "LED2"]], ["D2", led, ["GND", "LED2"]]];
const BATTERY = ["BT1", battery, ["VCC", "GND"]];

const waiting = (circuit, build) => {
  const layout = layoutProject(circuit, build);
  return partsToPlace(layout.requirements, placedIds(layout)).map(part => part.ref).sort();
};
// The four parts on a build by hand, no two in one strip, so nothing is joined but by wires.
function placed(circuit, build) {
  const layout = layoutProject(circuit, build);
  const at = (from, to) => ({from, to});
  const entry = (ref, definitionId, place, more) => ({instanceId: ref.toLowerCase(), ref, definitionId, ...place, ...more});
  return {...layout, placedStandardComponents: [
    entry("R1", "resistor", at([4, 5], [8, 5]), {value: "470"}), entry("D1", "led", at([12, 5], [10, 5]), {color: "red"}),
    entry("R2", "resistor", at([16, 5], [20, 5]), {value: "470"}), entry("D2", "led", at([23, 5], [21, 5]), {color: "red"}),
  ]};
}
// The names of the required nets the ratsnest still draws dashed lines for.
const dashed = layout => [...new Set(ratsnest(layout).map(line => layout.requirements.nets.find(net => net.id === line.net).name))].sort();
const wired = layout => {
  const {wires, cuts} = autoroute(layout, {effort: "fast"});
  return withAdditions(layout, wires, cuts);
};

test("Power and ground symbols add no part to place on either build", () => {
  const circuit = project(...LEDS);
  assert.deepEqual(circuit.schematic.labels.filter(label => label.kind !== "net").map(label => label.name).sort(), ["GND", "GND", "VCC", "VCC"]);
  for (const build of BUILDS) assert.deepEqual(waiting(circuit, build), ["D1", "D2", "R1", "R2"], build);
});

test("The pins on VCC and GND show dashed lines until they're joined, and Autoroute joins them", () => {
  const circuit = project(...LEDS);
  for (const build of BUILDS) {
    const layout = placed(circuit, build);
    assert.deepEqual(dashed(layout), ["GND", "LED1", "LED2", "VCC"], build);
    const done = wired(layout);
    assert.deepEqual(dashed(done), [], build);
    assert.equal(validateRequirements(done, computeNets(done).nets).status, "match", build);
  }
});

// Which rails (+ or −) of the breadboard a pin is joined to.
function railsOf(layout, pin) {
  const net = computeNets(layout).nets.find(({pins}) => pins.some(({ref, pin: number}) => `${ref}.${number}` === pin));
  return [...new Set(net.holes.map(at => breadboardHole(layout.board, at)).filter(hole => hole?.kind === "rail").map(hole => hole.rail.sign))];
}

test("With a battery or a chip on it, Autoroute takes VCC along a + rail and GND along a − rail", () => {
  const withBattery = placed(project(...LEDS, BATTERY), "breadboard");
  withBattery.board = breadboardBoard("half", 8);
  withBattery.placedAdvancedComponents = [{instanceId: "bt1", ref: "BT1", definitionId: "battery-9v", at: [-3, 0], rotation: 0, rows: 1, cols: 1}];
  const {name, widthPin, heightPin, pinDescription} = IC_DEFINITIONS.find(ic => ic.pinDescription[8] === "VCC" && ic.pinDescription[1] === "GND");
  const chip = {kind: "ic", name, widthPin, heightPin, pinDescription};
  const withChip = placed(project(...LEDS, ["U1", chip, {0: "GND", 7: "VCC"}]), "breadboard");
  // Turned, its rows of pins either side of the channel.
  withChip.placedIcs = [{instanceId: "u1", ref: "U1", name, widthPin: heightPin, heightPin: widthPin, rotation: 90, pinDescription, at: [26, 7]}];
  for (const layout of [withBattery, withChip]) {
    const done = wired(layout);
    assert.deepEqual(dashed(done), []);
    assert.deepEqual(validateRequirements(done, computeNets(done).nets).issues, []);
    assert.deepEqual(railsOf(done, "R1.1"), ["+"]);
    assert.deepEqual(railsOf(done, "D1.1"), ["-"]);
  }
});

// Autoroute tells a supply by its pins, not yet by the port's name, so with only resistors and LEDs
// on VCC and GND it joins them by jumpers and leaves the rails empty.
test("With only the ports to go by, Autoroute takes VCC and GND along the rails too", {todo: "a port's name doesn't make its net a supply in route-model.ts"}, () => {
  const done = wired(placed(project(...LEDS), "breadboard"));
  assert.deepEqual(railsOf(done, "R1.1"), ["+"]);
  assert.deepEqual(railsOf(done, "D1.1"), ["-"]);
});

test("A battery drawn on the schematic waits to be placed on both builds, each on its own", () => {
  const circuit = project(...LEDS, BATTERY);
  for (const build of BUILDS) assert.deepEqual(waiting(circuit, build), ["BT1", "D1", "D2", "R1", "R2"], build);
  const nets = new Map(circuit.requirements.nets.map(net => [net.name, net.pins.map(pin => `${pin.componentId}.${pin.pin}`).sort()]));
  assert.deepEqual(nets.get("VCC"), ["bt1.1", "r1.1", "r2.1"]);
  assert.deepEqual(nets.get("GND"), ["bt1.2", "d1.1", "d2.1"]);
  circuit.placedAdvancedComponents = [{instanceId: "bt1", ref: "BT1", definitionId: "battery-9v", at: [4, 4], rotation: 0, rows: 1, cols: 1}];
  assert.ok(!waiting(circuit, "board").includes("BT1"));
  assert.ok(waiting(circuit, "breadboard").includes("BT1"));
});

test("A port on one pin alone brings no connection: there's no second pin to join until a source is drawn", () => {
  const one = LEDS.slice(0, 2);
  const names = circuit => circuit.requirements.nets.map(net => net.name).sort();
  assert.deepEqual(names(project(...one)), ["LED1"]);
  assert.deepEqual(names(project(...one, BATTERY)), ["GND", "LED1", "VCC"]);
});
