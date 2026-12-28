import {RouteCosts} from "./options";
import {
  BEND, BOTTOM, COPPER, diagonalCorners, DIP_BODY, edgeIndex, Island, Layer, lineClass, otherDiagonal, RouteModel, RouteNet,
  SOLDER, stepsPassingBy, STRAIGHT, TOP,
} from "./route-model";

// The router: lays each net's wires on the board RouteModel describes, one connection at a time,
// each the cheapest the costs allow (RouteCosts: length, bends, crossings, wires started…). A search
// is an A* over (hole, layer, the way it came in), so a bend costs exactly what it should, from every
// hole a net already holds to every hole of the pins it still has to reach: a net grows as a tree,
// joining its nearest island each time. Several nets wanting the same holes is settled by negotiation
// (PathFinder): at first a net may take a hole another wants, at a cost that grows each round and
// with each round a hole was fought over, until the nets have spread out; any still at odds are then
// rerouted strictly, with the rest in place. Then each net is rerouted once more around the others,
// and the ones that didn't fit get a chance to push others aside.

// What a routed net does at a hole.
export const END = 1;
export const SOLDERED = 2;
export const COPPERED = 4;
export const PASS_TOP = 8;
export const PASS_BOTTOM = 16;
export const TOP_END = 32;
export const ELEC = END | SOLDERED | COPPERED;
const PASSES = PASS_TOP | PASS_BOTTOM;

export interface HoleUse {
  net: number;
  kind: number;
  // How it passes over the hole on each face: a line class, or BEND.
  top: number;
  bottom: number;
}

export interface NetRoute {
  // Each layer's steps (edge indexes).
  edges: Set<number>[];
  // Holes where its jumpers end: the ends of its paths and where they change layer.
  ends: Set<number>;
  failed: number;
  // The cost of its paths when last laid.
  cost: number;
  holes: number[];
  steps: number[];
}

export interface RouteSnapshot {
  routes: {edges: number[][]; ends: number[]; failed: number; cost: number}[];
}

// A connection found: its states from a hole the net holds to one of an island it didn't.
interface Found {
  states: number[];
  cost: number;
  split: boolean;
}

const STATES_PER_HOLE = 36;
const holeOf = (state: number) => (state / STATES_PER_HOLE) | 0;
const layerOf = (state: number) => ((state / 9) | 0) & 3;
const dirOf = (state: number) => state % 9;
const stateOf = (hole: number, layer: number, dir: number) => (hole * 4 + layer) * 9 + dir;
const isJumper = (layer: number) => layer === TOP || layer === BOTTOM;
const turnOf = (a: number, b: number) => {
  const k = Math.abs(a - b) & 7;
  return Math.min(k, 8 - k);
};
const NONE = 8;

// 0: they can share the hole; 1: they cross there; 2: they can't (a short, or a wire over an end);
// 3: one goes over the other's end, as only a breadboard's loose jumpers may (`loose`), straight on.
function clash(kind: number, top: number, bottom: number, use: HoleUse, sameNet: boolean, loose: boolean): number {
  if (!sameNet && (kind & ELEC) && (use.kind & ELEC)) return 2;
  if (((kind & END) && (use.kind & PASSES)) || ((use.kind & END) && (kind & PASSES))) {
    return loose && !sameNet && !((top | use.top) & BEND) ? 3 : 2;
  }
  if ((kind & SOLDERED) && (use.kind & PASS_BOTTOM)) return 2;
  if ((use.kind & SOLDERED) && (kind & PASS_BOTTOM)) return 2;
  let result = 0;
  if (kind & use.kind & PASS_TOP) {
    if ((top & BEND) || (use.top & BEND) || (top & use.top)) return 2;
    result = 1;
  }
  if (kind & use.kind & PASS_BOTTOM) {
    if ((bottom & BEND) || (use.bottom & BEND) || (bottom & use.bottom)) return 2;
    result = 1;
  }
  return result;
}

const bits = (mask: number) => {
  let count = 0;
  for (let m = mask & STRAIGHT; m; m &= m - 1) count++;
  return count;
};

// A binary min-heap of states by cost.
class Heap {
  keys = new Float64Array(4096);
  values = new Int32Array(4096);
  size = 0;
  push(key: number, value: number) {
    if (this.size === this.keys.length) {
      const keys = new Float64Array(this.size * 2), values = new Int32Array(this.size * 2);
      keys.set(this.keys);
      values.set(this.values);
      this.keys = keys;
      this.values = values;
    }
    let i = this.size++;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.keys[parent] <= key) break;
      this.keys[i] = this.keys[parent];
      this.values[i] = this.values[parent];
      i = parent;
    }
    this.keys[i] = key;
    this.values[i] = value;
  }
  pop(): number {
    const top = this.values[0];
    const key = this.keys[--this.size], value = this.values[this.size];
    let i = 0;
    for (;;) {
      let child = 2 * i + 1;
      if (child >= this.size) break;
      if (child + 1 < this.size && this.keys[child + 1] < this.keys[child]) child++;
      if (this.keys[child] >= key) break;
      this.keys[i] = this.keys[child];
      this.values[i] = this.values[child];
      i = child;
    }
    this.keys[i] = key;
    this.values[i] = value;
    return top;
  }
}

export interface RouterSettings {
  diagonals: boolean;
  // How much a fight over a hole costs at first, how fast that grows each round, and how much each
  // round it was fought over adds.
  conflictBase?: number;
  presentStart?: number;
  presentGrowth?: number;
}

export class Router {
  readonly model: RouteModel;
  readonly costs: RouteCosts;
  readonly settings: RouterSettings;
  readonly uses: HoleUse[][];
  // Which nets' steps use each edge, by face (TOP, BOTTOM, SOLDER).
  readonly edgeNets: (number[] | undefined)[][];
  readonly holeHistory: Float64Array;
  readonly edgeHistory: Float64Array;
  readonly routes: NetRoute[];
  // Strict: no net may take what another holds. Else a fight costs `present` times its history.
  hard = true;
  present = 1;

  private readonly stripboard: boolean;
  // A breadboard: a jumper may go over what's in a hole, at the cost of an arch, unless no wire may
  // cross another.
  private readonly loose: boolean;
  // The holes along a hole's strip that copper of another net has to keep out of: on a stripboard
  // the one either side (a cut can part them further off), on a breadboard, whose strips can't be
  // cut, all the others.
  private readonly mates: number[][];
  private readonly netParts: Set<number>[];
  private readonly hasLayer: boolean[];
  private readonly dirs: number[][];
  private readonly factor: number[];
  private readonly g: Float64Array;
  private readonly from: Int32Array;
  private readonly seen: Uint32Array;
  private readonly closed: Uint32Array;
  private readonly marks: Uint32Array;
  private readonly targetMarks: Uint32Array;
  private readonly splitMarks: Uint32Array;
  private readonly distance: Float64Array;
  // Holes the connection being looked for may not go over (searchClear()).
  private readonly keptOff: Uint8Array;
  private stamp = 0;
  private mark = 0;

  constructor(model: RouteModel, costs: RouteCosts, settings: RouterSettings) {
    this.model = model;
    this.costs = costs;
    this.settings = settings;
    const n = model.n;
    this.uses = Array.from({length: n}, () => []);
    this.edgeNets = [0, 1, 2].map(() => new Array(n * 4));
    this.holeHistory = new Float64Array(n);
    this.edgeHistory = new Float64Array(n * 4);
    this.routes = model.nets.map(() => ({edges: [new Set(), new Set(), new Set(), new Set()], ends: new Set(), failed: 0, cost: 0, holes: [], steps: []}));
    this.stripboard = !!model.strips;
    this.loose = !!model.oneEach && costs.arch < Infinity;
    this.mates = Array.from({length: this.stripboard ? n : 0}, (_, h) => {
      const mates: number[] = [];
      for (const way of [0, 1]) {
        for (let s = model.stripNbr[h * 2 + way]; s >= 0 && !model.cut[s]; s = model.stripNbr[s * 2 + way]) {
          mates.push(s);
          if (!model.fixedStrips) break;
        }
      }
      return mates;
    });
    // All pads in a fixed run must belong to one net. Share the run array
    // between its holes instead of allocating every pair on a long strip.
    if (model.panelRuns) {
      this.mates = new Array(n).fill([]);
      for (const run of model.panelRuns) for (const h of run) this.mates[h] = run;
    }
    this.netParts = model.nets.map(net => new Set(net.parts));
    this.hasLayer = [TOP, BOTTOM, SOLDER, COPPER].map(layer => model.layers.includes(layer as Layer));
    const straight = [0, 2, 4, 6], all = [0, 1, 2, 3, 4, 5, 6, 7];
    const along = model.strips === "horizontal" ? [0, 4] : [2, 6];
    this.dirs = [TOP, BOTTOM, SOLDER, COPPER].map(layer => layer === COPPER ? along : settings.diagonals ? all : straight);
    this.factor = [1, costs.bottomStep, costs.solderStep, costs.copperStep];
    const states = n * STATES_PER_HOLE;
    this.g = new Float64Array(states);
    this.from = new Int32Array(states);
    this.seen = new Uint32Array(states);
    this.closed = new Uint32Array(states);
    this.marks = new Uint32Array(n);
    this.targetMarks = new Uint32Array(n);
    this.splitMarks = new Uint32Array(n);
    this.distance = new Float64Array(n);
    this.keptOff = new Uint8Array(n);
  }

  // What a fight over a resource with this history costs (Infinity when strict).
  private conflict(history: number): number {
    return this.hard ? Infinity : this.present * (this.settings.conflictBase ?? 8) * (1 + history);
  }

  // ---- What each use of a hole or a step costs net `net`. ----

  // The hole can't be joined to the net: a cut, someone else's, or too close to someone else's.
  private elecFixed(h: number, net: number): boolean {
    const m = this.model;
    if (m.cut[h] || m.hardware[h]) return false;
    if (m.owner[h] >= 0 && m.owner[h] !== net) return false;
    if (m.solderCorner[h] !== -1 && m.solderCorner[h] !== net) return false;
    if (this.mates.length) for (const s of this.mates[h]) if (m.owner[s] >= 0 && m.owner[s] !== net) return false;
    return true;
  }

  // The fights joining the hole to the net starts with nets around it: along its strip, and solder
  // passing diagonally by it.
  private elecAround(h: number, net: number): number {
    const m = this.model;
    let cost = 0;
    if (this.mates.length) {
      for (const s of this.mates[h]) {
        if (s === h) continue;
        for (const use of this.uses[s]) if (use.net !== net && (use.kind & ELEC)) cost += this.conflict(this.holeHistory[s]);
      }
    }
    if (this.hasLayer[SOLDER] && this.settings.diagonals) {
      for (const e of stepsPassingBy(m, h)) {
        for (const other of this.edgeNets[SOLDER][e] ?? []) if (other !== net) cost += this.conflict(this.edgeHistory[e]);
      }
    }
    return cost;
  }

  private holeUses(h: number, kind: number, top: number, bottom: number, net: number, ignoreOwn: boolean): number {
    let cost = 0;
    for (const use of this.uses[h]) {
      const same = use.net === net;
      if (same && ignoreOwn) continue;
      const result = clash(kind, top, bottom, use, same, this.loose);
      // Where a net crosses its own wire the two are joined, which takes more wire ends than a
      // breadboard's hole has room for.
      if (same && (result === 2 || (result && this.model.oneEach))) return Infinity;
      if (result === 2) cost += this.conflict(this.holeHistory[h]);
      else if (result === 1) cost += this.costs.crossing;
      else if (result === 3) cost += this.costs.arch;
      if (cost === Infinity) return cost;
    }
    return cost;
  }

  // A jumper ending in the hole (on `face`): it joins what's there, so nothing may pass over it (but
  // on a breadboard, one it can slip in under).
  endCost(h: number, face: number, net: number, ignoreOwn = false): number {
    const m = this.model;
    if (!this.elecFixed(h, net)) return Infinity;
    const over = m.pass[TOP][h] | m.pass[BOTTOM][h];
    if (over && (!this.loose || (over & BEND))) return Infinity;
    // A breadboard's hole takes one lead or one wire end: a jumper goes in an empty one.
    if (m.oneEach && (m.pin[h] || m.ends[h] || this.uses[h].some(use => use.kind & END))) return Infinity;
    if (face === BOTTOM && m.bottomBlocked[h]) return Infinity;
    if (face === TOP && (m.topBlocked[h] || this.uses[h].some(use => use.kind & TOP_END))) return Infinity;
    let cost = m.ends[h] * 0.5 + (over ? this.costs.arch : 0);
    if (face === TOP) cost += this.underCost(m.covered[h], net);
    if (m.hidden[h]) cost += this.costs.hiddenEnd;
    if (this.stripboard && m.pin[h]) cost += 1.5;
    for (const use of this.uses[h]) if (use.net === net && (use.kind & END) && !ignoreOwn) cost += 0.5;
    cost += this.holeUses(h, END | (this.stripboard ? COPPERED : 0), 0, 0, net, ignoreOwn);
    return cost === Infinity ? cost : cost + this.elecAround(h, net);
  }

  // A pad on the underside blocks a bottom jumper only. Wire ends pass through both faces.
  private blocksJumper(h: number, face: number): boolean {
    const m = this.model;
    return !!(m.hardware[h] || m.ends[h] || (face === TOP ? m.throughPin[h] : m.pin[h]));
  }

  // A lead or a wire's end in the hole that a jumper can go over: a breadboard's jumpers are loose,
  // so where there's no clear way they arch over what's there.
  private archesOver(h: number): boolean {
    return this.loose && !this.model.hardware[h];
  }

  // A jumper passing or bending over the hole without joining it.
  passCost(h: number, face: number, line: number, net: number): number {
    const m = this.model;
    const taken = this.blocksJumper(h, face);
    if (this.keptOff[h]) return Infinity;
    if ((taken && (!this.archesOver(h) || (line & BEND))) || (face === BOTTOM && m.solder[h])) return Infinity;
    // On a breadboard a jumper over a hole of its own net would be taken to end there, beside
    // whatever's in it: it goes round, or ends in it.
    if (m.oneEach && m.owner[h] === net) return Infinity;
    let cost = (face === TOP ? this.underCost(m.covered[h], net) : 0) + (taken ? this.costs.arch : 0);
    const there = m.pass[face][h];
    if (there) {
      if ((line & BEND) || (there & BEND) || (there & line)) return Infinity;
      cost += this.costs.crossing * bits(there);
    }
    return cost + this.holeUses(h, face === TOP ? PASS_TOP : PASS_BOTTOM, line, line, net, false);
  }

  // A solder path covering the hole.
  solderCost(h: number, net: number, ignoreOwn = false): number {
    const m = this.model;
    if (!this.elecFixed(h, net) || m.pass[BOTTOM][h]) return Infinity;
    const cost = this.holeUses(h, SOLDERED, 0, 0, net, ignoreOwn);
    return cost === Infinity ? cost : cost + this.elecAround(h, net);
  }

  // A stripboard's copper carrying the net through the hole.
  copperCost(h: number, net: number): number {
    if (!this.elecFixed(h, net)) return Infinity;
    const cost = this.holeUses(h, COPPERED, 0, 0, net, false);
    return cost === Infinity ? cost : cost + this.elecAround(h, net);
  }

  // The step from `h` in direction `dir` on `layer`, between its holes.
  stepCost(h: number, dir: number, layer: number, net: number): number {
    const m = this.model;
    const e = edgeIndex(m, h, dir);
    const other = dir & 1 ? otherDiagonal(m, e) : -1;
    if (layer === TOP || layer === BOTTOM) {
      if (m.run[layer][e]) return Infinity;
      // (Never Infinity * 0: with crossings forbidden that would be NaN.)
      let cost = m.cross[layer][e] ? this.costs.crossing * m.cross[layer][e] : 0;
      if (other >= 0 && m.run[layer][other]) cost += this.costs.crossing;
      // Prefer a local run over detouring onto another breadboard and back.
      if (m.block && m.block[h] !== m.block[m.nbr[h * 8 + dir]]) cost += this.costs.jumperStart;
      if (layer === TOP) cost += this.underCost(m.under[e], net);
      if (layer === BOTTOM && (m.solderEdge[e] !== -1 || (other >= 0 && m.solderEdge[other] !== -1))) return Infinity;
      for (const owner of this.edgeNets[layer][e] ?? []) {
        if (owner === net) return Infinity;
        cost += this.conflict(this.edgeHistory[e]);
      }
      const crossed = other >= 0 ? this.edgeNets[layer][other]?.length ?? 0 : 0;
      if (crossed) cost += crossed * this.costs.crossing;
      if (layer === BOTTOM) {
        for (const step of other >= 0 ? [e, other] : [e]) {
          for (const owner of this.edgeNets[SOLDER][step] ?? []) {
            if (owner === net) return Infinity;
            cost += this.conflict(this.edgeHistory[step]);
          }
        }
      }
      return cost;
    }
    if (layer === SOLDER) {
      // Jumpers mode permits only orthogonal bridges touching a pin. Count SMD pads
      // too, since an underside pad may need a bridge around a top-side obstacle.
      if (m.bridgesOnly && ((dir & 1) || (!m.pin[h] && !m.pin[m.nbr[h * 8 + dir]]))) return Infinity;
      if (m.solderEdge[e] !== -1 && m.solderEdge[e] !== net) return Infinity;
      if (m.run[BOTTOM][e] || m.cross[BOTTOM][e]) return Infinity;
      let cost = 0;
      for (const owner of this.edgeNets[SOLDER][e] ?? []) if (owner !== net) cost += this.conflict(this.edgeHistory[e]);
      for (const step of other >= 0 ? [e, other] : [e]) {
        for (const owner of this.edgeNets[BOTTOM][step] ?? []) {
          if (owner === net) return Infinity;
          cost += this.conflict(this.edgeHistory[step]);
        }
      }
      if (other >= 0) {
        if (m.solderEdge[other] !== -1 && m.solderEdge[other] !== net) return Infinity;
        if (m.run[BOTTOM][other]) return Infinity;
        for (const owner of this.edgeNets[SOLDER][other] ?? []) if (owner !== net) cost += this.conflict(this.edgeHistory[other]);
        // Squeezing between two holes: neither may be another net's.
        for (const corner of diagonalCorners(m, e)) {
          if (corner < 0) continue;
          if (m.owner[corner] >= 0 && m.owner[corner] !== net) return Infinity;
          for (const use of this.uses[corner]) if (use.net !== net && (use.kind & ELEC)) cost += this.conflict(this.holeHistory[corner]);
        }
      }
      return cost;
    }
    return 0;
  }

  // Going under the body of `part` (-1: none, -2: several) on the component side: to reach a pin
  // of the part, at a little cost; under another part's, only when that's allowed.
  underCost(part: number, net: number): number {
    if (part === -1) return 0;
    if (part === DIP_BODY) return Infinity;
    return part >= 0 && this.netParts[net].has(part) ? this.costs.underOwn : this.costs.underPart;
  }

  private startCost(layer: number): number {
    return layer === TOP || layer === BOTTOM ? this.costs.jumperStart : layer === SOLDER ? this.costs.solderStart : 0;
  }

  // A short bridge is part of terminating the jumper, cheaper than a general splice.
  jointCost(h: number, net: number): number {
    if (this.stripboard) return 0;
    for (let d = 0; d < 8; d += 2) {
      const next = this.model.nbr[h * 8 + d];
      if (next >= 0 && this.model.pin[next] && this.model.owner[next] === net) return this.costs.bridgeJoint;
    }
    return this.costs.joint;
  }

  // Changing from `from` to `to` at hole `h`: the wire coming in ends there and another starts.
  private junctionCost(h: number, from: number, to: number, net: number): number {
    let cost = this.jointCost(h, net) + this.startCost(to);
    if (isJumper(from) || isJumper(to)) cost += this.endCost(h, from === TOP || to === TOP ? TOP : BOTTOM, net);
    if (to === SOLDER) cost += this.solderCost(h, net);
    return cost;
  }

  private bendCost(layer: number, turn: number): number {
    if (!turn) return 0;
    const bend = this.costs.bend * (this.stripboard && layer === TOP ? this.costs.linkBend : 1);
    return turn === 1 ? bend * 0.5 : bend;
  }

  // ---- The search. ----

  // How far each hole is from the nearest target, at the cheapest a step can be: never more than
  // the real cost, so A* finds the cheapest route.
  private distanceTo(targets: number[]) {
    const m = this.model;
    const dist = this.distance;
    dist.fill(Infinity);
    const heap = new Heap();
    for (const t of targets) {
      dist[t] = 0;
      heap.push(0, t);
    }
    const cheapest = Math.min(...this.model.layers.filter(l => l !== COPPER).map(l => this.factor[l]), Infinity);
    const across = this.stripboard ? 1 : cheapest;
    const along = this.stripboard ? Math.min(this.costs.copperStep, 1) : cheapest;
    const horizontal = m.strips === "horizontal";
    const diagonal = this.stripboard ? Math.min(this.costs.diagonal, along + across) : this.costs.diagonal * cheapest;
    const dirs = this.settings.diagonals ? [0, 1, 2, 3, 4, 5, 6, 7] : [0, 2, 4, 6];
    while (heap.size) {
      const h = heap.pop();
      const base = dist[h];
      for (const d of dirs) {
        const next = m.nbr[h * 8 + d];
        if (next < 0) continue;
        const w = d & 1 ? diagonal : (d === 0 || d === 4) === horizontal ? along : across;
        if (base + w < dist[next]) {
          dist[next] = base + w;
          heap.push(base + w, next);
        }
      }
    }
  }

  // The cheapest way from any of `tree` (holes the net holds) or `passes` (holes its jumpers pass
  // over, where one can be split for a branch) to any of `targets`.
  search(net: number, tree: number[], passes: number[], targets: number[]): Found | undefined {
    const m = this.model;
    const mark = ++this.mark;
    for (const t of targets) this.targetMarks[t] = mark;
    for (const h of tree) this.marks[h] = mark;
    for (const h of passes) {
      this.marks[h] = mark;
      this.splitMarks[h] = mark;
    }
    this.distanceTo(targets);
    const stamp = ++this.stamp;
    const heap = new Heap();
    const g = this.g, from = this.from, seen = this.seen;
    const push = (state: number, cost: number, previous: number) => {
      // Infinity is no way through; NaN would be a bug, and would break the search's order.
      if (!(cost < Infinity)) return;
      if (seen[state] === stamp && g[state] <= cost) return;
      const hole = holeOf(state);
      const h = this.distance[hole];
      if (h === Infinity) return;
      seen[state] = stamp;
      g[state] = cost;
      from[state] = previous;
      heap.push(cost + h - cost * 1e-9, state);
    };
    const layers = m.layers;
    for (const [holes, split] of [[tree, false], [passes, true]] as const) {
      // Splitting a top jumper creates two ends in one hole. Branch on the
      // copper side instead, or at a bridge already reaching this net.
      if (split && !this.hasLayer[BOTTOM]) continue;
      for (const h of holes) {
        if (this.targetMarks[h] === mark) continue;
        if (split && this.uses[h].some(use => use.net === net && (use.kind & PASS_TOP))) continue;
        const extra = split ? this.costs.joint : 0;
        for (const layer of layers) {
          if (layer === COPPER) {
            if (!m.cut[h] && m.copper[h]) push(stateOf(h, COPPER, NONE), split ? extra + this.endCost(h, TOP, net, true) : 0, -1);
          } else if (layer === SOLDER) {
            push(stateOf(h, layer, NONE), extra + this.costs.solderStart + this.solderCost(h, net, split), -1);
          } else {
            push(stateOf(h, layer, NONE), extra + this.costs.jumperStart + this.endCost(h, layer, net, split), -1);
          }
        }
      }
    }

    const closed = this.closed;
    while (heap.size) {
      const state = heap.pop();
      if (closed[state] === stamp) continue;
      closed[state] = stamp;
      const h = holeOf(state), layer = layerOf(state), dir = dirOf(state);
      if (this.targetMarks[h] === mark && from[state] >= 0) return this.found(state, g[state], mark);
      const base = g[state];

      if (dir !== NONE) {
        for (const to of layers) {
          if (to === layer || (this.stripboard && (to === COPPER) === (layer === COPPER))) continue;
          push(stateOf(h, to, NONE), base + this.junctionCost(h, layer, to, net), state);
        }
      }
      for (const d of this.dirs[layer]) {
        const turn = dir === NONE ? 0 : turnOf(dir, d);
        if (turn > 2) continue;
        const next = m.nbr[h * 8 + d];
        if (next < 0 || (this.marks[next] === mark && this.targetMarks[next] !== mark)) continue;
        // Along the copper only where there is some, from hole to hole of one strip.
        if (layer === COPPER && (!m.copper[next] || (m.stripNbr[h * 2] !== next && m.stripNbr[h * 2 + 1] !== next))) continue;
        let cost = (d & 1 ? this.costs.diagonal : 1) * this.factor[layer] + this.bendCost(layer, turn);
        if (isJumper(layer) && dir !== NONE) cost += this.passCost(h, layer, turn ? BEND : lineClass(d), net);
        if (cost === Infinity) continue;
        cost += this.stepCost(h, d, layer, net);
        if (cost === Infinity) continue;
        if (this.targetMarks[next] === mark) {
          cost += layer === SOLDER ? this.solderCost(next, net) : layer === COPPER ? 0 : this.endCost(next, layer, net);
        } else if (isJumper(layer)) {
          // It must be able to go on over the hole, or end there to change layer.
          if (this.blocksJumper(next, layer) && !this.archesOver(next)) continue;
        } else if (layer === SOLDER) {
          cost += this.solderCost(next, net);
        } else {
          cost += this.copperCost(next, net);
        }
        push(stateOf(next, layer, d), base + cost, state);
      }
    }
    return undefined;
  }

  // The same on a breadboard, whose holes take one wire's end each: a way may come into a strip past
  // the hole it leaves it by, over its own next wire's end, or cross itself. Then again, keeping off
  // that hole.
  private searchClear(net: number, tree: number[], passes: number[], targets: number[]): Found | undefined {
    if (!this.model.oneEach) return this.search(net, tree, passes, targets);
    const kept: number[] = [];
    let found = this.search(net, tree, passes, targets);
    for (let twice = found ? this.usedTwice(found) : -1; found && twice >= 0; twice = found ? this.usedTwice(found) : -1) {
      if (this.keptOff[twice]) found = undefined;
      else {
        this.keptOff[twice] = 1;
        kept.push(twice);
        found = this.search(net, tree, passes, targets);
      }
    }
    for (const h of kept) this.keptOff[h] = 0;
    return found;
  }

  // A hole the way's jumpers use twice, ending in it or going over it, or -1.
  private usedTwice({states}: Found): number {
    const used = new Set<number>();
    for (let i = 0; i < states.length; i++) {
      const h = holeOf(states[i]);
      const changes = i > 0 && holeOf(states[i - 1]) === h;
      // Where it changes layer its two states are one use of the hole, the jumper's end.
      const jumper = isJumper(layerOf(states[i])) || (changes && isJumper(layerOf(states[i - 1])));
      if (!jumper || (i + 1 < states.length && holeOf(states[i + 1]) === h)) continue;
      if (used.has(h)) return h;
      used.add(h);
    }
    return -1;
  }

  private found(state: number, cost: number, mark: number): Found {
    const states: number[] = [];
    for (let s = state; s >= 0; s = this.from[s]) states.push(s);
    states.reverse();
    return {states, cost, split: this.splitMarks[holeOf(states[0])] === mark};
  }

  // ---- A net's route: laying it, and what it takes up. ----

  private commit(route: NetRoute, found: Found) {
    const {states} = found;
    for (let i = 1; i < states.length; i++) {
      const a = holeOf(states[i - 1]), b = holeOf(states[i]);
      if (a === b) route.ends.add(a);
      else route.edges[layerOf(states[i])].add(edgeIndex(this.model, a, dirOf(states[i])));
    }
    const first = states[0], last = states[states.length - 1];
    if (isJumper(layerOf(first)) || found.split) route.ends.add(holeOf(first));
    if (isJumper(layerOf(last))) route.ends.add(holeOf(last));
    route.cost += found.cost;
  }

  // Takes the net's uses off the board.
  private clearUses(net: number) {
    const route = this.routes[net];
    for (const h of route.holes) this.uses[h] = this.uses[h].filter(use => use.net !== net);
    const size = this.model.n * 4;
    for (const step of route.steps) {
      const face = Math.floor(step / size), e = step % size;
      const list = this.edgeNets[face][e];
      if (list) this.edgeNets[face][e] = list.filter(owner => owner !== net);
    }
    route.holes = [];
    route.steps = [];
  }

  // Works out what the net's route takes up from its steps and ends, and puts it on the board.
  derive(net: number) {
    this.clearUses(net);
    const m = this.model;
    const route = this.routes[net];
    const ways = [new Map<number, number[]>(), new Map<number, number[]>()];
    const holes = new Set<number>(route.ends);
    const soldered = new Set<number>(), coppered = new Set<number>();
    const size = m.n * 4;
    for (const layer of [TOP, BOTTOM, SOLDER, COPPER]) {
      for (const e of route.edges[layer]) {
        const a = e >> 2, d = e & 3, b = m.nbr[a * 8 + d];
        holes.add(a);
        holes.add(b);
        if (isJumper(layer)) {
          const map = ways[layer];
          map.set(a, [...(map.get(a) ?? []), d]);
          map.set(b, [...(map.get(b) ?? []), d + 4]);
        } else (layer === SOLDER ? soldered : coppered).add(a).add(b);
        if (layer !== COPPER) {
          (this.edgeNets[layer][e] ??= []).push(net);
          route.steps.push(layer * size + e);
        }
      }
    }
    for (const h of holes) {
      let kind = 0, top = 0, bottom = 0;
      for (const face of [TOP, BOTTOM]) {
        const out = ways[face].get(h);
        if (!out) continue;
        if (out.length === 2 && !route.ends.has(h) && m.owner[h] !== net) {
          const line = out[0] === ((out[1] + 4) & 7) ? lineClass(out[0]) : BEND;
          if (face === TOP) {
            kind |= PASS_TOP;
            top = line;
          } else {
            kind |= PASS_BOTTOM;
            bottom = line;
          }
        } else kind |= END | (face === TOP ? TOP_END : 0);
      }
      if (soldered.has(h)) kind |= SOLDERED;
      if (coppered.has(h) || (this.stripboard && (kind & END))) kind |= COPPERED;
      if (!kind) continue;
      this.uses[h].push({net, kind, top, bottom});
      route.holes.push(h);
    }
  }

  ripUp(net: number) {
    const route = this.routes[net];
    route.edges.forEach(set => set.clear());
    route.ends.clear();
    route.failed = 0;
    route.cost = 0;
    this.clearUses(net);
  }

  // Routes the net from scratch (ripped up first), island by island.
  routeNet(net: RouteNet) {
    const route = this.routes[net.owner];
    if (net.blocked) return;
    const onBoard = net.islands.filter(island => island.holes.length);
    route.failed = net.islands.filter(island => !island.holes.length && !island.offBoard.length).length;
    if (onBoard.length < 2) return;
    const islandAt = new Map<number, number>();
    onBoard.forEach((island, i) => island.holes.forEach(h => islandAt.set(h, i)));
    const joined = new Uint8Array(onBoard.length);
    let tree: number[] = [], passes: number[] = [];
    const startTree = (i: number) => {
      joined[i] = 1;
      tree = [...onBoard[i].holes];
      passes = [];
    };
    startTree(0);
    let left = onBoard.length - 1, trees = 1;
    while (left > 0) {
      const targets = onBoard.flatMap((island: Island, i) => joined[i] ? [] : island.holes);
      const found = this.searchClear(net.owner, tree, passes, targets);
      if (!found) {
        startTree(joined.findIndex(done => !done));
        left--;
        trees++;
        continue;
      }
      this.commit(route, found);
      const target = holeOf(found.states[found.states.length - 1]);
      const reached = islandAt.get(target) as number;
      joined[reached] = 1;
      left--;
      tree.push(...onBoard[reached].holes);
      const {states} = found;
      states.forEach((state, i) => {
        const h = holeOf(state), layer = layerOf(state);
        const turning = (i > 0 && holeOf(states[i - 1]) === h) || (i < states.length - 1 && holeOf(states[i + 1]) === h);
        if (!isJumper(layer) || i === 0 || i === states.length - 1 || turning) tree.push(h);
        else passes.push(h);
      });
      this.derive(net.owner);
    }
    route.failed += trees - 1;
  }

  // ---- Fights between nets. ----

  // How many fights each net is in, adding to the history of what's fought over when asked.
  conflicts(record: boolean): Map<number, number> {
    const m = this.model;
    const byNet = new Map<number, number>();
    const count = (a: number, b: number) => {
      byNet.set(a, (byNet.get(a) ?? 0) + 1);
      byNet.set(b, (byNet.get(b) ?? 0) + 1);
    };
    const size = m.n * 4;
    this.routes.forEach((route, net) => {
      for (const h of route.holes) {
        const mine = this.uses[h].find(use => use.net === net);
        if (!mine) continue;
        for (const use of this.uses[h]) {
          if (use.net <= net || clash(mine.kind, mine.top, mine.bottom, use, false, this.loose) !== 2) continue;
          count(net, use.net);
          if (record) this.holeHistory[h] += 1;
        }
        if (!(mine.kind & ELEC)) continue;
        if (this.mates.length) {
          for (const s of this.mates[h]) {
            if (s <= h) continue;
            for (const use of this.uses[s]) {
              if (use.net === net || !(use.kind & ELEC)) continue;
              count(net, use.net);
              if (record) this.holeHistory[s] += 1;
            }
          }
        }
        if (this.hasLayer[SOLDER] && this.settings.diagonals) {
          for (const e of stepsPassingBy(m, h)) {
            for (const other of this.edgeNets[SOLDER][e] ?? []) {
              if (other === net) continue;
              count(net, other);
              if (record) this.edgeHistory[e] += 1;
            }
          }
        }
      }
      for (const step of route.steps) {
        const face = Math.floor(step / size), e = step % size;
        for (const other of this.edgeNets[face][e] ?? []) {
          if (other <= net) continue;
          count(net, other);
          if (record) this.edgeHistory[e] += 1;
        }
        const diagonal = e & 1 ? otherDiagonal(m, e) : -1;
        const against = face === BOTTOM ? SOLDER : face === SOLDER ? BOTTOM : -1;
        if (against >= 0) {
          for (const step2 of diagonal >= 0 ? [e, diagonal] : [e]) {
            for (const other of this.edgeNets[against][step2] ?? []) {
              if (other === net || (face === SOLDER && other < net)) continue;
              count(net, other);
              if (record) this.edgeHistory[step2] += 1;
            }
          }
        }
        if (face === SOLDER && diagonal >= 0) {
          for (const other of this.edgeNets[SOLDER][diagonal] ?? []) {
            if (other <= net) continue;
            count(net, other);
            if (record) this.edgeHistory[diagonal] += 1;
          }
        }
      }
    });
    return byNet;
  }

  // ---- Keeping and restoring a layout. ----

  snapshot(): RouteSnapshot {
    return {
      routes: this.routes.map(route => ({
        edges: route.edges.map(set => [...set]), ends: [...route.ends], failed: route.failed, cost: route.cost,
      })),
    };
  }

  restore(snapshot: RouteSnapshot) {
    this.routes.forEach((_, net) => this.clearUses(net));
    snapshot.routes.forEach((saved, net) => {
      const route = this.routes[net];
      route.edges = saved.edges.map(list => new Set(list));
      route.ends = new Set(saved.ends);
      route.failed = saved.failed;
      route.cost = saved.cost;
    });
    this.routes.forEach((_, net) => this.derive(net));
  }

  // One net's route, to put back with restoreNet().
  saveNet(net: number): RouteSnapshot["routes"][number] {
    const route = this.routes[net];
    return {edges: route.edges.map(set => [...set]), ends: [...route.ends], failed: route.failed, cost: route.cost};
  }

  restoreNet(net: number, saved: RouteSnapshot["routes"][number]) {
    this.clearUses(net);
    const route = this.routes[net];
    route.edges = saved.edges.map(list => new Set(list));
    route.ends = new Set(saved.ends);
    route.failed = saved.failed;
    route.cost = saved.cost;
    this.derive(net);
  }

  failed(): number {
    return this.routes.reduce((sum, route) => sum + route.failed, 0);
  }

  // On a breadboard, how often a wire goes over a hole with a lead or a wire's end in it, the board's
  // or a routed net's.
  arches(): number {
    const m = this.model;
    if (!this.loose) return 0;
    let count = 0;
    for (let h = 0; h < m.n; h++) {
      const passing = this.uses[h].filter(use => use.kind & PASS_TOP).length;
      const ends = this.uses[h].filter(use => use.kind & END).length;
      if (passing && (ends || this.blocksJumper(h, TOP))) count += passing;
      if (ends) count += bits(m.pass[TOP][h]);
    }
    return count;
  }

  // Crossings between wires on one face: at holes two pass straight over, and diagonals crossing.
  crossings(): number {
    const m = this.model;
    let count = 0;
    for (let h = 0; h < m.n; h++) {
      const list = this.uses[h];
      for (let i = 0; i < list.length; i++) {
        const use = list[i];
        if (!(use.kind & PASSES)) continue;
        if (use.kind & PASS_TOP) count += bits(m.pass[TOP][h]);
        if (use.kind & PASS_BOTTOM) count += bits(m.pass[BOTTOM][h]);
        for (let j = i + 1; j < list.length; j++) if (clash(use.kind, use.top, use.bottom, list[j], false, this.loose) === 1) count++;
      }
    }
    const size = m.n * 4;
    this.routes.forEach(route => {
      for (const step of route.steps) {
        const face = Math.floor(step / size), e = step % size;
        if (face === SOLDER) continue;
        count += m.cross[face][e];
        if (!(e & 1)) continue;
        const other = otherDiagonal(m, e);
        if (other < 0) continue;
        if (m.run[face][other]) count++;
        // Each pair of crossing diagonals once: from the south-east one.
        if ((e & 3) === 1) count += (this.edgeNets[face][other] ?? []).length;
      }
    });
    return count;
  }
}
