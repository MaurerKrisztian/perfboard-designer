import type {PartBuilder, PartModel, PowerRole} from "./part-builder";
import {pinNamed} from "./part-builder";
import type {Terminal} from "../engine/circuit";

// What a person presses, slides and turns. Contacts that close or open at once: a real one bounces for
// a millisecond or two, which a counter counts, so there's a switch for that on a push button.

const CONTACT_AMPS = 0.5;
type Contact = ReturnType<PartBuilder["contact"]>;

function closes(b: PartBuilder, a: Terminal, c: Terminal, closed: boolean, amps = CONTACT_AMPS): Contact {
  const contact = b.contact(a, c, closed);
  // Two pieces of metal near each other, and a spark across them at some hundreds of volts.
  b.stray(a, c, 5e-12);
  b.limit("current", amps, volts => Math.abs(contact.amps(volts)));
  return contact;
}

// A press that isn't clean: closed, open, closed again, for a millisecond or so.
const BOUNCES = [0.00012, 0.0003, 0.00055, 0.0009];

function button(b: PartBuilder, a: Terminal, c: Terminal) {
  let presses = 0;
  let bounces = false;
  const press = (value: number) => {
    const down = !!value;
    const count = ++presses;
    contact.set(down);
    // Letting go is clean enough.
    if (!bounces || !down) return;
    BOUNCES.forEach((after, i) => b.circuit.after(after, () => {
      if (count === presses) contact.set(i % 2 === 1);
    }));
  };
  const down = b.control({id: "press", kind: "button", label: "Press", value: 0}, press);
  bounces = !!b.control({id: "bounce", kind: "switch", label: "Contact bounce", value: 0, positions: ["Off", "On"], fine: true}, value => { bounces = !!value; });
  const contact = closes(b, a, c, !!down, 0.05);
  b.status(() => contact.closed ? "pressed" : "open");
}

// Its two pairs of legs are each joined inside.
function button4(b: PartBuilder) {
  b.contact(b.pin(1), b.pin(2), true);
  b.contact(b.pin(3), b.pin(4), true);
  button(b, b.pin(1), b.pin(3));
}

/** A switch with several positions: in each, the pairs of pins that are joined. */
function positions(b: PartBuilder, label: string, names: string[], joined: [number, number][][], amps?: number, start = 0) {
  const pairs = joined.flat().filter(([a, c], i, all) => all.findIndex(([x, y]) => x === a && y === c) === i);
  const closedAt = (position: number, [a, c]: [number, number]) => joined[position].some(([x, y]) => x === a && y === c);
  const set = (position: number) => {
    // What it leaves opens before what it goes to closes.
    for (const [pair, contact] of contacts) if (!closedAt(position, pair)) contact.set(false);
    for (const [pair, contact] of contacts) if (closedAt(position, pair)) contact.set(true);
  };
  const at = b.control({id: "position", kind: "switch", label, value: start, positions: names}, set);
  const contacts = pairs.map((pair): [[number, number], Contact] => [pair, closes(b, b.pin(pair[0]), b.pin(pair[1]), closedAt(at, pair), amps)]);
}

const changeover = (label: string): PartModel => ({
  build: b => positions(b, label, ["1", "3"], [[[1, 2]], [[2, 3]]], 3),
  power: () => ({passes: [[1, 2], [3, 2]]}),
});

const twoPole = (label: string, names: string[]): PartModel => ({
  build: b => positions(b, label, names, [[[1, 2], [4, 5]], [[2, 3], [5, 6]]], 3),
  power: () => ({passes: [[1, 2], [3, 2], [4, 5], [6, 5]]}),
});

const button2: PartModel = {build: b => button(b, b.pin(1), b.pin(2)), power: () => ({passes: [[1, 2]]})};
const push4: PartModel = {build: button4, power: () => ({passes: [[1, 2], [3, 4], [1, 3]]})};

// Its slides are in two rows: a slide's two pins face each other.
function dipSwitch(b: PartBuilder) {
  const count = b.part.pins.length / 2;
  for (let slide = 1; slide <= count; slide++) {
    const label = `Slide ${slide}`;
    const set = (value: number) => contact.set(!!value);
    const on = b.control({id: `slide${slide}`, kind: "switch", label, value: 0, positions: ["Off", "On"]}, set);
    const contact = closes(b, b.pin(slide), b.pin(2 * count + 1 - slide), !!on, 0.1);
  }
}

// Its tags come first, a pole after another, then each pole's common.
const rotary = (poles: number, ways: number): PartModel => ({
  build: b => positions(b, "Position", Array.from({length: ways}, (_, i) => `${i + 1}`), Array.from({length: ways}, (_, way) =>
    Array.from({length: poles}, (_, pole): [number, number] => [poles * ways + pole + 1, pole * ways + way + 1])), 0.35),
});

// A key joins its row to its column.
const keypad = (keys: string[]): PartModel => ({
  build: b => keys.forEach((row, r) => [...row].forEach((key, c) => {
    const set = (value: number) => contact.set(!!value);
    const down = b.control({id: `key${key}`, kind: "button", label: key, value: 0, group: "Keys"}, set);
    const contact = b.contact(b.pin(pinNamed(b.part, `R${r + 1}`) ?? r + 1), b.pin(pinNamed(b.part, `C${c + 1}`) ?? 5 + c), !!down, 50);
  })),
});

// Turned a click, its two contacts close and open one after the other: which comes first says which way.
function encoder(b: PartBuilder) {
  const pin = (name: string, usual: number) => b.pin(pinNamed(b.part, name) ?? usual);
  const common = pin("C", 2);
  const a = b.contact(pin("A", 1), common, false, 1);
  const other = b.contact(pin("B", 3), common, false, 1);
  const memory = b.remember({clicks: 0});
  const QUARTER = 0.004;
  const turnTo = (value: number) => {
    const clicks = Math.round(value) - memory.clicks;
    memory.clicks += clicks;
    const [first, second] = clicks > 0 ? [a, other] : [other, a];
    for (let i = 0; i < Math.min(20, Math.abs(clicks)); i++) {
      [() => first.set(true), () => second.set(true), () => first.set(false), () => second.set(false)]
        .forEach((step, quarter) => b.circuit.after((i * 5 + quarter) * QUARTER, step));
    }
  };
  memory.clicks = Math.round(b.control({id: "turn", kind: "slider", label: "Turn", value: memory.clicks, min: -100, max: 100, unit: "clicks"}, turnTo));
  button(b, pin("S1", 4), pin("S2", 5));
}

function footswitch(b: PartBuilder) {
  const poles = [0, 1, 2];
  positions(b, "Stomp", ["Up", "Down"], [poles.map((pole): [number, number] => [4 + pole, 1 + pole]), poles.map((pole): [number, number] => [4 + pole, 7 + pole])], 2);
}

const onOff: PowerRole = {passes: [[1, 2]]};

export const SWITCHES: Record<string, PartModel> = {
  "push-button": push4,
  "tactile-6x6": push4,
  "tactile-2pin-6mm": button2,
  "panel-button-red": button2,
  "panel-button-black": button2,
  // On, as a circuit with an off switch in its supply would do nothing at first.
  "reed-switch": {build: b => positions(b, "Magnet", ["Away", "Near"], [[], [[1, 2]]]), power: () => onOff},
  "limit-switch": {
    build: b => positions(b, "Lever", ["Released", "Pressed"], [[[1, 2]], [[1, 3]]]),
    power: () => ({passes: [[1, 2], [1, 3]]}),
  },
  "rocker-switch": {build: b => positions(b, "Switch", ["Off", "On"], [[], [[1, 2]]], 6, 1), power: () => onOff},
  "slide-switch": changeover("Slide"),
  "toggle-spdt": changeover("Lever"),
  "toggle-dpdt": twoPole("Lever", ["1", "3"]),
  "latching-switch": twoPole("Button", ["Out", "In"]),
  "footswitch-3pdt": {build: footswitch},
  "dip-switch-2": {build: dipSwitch},
  "dip-switch-4": {build: dipSwitch},
  "dip-switch-8": {build: dipSwitch},
  "rotary-switch-1p12t": rotary(1, 12),
  "rotary-switch-2p6t": rotary(2, 6),
  "rotary-switch-3p4t": rotary(3, 4),
  "rotary-switch-4p3t": rotary(4, 3),
  "keypad-4x4": keypad(["123A", "456B", "789C", "*0#D"]),
  "keypad-3x4": keypad(["123", "456", "789", "*0#"]),
  "rotary-encoder": {build: encoder},
};
