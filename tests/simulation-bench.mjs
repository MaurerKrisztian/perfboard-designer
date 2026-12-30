import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {after} from "node:test";
import {createServer} from "vite";

// What the simulator's tests share: the editor's own TypeScript, loaded as it is, and a circuit from
// words, so that a test reads as someone would tell it:
//
//   on(9, {R1: "resistor 1k", D1: "led red"}, {"+9V": "J1.1 R1.1", A: "R1.2 D1.A", GND: "D1.K J1.2"})
//
// Parts are ids of the catalog, with a value or a colour after them; nets are the pins on them, by
// number or by name. It goes through a schematic, as the editor saves one, and the simulator reads that
// like any other. Nothing here looks at the clock: a test counts the circuit's own time and the steps
// it took, which are the same on every machine.

export const vite = await createServer({configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true}});
after(() => vite.close());
export const load = name => vite.ssrLoadModule(`/src/${name}.ts`);

const {getAdvancedComponentDefinition} = await load("parts/advanced-component-definitions");
const {getComponentDefinition} = await load("parts/component-definitions");
const {shapedPartSpec} = await load("parts/custom-parts");
const {getIcDefinition} = await load("parts/ic-definitions");
const {railSide} = await load("project-file/rails");
const {readProjectFile} = await load("project-file/read-project-file");
const {symbolPins} = await load("project-file/schematic/schematic-symbols");
export const {explain, isWiredAlike, Simulation, simulationNetlist, simulationSources} = await load("simulation/index");

/** A chip the catalog hasn't got, by its type, its pins only numbered. */
export const chip = (name, pins = 14) => ({chip: name, pins});
/** A package of the catalog that someone named after another part. */
export const renamed = (shape, name) => ({shape, name});

const LED_COLOURS = {red: "#ef4444", green: "#22c55e", blue: "#3b82f6", yellow: "#eab308", white: "#f8fafc"};

// What a schematic's symbol says to place for it.
function planOf(spec) {
  if (spec.chip) return {kind: "ic", name: spec.chip, widthPin: 4, heightPin: spec.pins / 2, pinDescription: {}, category: "ics.custom"};
  if (spec.shape) {
    const shape = getAdvancedComponentDefinition(spec.shape);
    return {kind: "advanced-component", definitionId: "custom", custom: shapedPartSpec(shape, {name: spec.name, labels: shape.pinLabels ?? []})};
  }
  const [definitionId, ...rest] = spec.split(" ");
  const value = rest.join(" ") || undefined;
  const ic = getIcDefinition(definitionId);
  if (ic) return {kind: "ic", name: ic.name, widthPin: ic.widthPin, heightPin: ic.heightPin, pinDescription: ic.pinDescription, category: ic.category};
  const standard = getComponentDefinition(definitionId);
  if (standard?.led) return {kind: "standard-component", definitionId, color: LED_COLOURS[value ?? "red"]};
  assert.ok(standard ?? getAdvancedComponentDefinition(definitionId), `no part ${definitionId}`);
  return {kind: standard ? "standard-component" : "advanced-component", definitionId, ...(value ? {value} : {})};
}

/** A project whose schematic is that circuit. A net called "+9V" or "GND" is a power port of that name. */
export function circuit(parts, nets) {
  const symbols = Object.entries(parts).map(([ref, spec], i) => ({id: `id-${ref}`, ref, part: planOf(spec), at: [100 * (i + 1), 100], rotation: 0}));
  const labels = Object.entries(nets).flatMap(([name, pins]) => pins.trim().split(/\s+/).map(text => {
    const [ref, wanted] = text.split(/\.(.*)/);
    const symbol = symbols.find(item => item.ref === ref);
    assert.ok(symbol, `no part ${ref}`);
    const all = symbolPins(symbol);
    const pin = all.find(item => `${item.pin}` === wanted) ?? all.find(item => item.name?.toUpperCase() === wanted.toUpperCase());
    assert.ok(pin, `${ref} has no pin ${wanted}`);
    const side = railSide(name);
    return {kind: side === "ground" ? "ground" : side ? "power" : "net", name, at: pin.at, rotation: 0};
  }));
  return {
    version: 15, board: {type: "perfboard", cols: 5, rows: 5}, pads: [], wires: [], placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: [], customIcs: [],
    schematic: {symbols, wires: [], labels, noConnects: [], texts: []},
  };
}

/** A circuit from words, running. `settings` as the simulator takes them, but for `programs`: what the
 *  compiler made for its microcontrollers, by their refs. */
export class Bench {
  constructor(parts, nets, {programs = {}, ...settings} = {}, before = undefined) {
    this.parts = parts;
    this.nets = nets;
    this.settings = {...settings, programs};
    const byPart = Object.fromEntries(Object.entries(programs).map(([ref, made]) => [`id-${ref}`, made]));
    this.sim = new Simulation(circuit(parts, nets), "schematic", {...settings, programs: byPart}, before);
    // What each program wrote that hasn't been asked for, by its part.
    this.sent = new Map();
  }

  /** This circuit with other parts or nets, going on from where it is, as when a project is edited
   *  while it runs. */
  changed(parts, nets) {
    const settings = {...this.settings, controls: this.sim.controlSettings()};
    return new Bench({...this.parts, ...parts}, {...this.nets, ...nets}, settings, this.sim.memory());
  }

  /** Lets it run for that many seconds of its own time. */
  run(seconds) {
    this.sim.advance(seconds);
    // It never had to guess, in any test.
    assert.equal(this.sim.effort.troubles, 0, "it couldn't work out a step");
    return this;
  }

  part(ref) {
    return this.sim.circuit.parts.findIndex(item => item.ref === ref);
  }

  /** A net's place in the circuit's list, by the name it was given. */
  net(name) {
    const [ref, wanted] = this.nets[name].trim().split(/\s+/)[0].split(/\.(.*)/);
    const {pins} = this.sim.circuit.parts[this.part(ref)];
    const named = pins.find(({label, mark}) => [label, mark].some(text => text?.toUpperCase() === wanted.toUpperCase()));
    return (pins.find(({pin}) => `${pin}` === wanted) ?? named).net;
  }

  /** A net's voltage now. */
  volts(name) {
    return this.sim.voltsAt(this.net(name));
  }

  /** The current into a part's pin, on average since the last frame. */
  amps(ref, pin, frame = this.sim.frame()) {
    const {pins, amps} = this.sim.circuit.parts[this.part(ref)];
    return frame.amps[amps[pins.findIndex(item => item.pin === pin)]];
  }

  /** Works a part's control: a button, a knob. */
  set(ref, id, value) {
    const part = this.part(ref);
    const index = this.sim.circuit.controls.findIndex(item => item.part === part && item.id === id);
    assert.ok(index >= 0, `${ref} has no control ${id}`);
    this.sim.setControl(index, value);
    return this;
  }

  /** Presses a button for a moment. */
  press(ref, seconds = 0.01) {
    return this.set(ref, "press", 1).run(seconds).set(ref, "press", 0).run(seconds);
  }

  status(ref) {
    return this.sim.statuses()[this.part(ref)];
  }

  /** What a part's display shows, a line of text for each row of its dots: "#" for one that's lit. */
  screen(ref, frame = this.sim.frame()) {
    const {screens} = this.sim.circuit;
    const index = screens.findIndex(({part}) => part === this.part(ref));
    const {columns, rows} = screens[index];
    const {dots} = frame.screens[index];
    return Array.from({length: rows}, (_, row) => Array.from(dots.subarray(row * columns, (row + 1) * columns), dot => dot > 127 ? "#" : ".").join(""));
  }

  /** What a part's program wrote to the serial monitor since this was last asked. */
  serial(ref) {
    for (const {part, sent} of this.sim.takeSerial()) this.sent.set(part, [...(this.sent.get(part) ?? []), ...sent.flatMap(({bytes}) => bytes)]);
    const part = this.part(ref);
    const text = new TextDecoder().decode(Uint8Array.from(this.sent.get(part) ?? []));
    this.sent.delete(part);
    return text;
  }

  /** How many times a second a net goes up and down, over that many seconds from now. */
  hertz(name, seconds) {
    this.sim.frame();
    return this.run(seconds).sim.frame().hertz[this.net(name)];
  }

  /** What there is to say about it. */
  notices(frame = this.sim.frame()) {
    return explain(this.sim.circuit, frame);
  }

  /** The same by level and kind alone: "error short". */
  kinds() {
    return this.notices().map(({level, kind}) => `${level} ${kind}`);
  }
}

/** A circuit fed by a screw terminal, J1: its pin 1 is + and its pin 2 is 0 V. */
export function on(volts, parts, nets, settings = {}, before = undefined) {
  return new Bench({J1: "screw-terminal-2", ...parts}, nets, {...settings, added: [{plus: ["id-J1", 1], minus: ["id-J1", 2], volts}, ...(settings.added ?? [])]}, before);
}

/** One fed with as much below 0 V as above, as an op amp's is: J1's pins are +, 0 V and −. */
export function split(volts, parts, nets, settings = {}) {
  const added = [[1, 2], [2, 3]].map(([plus, minus]) => ({plus: ["id-J1", plus], minus: ["id-J1", minus], volts}));
  return new Bench({J1: "screw-terminal-3", ...parts}, nets, {...settings, added: [...added, ...(settings.added ?? [])]});
}

/** A signal generator between two pins ("R1.1"), to add to a circuit. */
export function signal(plus, minus, shape, hertz, volts, middle = 0) {
  const [a, b] = [plus, minus].map(text => [`id-${text.split(".")[0]}`, Number(text.split(".")[1])]);
  return {plus: a, minus: b, volts: middle, wave: {shape, hertz, volts}};
}

/** Holds a number to what it should be, to within a share of it (a fiftieth unless it says). */
export function near(got, wanted, within = 0.02, what = "it") {
  assert.ok(Math.abs(got - wanted) <= Math.abs(wanted) * within, `${what} is ${got}, not ${wanted} to within ${within * 100} %`);
}

export function between(got, least, most, what = "it") {
  assert.ok(got >= least && got <= most, `${what} is ${got}, not ${least} to ${most}`);
}

/** One of the repo's example projects, as the editor reads it. */
export const example = (name, directory = new URL("../examples/", import.meta.url)) => readProjectFile(JSON.parse(readFileSync(new URL(`${name}.json`, directory), "utf8"))).project;
