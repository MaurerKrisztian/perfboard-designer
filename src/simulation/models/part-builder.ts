import type {Firmware} from "../../emulator";
import type {Capacitor, Care, Circuit, Conductance, Inductor, Terminal, Watch} from "../engine/circuit";
import type {Device} from "../engine/devices";
import type {SimPart, SimPin} from "../netlist/netlist";
import {type NoFirmware, type ProgramMemory, RunningProgram} from "./programs";
import {SerialText} from "./serial-text";

// What a part's model is written with. A model (models/*.ts) says what a part is made of, as the
// elements of the engine between its pins, and what there is to see and do on it: a light, a knob, a
// speed, the most it can take. It's handed a PartBuilder for its part and adds all of that to it,
// once, when a simulation starts; after that the engine runs the elements, and the simulation
// (src/simulation/run/) reads the rest.
//
//   resistor: {build: b => { b.resistor(b.pin(1), b.pin(2), ohmsOf(b.part)); }}
//
// A model knows only its own part: never the board, the nets, or what else is on them.

// --- What a model tells about its part ---

/** Something to work on a part while the circuit runs: a button, a knob, how bright it is on a light
 *  sensor. Its value is a number, so it can be kept, sent and written down. */
export interface SimControl {
  // Which one it is on its part: "press", "wiper".
  id: string;
  // "button": 1 while it's held, 0 when it isn't. "switch": the number of one of `positions`.
  // "slider": anything from `min` to `max`.
  kind: "button" | "switch" | "slider";
  label: string;
  value: number;
  positions?: string[];
  min?: number;
  max?: number;
  unit?: string;
  // Its slider goes up in equal ratios, not equal amounts: a light level, a frequency.
  log?: boolean;
  // Where it belongs with others of its part: a dev board's many pins.
  group?: string;
  // A finer point of it, that most never touch: a push button's contacts bouncing.
  fine?: boolean;
  // It only matters while the part's control `id` is at one of these places: how bright a pin set to
  // PWM is.
  only?: {id: string; at: number[]};
}

/** A light on a part: an LED, a segment of a digit. */
export interface SimLight {
  id: string;
  color: string;
  // The current it's as bright as it's meant to be at, in A.
  nominal: number;
}

/** Something that moves or sounds: a motor's turns a second, a servo's angle in degrees, a relay's
 *  contact (0 or 1), what moves a speaker's cone. */
export interface SimAction {
  id: string;
  kind: "spin" | "angle" | "contact" | "sound";
  // A sound: how much of what's read is as loud as it goes, and the pitch it makes itself, in Hz, if
  // it has one (an active buzzer), whatever the circuit does.
  full?: number;
  tone?: number;
}

/** A picture a part shows, dot by dot: a display's glass. */
export interface SimScreen {
  id: string;
  columns: number;
  rows: number;
  // The one of its lights that shines through it, without which it's dark.
  behind?: string;
}

/** What a screen shows: how strongly each of its dots does, from 0 to 255, row by row from the top left. */
export interface ScreenPicture {
  dots: Uint8Array;
}

/** The most a part takes of something. */
export interface SimLimit {
  // "reverse": a voltage the wrong way round. "input": how far a chip's input is above its supply.
  // "blown": what a fuse blew at.
  kind: "current" | "power" | "output-power" | "voltage" | "reverse" | "input" | "blown";
  most: number;
  // What it's measured across or through, when that isn't the whole part: "its output", "pin 3".
  where?: string;
  // How long it takes to matter, in s: heat builds up over a second, a voltage does it at once.
  over: number;
  // It's an LED's current, which a resistor in series keeps down.
  led?: boolean;
}

type Read = (volts: Float64Array) => number;

/** A part as built: everything its model said about it. */
/** Someone at the other end of a part that sends through the air: a phone. What comes to them can be read,
 *  and what they write goes back. */
export interface SimTalk {
  // Who that is: "Phone".
  who: string;
  // What there is to write to them, where that's asked for: "Write from the phone".
  hint: string;
}

export interface BuiltPart {
  readonly part: SimPart;
  // Its pins' numbers in the circuit's count of pins, as `part.pins` lists them.
  readonly pins: number[];
  readonly controls: {spec: SimControl; set(value: number): void}[];
  readonly lights: {spec: SimLight; amps: Read}[];
  readonly actions: {spec: SimAction; read: Read}[];
  readonly screens: {spec: SimScreen; read(volts: Float64Array): ScreenPicture}[];
  readonly limits: {spec: SimLimit; read: Read}[];
  // The supplies it runs from, and whether each is enough for it to work.
  readonly supplies: SimSupplied[];
  // The numbers of its pins that only listen: on a net of nothing else, they say nothing for sure.
  readonly inputs: number[];
  // What it's doing, in a word or two: "high", "saturated", "counting: 3".
  status?: (volts: Float64Array) => string;
  // What was taken for granted about it: "is taken as a 1N4148, as it has no type".
  readonly assumptions: string[];
  // Which of those says what its controls are for: "runs no program here: set its pins by hand…".
  byHand?: string;
  // What it remembers from one moment to the next, to carry on with after the board is changed.
  readonly capacitors: Capacitor[];
  readonly inductors: Inductor[];
  memory: unknown;
  // The program that runs in it.
  program?: RunningProgram;
  talk?: {spec: SimTalk; text: SerialText; type(bytes: Iterable<number>): void};
  // What's on those of its pins that nothing is wired to, where it says.
  readonly bare: BarePin[];
}

/** A pin nothing is wired to. Nobody else has to know what's on it, so it isn't worked out with the
 *  circuit: its part only says it, for whoever looks at that pin. */
export interface BarePin {
  readonly pin: number;
  // Its voltage now.
  read: Read;
  /** Told each time it has changed all at once. */
  changed?: (time: number) => void;
}

/** A supply a part needs, between two of its pins. */
export interface SimSupplied {
  readonly least: number;
  readonly most: number;
  read: Read;
  powered: boolean;
}

/** What a part remembered in a simulation before this one. */
export interface PartMemory {
  capacitors: number[];
  inductors: number[];
  memory: unknown;
  program?: ProgramMemory;
}

/** Something that supplies the circuit, across two pins of its part. */
export interface PowerSource {
  plus: number;
  minus: number;
  kind: "battery" | "ac-dc" | "jack" | "usb";
  // What it is, in a sentence: "a 9 V battery".
  what: string;
  volts: number;
  // The resistance it has inside, the most it gives at all, and the most it should for long.
  ohms: number;
  amps: number;
  fair?: number;
  // Only when nothing else supplies the part: a dev board's USB cable.
  spare?: boolean;
}

// How a part takes part in supplying the circuit: what tells a battery's clip from any other
// connector, and a rail that's fed through a diode or a regulator from one that needs a supply.
export interface PowerRole {
  // It's a supply itself, or what one plugs into.
  source?: PowerSource;
  // It gives these pins a supply when it has one itself: a regulator's output, a dev board's 3V3.
  gives?: {pin: number; volts: number}[];
  // Pins a supply gets through between, from the first to the second and, but for "one-way", back.
  passes?: [number, number, "one-way"?][];
  // It works one way round only: current goes in at the first of these pins and out at the second.
  oneWay?: [number, number][];
  // Leads to elsewhere: a connector, whose pins may be where a supply comes in.
  connector?: boolean;
  // It runs from a supply across these pins: usually this many volts, and no more than `most`.
  takes?: {plus: number; minus: number; volts: number; most: number; least?: number}[];
}

/** How a kind of part behaves. */
export interface PartModel {
  build(b: PartBuilder): void;
  power?(part: SimPart): PowerRole;
}

// --- What a model is written with ---

const CLOSED_OHMS = 0.03;

export class PartBuilder {
  readonly built: BuiltPart;
  private readonly terminals = new Map<number, Terminal>();
  private spreads = 0;

  constructor(
    readonly part: SimPart, readonly circuit: Circuit,
    // The circuit's node of each of the part's pins.
    nodes: number[],
    // The numbers of its pins that anything else is joined to.
    private readonly joined: ReadonlySet<number>,
    private readonly settings: Record<string, number> = {},
    private readonly before?: PartMemory,
    /** What was made of its program, or why it isn't running; nothing for a part without one. */
    readonly firmware?: Firmware | NoFirmware,
  ) {
    const pins = part.pins.map((pin, i) => {
      const index = circuit.addPin();
      this.terminals.set(pin.pin, {node: nodes[i], pin: index});
      return index;
    });
    this.built = {
      part, pins, controls: [], lights: [], actions: [], screens: [], limits: [], supplies: [], inputs: [], assumptions: [], capacitors: [], inductors: [], memory: undefined, bare: [],
    };
  }

  // --- Pins and nodes ---

  /** What every voltage is measured from. */
  readonly reference: Terminal = {node: 0, pin: -1};

  /** Its pin of that number; a node of its own for one the part hasn't got. */
  pin(number: number): Terminal {
    let terminal = this.terminals.get(number);
    if (!terminal) this.terminals.set(number, terminal = this.inside());
    return terminal;
  }

  /** Whether anything else is on one of these pins: what's between pins nothing is joined to needn't
   *  be worked out (three of a chip's four amplifiers, most of a dev board's pins). */
  used(...numbers: number[]): boolean {
    return numbers.some(number => this.joined.has(number));
  }

  /** Whether anything is joined to it at all: a part only laid beside a circuit has no part in it. */
  get wired(): boolean {
    return this.joined.size > 0;
  }

  /** Pins that are one piece of copper inside it, as a board's several GND pins are. */
  together(...numbers: number[]): Terminal {
    const [first, ...others] = numbers.map(number => this.pin(number));
    for (const other of others) this.contact(first, other, true, 0.005);
    return first;
  }

  /** A node inside the part. */
  inside(): Terminal {
    return {node: this.circuit.addNode(), pin: -1};
  }

  /** The same node as a pin's, for what mustn't count towards its current. */
  at(terminal: Terminal): Terminal {
    return {node: terminal.node, pin: -1};
  }

  // --- Elements ---

  resistor(a: Terminal, b: Terminal, ohms: number): Conductance {
    return this.circuit.conductance(a, b, 1 / Math.max(ohms, 1e-3));
  }

  /** A supply with a resistance inside: `plus` is `volts` above `minus`. */
  source(plus: Terminal, minus: Terminal, volts: number, ohms: number): Conductance {
    return this.circuit.conductance(plus, minus, 1 / ohms, volts);
  }

  /** A capacitor with its series resistance, which carries on from the voltage it had. `care`: "fair"
   *  for one inside an amplifier. */
  capacitor(a: Terminal, b: Terminal, farads: number, ohms = 0, care: Care = "close"): Capacitor {
    const {capacitors} = this.built;
    const item = this.circuit.capacitor(a, b, farads, ohms, this.before?.capacitors[capacitors.length] ?? 0, care);
    capacitors.push(item);
    return item;
  }

  /** The small capacitance a pin or a junction has, there so what's fast takes a moment. */
  stray(a: Terminal, b: Terminal, farads: number): Capacitor {
    return this.circuit.capacitor(a, b, farads, 0, 0, "minor");
  }

  /** A coil with its winding's resistance, which carries on from the current it had. What its core
   *  loses is a resistance beside it, too high to matter but to what would ring for ever. */
  inductor(a: Terminal, b: Terminal, henries: number, ohms = 0): Inductor {
    const {inductors} = this.built;
    this.resistor(a, b, Math.sqrt(henries / 1e-12));
    const item = this.circuit.inductor(a, b, henries, ohms, this.before?.inductors[inductors.length] ?? 0);
    inductors.push(item);
    return item;
  }

  device<T extends Device>(device: T): T {
    return this.circuit.device(device);
  }

  /** Two pieces of metal that touch or don't: a switch's, a relay's. */
  contact(a: Terminal, b: Terminal, closed: boolean, ohms = CLOSED_OHMS): {closed: boolean; set(closed: boolean): void; amps: Read} {
    const item = this.circuit.conductance(a, b, closed ? 1 / ohms : 0);
    return {
      closed,
      set(next) {
        this.closed = next;
        item.set(next ? 1 / ohms : 0);
      },
      amps: volts => item.current(volts),
    };
  }

  /** The supply a chip runs from. `changed` is told once there's enough for it to work, and when
   *  there no longer is; it starts without. */
  supply(plus: Terminal, minus: Terminal, {least, most}: {least: number; most: number}, changed?: (powered: boolean) => void): SimSupplied {
    const read: Read = volts => volts[plus.node] - volts[minus.node];
    const supplied: SimSupplied = {least, most, read, powered: false};
    this.built.supplies.push(supplied);
    // One made for 4.5 V still runs a little below it.
    const enough = least * 0.85;
    this.circuit.watch({
      value: volts => read(volts) - enough, positive: false, slack: 0.02,
      changed: powered => {
        supplied.powered = powered;
        changed?.(powered);
      },
    });
    this.limit("voltage", most, read, {where: "its supply"});
    this.limit("reverse", 0.5, volts => -read(volts), {over: 0.01, where: "its supply"});
    return supplied;
  }

  /** A pin that only listens. */
  input(number: number): Terminal {
    this.built.inputs.push(number);
    return this.pin(number);
  }

  /** Says what's on a pin that nothing is wired to. */
  bare(pin: number, read: Read): BarePin {
    const item: BarePin = {pin, read};
    this.built.bare.push(item);
    return item;
  }

  /** Tells `changed` when what's read goes above nothing, or no longer is. It's read by voltages: a
   *  device's own current is only right where the solver stops, not where a program is. */
  watch(value: Read, changed: (positive: boolean) => void, slack = 1e-3): Watch {
    return this.circuit.watch({value, positive: false, slack, changed});
  }

  // --- What there is to see and do ---

  /** Something to work on it. Returns where it's at now; `set` is told each change. */
  control(spec: Omit<SimControl, "value"> & {value: number}, set: (value: number) => void): number {
    const value = settingFor(spec, this.settings[spec.id]);
    this.built.controls.push({spec: {...spec, value}, set});
    return value;
  }

  light(id: string, color: string, amps: Read, nominal = 0.02) {
    this.built.lights.push({spec: {id, color, nominal}, amps});
  }

  action(kind: Exclude<SimAction["kind"], "sound">, read: Read, id: string = kind) {
    this.built.actions.push({spec: {id, kind}, read});
  }

  /** What it sounds of: as loud as it goes when what's read swings by `full` either way, or for one
   *  that has a `tone` of its own, when it reads `full`. */
  sound(read: Read, spec: {full: number; tone?: number}) {
    this.built.actions.push({spec: {id: "sound", kind: "sound", ...spec}, read});
  }

  /** Someone it can be talked to by: `hears` gets what they write. Returns where what comes to them goes. */
  talk(spec: SimTalk, hears: (bytes: Iterable<number>) => void): SerialText {
    const text = new SerialText();
    this.built.talk = {spec, text, type: hears};
    return text;
  }

  /** A picture it shows. `behind`: the one of its lights that shines through it. */
  screen(id: string, columns: number, rows: number, read: (volts: Float64Array) => ScreenPicture, behind?: string) {
    this.built.screens.push({spec: {id, columns, rows, ...(behind ? {behind} : {})}, read});
  }

  limit(
    kind: SimLimit["kind"], most: number, read: Read,
    {over = kind === "power" || kind === "current" ? 0.5 : 0, where, led}: {over?: number; where?: string; led?: boolean} = {},
  ) {
    this.built.limits.push({spec: {kind, most, over, ...(where ? {where} : {}), ...(led ? {led} : {})}, read});
  }

  /** What it's doing, in a word or two. */
  status(read: (volts: Float64Array) => string) {
    this.built.status = read;
  }

  /** Says what was taken for granted about it, for a person to check: what comes after its name, "is
   *  taken as a red LED, as it has no colour". */
  assume(text: string) {
    this.built.assumptions.push(text);
  }

  /** Says what its controls are for, which someone new to it may not guess: it does nothing until
   *  they're set. Taken for granted too. */
  assumeByHand(text: string) {
    this.assume(text);
    this.built.byHand = text;
  }

  /** What it has to remember (a counter's count), as a plain object to change in place: what it was
   *  when the board was changed, else `initial`. */
  remember<T extends object>(initial: T): T {
    const kept = this.before?.memory;
    const memory = kept && typeof kept === "object" ? {...initial, ...kept} as T : initial;
    this.built.memory = memory;
    return memory;
  }

  /** Runs its program, if there's a machine for it, on the supply between these two. */
  program(rail: Terminal, ground: Terminal): RunningProgram | undefined {
    if (!this.firmware || typeof this.firmware === "string") return undefined;
    this.built.program = RunningProgram.start(this.firmware, this.circuit, {rail, ground}, this.before?.program);
    return this.built.program;
  }

  /** From -1 to 1, the same each time for this part: no two real parts are quite alike, and an
   *  oscillator only starts because its two halves aren't. */
  spread(): number {
    let hash = 2166136261 + this.spreads++;
    for (const char of this.part.id) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
    hash = Math.imul(hash ^ (hash >>> 15), 2246822507);
    return ((hash ^ (hash >>> 13)) >>> 0) / 0xffffffff * 2 - 1;
  }
}

/** A control's value as asked for, kept to what it can be; where it starts when nothing's asked. */
export function settingFor(spec: Omit<SimControl, "value"> & {value: number}, asked: number | undefined): number {
  if (asked === undefined || !Number.isFinite(asked)) return spec.value;
  if (spec.kind === "button") return asked ? 1 : 0;
  if (spec.kind === "switch") return Math.max(0, Math.min((spec.positions?.length ?? 1) - 1, Math.round(asked)));
  return Math.max(spec.min ?? 0, Math.min(spec.max ?? 1, asked));
}

// --- Pins by name ---

const clean = (name: string | undefined) => (name ?? "").trim().toUpperCase().replace(/[−–]/g, "-");

/** The number of a part's pin marked with one of these names, the first name it has. */
export function pinNamed(part: SimPart, ...names: string[]): number | undefined {
  for (const name of names) {
    const pin = part.pins.find(item => clean(item.mark) === clean(name)) ?? part.pins.find(item => clean(item.label) === clean(name));
    if (pin) return pin.pin;
  }
  return undefined;
}

/** Every pin of a part marked so. */
export function pinsNamed(part: SimPart, name: string): SimPin[] {
  return part.pins.filter(item => clean(item.mark) === clean(name));
}

/** Which of its pins that are one inside (its GND pins) to call it by: one that's wired, as far as
 *  the part alone can tell. */
export function mainOf(part: SimPart, numbers: number[]): number {
  const netOf = (number: number) => part.pins.find(item => item.pin === number)?.net ?? Infinity;
  const nets = numbers.map(netOf);
  // Two on one net are wired. Nets are in the order of the parts on them, so the first is likeliest.
  const shared = numbers.find((_, i) => nets.indexOf(nets[i]) !== nets.lastIndexOf(nets[i]));
  return shared ?? numbers.reduce((best, number) => netOf(number) < netOf(best) ? number : best);
}

/** Two-way ways through between pins that are one inside, for a part's PowerRole. */
export const joinedPins = (numbers: number[]): [number, number][] => numbers.slice(1).map(number => [numbers[0], number]);

/** Pins by their names, or by these numbers when the part hasn't those names (a chip whose pins
 *  aren't named, or are named in another language): all by name or all by number, never mixed. */
export function pinsBy<K extends string>(part: SimPart, wanted: Record<K, [number, ...string[]]>): Record<K, number> {
  const keys = Object.keys(wanted) as K[];
  const named = keys.map(key => {
    const [, ...names] = wanted[key];
    return pinNamed(part, ...names);
  });
  const all = named.every(pin => pin !== undefined) && new Set(named).size === keys.length;
  return Object.fromEntries(keys.map((key, i) => [key, all ? named[i] : wanted[key][0]])) as Record<K, number>;
}
