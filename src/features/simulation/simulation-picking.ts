import type {AddedSupply, SignalWave, SimulationCircuit} from "../../simulation";
import {notifySimulation} from "./simulation-events";
import {changeAddedSupplies} from "./simulation-run";
import {addChannel, shownSide} from "./simulation-sides";
import {type SimulationPick, SimulationState} from "./simulation-state";

// Pointing at a place in the circuit: where the scope looks, and where a test signal or a supply goes in.
// The next click on a pin or a wire is for that (simulation-input.ts), and nothing else.

export function pickPin(pick: SimulationPick | undefined) {
  SimulationState.pick = pick;
  notifySimulation();
}

/** The next click puts the scope there. */
export function pickProbe() {
  pickPin({says: "Click a wire or a pin to put the scope on it", done: ({part, pin}) => addChannel({what: "volts", part, pin})});
}

/** A tone as a phone's headphone output gives, for an amplifier or a filter to work on. */
export const TEST_TONE: SignalWave = {shape: "sine", hertz: 440, volts: 0.1};
const TEST_SUPPLY = 5;

/** The next click is where a signal comes in, or a supply's +; its other end goes to 0 V. */
export function pickAddedSupply(wave?: SignalWave) {
  const says = wave ? "Click the wire or pin the signal goes in at" : "Click the wire or pin the supply's + goes to";
  pickPin({says, done: plus => addSupplyAt(plus, wave)});
}

export function addSupplyAt(plus: {part: string; pin: number}, wave?: SignalWave, below?: {part: string; pin: number}) {
  const circuit = shownSide()?.runner.circuit;
  const minus = below ?? (circuit && groundPin(circuit));
  const add = (other: {part: string; pin: number}) => changeAddedSupplies([
    ...(SimulationState.settings.added ?? []), {plus: [plus.part, plus.pin], minus: [other.part, other.pin], volts: wave ? 0 : TEST_SUPPLY, ...(wave ? {wave} : {})},
  ]);
  if (minus) add(minus);
  // Nothing says where 0 V is, so it's asked too.
  else pickPin({says: "Now click where its − goes: the circuit's 0 V", done: add});
}

export function changeAdded(index: number, change: Partial<AddedSupply> | undefined) {
  const added = SimulationState.settings.added ?? [];
  changeAddedSupplies(added.flatMap((item, i) => i !== index ? [item] : change ? [{...item, ...change}] : []));
}

function groundPin({ground, nets, parts}: SimulationCircuit): {part: string; pin: number} | undefined {
  const [part, pin] = (ground === undefined ? undefined : nets[ground].pins[0]) ?? [];
  return part === undefined || pin === undefined ? undefined : {part: parts[part].id, pin: parts[part].pins[pin].pin};
}

/** The jacks and connectors a signal comes in at: something plugged into them would drive the circuit,
 *  and nothing does. */
export function signalInlets(circuit: SimulationCircuit): {part: string; ref: string; pin: number; minus: number}[] {
  const {parts, ground, supplies} = circuit;
  if (ground === undefined) return [];
  const taken = new Set(supplies.flatMap(({plus, minus}) => [plus.net, minus.net]));
  return parts.flatMap(({id, ref, definitionId = "", pins}) => {
    if (!/jack|connector|terminal|header|jst|socket|input/i.test(definitionId) || /speaker|dc-jack|barrel/i.test(definitionId)) return [];
    const minus = pins.find(({net}) => net === ground);
    const signal = pins.find(({net, label, mark}) => net !== ground && !taken.has(net) && circuit.nets[net].pins.length > 1 && /^(in|input|sig|signal|audio|tip|l|left|line)\b/i.test(label ?? mark ?? circuit.nets[net].name ?? ""));
    return minus && signal ? [{part: id, ref, pin: signal.pin, minus: minus.pin}] : [];
  });
}
