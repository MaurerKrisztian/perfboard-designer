import {panelGrid} from "../panels";
import {topPinAccess} from "../mounting";
import {GRID_PITCH_PX, GridPos} from "../grid";
import {ProjectFile, SavedBreadboard} from "../project-file";
import {boardPins, computeNets, Net, NetPin, netName} from "../nets";
import {partPins} from "../pin-positions";
import {isOnBoard} from "../off-board";
import {connectorPins, isLead, wireFittings} from "../wire-fittings";
import {pluggedParts} from "../plugged-parts";
import {holesAlong, isBottomWire, isSolderPath, legsMeet, solderPathHoles, WireLeg, wireLegs} from "../wire-path";
import {alignedRequirements, requiredPinKey} from "../requirements";
import {getComponentBodyAcross, getComponentBodySize, getComponentDefinition} from "../../parts/component-definitions";
import {AutorouteOptions} from "./options";
import {type BreadboardBlock, breadboardBlocks, breadboardHole, breadboardShape, breadboardStrips, MAX_BREADBOARDS} from "../breadboard";
import {supplyRails} from "../rails";

// The board as the autorouter sees it: a grid of holes, what's in each already (pins, wire ends,
// solder, strips' copper, cuts, parts' bodies), whose each hole is (which net it's joined to), and
// the nets to route, each as islands of pins the board joins already. Worked out once per run from
// the project file; the router then only adds to it. See autoroute.ts.

// Where a wire may go: a jumper on the component side, a jumper on the solder side, a solder path
// (on the copper side, joining every hole it covers) or, on a stripboard, along a strip's copper.
export const TOP = 0;
export const BOTTOM = 1;
export const SOLDER = 2;
export const COPPER = 3;
export type Layer = typeof TOP | typeof BOTTOM | typeof SOLDER | typeof COPPER;

// The eight ways out of a hole, clockwise from east: even ones straight, odd ones diagonal.
export const DX = [1, 1, 0, -1, -1, -1, 0, 1];
export const DY = [0, 1, 1, 1, 0, -1, -1, -1];

// Which line a wire passing straight over a hole runs along (two along different lines cross
// there), or that it bends there. ANGLED: an existing wire at an angle that isn't a multiple of 45°.
export const H = 1;
export const V = 2;
export const D1 = 4;
export const D2 = 8;
export const ANGLED = 16;
export const BEND = 32;
export const STRAIGHT = H | V | D1 | D2 | ANGLED;
export const lineClass = (dir: number) => [H, D1, V, D2][dir & 3];

// A pin no requirement mentions: no net's, so neither joined to one nor kept from one.
export const NEUTRAL = -1;

// Neither a DIP nor its socket leaves reliable clearance for a top jumper.
export const DIP_BODY = -3;

export interface Island {
  // Holes on the board it already holds: pins, wire ends, solder paths' holes and, on a stripboard,
  // the copper between them. Any of them will do to connect it.
  holes: number[];
  // Its pins off the board, reached only by a lead.
  offBoard: GridPos[];
  pins: number;
}

export interface RouteNet {
  // Its index among the nets routed, and the owner of what's laid for it.
  owner: number;
  id: string;
  name?: string;
  // Its pins on the board (or off it).
  pins: NetPin[];
  // Pins it requires that no part on the board has.
  missingPins: number;
  // Groups of its pins already joined to each other.
  islands: Island[];
  // Why it isn't routed: the board already joins it to another net.
  blocked?: "shorted" | "strip";
  // The parts it has a pin of (indexes in partPins() order).
  parts: number[];
}

export interface RouteModel {
  cols: number;
  rows: number;
  n: number;
  panelRuns?: number[][];
  strips?: "horizontal" | "vertical";
  // A breadboard's strips: fixed, never cut, and only its terminal strips' holes carry copper a
  // route may run along (its rails join their holes too, but sideways, so they're only ever a net's
  // own); each hole takes one lead or one wire end (`oneEach`).
  fixedStrips?: boolean;
  // Which of several breadboards each hole is on, by a number for each place one may stand in.
  block?: Uint8Array;
  oneEach?: boolean;
  // The hole has strip copper a route may run along (on a stripboard every hole; on a breadboard its
  // terminal strips').
  copper: Uint8Array;
  layers: Layer[];
  // The hole one step away in each direction (n*8), -1 off the board.
  nbr: Int32Array;
  // The holes before and after one along its strip (n*2), -1 none.
  stripNbr: Int32Array;
  cut: Uint8Array;
  // All electrical pins, including SMD pads, and the subset protruding through the top face.
  pin: Uint8Array;
  throughPin: Uint8Array;
  // Hardware leaves no room for wires or solder on either face.
  hardware: Uint8Array;
  // Holes unavailable to a new top jumper (pin access or an existing top wire end).
  topBlocked: Uint8Array;
  // Downward-facing header housings cover the pin on the solder side.
  bottomBlocked: Uint8Array;
  // In Jumpers mode only short bridges to occupied pins are allowed.
  bridgesOnly: boolean;
  // Who the hole is joined to already: a routed net (0…), another owner, or -1 for nobody.
  owner: Int32Array;
  // Jumper ends in the hole.
  ends: Uint8Array;
  // A solder path covers it.
  solder: Uint8Array;
  // Jumpers passing or bending over it, by face: line classes and BEND.
  pass: [Uint8Array, Uint8Array];
  // Under a part's body on the component side: the part's index (in partPins() order), -1 none,
  // -2 several, DIP_BODY always blocked (even where bodies overlap).
  covered: Int32Array;
  // Steps (n*4: from each hole east, south-east, south and south-west) under a part's body, the same.
  under: Int32Array;
  // A breadboard's holes that a module, a chip or another rigid part stands over: out of reach once
  // it's plugged in.
  hidden: Uint8Array;
  // How many more leads each connector's pin takes, by its place ("col,row", on the board or off
  // it): a header pin, a JST pin or a female header's socket one plug, a socket a part is plugged
  // into none, less the leads fastened there already. A screw terminal's clamp and a soldered pin
  // take any number, so they aren't listed.
  plugRoom: Map<string, number>;
  // The hole is a connector's pin (a lead's end is plugged or screwed in there).
  connector: Uint8Array;
  // A jumper lying along the step, by face.
  run: [Uint8Array, Uint8Array];
  // Jumpers crossing the step between its holes, by face.
  cross: [Uint8Array, Uint8Array];
  // The owner of a solder path along or across the step (-1 none, -2 several).
  solderEdge: Int32Array;
  // The owner of a diagonal solder path passing by the hole, between two of its neighbours.
  solderCorner: Int32Array;
  nets: RouteNet[];
}

// The step from hole `h` in direction `dir`, as an index into the n*4 step arrays.
export function edgeIndex(model: Pick<RouteModel, "nbr">, h: number, dir: number): number {
  return dir < 4 ? h * 4 + dir : model.nbr[h * 8 + dir] * 4 + (dir - 4);
}

// The other diagonal in the square a diagonal step crosses, or -1.
export function otherDiagonal(model: Pick<RouteModel, "nbr">, edge: number): number {
  const h = edge >> 2, dir = edge & 3;
  if (dir === 1) {
    const east = model.nbr[h * 8];
    return east < 0 ? -1 : east * 4 + 3;
  }
  if (dir === 3) {
    const west = model.nbr[h * 8 + 4];
    return west < 0 ? -1 : west * 4 + 1;
  }
  return -1;
}

// The two holes beside a diagonal step: the corners of its square it doesn't touch.
export function diagonalCorners(model: Pick<RouteModel, "nbr">, edge: number): [number, number] {
  const h = edge >> 2, dir = edge & 3;
  const south = model.nbr[h * 8 + 2];
  return dir === 1 ? [model.nbr[h * 8], south] : [model.nbr[h * 8 + 4], south];
}

// The diagonal steps that pass by hole `h` (between two of its neighbours), up to four.
export function stepsPassingBy(model: Pick<RouteModel, "nbr">, h: number): number[] {
  const up = model.nbr[h * 8 + 6], left = model.nbr[h * 8 + 4], right = model.nbr[h * 8];
  const steps: number[] = [];
  // Above it, south-west and south-east from the hole above.
  if (up >= 0 && left >= 0) steps.push(up * 4 + 3);
  if (up >= 0 && right >= 0) steps.push(up * 4 + 1);
  // Beside it, from the holes left and right of it.
  if (left >= 0 && model.nbr[left * 8 + 2] >= 0) steps.push(left * 4 + 1);
  if (right >= 0 && model.nbr[right * 8 + 2] >= 0) steps.push(right * 4 + 3);
  return steps;
}

const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : a;
const mergeOwner = (was: number, owner: number) => was === -1 ? owner : was === owner ? was : -2;

function legClass(leg: WireLeg): number {
  const dx = leg.to[0] - leg.from[0], dy = leg.to[1] - leg.from[1];
  if (!dy) return H;
  if (!dx) return V;
  if (dx === dy) return D1;
  if (dx === -dy) return D2;
  return ANGLED;
}

function dirOf(dx: number, dy: number): number {
  for (let d = 0; d < 8; d++) if (DX[d] === dx && DY[d] === dy) return d;
  return -1;
}

// Union-find over the board's groups of joined things.
class Groups {
  parent: Int32Array;
  constructor(count: number) {
    this.parent = new Int32Array(count).map((_, i) => i);
  }
  find(g: number): number {
    let root = g;
    while (this.parent[root] !== root) root = this.parent[root];
    while (this.parent[g] !== root) [g, this.parent[g]] = [this.parent[g], root];
    return root;
  }
}

export function prepareRoute(project: ProjectFile, options: AutorouteOptions, netIds?: readonly string[]): RouteModel {
  const {board} = project;
  const {cols, rows} = board;
  const n = cols * rows;
  const holeAt = ([c, r]: GridPos) => isOnBoard(board, [c, r]) ? r * cols + c : -1;
  const stripboard = board.type === "stripboard";
  const breadboard = board.type === "breadboard";
  const withCuts = stripboard && options.cuts;

  const nbr = new Int32Array(n * 8).fill(-1);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      for (let d = 0; d < 8; d++) {
        const x = c + DX[d], y = r + DY[d];
        if (x >= 0 && y >= 0 && x < cols && y < rows) nbr[(r * cols + c) * 8 + d] = y * cols + x;
      }
    }
  }
  const horizontal = board.type === "stripboard" && board.strips === "horizontal";
  const stripNbr = new Int32Array(n * 2).fill(-1);
  const copper = new Uint8Array(n);
  if (stripboard) {
    copper.fill(1);
    for (let h = 0; h < n; h++) {
      stripNbr[h * 2] = nbr[h * 8 + (horizontal ? 4 : 6)];
      stripNbr[h * 2 + 1] = nbr[h * 8 + (horizontal ? 0 : 2)];
    }
  }
  const cut = new Uint8Array(n);
  // A jumper may pass over a gap, but an end, junction or solder path needs
  // a pad. Existing copper is fixed, including where two boards face each other.
  const grid = board.panels && panelGrid(board.panels, cols, rows);
  if (grid) {
    for (let h = 0; h < n; h++) if (!grid.boardAt[h]) cut[h] = 1;
    for (const h of grid.cuts) cut[h] = 1;
  }
  if (board.type === "stripboard") for (const at of board.cuts) if (holeAt(at) >= 0) cut[holeAt(at)] = 1;
  // A breadboard: where it has no hole nothing joins (as a cut hole); its terminal strips run down
  // its columns, five holes each.
  if (board.type === "breadboard") {
    for (let h = 0; h < n; h++) if (!breadboardHole(board, [h % cols, Math.floor(h / cols)])) cut[h] = 1;
    for (const strip of breadboardStrips(board)) {
      if (strip.length !== 5 || strip[0][0] !== strip[4][0]) continue;
      const holes = strip.map(holeAt);
      holes.forEach((h, i) => {
        copper[h] = 1;
        stripNbr[h * 2] = holes[i - 1] ?? -1;
        stripNbr[h * 2 + 1] = holes[i + 1] ?? -1;
      });
    }
  }

  // Owners: each net routed (0…), then each other required net, then each pin required unused. The
  // requirements as the checks take them (alignedRequirements()): a part whose two leads are alike
  // the way round the board has it, so a resistor wired the other way isn't a net joined to another.
  const entries = [...project.placedIcs, ...project.placedStandardComponents, ...project.placedAdvancedComponents];
  const idOf = new Map(entries.map(entry => [entry.ref, entry.instanceId ?? entry.ref]));
  const boardNets = computeNets(project);
  const requirements = alignedRequirements(project, boardNets.nets);
  const required = requirements?.nets ?? [];
  const chosen = netIds ? required.filter(net => netIds.includes(net.id)) : required;
  const ownerOfKey = new Map<string, number>();
  let owners = 0;
  for (const net of chosen) {
    const owner = owners++;
    for (const pin of net.pins) if (!ownerOfKey.has(requiredPinKey(pin))) ownerOfKey.set(requiredPinKey(pin), owner);
  }
  const routedCount = owners;
  for (const net of required) {
    if (chosen.includes(net)) continue;
    const owner = owners++;
    for (const pin of net.pins) if (!ownerOfKey.has(requiredPinKey(pin))) ownerOfKey.set(requiredPinKey(pin), owner);
  }
  for (const pin of requirements?.unused ?? []) if (!ownerOfKey.has(requiredPinKey(pin))) ownerOfKey.set(requiredPinKey(pin), owners++);
  const isRouted = (owner: number) => owner >= 0 && owner < routedCount;
  const keyOf = (pin: NetPin) => requiredPinKey({componentId: idOf.get(pin.ref) ?? pin.ref, pin: pin.pin});
  const pinOwner = (pin: NetPin) => ownerOfKey.get(keyOf(pin)) ?? NEUTRAL;

  // What's joined already. With cuts allowed, a stripboard's strips are left out here: whether two
  // things on one strip stay joined is decided below, as a cut can part them.
  const netlist = withCuts
    ? computeNets({...project, board: {type: "perfboard", cols, rows, ...(board.offBoardSpace ? {offBoardSpace: board.offBoardSpace} : {})}})
    : boardNets;
  const groupOfNet = new Map(netlist.nets.map((net, g) => [net, g]));
  const groupAt = new Int32Array(n).fill(-1);
  for (let h = 0; h < n; h++) {
    if (cut[h]) continue;
    const net = netlist.netAt([h % cols, Math.floor(h / cols)]);
    if (net) groupAt[h] = groupOfNet.get(net) as number;
  }
  const groups = new Groups(netlist.nets.length);
  const ownersOf = netlist.nets.map(net => new Set(net.pins.map(pinOwner).filter(owner => owner !== NEUTRAL)));
  const join = (a: number, b: number) => {
    const ra = groups.find(a), rb = groups.find(b);
    if (ra === rb) return;
    groups.parent[ra] = rb;
    for (const owner of ownersOf[ra]) ownersOf[rb].add(owner);
  };
  // Two groups may share a strip unless that would join a routed net to anyone else's.
  const mayShare = (a: number, b: number) => {
    const all = new Set([...ownersOf[groups.find(a)], ...ownersOf[groups.find(b)]]);
    return all.size <= 1 || ![...all].some(isRouted);
  };

  // A stripboard's strips, as runs of holes between its cuts.
  const segments: number[][] = [];
  if (stripboard) {
    const lines = horizontal ? rows : cols, along = horizontal ? cols : rows;
    for (let line = 0; line < lines; line++) {
      let segment: number[] = [];
      for (let i = 0; i < along; i++) {
        const h = horizontal ? line * cols + i : i * cols + line;
        if (cut[h]) {
          if (segment.length) segments.push(segment);
          segment = [];
        } else segment.push(h);
      }
      if (segment.length) segments.push(segment);
    }
  }

  // Strips' copper between things, and pairs of things too close on one strip to cut between.
  const copperOf = new Int32Array(n).fill(-1);
  const stuck: [number, number][] = [];
  if (withCuts) {
    for (let changed = true; changed;) {
      changed = false;
      for (const segment of segments) {
        let previous = -1;
        for (const h of segment) {
          if (groupAt[h] < 0) continue;
          if (previous >= 0 && groups.find(previous) !== groups.find(groupAt[h]) && mayShare(previous, groupAt[h])) {
            join(previous, groupAt[h]);
            changed = true;
          }
          previous = groupAt[h];
        }
      }
    }
    for (const segment of segments) {
      let last = -1;
      segment.forEach((h, i) => {
        if (groupAt[h] < 0) return;
        if (last >= 0) {
          const a = groups.find(groupAt[segment[last]]), b = groups.find(groupAt[h]);
          if (a === b) for (let k = last + 1; k < i; k++) copperOf[segment[k]] = a;
          else if (i === last + 1) stuck.push([a, b]);
        }
        last = i;
      });
    }
  }

  // Each group's owner: a routed net, or someone the routed nets keep clear of.
  let obstacles = 1_000_000;
  const rootOwner = new Map<number, number>();
  const shorted = new Map<number, "shorted" | "strip">();
  const ownerOfRoot = (root: number) => {
    let owner = rootOwner.get(root);
    if (owner === undefined) {
      const all = [...ownersOf[root]];
      owner = all.length === 1 ? all[0] : obstacles++;
      if (all.length > 1) for (const o of all) if (isRouted(o)) shorted.set(o, "shorted");
      rootOwner.set(root, owner);
    }
    return owner;
  };
  for (const [a, b] of stuck) {
    const oa = ownerOfRoot(a), ob = ownerOfRoot(b);
    if (oa === ob) continue;
    if (isRouted(oa)) shorted.set(oa, "strip");
    if (isRouted(ob)) shorted.set(ob, "strip");
  }

  const owner = new Int32Array(n).fill(-1);
  const holesOfRoot = new Map<number, number[]>();
  for (let h = 0; h < n; h++) {
    const root = groupAt[h] >= 0 ? groups.find(groupAt[h]) : copperOf[h];
    if (root < 0) continue;
    owner[h] = ownerOfRoot(root);
    holesOfRoot.set(root, [...(holesOfRoot.get(root) ?? []), h]);
  }

  const pins = boardPins(project);
  const parts = partPins(project);
  const pin = new Uint8Array(n), throughPin = new Uint8Array(n);
  const hardware = new Uint8Array(n);
  for (const part of parts) {
    if (part.mountingHole && isOnBoard(board, part.mountingHole)) {
      for (const at of part.coveredHoles) if (holeAt(at) >= 0) hardware[holeAt(at)] = 1;
    }
    for (const p of part.pins) {
      const h = holeAt(p.at);
      if (h < 0) continue;
      pin[h] = 1;
      if (part.side !== "bottom") throughPin[h] = 1;
    }
  }

  const plugged = pluggedParts(project, parts);
  const topBlocked = new Uint8Array(n), bottomBlocked = new Uint8Array(n);
  for (const {at, thin, bottomHeader} of topPinAccess(project, parts, plugged).values()) {
    if (bottomHeader) bottomBlocked[holeAt(at)] = 1;
    if (options.separateHoles || !thin) topBlocked[holeAt(at)] = 1;
  }

  // The nets to route, each as its islands.
  const pinsOfRoot = new Map<number, NetPin[]>();
  netlist.nets.forEach((net, g) => {
    const root = groups.find(g);
    for (const p of net.pins) pinsOfRoot.set(root, [...(pinsOfRoot.get(root) ?? []), p]);
  });
  const onBoardKeys = new Set(pins.map(keyOf));
  const nets: RouteNet[] = chosen.map((net, index) => {
    const own = pins.filter(p => pinOwner(p) === index);
    const islands: Island[] = [];
    for (const [root, rootPins] of pinsOfRoot) {
      if (ownerOfRoot(root) !== index) continue;
      islands.push({
        holes: holesOfRoot.get(root) ?? [],
        offBoard: rootPins.filter(p => !isOnBoard(board, p.at)).map(p => p.at),
        pins: rootPins.filter(p => pinOwner(p) === index).length,
      });
    }
    const name = netName(own);
    const blocked = shorted.get(index);
    return {
      owner: index, id: net.id, ...(name ? {name} : {}), pins: own,
      missingPins: net.pins.filter(p => !onBoardKeys.has(requiredPinKey(p))).length,
      islands: islands.sort((a, b) => b.pins - a.pins),
      ...(blocked ? {blocked} : {}),
      parts: [],
    };
  });

  // What the wires on the board take up.
  const ends = new Uint8Array(n), solder = new Uint8Array(n);
  const pass: [Uint8Array, Uint8Array] = [new Uint8Array(n), new Uint8Array(n)];
  const run: [Uint8Array, Uint8Array] = [new Uint8Array(n * 4), new Uint8Array(n * 4)];
  const cross: [Uint8Array, Uint8Array] = [new Uint8Array(n * 4), new Uint8Array(n * 4)];
  const solderEdge = new Int32Array(n * 4).fill(-1);
  const solderCorner = new Int32Array(n).fill(-1);
  const groupOfWire = new Int32Array(project.wires.length).fill(-1);
  netlist.nets.forEach((net, g) => net.wires.forEach(i => groupOfWire[i] = g));
  const model = {nbr};
  const markLeg = (leg: WireLeg, face: typeof TOP | typeof BOTTOM | typeof SOLDER, wireOwner: number) => {
    const [x1, y1] = leg.from;
    const dx = leg.to[0] - x1, dy = leg.to[1] - y1;
    const steps = gcd(Math.abs(dx), Math.abs(dy));
    if (!steps) return;
    const sx = dx / steps, sy = dy / steps;
    // Between-pad legs can cross routing edges even when horizontal or vertical.
    const dir = leg.from.every(Number.isInteger) && leg.to.every(Number.isInteger) ? dirOf(sx, sy) : -1;
    if (dir >= 0) {
      for (let k = 0; k < steps; k++) {
        const a = holeAt([x1 + k * sx, y1 + k * sy]);
        if (a < 0 || nbr[a * 8 + dir] < 0) continue;
        const e = edgeIndex(model, a, dir);
        if (face === SOLDER) {
          solderEdge[e] = mergeOwner(solderEdge[e], wireOwner);
          if (dir & 1) for (const c of diagonalCorners(model, e)) if (c >= 0) solderCorner[c] = mergeOwner(solderCorner[c], wireOwner);
        } else run[face as typeof TOP | typeof BOTTOM][e] = 1;
      }
      return;
    }
    // At an angle that isn't a multiple of 45°: it crosses steps between their holes.
    const left = Math.max(0, Math.floor(Math.min(x1, leg.to[0])) - 1), right = Math.min(cols - 1, Math.max(x1, leg.to[0]) + 1);
    const top = Math.max(0, Math.floor(Math.min(y1, leg.to[1])) - 1), bottom = Math.min(rows - 1, Math.max(y1, leg.to[1]) + 1);
    for (let r = top; r <= bottom; r++) {
      for (let c = left; c <= right; c++) {
        for (let d = 0; d < 4; d++) {
          const b = nbr[(r * cols + c) * 8 + d];
          if (b < 0) continue;
          const meet = legsMeet(leg, {from: [c, r], to: [b % cols, Math.floor(b / cols)]});
          if (!meet || meet.t <= 0 || meet.t >= 1 || meet.u <= 0 || meet.u >= 1) continue;
          const e = (r * cols + c) * 4 + d;
          if (face === SOLDER) solderEdge[e] = mergeOwner(solderEdge[e], wireOwner);
          else cross[face as typeof TOP | typeof BOTTOM][e] = Math.min(255, cross[face as typeof TOP | typeof BOTTOM][e] + 1);
        }
      }
    }
  };
  project.wires.forEach((wire, i) => {
    const g = groupOfWire[i];
    const wireOwner = g >= 0 ? ownerOfRoot(groups.find(g)) : obstacles++;
    if (isSolderPath(wire)) {
      for (const at of solderPathHoles(wire)) if (holeAt(at) >= 0) solder[holeAt(at)] = 1;
      for (const leg of wireLegs(wire)) markLeg(leg, SOLDER, wireOwner);
      return;
    }
    for (const at of [wire.from, wire.to]) {
      const h = holeAt(at);
      if (h < 0) continue;
      ends[h] = Math.min(255, ends[h] + 1);
      if (!isBottomWire(wire)) topBlocked[h] = 1;
    }
    // A lead hangs in the air: only its ends count.
    if (isLead(wire, board)) return;
    const face = isBottomWire(wire) ? BOTTOM : TOP;
    for (const at of wire.via ?? []) if (at.every(Number.isInteger) && holeAt(at) >= 0) pass[face][holeAt(at)] |= BEND;
    for (const leg of wireLegs(wire)) {
      for (const {at} of holesAlong(leg)) if (holeAt(at) >= 0) pass[face][holeAt(at)] |= legClass(leg);
      markLeg(leg, face, wireOwner);
    }
  });

  // What the parts' bodies cover, on the component side, by part (its index in `parts`).
  const covered = new Int32Array(n).fill(-1), under = new Int32Array(n * 4).fill(-1);
  const hidden = new Uint8Array(n);
  const cover = (list: Int32Array, i: number, part: number) => {
    if (list[i] !== DIP_BODY) list[i] = part === DIP_BODY ? DIP_BODY : mergeOwner(list[i], part);
  };
  parts.forEach((part, partIndex) => {
    if (part.pins.some(p => !isOnBoard(board, p.at))) return;
    // A surface-mount part lies on the copper side, and one on neighbouring holes covers nothing there
    // but the step between its own pads.
    if (part.side === "bottom" || part.bottomHeader) return;
    const index = part.dip && !breadboard ? DIP_BODY : partIndex;
    const pinHoles = new Set(part.pins.map(p => holeAt(p.at)));
    const coverHole = (h: number) => {
      cover(covered, h, index);
      if (breadboard && part.body) hidden[h] = 1;
    };
    for (const at of part.coveredHoles) if (holeAt(at) >= 0) coverHole(holeAt(at));
    // Steps whose middle is inside `inside` (and holes, but its pins), in a box round the part.
    const mark = (box: {left: number; top: number; right: number; bottom: number}, inside: (x: number, y: number) => boolean) => {
      for (let r = Math.max(0, Math.floor(box.top) - 1); r <= Math.min(rows - 1, Math.ceil(box.bottom) + 1); r++) {
        for (let c = Math.max(0, Math.floor(box.left) - 1); c <= Math.min(cols - 1, Math.ceil(box.right) + 1); c++) {
          const h = r * cols + c;
          if (!pinHoles.has(h) && inside(c, r)) coverHole(h);
          for (let d = 0; d < 4; d++) {
            if (nbr[h * 8 + d] >= 0 && inside(c + DX[d] / 2, r + DY[d] / 2)) cover(under, h * 4 + d, index);
          }
        }
      }
    };
    if (part.body) {
      const box = part.body;
      mark(box, (x, y) => x > box.left + 1e-6 && x < box.right - 1e-6 && y > box.top + 1e-6 && y < box.bottom - 1e-6);
      return;
    }
    const def = part.kind === "standard-component" ? getComponentDefinition(part.part) : undefined;
    if (!def || part.pins.length !== 2) return;
    // A two-lead part: its leads along the line between its holes, and its body (as it's drawn:
    // a box round their middle, as long as its icon and as thick as its artwork) over them.
    const lead: WireLeg = {from: part.pins[0].at, to: part.pins[1].at};
    const [x1, y1] = lead.from, [x2, y2] = lead.to;
    const length = Math.hypot(x2 - x1, y2 - y1);
    if (!length) return;
    const ux = (x2 - x1) / length, uy = (y2 - y1) / length;
    const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
    const along = getComponentBodySize(def) / GRID_PITCH_PX / 2;
    const across = getComponentBodyAcross(def) / GRID_PITCH_PX * (def.artworkHalfThickness ?? 50) / 100;
    const reach = Math.max(along, across, length / 2) + 1;
    const box = {left: cx - reach, top: cy - reach, right: cx + reach, bottom: cy + reach};
    mark(box, (x, y) => {
      const a = (x - cx) * ux + (y - cy) * uy, b = (y - cy) * ux - (x - cx) * uy;
      return Math.abs(a) < along - 1e-6 && Math.abs(b) < across - 1e-6;
    });
    for (const {at} of holesAlong(lead)) if (holeAt(at) >= 0) cover(covered, holeAt(at), index);
    for (let r = Math.max(0, Math.min(y1, y2) - 1); r <= Math.min(rows - 1, Math.max(y1, y2) + 1); r++) {
      for (let c = Math.max(0, Math.min(x1, x2) - 1); c <= Math.min(cols - 1, Math.max(x1, x2) + 1); c++) {
        for (let d = 0; d < 4; d++) {
          const b = nbr[(r * cols + c) * 8 + d];
          if (b < 0) continue;
          const step: WireLeg = {from: [c, r], to: [b % cols, Math.floor(b / cols)]};
          const meet = legsMeet(step, lead);
          const crosses = !!meet && meet.t > 0 && meet.t < 1 && meet.u > 0 && meet.u < 1;
          if (crosses || alongLead(step, lead)) cover(under, (r * cols + c) * 4 + d, index);
        }
      }
    }
  });
  const plugRoom = new Map<string, number>();
  const placeKey = ([c, r]: GridPos) => `${c},${r}`;
  const socketsTaken = new Set<string>();
  for (const ref of plugged.keys()) {
    for (const pin of parts.find(part => part.ref === ref)?.pins ?? []) socketsTaken.add(placeKey(pin.at));
  }
  const connector = new Uint8Array(n);
  for (const fitting of connectorPins(project).values()) {
    if (holeAt(fitting.at) >= 0) connector[holeAt(fitting.at)] = 1;
    if (fitting.kind !== "screw") plugRoom.set(placeKey(fitting.at), socketsTaken.has(placeKey(fitting.at)) ? 0 : 1);
  }
  for (const ends of wireFittings(project)) {
    for (const fitting of [ends.from, ends.to]) {
      if (fitting && fitting.kind !== "screw") plugRoom.set(placeKey(fitting.at), (plugRoom.get(placeKey(fitting.at)) ?? 1) - 1);
    }
  }

  // On a breadboard the supply runs along its rails, as it's built by hand: the positive supply on
  // the + rails, ground on the − rails, the rail beside each half of the board a net has pins in, so
  // its pins there reach it with a short jumper. An empty rail given to a net is one more island
  // of it to join, and no one else's.
  if (breadboard) {
    const blocks = breadboardBlocks(board);
    const blockCols = breadboardShape(board.size).cols;
    // A pin beside the boards counts with the one at that end.
    const isOver = (block: BreadboardBlock, col: number) => Math.floor(Math.min(Math.max(col, 0), cols - 1) / blockCols) === block.across;
    const asNets: Net[] = nets.map(net => ({pins: net.pins, wires: [], holes: [], ...(net.name ? {name: net.name} : {})}));
    const supplies = supplyRails(project, {nets: asNets, netAt: () => undefined});
    const given = new Set<string>();
    asNets.forEach((asNet, i) => {
      const supply = supplies.get(asNet);
      const net = nets[i];
      if (!supply || supply.level === "negative" || net.blocked || given.has(supply.level)) return;
      given.add(supply.level);
      const sign = supply.level === "positive" ? "+" : "-";
      for (const block of blocks) for (const rail of block.rails) {
        const rows = rail.side === "top" ? block.upper : block.lower;
        if (rail.sign !== sign || !net.pins.some(pin => rows.includes(pin.at[1]) && isOver(block, pin.at[0]))) continue;
        const holes = rail.cols.map(col => holeAt([col, rail.row]));
        if (holes.some(h => owner[h] >= 0)) continue;
        for (const h of holes) owner[h] = net.owner;
        net.islands.push({holes, offBoard: [], pins: 0});
      }
    });
  }

  // The parts each net has a pin of: a wire may reach under their bodies to their pins.
  for (const net of nets) {
    net.parts = parts.flatMap((part, index) => part.pins.some(p => holeAt(p.at) >= 0 && owner[holeAt(p.at)] === net.owner) ? [index] : []);
  }

  const layers: Layer[] = stripboard || breadboard
    ? [COPPER, TOP]
    : [
      ...(options.wires !== "solder" ? [TOP] : []),
      SOLDER,
      ...(options.bottomJumpers ? [BOTTOM] : []),
    ] as Layer[];

  return {
    ...(grid ? {panelRuns: grid.runs} : {}),
    cols, rows, n, ...(board.type === "stripboard" ? {strips: board.strips} : breadboard ? {strips: "vertical" as const, fixedStrips: true, oneEach: true} : {}),
    ...(board.type === "breadboard" && board.arrangement ? {block: blockNumbers(board)} : {}),
    topBlocked, bottomBlocked, hardware, bridgesOnly: options.wires === "jumpers" && !stripboard && !breadboard,
    copper, layers, nbr, stripNbr, cut, pin, throughPin, owner, ends, solder, pass, covered, under, hidden, plugRoom, connector, run, cross, solderEdge, solderCorner, nets,
  };
}

function blockNumbers({size, gap = 0, cols, rows}: SavedBreadboard): Uint8Array {
  const shape = breadboardShape(size);
  return Uint8Array.from({length: cols * rows}, (_, h) =>
    Math.floor(h / cols / (shape.rows + gap)) * MAX_BREADBOARDS + Math.floor(h % cols / shape.cols));
}

// Whether a step lies along a two-lead part's lead line, between its leads.
function alongLead(step: WireLeg, lead: WireLeg): boolean {
  const [ax, ay] = lead.from;
  const lx = lead.to[0] - ax, ly = lead.to[1] - ay;
  const crossOf = (p: GridPos) => (p[0] - ax) * ly - (p[1] - ay) * lx;
  if (crossOf(step.from) !== 0 || crossOf(step.to) !== 0) return false;
  const length2 = lx * lx + ly * ly;
  const along = (p: GridPos) => ((p[0] - ax) * lx + (p[1] - ay) * ly) / length2;
  const lo = Math.min(along(step.from), along(step.to)), hi = Math.max(along(step.from), along(step.to));
  return lo >= 0 && hi <= 1;
}
