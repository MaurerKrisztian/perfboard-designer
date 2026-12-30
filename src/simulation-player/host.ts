import {explain, type Recorder, type Probe, Simulation, type SimulationNotice} from "../simulation";
import type {ProbeSpec, Recording, SimulationReply, SimulationRequest, SimulationTold} from "./messages";

// The other end of the simulator's messages: holds the running circuit and does what it's asked. The
// same in a worker, or on the page where there are none (runner.ts).

// How often there's something new to say of it, in ms, and how long what was wrong is still told: a
// blinking LED that takes too much doesn't take it all the time.
const TOLD_EVERY = 220;
const TOLD_FOR = 2600;
// What's only so while the power comes on isn't a mistake: it has to last this long to be told, in ms.
const PASSING: readonly SimulationNotice["kind"][] = ["low-supply"];
const LASTS = 400;
// Asking a clock costs something too: it's looked at every so many steps.
const STEPS_BETWEEN = 8;

/** What a clock where you are says, in seconds since 1970 as read off it. */
const onTheWall = () => Date.now() / 1000 - new Date().getTimezoneOffset() * 60;

export class SimulationHost {
  private simulation?: Simulation;
  private build = 0;
  private probes: ProbeSpec[] = [];
  private recorders: {id: string; recorder: Recorder}[] = [];
  private toldAt = -Infinity;
  // The most each limit came to since it was last told: a coil's kick is over within a frame.
  private strain?: Float64Array;
  private seen = new Map<string, {notice: SimulationNotice; since: number; at: number}>();

  /** `now`: a clock, in ms. */
  constructor(private readonly now: () => number = () => performance.now()) {}

  handle(request: SimulationRequest): SimulationReply | undefined {
    try {
      return this.answer(request);
    } catch (err) {
      this.simulation = undefined;
      this.recorders = [];
      return {type: "failed", build: this.build, message: err instanceof Error ? err.message : String(err)};
    }
  }

  private answer(request: SimulationRequest): SimulationReply | undefined {
    const {simulation} = this;
    switch (request.type) {
      case "build": {
        this.build = request.build;
        const before = request.fresh ? undefined : simulation?.memory() ?? request.before;
        for (const part of request.restart ?? []) {
          // Taken for another program, it begins again, with its chip's EEPROM as it was.
          const program = before?.parts[part]?.program;
          if (program) program.of = "";
        }
        this.simulation = undefined;
        const next = new Simulation(request.project, request.source, {began: onTheWall(), ...request.settings}, before);
        this.simulation = next;
        this.seen.clear();
        this.record();
        return {type: "built", build: request.build, circuit: next.circuit, frame: next.frame(), told: this.tell(next)};
      }
      case "advance": {
        if (!simulation) return undefined;
        const until = this.now() + request.within;
        let steps = 0;
        simulation.advance(request.seconds, () => ++steps % STEPS_BETWEEN === 0 && this.now() >= until);
        const told = this.now() - this.toldAt >= TOLD_EVERY;
        const frame = simulation.frame();
        this.strain = this.strain?.map((most, i) => Math.max(most, frame.strain[i])) ?? frame.strain.slice();
        return {
          type: "ran", build: this.build, frame, recordings: this.recorded(),
          serial: simulation.takeSerial().map(({part, sent}) => ({part: simulation.circuit.parts[part].id, sent})),
          network: simulation.takeNetwork().map(({part, events}) => ({part: simulation.circuit.parts[part].id, events})),
          ...(told ? {told: this.tell(simulation, {...frame, strain: this.strain})} : {}),
        };
      }
      case "control": {
        const {circuit} = simulation ?? {};
        const index = circuit?.controls.findIndex(({id, part}) => id === request.control && circuit.parts[part].id === request.part) ?? -1;
        if (index >= 0) simulation?.setControl(index, request.value);
        return undefined;
      }
      case "supply": {
        const index = simulation?.circuit.supplies.findIndex(({id}) => id === request.supply) ?? -1;
        if (index >= 0) simulation?.setSupply(index, request);
        return undefined;
      }
      case "type":
        simulation?.type(simulation.circuit.parts.findIndex(({id}) => id === request.part), request.bytes);
        return undefined;
      case "network":
        simulation?.net(simulation.circuit.parts.findIndex(({id}) => id === request.part), request.ask);
        return undefined;
      case "probes":
        this.probes = request.probes;
        this.record();
        return undefined;
      case "memory":
        return {type: "memory", ...(simulation ? {memory: simulation.memory()} : {})};
    }
  }

  // --- Recording ---

  private record() {
    const {simulation} = this;
    if (!simulation) return;
    for (const {recorder} of this.recorders) simulation.stopRecording(recorder);
    this.recorders = this.probes.flatMap(spec => {
      const probe = probeFor(simulation, spec);
      return probe ? [{id: spec.id, recorder: simulation.record(probe)}] : [];
    });
  }

  private recorded(): Recording[] {
    return this.recorders.map(({id, recorder}) => {
      const {times, values} = recorder.take();
      return {id, times: Float64Array.from(times), values: Float64Array.from(values)};
    });
  }

  // --- What there is to say ---

  private tell(simulation: Simulation, frame = simulation.frame()): SimulationTold {
    const now = this.now();
    this.toldAt = now;
    this.strain = undefined;
    for (const notice of explain(simulation.circuit, frame)) {
      const key = noticeKey(notice);
      const before = this.seen.get(key);
      this.seen.set(key, {notice, at: now, since: before && now - before.at < 3 * TOLD_EVERY ? before.since : now});
    }
    for (const [key, {at}] of this.seen) if (now - at > TOLD_FOR) this.seen.delete(key);
    const level = {error: 0, warning: 1, note: 2};
    return {
      statuses: simulation.statuses(),
      notices: [...this.seen.values()].filter(({notice, since, at}) => at - since >= LASTS || !PASSING.includes(notice.kind))
        .map(({notice}) => notice).sort((a, b) => level[a.level] - level[b.level]),
    };
  }
}

/** What tells one notice from the next, whatever its numbers. */
export const noticeKey = ({kind, part, supply, pin}: SimulationNotice) => [kind, part ?? "", supply ?? "", pin ?? ""].join(":");

function probeFor({circuit}: Simulation, {part, pin, what, from}: ProbeSpec): Probe | undefined {
  const netOf = (id: string, number: number) => circuit.parts.find(item => item.id === id)?.pins.find(item => item.pin === number)?.net;
  const net = netOf(part, pin);
  if (net === undefined) return undefined;
  if (what === "amps") return {part: circuit.parts.findIndex(item => item.id === part), pin};
  const other = from && netOf(from.part, from.pin);
  return {net, ...(other !== undefined ? {from: other} : {})};
}

/** What a reply is made of that can be handed over instead of copied. */
export function handedOver(reply: SimulationReply): ArrayBuffer[] {
  return reply.type === "ran" ? reply.recordings.flatMap(({times, values}) => [times.buffer as ArrayBuffer, values.buffer as ArrayBuffer]) : [];
}
