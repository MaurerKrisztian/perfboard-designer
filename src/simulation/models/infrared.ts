import type {Circuit, Terminal} from "../engine/circuit";
import {Pull} from "../engine/devices";
import {type PartBuilder, type PartModel, pinsBy} from "./part-builder";

// Infrared light from one part to another. A receiver answers to a remote, whose keys are pressed by hand,
// and to the infrared LEDs of the same circuit, which are taken to shine at it: whatever comes on and off
// at the rate it's made for (38 kHz) pulls its output low for as long.

type Hears = (on: boolean) => void;
const receivers = new WeakMap<Circuit, Hears[]>();
const receiversOf = (circuit: Circuit): Hears[] => {
  const found = receivers.get(circuit) ?? [];
  receivers.set(circuit, found);
  return found;
};

/** Has every receiver see an infrared LED, which shines while it has more than `least` across it, in V. */
export function shinesInfrared(b: PartBuilder, anode: Terminal, cathode: Terminal, least: number) {
  const all = receiversOf(b.circuit);
  b.watch(volts => volts[anode.node] - volts[cathode.node] - least, on => { for (const hears of all) hears(on); });
}

// --- What a remote sends ---

// What most small remotes send (NEC's code), as the receiver gives it: low while it hears the remote's
// 38 kHz, in s, low and high in turn. A long start, then 32 bits by how long it's high after each short
// low: the remote's address and the key's number, each again the other way up. While the key is held,
// a short frame every 108 ms says so.
const BIT = 562.5e-6;
const NEC_EVERY = 0.108;
const nec = (address: number, key: number) => [
  9e-3, 4.5e-3,
  ...[address, ~address & 255, key, ~key & 255].flatMap(byte => Array.from({length: 8}, (_, i) => [BIT, (byte >> i) & 1 ? 3 * BIT : BIT]).flat()),
  BIT,
];
const NEC_AGAIN = [9e-3, 2.25e-3, BIT];

// The remote most kits come with: its keys as they lie, three in a row, and each one's number. Its address is 0.
const ADDRESS = 0;
const KEYS: [string, number][] = [
  ["CH−", 0x45], ["CH", 0x46], ["CH+", 0x47], ["⏮", 0x44], ["⏭", 0x40], ["⏯", 0x43], ["−", 0x07], ["+", 0x15], ["EQ", 0x09],
  ["0", 0x16], ["100+", 0x19], ["200+", 0x0d], ["1", 0x0c], ["2", 0x18], ["3", 0x5e], ["4", 0x08], ["5", 0x1c], ["6", 0x5a], ["7", 0x42], ["8", 0x52], ["9", 0x4a],
];
const inHex = (value: number) => `0x${value.toString(16).toUpperCase().padStart(2, "0")}`;

// --- The receiver ---

const PINS: Record<"vdd" | "data" | "gnd", [number, string]> = {vdd: [3, "VS"], data: [1, "OUT"], gnd: [2, "GND"]};
// How many times in a row it has to see it before it's sure, how far off its rate those may be together, and
// how many it misses before it's over.
const SURE = 6, OFF_BY = 0.1, MISSED = 6.5;
// "TSOP38238", "VS1838B", "TSOP4856": the last number but its letters is its rate, in kHz.
const rateOf = (value = "") => (Number(/(30|33|36|38|40|56)[A-Z]*$/i.exec(value.trim())?.[1]) || 38) * 1e3;

export const irReceiver: PartModel = {
  build(b) {
    if (!b.wired) return b.status(() => "not wired to anything");
    const {circuit} = b;
    const at = pinsBy(b.part, PINS);
    const vs = b.pin(at.vdd), out = b.pin(at.data), gnd = b.pin(at.gnd);
    const supply = b.supply(vs, gnd, {least: 2.7, most: 5.5});
    b.resistor(vs, gnd, 5 / 0.4e-3);
    b.resistor(out, vs, 30e3);
    b.stray(out, gnd, 20e-12);
    const low = b.device(new Pull(out, gnd, 200, 0.01, 0, false));
    let remote = false, light = false;
    const show = () => low.turn((remote || light) && supply.powered);

    // Low and high in turn, for as long as a frame says.
    const play = (frame: number[], i = 0) => {
      remote = i < frame.length && i % 2 === 0;
      show();
      if (i < frame.length) circuit.after(frame[i], () => play(frame, i + 1));
    };
    let held: number | undefined, pressed: number | undefined, sending = false;
    const send = () => {
      sending = pressed !== undefined || held !== undefined;
      if (!sending) return;
      play(pressed === undefined ? NEC_AGAIN : nec(ADDRESS, KEYS[pressed][1]));
      pressed = undefined;
      circuit.after(NEC_EVERY, send);
    };
    let said = "";
    KEYS.forEach(([label, code], i) => {
      const press = (value: number) => {
        if (!value) {
          if (held === i) held = undefined;
          return;
        }
        held = pressed = i;
        said = `the remote's key ${label}: address ${inHex(ADDRESS)}, command ${inHex(code)}`;
        if (!sending) send();
      };
      // Keep the original remote control id for the command it has always sent.
      const id = code === 0x45 ? "remote" : `key-${code}`;
      press(b.control({id, kind: "button", label, value: 0}, press));
    });

    // An LED of the circuit that comes on again and again, at its rate.
    const hertz = rateOf(b.part.value);
    let times: number[] = [];
    const over = () => {
      const until = times[times.length - 1] + MISSED / hertz;
      if (circuit.time < until - 1e-9) return circuit.at(until, over);
      light = false;
      show();
    };
    receiversOf(circuit).push(on => {
      if (!on) return;
      const {time} = circuit;
      times = times.length && time - times[times.length - 1] > 2 / hertz ? [time] : [...times.slice(-SURE), time];
      const cycles = (time - times[0]) * hertz;
      if (light || times.length <= SURE || Math.abs(cycles / SURE - 1) > OFF_BY) return;
      light = true;
      said = "an infrared LED of this circuit";
      show();
      circuit.at(time + MISSED / hertz, over);
    });
    b.status(() => !supply.powered ? "no supply" : sending || light ? `hears ${said}` : said ? `OUT rests high. Heard last: ${said}` : "OUT rests high: hears nothing");
  },
  power: part => {
    const at = pinsBy(part, PINS);
    return {takes: [{plus: at.vdd, minus: at.gnd, volts: 5, least: 2.7, most: 5.5}]};
  },
};
