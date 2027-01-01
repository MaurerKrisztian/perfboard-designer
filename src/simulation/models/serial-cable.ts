import {serialLine} from "./buses";
import type {ModuleWork} from "./module-work";
import {readable} from "./radios";

// A board that fills an RS-232 cable (a MAX3232 behind a DB9 socket): whatever a program writes goes out over
// the cable, and what comes back over it goes to the program. What's at the other end isn't in the circuit, so
// it's chosen here. The bare chip, whose ±5 V are all there, is in drivers.ts.

const SPEEDS = [1200, 2400, 4800, 9600, 19200, 38400, 57600, 115200];
const COMPUTER = 1, JOINED = 2;
// How much of what came last it tells of.
const SHOWN = 24;

export const serialCable: ModuleWork = (chip, pin) => {
  const {b} = chip;
  const memory = chip.remember({cable: {last: [] as number[]}});
  let end = b.control({id: "cable", kind: "switch", label: "On its cable", value: COMPUTER, positions: ["Nothing", "Computer", "Pins 2 and 3 joined"]}, value => {
    end = value;
    memory.cable.last = [];
    line.holds(end !== JOINED);
    chip.follow();
  });
  let speed = b.control({
    id: "baud", kind: "switch", label: "The computer's speed", value: SPEEDS.indexOf(9600), positions: SPEEDS.map(String), only: {id: "cable", at: [COMPUTER]},
  }, value => { speed = value; });
  const computer = b.talk({who: "Computer", hint: "Write from the computer"}, bytes => { if (end === COMPUTER && chip.powered) line.send(bytes); });
  const line = serialLine(chip, {rx: pin("TXD"), tx: pin("RXD")}, () => SPEEDS[speed], byte => {
    if (end !== COMPUTER) return;
    const {cable} = memory;
    cable.last = [...cable.last, byte].slice(-SHOWN);
    computer.add([byte], b.circuit.time);
  });
  line.holds(end !== JOINED);
  // With its pins joined what goes out comes straight back, whatever the speed it's said at.
  const told = chip.input(pin("TXD")), back = chip.output(pin("RXD"), {ohms: 100, amps: 0.02});
  chip.works(() => back.drive(end === JOINED ? told.high : undefined));
  return () => {
    const {last} = memory.cable;
    if (!end) return "nothing is on its cable";
    if (end === JOINED) return "its cable's pins 2 and 3 are joined: what goes out comes straight back";
    if (!last.length) return undefined;
    const ends = [...last];
    while (ends.length > 1 && [10, 13].includes(ends[ends.length - 1])) ends.pop();
    const said = ends.slice(Math.max(ends.lastIndexOf(10), ends.lastIndexOf(13)) + 1);
    return `sent ${readable(said)} over its cable`;
  };
};
