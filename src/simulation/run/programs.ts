import {mcuPinName, type Microcontroller, microcontrollerOf} from "../../parts/microcontrollers";
import type {Program} from "../../project-file/programs";
import {hertzOf} from "../models/values";
import type {SimNetlist, SimPart} from "../netlist/netlist";

// Which parts of a circuit take a program, and how fast each one's chip runs there: what a program has
// to be compiled for. The compiling is for others to do (src/arduino/); what comes of it goes back in as
// SimulationSettings' `programs`.

/** A dev board or a microcontroller in a circuit. */
export interface ProgrammablePart {
  // Its identity and its ref.
  part: string;
  ref: string;
  board: Microcontroller;
  // How fast its chip runs, in MHz.
  mhz: number;
  // The program the project has for it.
  program?: Program;
}

/** The parts of a project's circuit that take a program, in the circuit's order. */
export function programmableParts(netlist: SimNetlist, programs: ReadonlyMap<string, Program>): ProgrammablePart[] {
  return netlist.parts.flatMap((part): ProgrammablePart[] => {
    const board = microcontrollerOf(part);
    if (!board) return [];
    const program = programs.get(part.id);
    // A saved clock may belong to a previous board. Only offer clocks the board supports.
    const mhz = program?.clock && board.clocks.includes(program.clock) ? program.clock : clockOf(netlist, part, board);
    return [{part: part.id, ref: part.ref, board, mhz, ...(program ? {program} : {})}];
  });
}

const CRYSTALS = new Set(["crystal-hc49", "ceramic-resonator"]);

// A board runs as fast as it's made to, and so does a bare chip, but for one with a crystal between its
// two pins for that.
function clockOf({nets, parts}: SimNetlist, {pins}: SimPart, {clocks, crystal}: Microcontroller): number {
  const netAt = (name: string) => pins.find(({mark, label}) => mcuPinName(mark ?? label ?? "") === name)?.net;
  const [one, other] = crystal?.map(netAt) ?? [];
  if (one === undefined || other === undefined || one === other) return clocks[0];
  const found = nets[one].pins.map(([part]) => parts[part]).find(({definitionId, pins: ends}) => CRYSTALS.has(definitionId ?? "") && ends.some(({net}) => net === other));
  const mhz = found && (hertzOf(found.value) ?? 16e6) / 1e6;
  // One no chip runs by (a watch's 32.768 kHz) keeps the time beside the chip's own clock.
  return mhz && clocks.includes(mhz) ? mhz : clocks[0];
}
