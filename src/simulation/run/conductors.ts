import {breadboardStripAt} from "../../project-file/breadboard";
import {layoutProject} from "../../project-file/layouts";
import {panelCuts} from "../../project-file/panels";
import type {ProjectFile} from "../../project-file/project-file";
import {onWireInside} from "../../project-file/schematic/schematic-nets";
import {holesAlong, isSolderPath, legsMeet, wireLegs, wirePoints} from "../../project-file/wire-path";
import type {SimPlace} from "../netlist/netlist";
import type {SimulationCircuit} from "./simulation";

// The metal a circuit's currents run through: its wires, solder paths and strips, on the picture of it
// the simulation was made from, and how much of what goes in and out at the pins each stretch of them
// carries. The simulation itself needs none of it, as a net is one node to it. It's for showing the
// current on its way: which wire carries what, and which way.
//
// A net's metal is a mesh of stretches between the places where something joins it. What each carries
// follows from its resistance and the currents at the net's pins, in proportion, so it's worked out
// once, as so much of each pin's current, and a frame's currents then only have to be added up.

/** A stretch of metal with nothing joining it between its ends. */
export interface SimConductor {
  // "part": from one lead to the other of a part that has two. "link": between two labels of a
  // schematic that have one name; nothing is drawn there.
  kind: "wire" | "solder" | "strip" | "part" | "link";
  // The net it's part of; a part's is its first lead's.
  net: number;
  // Which of the picture's wires it's on, or which of the circuit's parts it runs through.
  wire?: number;
  part?: number;
  // From its first end to its other, with its corners.
  points: SimPlace[];
  // Its current from the first end to the other: so much of each of these of a frame's `amps`.
  shares: [number, number][];
  // Stretches one after another carry the same current: they're one chain, and this one starts so far
  // along it (in the units of its points).
  chain: number;
  along: number;
}

/** Every stretch of metal of the picture a circuit was made from. */
export function conductorsOf(project: ProjectFile, circuit: SimulationCircuit): SimConductor[] {
  const mesh = new Mesh(circuit);
  if (circuit.source === "schematic") meshOfSchematic(mesh, project);
  else meshOfLayout(mesh, layoutProject(project, circuit.source));
  return mesh.finish();
}

/** What a conductor carries, from its first end to its other, in A. */
export function currentIn({shares}: Pick<SimConductor, "shares">, amps: ArrayLike<number>): number {
  let sum = 0;
  for (const [index, share] of shares) sum += amps[index] * share;
  return sum;
}

// --- The mesh ---

interface Edge {
  kind: SimConductor["kind"];
  a: number;
  b: number;
  points: SimPlace[];
  // Compared with a piece of wire one hole long.
  ohms: number;
  wire?: number;
}

// Beside a wire's, a hole's length of each.
const OHMS = {wire: 1, solder: 1.5, strip: 4, link: 1e-3};

const keyOf = ([x, y]: SimPlace) => `${x},${y}`;
const distance = ([x1, y1]: SimPlace, [x2, y2]: SimPlace) => Math.hypot(x2 - x1, y2 - y1);
const lengthOf = (points: SimPlace[]) => points.slice(1).reduce((sum, point, i) => sum + distance(points[i], point), 0);

class Mesh {
  private readonly nodes = new Map<string, number>();
  readonly places: SimPlace[] = [];
  private readonly edges: Edge[] = [];
  // Where a pin or a supply's end is: the places in a frame's `amps` of what goes out of the metal there.
  private readonly taps: number[][] = [];
  private readonly nets: (number | undefined)[] = [];

  constructor(private readonly circuit: SimulationCircuit) {}

  /** Every place a current goes in or out, but those `nowhere` says have no metal. */
  tapAll(nowhere: (at: SimPlace) => boolean = () => false) {
    const {parts, supplies, supplyAmps} = this.circuit;
    for (const {pins, amps} of parts) pins.forEach((pin, i) => this.tap(pin.at, pin.net, amps[i], nowhere(pin.at) ? this.apart(pin.at) : this.node(pin.at)));
    supplies.forEach(({plus, minus}, i) => {
      this.tap(plus.at, plus.net, supplyAmps[i][0]);
      this.tap(minus.at, minus.net, supplyAmps[i][1]);
    });
  }

  private tap(at: SimPlace, net: number, amps: number, node = this.node(at)) {
    this.taps[node].push(amps);
    this.nets[node] = net;
  }

  node(at: SimPlace): number {
    const key = keyOf(at);
    let node = this.nodes.get(key);
    if (node === undefined) {
      this.nodes.set(key, node = this.places.length);
      this.places.push(at);
      this.taps.push([]);
      this.nets.push(undefined);
    }
    return node;
  }

  /** A place of its own, whatever else is there: a cut hole, where nothing joins. */
  apart(at: SimPlace): number {
    this.places.push(at);
    this.taps.push([]);
    this.nets.push(undefined);
    return this.places.length - 1;
  }

  /** The places joined so far that `inside` says are on something. */
  placesWhere(inside: (at: SimPlace) => boolean): SimPlace[] {
    return this.places.filter(inside);
  }

  join(kind: keyof typeof OHMS, points: SimPlace[], wire?: number, a = this.node(points[0]), b = this.node(points[points.length - 1])) {
    if (a === b) return;
    this.edges.push({kind, a, b, points, ohms: OHMS[kind] * Math.max(lengthOf(points), 1e-3), ...(wire !== undefined ? {wire} : {})});
  }

  finish(): SimConductor[] {
    const {edges, places, nets} = this;
    const at: number[][] = places.map(() => []);
    edges.forEach(({a, b}, i) => {
      at[a].push(i);
      at[b].push(i);
    });
    // Which net each bit of metal is on: any of its pins says.
    const seen = new Set<number>();
    const conductors: SimConductor[] = [];
    let chains = 0;
    for (let start = 0; start < places.length; start++) {
      if (seen.has(start)) continue;
      seen.add(start);
      const group = [start];
      for (const node of group) {
        for (const i of at[node]) {
          for (const next of [edges[i].a, edges[i].b]) {
            if (seen.has(next)) continue;
            seen.add(next);
            group.push(next);
          }
        }
      }
      const net = group.map(node => nets[node]).find(item => item !== undefined);
      const own = [...new Set(group.flatMap(node => at[node]))];
      if (net === undefined || !own.length) continue;
      const shares = this.solve(group, own, at);
      for (const {items} of this.chainsOf(own, at)) {
        const chain = chains++;
        let along = 0;
        let last: SimConductor | undefined;
        for (const {edge, back} of items) {
          const {kind, wire} = edges[edge];
          const points = back ? [...edges[edge].points].reverse() : edges[edge].points;
          if (last && last.kind === kind && last.wire === wire) {
            last.points.push(...points.slice(1));
          } else {
            last = {
              kind, net, ...(wire !== undefined ? {wire} : {}), points: [...points],
              shares: shares.get(edge)?.map(([amps, share]) => [amps, back ? -share : share]) ?? [], chain, along,
            };
            if (kind !== "link") conductors.push(last);
          }
          along += lengthOf(points);
        }
      }
    }
    this.circuit.parts.forEach(({pins, amps}, part) => {
      if (pins.length !== 2) return;
      conductors.push({kind: "part", net: pins[0].net, part, points: [pins[0].at, pins[1].at], shares: [[amps[0], 0.5], [amps[1], -0.5]], chain: chains++, along: 0});
    });
    return conductors;
  }

  // Stretches one after another with nothing joining in between, each told which way along it goes.
  private chainsOf(own: number[], at: number[][]): {items: {edge: number; back: boolean}[]}[] {
    const {edges, taps} = this;
    const passes = (node: number) => at[node].length === 2 && !taps[node].length;
    const used = new Set<number>();
    const follow = (from: number, first: number): {edge: number; back: boolean}[] => {
      const items: {edge: number; back: boolean}[] = [];
      let node = from, edge: number | undefined = first;
      while (edge !== undefined && !used.has(edge)) {
        used.add(edge);
        const back: boolean = edges[edge].a !== node;
        items.push({edge, back});
        node = back ? edges[edge].a : edges[edge].b;
        const last: number = edge;
        edge = passes(node) ? at[node].find(other => other !== last) : undefined;
      }
      return items;
    };
    const chains: {items: {edge: number; back: boolean}[]}[] = [];
    // From every end first; what's left then is a ring.
    for (const edge of own) {
      for (const node of [edges[edge].a, edges[edge].b]) if (!used.has(edge) && !passes(node)) chains.push({items: follow(node, edge)});
    }
    for (const edge of own) if (!used.has(edge)) chains.push({items: follow(edges[edge].a, edge)});
    return chains;
  }

  // How much of each tap's current each stretch carries, from its `a` to its `b`.
  private solve(group: number[], own: number[], at: number[][]): Map<number, [number, number][]> {
    const {edges, taps} = this;
    const shares = new Map<number, [number, number][]>();
    const add = (edge: number, amps: number[], share: number) => {
      if (Math.abs(share) < 1e-6) return;
      const list = shares.get(edge) ?? [];
      shares.set(edge, list);
      for (const item of amps) list.push([item, share]);
    };
    const tapped = group.filter(node => taps[node].length);
    if (tapped.length < 2) return shares;
    // Without a ring in it there's one way to go: a stretch carries what's taken out beyond it.
    if (own.length === group.length - 1) {
      const {order, up} = this.treeFrom(tapped[0], at);
      const beyond = new Map<number, number[]>();
      for (let i = order.length - 1; i > 0; i--) {
        const node = order[i], edge = up.get(node) as number;
        const amps = [...(beyond.get(node) ?? []), ...taps[node]];
        const parent = edges[edge].a === node ? edges[edge].b : edges[edge].a;
        beyond.set(parent, [...(beyond.get(parent) ?? []), ...amps]);
        add(edge, amps, edges[edge].b === node ? 1 : -1);
      }
      return shares;
    }
    // Else it divides by the resistances: the voltages one amp taken out at each place makes, from
    // the first place on.
    const index = new Map(group.map((node, i) => [node, i - 1]));
    const size = group.length - 1;
    const matrix = Array.from({length: size}, () => new Float64Array(size));
    for (const i of own) {
      const a = index.get(edges[i].a) as number, b = index.get(edges[i].b) as number, siemens = 1 / edges[i].ohms;
      if (a >= 0) matrix[a][a] += siemens;
      if (b >= 0) matrix[b][b] += siemens;
      if (a >= 0 && b >= 0) {
        matrix[a][b] -= siemens;
        matrix[b][a] -= siemens;
      }
    }
    factor(matrix);
    for (const node of tapped) {
      const out = index.get(node) as number;
      if (out < 0) continue;
      const volts = new Float64Array(size);
      volts[out] = -1;
      solveWith(matrix, volts);
      const voltsAt = (which: number) => {
        const i = index.get(which) as number;
        return i < 0 ? 0 : volts[i];
      };
      for (const i of own) add(i, taps[node], (voltsAt(edges[i].a) - voltsAt(edges[i].b)) / edges[i].ohms);
    }
    return shares;
  }

  private treeFrom(root: number, at: number[][]): {order: number[]; up: Map<number, number>} {
    const order = [root];
    const up = new Map<number, number>();
    for (const node of order) {
      for (const edge of at[node]) {
        if (up.get(node) === edge) continue;
        const next = this.edges[edge].a === node ? this.edges[edge].b : this.edges[edge].a;
        up.set(next, edge);
        order.push(next);
      }
    }
    return {order, up};
  }
}

// Cholesky's: the matrix is the same either way across its diagonal, and never singular.
function factor(matrix: Float64Array[]) {
  for (let i = 0; i < matrix.length; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = matrix[i][j];
      for (let k = 0; k < j; k++) sum -= matrix[i][k] * matrix[j][k];
      matrix[i][j] = i === j ? Math.sqrt(sum) : sum / matrix[j][j];
    }
  }
}

function solveWith(matrix: Float64Array[], values: Float64Array) {
  for (let i = 0; i < values.length; i++) {
    for (let k = 0; k < i; k++) values[i] -= matrix[i][k] * values[k];
    values[i] /= matrix[i][i];
  }
  for (let i = values.length - 1; i >= 0; i--) {
    for (let k = i + 1; k < values.length; k++) values[i] -= matrix[k][i] * values[k];
    values[i] /= matrix[i][i];
  }
}

// --- Each picture's metal ---

function meshOfLayout(mesh: Mesh, project: ProjectFile) {
  const {board, wires} = project;
  const cuts = new Set(panelCuts(board).map(at => keyOf(place(at))));
  // What's in a cut hole, or on a breadboard where there's no hole, joins nothing there: a place of
  // its own, which nothing else can be at.
  const nowhere = (at: SimPlace) => cuts.has(keyOf(at)) || (board.type === "breadboard" && !breadboardStripAt(board, at));
  mesh.tapAll(nowhere);

  const solder = wires.flatMap((wire, i) => isSolderPath(wire) ? [{i, legs: wireLegs(wire)}] : []);
  wires.forEach((wire, i) => {
    if (isSolderPath(wire)) return;
    const [a, b] = [wire.from, wire.to].map(at => nowhere(place(at)) ? mesh.apart(place(at)) : mesh.node(place(at)));
    mesh.join("wire", wirePoints(wire).map(place), i, a, b);
  });
  for (const {i, legs} of solder) {
    for (const leg of legs) {
      // Everywhere another path touches it is a place too, between two holes or not.
      const stops = new Map<string, {at: SimPlace; along: number}>();
      const stop = (at: SimPlace, along: number) => stops.set(keyOf(at), {at, along});
      stop(place(leg.from), 0);
      for (const {at, along} of holesAlong(leg)) stop(place(at), along);
      for (const other of solder) {
        if (other.i === i) continue;
        for (const meeting of other.legs) {
          const met = legsMeet(leg, meeting);
          if (met) stop([met.at[0], met.at[1]], met.t);
        }
      }
      stop(place(leg.to), 1);
      const list = [...stops.values()].sort((a, b) => a.along - b.along);
      // A cut hole has no copper to solder to: the path goes over it.
      const kept = list.filter(({at}) => !cuts.has(keyOf(at)));
      for (let k = 1; k < kept.length; k++) mesh.join("solder", [kept[k - 1].at, kept[k].at], i);
    }
  }

  // Strips, each board's its own: from one place in use to the next.
  for (const own of board.panels ?? [{...board, x: 0, y: 0}]) {
    if (own.type !== "stripboard") continue;
    const horizontal = own.strips === "horizontal";
    const [line, along] = horizontal ? [1, 0] : [0, 1];
    const used = new Map<number, SimPlace[]>();
    for (const at of mesh.placesWhere(at => onHole(at, own) && !cuts.has(keyOf(at)))) used.set(at[line], [...(used.get(at[line]) ?? []), at]);
    for (const [strip, places] of used) {
      places.sort((a, b) => a[along] - b[along]);
      for (let k = 1; k < places.length; k++) {
        const from = places[k - 1], to = places[k];
        let cut = false;
        for (let i = from[along] + 1; i < to[along]; i++) cut ||= cuts.has(keyOf(horizontal ? [i, strip] : [strip, i]));
        if (!cut) mesh.join("strip", [from, to]);
      }
    }
  }
  if (board.type === "breadboard") {
    const used = new Map<string, SimPlace[]>();
    for (const at of mesh.placesWhere(place => !nowhere(place))) {
      const strip = breadboardStripAt(board, at);
      if (strip) used.set(keyOf(place(strip[0])), [...(used.get(keyOf(place(strip[0]))) ?? []), at]);
    }
    for (const places of used.values()) {
      places.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      for (let k = 1; k < places.length; k++) mesh.join("strip", [places[k - 1], places[k]]);
    }
  }
}

const place = (at: readonly number[]): SimPlace => [at[0], at[1]];
const onHole = ([col, row]: SimPlace, {x, y, cols, rows}: {x: number; y: number; cols: number; rows: number}) =>
  Number.isInteger(col) && Number.isInteger(row) && col >= x && row >= y && col < x + cols && row < y + rows;

function meshOfSchematic(mesh: Mesh, {schematic}: ProjectFile) {
  if (!schematic) return;
  mesh.tapAll();
  for (const {from, to} of schematic.wires) {
    mesh.node(place(from));
    mesh.node(place(to));
  }
  for (const {at} of schematic.labels) mesh.node(place(at));
  schematic.wires.forEach((wire, i) => {
    const start = place(wire.from);
    const inside = mesh.placesWhere(at => onWireInside(at, wire)).sort((a, b) => distance(start, a) - distance(start, b));
    const stops = [start, ...inside, place(wire.to)];
    for (let k = 1; k < stops.length; k++) mesh.join("wire", [stops[k - 1], stops[k]], i);
  });
  // Labels of one name are one net, whatever's between them.
  const first = new Map<string, SimPlace>();
  for (const {name, at} of schematic.labels) {
    const key = name.trim().toUpperCase();
    const other = first.get(key);
    if (other) mesh.join("link", [other, place(at)]);
    else first.set(key, place(at));
  }
}
