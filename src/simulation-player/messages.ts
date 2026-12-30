import type {ProjectFile} from "../project-file/project-file";
import type {NetworkAsk, NetworkEvent, SerialOutput, SimulationCircuit, SimulationFrame, SimulationMemory, SimulationNotice, SimulationSettings, SimulationSource} from "../simulation";

// What the page asks of a running circuit and what it hears back: the circuit runs in a worker of its
// own (worker.ts), so the page stays quick however hard it is to work out. Parts, controls,
// supplies and what's recorded go by their ids, not by their places in the circuit's lists: it may be
// built again while a message is on its way.

/** Something to record: the voltage at a part's pin, above the circuit's 0 V or above another pin, or
 *  the current into it. */
export interface ProbeSpec {
  id: string;
  part: string;
  pin: number;
  what: "volts" | "amps";
  from?: {part: string; pin: number};
}

export type SimulationRequest =
  // Run this from here on. It carries on from the circuit before it, or from `before`: what each part
  // was charged to or had counted to. `fresh`: from nothing. `restart`: the parts whose programs start
  // again.
  | {type: "build"; build: number; project: ProjectFile; source: SimulationSource; settings: SimulationSettings; before?: SimulationMemory; fresh?: boolean; restart?: string[]}
  // Run on for so many seconds of the circuit's time, or as far as that gets in so many ms.
  | {type: "advance"; seconds: number; within: number}
  | {type: "control"; part: string; control: string; value: number}
  | {type: "supply"; supply: string; volts?: number; on?: boolean}
  // Something typed into the serial monitor of a part's program, or written at a part's other end.
  | {type: "type"; part: string; bytes: number[]}
  // Something done on the network of a part's program.
  | {type: "network"; part: string; ask: NetworkAsk}
  | {type: "probes"; probes: ProbeSpec[]}
  | {type: "memory"};

/** What there is to say about it, now and then: what each part is doing, what's wrong. */
export interface SimulationTold {
  statuses: (string | undefined)[];
  notices: SimulationNotice[];
}

/** What a probe saw since the last frame. */
export interface Recording {
  id: string;
  times: Float64Array;
  values: Float64Array;
}

/** What a part's program sent to its serial monitor since the last frame, or a part to its other end. */
export interface SerialNews {
  part: string;
  sent: SerialOutput[];
}

/** What a part's program did on its network since the last frame. */
export interface NetworkNews {
  part: string;
  events: NetworkEvent[];
}

export type SimulationReply =
  | {type: "built"; build: number; circuit: SimulationCircuit; frame: SimulationFrame; told: SimulationTold}
  | {type: "ran"; build: number; frame: SimulationFrame; recordings: Recording[]; serial: SerialNews[]; network: NetworkNews[]; told?: SimulationTold}
  | {type: "memory"; memory?: SimulationMemory}
  // It can't be built, or broke as it ran.
  | {type: "failed"; build: number; message: string};
