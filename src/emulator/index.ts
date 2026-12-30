import {AVR_CHIPS} from "./avr/chips";
import {AvrMachine} from "./avr/avr-machine";
import type {Firmware, Machine, MachineEvents} from "./machine";
import {RV32_CHIPS} from "./rv32/chips";
import {Rv32Machine} from "./rv32/rv32-machine";

// Microcontrollers that run the programs people write for them: src/simulation/ puts one behind the pins
// of a board or a chip in a circuit. Pure: it knows nothing of circuits, parts or pages, only programs,
// pins and time. Each processor is in a folder of its own.

export type {ByteCarrier, Firmware, Machine, MachineEvents, MachineNotice, MachineState, Network, NetworkAsk, NetworkEvent} from "./machine";
export {BETWEEN, type Drive, FLOATING, HIGH, LOW, type McuPin, PULLED_DOWN, PULLED_UP} from "./pin";
export {fromBase64, toBase64} from "./bytes";
export {AvrMachine} from "./avr/avr-machine";

/** Whether there's a machine here to run a program made for that chip. */
export const canRun = (target: string): boolean => target in AVR_CHIPS || target in RV32_CHIPS;

/** Starts a program: undefined for a chip there's no machine for. */
export function startMachine(firmware: Firmware, events?: MachineEvents): Machine | undefined {
  const {target} = firmware;
  return target in AVR_CHIPS ? new AvrMachine(firmware, events) : target in RV32_CHIPS ? new Rv32Machine(firmware, events) : undefined;
}
