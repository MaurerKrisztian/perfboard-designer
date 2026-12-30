import type {Capacitor, Circuit, Conductance, Processor, Switched, Watch} from "./circuit";
import {Device, SwitchedDevice} from "./devices";
import type {Transient} from "./transient";

// A program changes its pins up to millions of times a second, and most of what each change does is
// over at once: an LED lights, a display's input goes high, and there's nothing left to follow. Working
// out the whole circuit for each would take a hundred times as long as it takes a real one. So while
// programs run, a circuit is seen as two kinds of thing:
//
// - what takes time: anything with a capacitor or a coil in it, and the supplies. The solver goes on
//   step by step there as ever (transient.ts), and a change to it by a program ends a step;
// - groups of nodes, between the supplies, with nothing in them that takes time: a pin with its LED and
//   resistor, a bus with its pull-ups and the chips on it. Such a group is always in one of a number of
//   states, one for each way its outputs and contacts can be. A state is worked out the first time it
//   comes up, with the whole circuit round it, and kept; after that the group goes to it at once.
//
// Within each step of the solver the programs then run on ahead to its end, from one change to the next
// (run()). A group changes and tells who watches it right then, so a chip on a bus answers in time.
// What it takes from a supply is only seen there on average while it changes fast. The voltage it
// settles at follows its supplies', in proportion. Whoever knows what a group is about to do, as a bus does
// for the byte that's on its way, has it go through all of that at once (pass(), models/whole-bytes.ts).

/** One of the states a group can be in. */
export interface QuickState {
  readonly key: number;
  // Its nodes' voltages; what its supplies' were then, and how much each node goes with each of those.
  volts: Float64Array;
  supplies: Float64Array;
  shares: Float64Array;
  // What the group takes from each supply, in A.
  amps: Float64Array;
  // How long the group has been in it since that was last asked.
  seconds: number;
  // What was read of it as it was worked out, for whoever adds that up.
  readings?: Float64Array;
  // It was written down before everything had come to rest: it's worked out again when it can be.
  rough: boolean;
  // Where one change leads from here, by what changes and which way.
  readonly next: (QuickState | undefined)[];
  // What each of the group's watches made of it as it was gone to, in their order.
  heard?: boolean[];
}

/** Whoever adds up what the groups do. */
export interface QuickListener {
  /** The groups are about to be other ones. */
  regrouping(): void;
  regrouped(groups: readonly QuickGroup[]): void;
  /** A group's state was worked out: every device is at these voltages. */
  found(group: QuickGroup, state: QuickState, volts: Float64Array): void;
  /** A group went to another state. */
  changed(group: QuickGroup, volts: Float64Array, time: number): void;
  /** Whether each of a group's changes has to be told of as it's made. */
  follows(group: QuickGroup): boolean;
  /** A group went through that many of its states, one from each of these times on: all told of at once. */
  passed(group: QuickGroup, states: readonly QuickState[], times: Float64Array, count: number): void;
}

// A node that moves by less than this for each amp taken from it is a supply's, in ohms.
const STIFF = 5;
// A change that moves a supply by more than this isn't left out of it, in V.
const HEAVY = 0.05;
// Taking this much more or less from a supply counts, in A.
const LOAD = 1e-4;
// A group that starts to, after nothing changed in it for this long, is followed in full as it does, in
// s: what it does to its supply is there to be seen.
const SLOW = 4e-3;
// What changes faster is seen by its supplies as it is on average over this long.
const SMOOTH = 3e-3;
// How far a supply may move before a state is worked out again, in V and as a share.
const DRIFT = [0.05, 0.05];
// And no more often than this, in s.
const RENEW = 1e-3;
const MOST_STATES = 5000;
// How far apart two programs may get, in s: as a rule, with a wire that joins them (what goes from chip to
// chip or through the air takes longer), and at the least. In between it's this share of the time from one
// thing they hear of each other to the next, for so long after.
const APART = 10e-6;
const JOINED = 2e-6;
const TOGETHER = 0.4e-6;
const CLOSER = 1 / 8;
const CLOSE = 1e-3;
// Times no further apart than this are the same, in s: adding them up leaves them a hair apart.
const SAME = 1e-10;
// How many ways most things that switch have, at the most.
const WAYS = 5;
// So many changes one after another at one moment, and they never come to an end: the solver sees what's there.
const MOST_ROUNDS = 50;
// How often what belongs to which group is looked at again, at the most.
const EVERY = 0.02;

/** Nodes between the supplies that settle at once, and all that's on them. */
export class QuickGroup {
  readonly devices: Device[] = [];
  readonly conductances: Conductance[] = [];
  // The little capacitance its nodes have.
  readonly strays: Capacitor[] = [];
  readonly watches: Watch[] = [];
  state?: QuickState;
  // Whether what it takes from its supplies is any different from one state to another.
  loads = false;
  average: Float64Array;
  // It's been in other states since the solver last had its voltages.
  moved = false;
  // Its states since they were last asked for.
  readonly visited: QuickState[] = [];
  readonly states = new Map<number, QuickState>();
  // When it last changed, and up to when its time is counted.
  changedAt = -Infinity;
  counted = 0;
  // What it takes, by the elements that are on a supply.
  private readonly takers: {supply: number; read(volts: Float64Array): number}[] = [];
  private readonly least: Float64Array;
  private readonly most: Float64Array;
  // When its state was last worked out anew because its supplies had moved.
  renewed = -Infinity;
  // Which state its switches are for, in two halves of a number that differs for any other.
  private high = 0;
  private low = 0;
  private heldHigh = 0;
  private heldLow = 0;
  private places = 0;
  // The change that led there from the state it's in, if it's only one.
  private step = -1;

  // `ohms`: how much each supply gives way.
  constructor(readonly nodes: number[], readonly supplies: number[], private readonly ohms: number[]) {
    this.average = new Float64Array(supplies.length);
    this.least = new Float64Array(supplies.length).fill(Infinity);
    this.most = new Float64Array(supplies.length).fill(-Infinity);
  }

  addConductance(item: Conductance) {
    this.conductances.push(item);
    this.supplies.forEach((node, supply) => {
      if (item.a.node === node) this.takers.push({supply, read: volts => item.current(volts)});
      if (item.b.node === node) this.takers.push({supply, read: volts => -item.current(volts)});
    });
  }

  addDevice(item: Device) {
    this.devices.push(item);
    this.supplies.forEach((node, supply) => item.terminals.forEach((terminal, i) => {
      if (terminal.node === node) this.takers.push({supply, read: volts => item.current(i, volts)});
    }));
  }

  get key(): number {
    return (this.high >>> 0) * 0x200000 + (this.low >>> 11);
  }

  /** One of its switches went from one way to another. */
  turned(item: Switched, from: number) {
    const {way} = item;
    if (way === from) return;
    if (item.place < 0) item.place = this.places++;
    this.step = this.state && this.key === this.state.key && way < WAYS ? item.place * WAYS + way : -1;
    this.high ^= scrambled(item.place, from, 1) ^ scrambled(item.place, way, 1);
    this.low ^= scrambled(item.place, from, 2) ^ scrambled(item.place, way, 2);
  }

  /** The state its switches are for now, if it's been in it, and its supplies are as they were then. */
  known(volts: Float64Array): QuickState | undefined {
    const {key, step} = this;
    let state = step >= 0 ? this.state?.next[step] : undefined;
    if (!state) {
      state = this.states.get(key);
      if (state && step >= 0 && this.state) this.state.next[step] = state;
    }
    return state && this.near(state, volts) ? state : undefined;
  }

  /** Whether its supplies are about where they were when a state was worked out. */
  near({supplies: then, rough}: QuickState, volts: Float64Array): boolean {
    if (rough) return false;
    for (let i = 0; i < then.length; i++) if (Math.abs(volts[this.supplies[i]] - then[i]) > DRIFT[0] + DRIFT[1] * Math.abs(then[i])) return false;
    return true;
  }

  /** The state that one of its switches going from one way to another leads to: only if it has been in it,
   *  its supplies are as they were then, and they needn't see it go there. */
  leads(state: QuickState, item: Switched, from: number, way: number, volts: Float64Array, time: number): QuickState | undefined {
    const place = item.place * WAYS + way;
    let next = from === way ? state : state.next[place];
    if (!next) {
      if (item.place < 0) return undefined;
      const high = Math.floor(state.key / 0x200000) ^ scrambled(item.place, from, 1) ^ scrambled(item.place, way, 1);
      const low = (state.key % 0x200000) ^ (scrambled(item.place, from, 2) >>> 11) ^ (scrambled(item.place, way, 2) >>> 11);
      next = this.states.get((high >>> 0) * 0x200000 + low);
      if (!next) return undefined;
      state.next[place] = next;
    }
    return next.heard && this.near(next, volts) && (next === this.state || !this.shows(next, time)) ? next : undefined;
  }

  /** What was worked out no longer holds: something in it was given another value. */
  forget() {
    this.states.clear();
    // What it was in is still counted, but isn't where anything leads from.
    this.state = undefined;
    this.step = -1;
  }

  /** Whether going to a state is too much for its supplies to only see it on average: it moves them, or
   *  it's the first change in a while. */
  shows(state: QuickState, time: number): boolean {
    const from = this.state;
    if (!from) return true;
    let takes = false;
    for (let i = 0; i < state.amps.length; i++) {
      const by = Math.abs(state.amps[i] - from.amps[i]);
      if (by * this.ohms[i] > HEAVY) return true;
      if (by > LOAD) takes = true;
    }
    return takes && time - this.changedAt > SLOW;
  }

  /** Writes down the state its switches are for, as worked out. */
  record(volts: Float64Array, solver: Transient, rough: boolean): QuickState {
    const {nodes, supplies, key, step} = this;
    if (this.states.size > MOST_STATES) this.forget();
    const state: QuickState = this.states.get(key) ?? {
      key, volts: new Float64Array(nodes.length), supplies: new Float64Array(supplies.length), shares: new Float64Array(0),
      amps: new Float64Array(supplies.length), seconds: 0, rough, next: [],
    };
    state.rough = rough;
    state.heard = undefined;
    state.volts = Float64Array.from(nodes, node => volts[node]);
    state.supplies = Float64Array.from(supplies, node => volts[node]);
    state.amps = new Float64Array(supplies.length);
    for (const {supply, read} of this.takers) state.amps[supply] += read(volts);
    state.amps.forEach((amps, i) => {
      this.least[i] = Math.min(this.least[i], amps);
      this.most[i] = Math.max(this.most[i], amps);
      if (this.most[i] - this.least[i] > LOAD) this.loads = true;
    });
    state.shares = solver.sharesOf(nodes, supplies);
    this.states.set(key, state);
    if (step >= 0 && this.state) this.state.next[step] = state;
    return state;
  }

  /** Counts its time in the state it's in, up to `time`. */
  count(time: number) {
    const {state, counted} = this;
    if (!(time > counted)) return;
    this.counted = time;
    if (state) this.spend(state, time - counted);
  }

  /** It goes through some of its states and is back by `end`, which counts as if it had. */
  pass(states: readonly QuickState[], times: Float64Array, count: number, end: number) {
    this.count(times[0]);
    for (let i = 0; i < count; i++) {
      const seconds = (i + 1 < count ? times[i + 1] : end) - Math.max(times[i], this.counted);
      if (seconds > 0) this.spend(states[i], seconds);
    }
    this.counted = Math.max(this.counted, end);
    this.changedAt = end;
  }

  private spend(state: QuickState, seconds: number) {
    if (!state.seconds) this.visited.push(state);
    state.seconds += seconds;
    if (!this.loads) return;
    const share = seconds > 1e-5 ? 1 - Math.exp(-seconds / SMOOTH) : seconds / SMOOTH;
    for (let i = 0; i < this.average.length; i++) this.average[i] += (state.amps[i] - this.average[i]) * share;
  }

  /** Puts its nodes where its state has them. */
  write(volts: Float64Array) {
    const {nodes, supplies, state} = this;
    if (!state) return;
    const {volts: own, supplies: then, shares} = state;
    for (let i = 0; i < nodes.length; i++) volts[nodes[i]] = own[i];
    for (let k = 0; k < supplies.length; k++) {
      const by = volts[supplies[k]] - then[k];
      if (Math.abs(by) < 1e-6) continue;
      for (let i = 0; i < nodes.length; i++) volts[nodes[i]] += by * shares[i * supplies.length + k];
    }
  }

  /** It's in a state that the solver found: there's nothing to be evened out. */
  settle(state: QuickState, time: number) {
    this.state = state;
    this.step = -1;
    this.changedAt = time;
    this.average.set(state.amps);
  }

  enter(state: QuickState, time: number) {
    this.state = state;
    this.step = -1;
    this.changedAt = time;
    this.moved = true;
  }

  /** Keeps in mind which way its switches are, for when a change isn't made after all. */
  hold() {
    this.heldHigh = this.high;
    this.heldLow = this.low;
  }

  letGo() {
    this.high = this.heldHigh;
    this.low = this.heldLow;
    this.step = -1;
  }
}

// A number that's another one for every switch and way of it, with nothing in common between them.
function scrambled(place: number, way: number, half: number): number {
  let x = Math.imul(place * 61 + way * 7 + half, 0x9e3779b1);
  x = Math.imul(x ^ (x >>> 15), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return x ^ (x >>> 16);
}

export class QuickGroups {
  groups: QuickGroup[] = [];
  listener?: QuickListener;
  // Nodes that are followed in full whatever is on them: a buzzer's, whose every swing counts.
  readonly followed = new Set<number>();
  // How often a state had to be worked out, for how hard it's working.
  found = 0;
  // Another number each time what's in which group is, or who follows them.
  version = 0;
  // Which group each node is in.
  private byNode: (QuickGroup | undefined)[] = [];
  private stiff = new Uint8Array(0);
  private next = -Infinity;
  // A program, or what answers it, changed something that isn't quick: they stop there.
  private stopped = false;
  // How far apart the programs may get, until when they're kept closer than that, when one last heard
  // another, whether the one that runs has to look at that again, and how far each has got.
  private apart = APART;
  private close = APART;
  private closeUntil = -Infinity;
  private heardAt = -Infinity;
  private nears = false;
  // Whether what happens is a program's own doing right then.
  private itself = false;
  private readonly reached: number[] = [];
  // How far the one that runs may go before something else is due.
  private until = 0;
  // Changes that wait for those of another group.
  private readonly waiting: Switched[] = [];

  constructor(private readonly circuit: Circuit, private readonly solver: Transient) {
    const {processors} = circuit;
    circuit.quick = this;
    for (const program of processors) program.answered = () => this.answersNow(program);
    if (processors.length > 1) circuit.tells = (program, hear) => this.tellsProgram(program, hear);
  }

  /** The group a node is in, if it's in one. */
  groupOf(node: number): QuickGroup | undefined {
    return this.byNode[node];
  }

  // --- What's in which group ---

  /** Works out the groups again if something was wired differently. */
  refresh() {
    const {circuit} = this;
    if (!circuit.rewired || circuit.time < this.next) return;
    circuit.rewired = false;
    this.next = circuit.time + EVERY;
    this.regroup();
  }

  private regroup() {
    const {circuit, solver, listener} = this;
    this.version++;
    const ohms = solver.ohms();
    const stiff = Uint8Array.from(ohms, one => one < STIFF ? 1 : 0);
    for (const group of this.groups) group.count(circuit.time);
    listener?.regrouping();
    for (const item of [...circuit.conductances, ...circuit.devices]) {
      item.group = undefined;
      if ("place" in item) (item as Switched).place = -1;
    }
    this.stiff = stiff;

    // Nodes with something between them are in one group, unless that's a supply.
    const parents = Int32Array.from({length: circuit.nodes}, (_, i) => i);
    const root = (node: number) => {
      let at = node;
      while (parents[at] !== at) at = parents[at] = parents[parents[at]];
      return at;
    };
    const join = (nodes: number[]) => {
      const own = nodes.filter(node => !stiff[node]);
      for (const node of own) parents[root(node)] = root(own[0]);
      return own;
    };
    const slow = new Set(this.followed);
    const takesTime = (nodes: number[]) => { for (const node of join(nodes)) slow.add(node); };
    for (const {a, b, wave} of circuit.conductances) (wave ? takesTime : join)([a.node, b.node]);
    for (const {a, b, care} of circuit.capacitors) if (care !== "minor") takesTime([a.node, b.node]);
    for (const {a, b} of circuit.inductors) takesTime([a.node, b.node]);
    for (const {terminals} of circuit.devices) join(terminals.map(({node}) => node));

    const slowRoots = new Set([...slow].map(root));
    // Only one with something in it that a program or a chip changes.
    const changing = new Set(circuit.devices.flatMap(device => device instanceof SwitchedDevice ? device.terminals.filter(({node}) => !stiff[node]).map(({node}) => root(node)) : []));
    const members = new Map<number, number[]>();
    for (let node = 1; node < circuit.nodes; node++) {
      const at = root(node);
      if (stiff[node] || slowRoots.has(at) || !changing.has(at)) continue;
      const list = members.get(at);
      if (list) list.push(node);
      else members.set(at, [node]);
    }
    const edges = new Map<number, Set<number>>([...members.keys()].map(at => [at, new Set()]));
    const rootOf = (nodes: number[]) => {
      const own = nodes.find(node => !stiff[node]);
      return own === undefined ? undefined : root(own);
    };
    const reach = (nodes: number[]) => {
      const set = edges.get(rootOf(nodes) ?? -1);
      if (set) for (const node of nodes) if (node && stiff[node]) set.add(node);
    };
    for (const {a, b} of circuit.conductances) reach([a.node, b.node]);
    for (const {terminals} of circuit.devices) reach(terminals.map(({node}) => node));

    const supplies = new Map([...edges].map(([at, set]) => [at, [...set]]));
    const byRoot = new Map([...members].map(([at, nodes]) => [at, new QuickGroup(nodes, supplies.get(at) as number[], (supplies.get(at) as number[]).map(node => ohms[node]))]));
    this.groups = [...byRoot.values()];
    this.byNode = Array.from({length: circuit.nodes}, (_, node) => stiff[node] ? undefined : byRoot.get(root(node)));
    const groupOf = (nodes: number[]) => byRoot.get(rootOf(nodes) ?? -1);
    for (const item of circuit.conductances) {
      item.group = groupOf([item.a.node, item.b.node]);
      item.group?.addConductance(item);
    }
    for (const item of circuit.devices) {
      item.group = groupOf(item.terminals.map(({node}) => node));
      item.group?.addDevice(item);
    }
    for (const item of circuit.capacitors) groupOf([item.a.node, item.b.node])?.strays.push(item);
    for (const watch of circuit.watches) for (const group of this.groupsRead(volts => watch.value(volts), solver.volts).groups) group.watches.push(watch);
    for (const group of this.groups) group.counted = circuit.time;
    listener?.regrouped(this.groups);
    for (const device of circuit.devices) device.follow(solver.volts);
    solver.refactor();
    this.settled();
  }

  /** What a reading is made of: the groups it's of, and whether it's of something else besides, but for
   *  supplies. */
  groupsRead(read: (volts: Float64Array) => number, volts: Float64Array): {groups: Set<QuickGroup>; others: boolean} {
    const nodes = new Set<number>();
    const devices = Device.asked = new Set<Device>();
    read(new Proxy(volts, {
      get(target, name) {
        nodes.add(Number(name));
        return target[Number(name)];
      },
    }));
    Device.asked = undefined;
    for (const {terminals} of devices) for (const {node} of terminals) nodes.add(node);
    const groups = new Set<QuickGroup>();
    let others = false;
    for (const node of nodes) {
      const group = this.byNode[node];
      if (group) groups.add(group);
      else if (!this.stiff[node]) others = true;
    }
    return {groups, others};
  }

  // --- Running ---

  /** Runs the programs up to `end`, and what's quick with them. Returns how far that got: not as far, if
   *  something else has to change there. */
  run(end: number): number {
    const {circuit, reached} = this;
    const {processors} = circuit;
    const start = circuit.time;
    circuit.ahead = true;
    this.stopped = false;
    let now = start, at = start;
    this.look(processors);
    const many = processors.length;
    while (!this.stopped) {
      // The program that's furthest behind, and how far the next one is.
      let first = -1, least = Infinity, second = Infinity;
      for (let i = 0; i < many; i++) {
        const time = reached[i];
        if (time < least) {
          second = least;
          least = time;
          first = i;
        } else if (time < second) {
          second = time;
        }
      }
      const due = circuit.nextTimer;
      if (Math.min(least, due) >= end - SAME) break;
      if (least < due - SAME) {
        const program = circuit.by = processors[first];
        if (now >= this.closeUntil) this.close = this.apart;
        this.until = Math.min(end, due, second + this.close);
        this.nears = false;
        this.itself = true;
        circuit.time = least;
        program.run(this.until);
        const time = reached[first] = program.running ? program.time : Infinity;
        // It may well be behind another: what it does is at its own time.
        circuit.time = at = Math.max(circuit.time, Math.min(end, time));
        now = Math.max(now, at);
      } else {
        // A program may be an instruction further.
        circuit.time = at = due;
        now = Math.max(now, due);
        this.itself = false;
        circuit.runTimers();
      }
      if (circuit.changes.length || circuit.alterations.length) {
        // What answers a change may change something too.
        for (let round = 0; circuit.changes.length && round < MOST_ROUNDS && this.goesOn(at); round++);
        if (circuit.changes.length || circuit.alterations.length) this.answer(at);
        if (many > 1 || this.stopped || !processors[0].running) this.look(processors);
      }
    }
    now = this.stopped ? Math.max(start, at) : end;
    for (const group of this.groups) group.count(now);
    this.solver.evenOut(this.groups);
    circuit.ahead = false;
    // What stopped them is still to be made, and to be heard.
    if (!this.stopped) circuit.by = undefined;
    circuit.time = start;
    return now;
  }

  // The program that runs changed something, and is only told to stop for it if it has to: if it's
  // answered at once, and nothing else is due before long, it goes straight on.
  private answersNow(program: Processor): boolean {
    const {circuit, until} = this;
    const {changes, alterations} = circuit;
    const now = this.reach(program);
    for (let round = 0; changes.length; round++) if (round > MOST_ROUNDS || !this.goesOn(now)) return false;
    return !alterations.length && program.running && !this.nears && circuit.nextTimer >= until - SAME;
  }

  /** The program that runs does something in the middle of it: it's as late as it has got by now. */
  reach(program: Processor): number {
    const {circuit, until} = this;
    return circuit.time = Math.max(circuit.time, Math.min(until, program.time));
  }

  // --- Many changes at once ---

  /** Whether a group may go through states it's been in with nobody told of each (`pass()`): a program runs,
   *  and nothing is about to change. */
  get calm(): boolean {
    const {ahead, changes, alterations} = this.circuit;
    return ahead && !changes.length && !alterations.length;
  }

  get now(): number {
    return this.circuit.time;
  }

  /** The state one switch of a group leads to, going from one way to another (`QuickGroup.leads()`). */
  leads(group: QuickGroup, state: QuickState, item: Switched, from: number, way: number): QuickState | undefined {
    return group.leads(state, item, from, way, this.solver.volts, this.circuit.time);
  }

  /** A group goes through some of its states, one from each of these times on, and is back by `end`. It's told
   *  as that begins: nothing else is to happen to it until then. */
  pass(group: QuickGroup, states: readonly QuickState[], times: Float64Array, count: number, end: number) {
    group.pass(states, times, count, end);
    this.listener?.passed(group, states, times, count);
  }

  /** Someone began or stopped following some of the groups. */
  refollowed() {
    this.version++;
  }

  // One of a program's pins went another way.
  private tellsProgram(program: Processor, hear: () => void) {
    const {circuit} = this;
    const {by, time} = circuit;
    if (by && by !== program) {
      // It's what another one did: from here on they have to be near each other.
      if (this.itself) this.apart = JOINED;
      const close = Math.max(TOGETHER, Math.min(this.apart, this.close, (time - this.heardAt) * CLOSER));
      if (close < this.close) this.nears = true;
      this.close = close;
      this.closeUntil = time + CLOSE;
      this.heardAt = time;
      if (this.ahead(program, time)) return circuit.at(time, hear);
    }
    hear();
  }

  // Whether that's more than a program has got to.
  private ahead(program: Processor, time: number): boolean {
    return this.circuit.ahead && program.running && program.time < time - SAME;
  }

  // Something has to change that the solver sees to: the programs stop there, once all have got as far.
  private stop(now: number) {
    const {circuit} = this;
    const {changes, alterations, processors} = circuit;
    if (processors.some(program => this.ahead(program, now))) {
      const items = changes.splice(0), others = alterations.splice(0);
      circuit.at(now, () => {
        changes.push(...items);
        alterations.push(...others);
      });
      return;
    }
    this.stopped = true;
  }

  // How far each program has got: one that doesn't run needn't be waited for.
  private look(processors: readonly Processor[]) {
    for (let i = 0; i < processors.length; i++) this.reached[i] = processors[i].running ? processors[i].time : Infinity;
  }

  // What most changes come to: a group goes to a state it's been in before. Returns whether the first of
  // them was that, and so has been made.
  private goesOn(now: number): boolean {
    const {circuit: {changes, alterations}, solver: {volts}, waiting} = this;
    const {group} = changes[0];
    if (!group || alterations.length) return false;
    // Those of other groups are next.
    if (changes.length > 1) {
      for (const item of changes) if (item.group !== group) waiting.push(item);
      if (waiting.length) changes.splice(0, changes.length, ...changes.filter(item => item.group === group));
    }
    group.hold();
    for (const item of changes) {
      const from = item.way;
      item.take();
      group.turned(item, from);
    }
    const state = group.known(volts);
    const known = state && !group.shows(state, now);
    if (known) {
      if (changes.length === 1) changes.pop();
      else changes.length = 0;
    } else {
      for (const item of changes) {
        item.undo();
        item.asked = true;
      }
      group.letGo();
    }
    if (waiting.length) changes.push(...waiting.splice(0));
    if (!known) return false;
    this.enter(group, state, now);
    this.tell(group, now);
    return true;
  }

  // Makes the changes asked for, and those that follow from them, until there are no more or one of
  // them has to wait for the solver.
  private answer(now: number) {
    const {circuit, solver} = this;
    const {changes} = circuit;
    const {volts} = solver;
    for (let round = 0; changes.length || circuit.alterations.length; round++) {
      if (round > MOST_ROUNDS || circuit.alterations.length || changes.some(item => !item.group)) return this.stop(now);
      const items = changes.splice(0);
      const touched: {group: QuickGroup; state?: QuickState}[] = [];
      for (const item of items) {
        const group = item.group as QuickGroup;
        if (!touched.some(one => one.group === group)) {
          group.hold();
          touched.push({group});
        }
        const from = item.way;
        item.take();
        group.turned(item, from);
      }
      let imagined: Float64Array | undefined;
      let left = false;
      for (const one of touched) {
        const {group} = one;
        one.state = group.known(volts);
        if (!one.state) {
          imagined ??= solver.imagine();
          if (imagined) one.state = this.record(group, imagined);
        }
        if (!one.state || group.shows(one.state, now)) left = true;
      }
      if (left) {
        // For the solver: they'll change when it gets there.
        for (const item of items) {
          item.undo();
          item.asked = true;
        }
        for (const {group} of touched) group.letGo();
        changes.push(...items);
        return this.stop(now);
      }
      for (const {group, state} of touched) if (state) this.enter(group, state, now);
      for (const {group} of touched) this.tell(group, now);
    }
  }

  private record(group: QuickGroup, volts: Float64Array, rough = false): QuickState {
    this.found++;
    const state = group.record(volts, this.solver, rough);
    this.listener?.found(group, state, volts);
    return state;
  }

  private enter(group: QuickGroup, state: QuickState, now: number) {
    if (state === group.state) return;
    const {listener, solver: {volts}} = this;
    group.count(now);
    group.enter(state, now);
    group.write(volts);
    listener?.changed(group, volts, Math.max(now, group.counted));
  }

  private tell(group: QuickGroup, now: number) {
    const {volts} = this.solver;
    const {watches, state} = group;
    for (const watch of watches) {
      const positive = watch.value(volts) > 0;
      if (positive === watch.positive) continue;
      watch.positive = positive;
      watch.changed(positive, now);
    }
    if (state) state.heard ??= watches.map(({positive}) => positive);
  }

  // --- With the solver ---

  /** The solver has worked out everything anew: the groups are in whichever state that is. */
  settled() {
    const {circuit, solver, listener} = this;
    const {volts} = solver;
    for (const group of this.groups) {
      const {state} = group;
      if (state && state.key === group.key) continue;
      const next = group.known(volts) ?? this.record(group, volts, !solver.rested);
      group.count(circuit.time);
      group.settle(next, circuit.time);
      listener?.changed(group, volts, circuit.time);
    }
    solver.evenOut(this.groups);
  }

  /** The solver is about to work out the way to where the programs got: what's in another state by then
   *  starts from there. */
  ready() {
    for (const group of this.groups) if (group.moved) this.solver.put(group);
  }

  /** The solver got to where the programs did: what changed there meanwhile is as its groups have it. */
  arrived() {
    const {circuit, solver} = this;
    const {volts} = solver;
    let imagined: Float64Array | undefined;
    for (const group of this.groups) {
      const {state} = group;
      if (state && !group.near(state, volts) && circuit.time - group.renewed > RENEW) {
        imagined ??= solver.imagine();
        if (imagined) this.record(group, imagined);
        group.renewed = circuit.time;
      }
      if (!group.moved) continue;
      group.moved = false;
      group.write(volts);
      solver.put(group);
    }
  }
}
