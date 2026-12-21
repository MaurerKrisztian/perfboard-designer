import type {GridBox} from "../../parts/part-geometry";
import type {PartSide} from "../../parts/advanced-component-definitions";
import type {PartShape} from "./part-shapes";
import type {PlaceModel} from "./place-model";

// The search: places the parts to place on the board (place-model.ts), each in one of its shapes at
// one hole, never where the board or another part is in the way, and moves them about to bring the
// pins each net joins close together. A layout's cost is, in holes of wire, about what it would take
// to wire: for each net the shortest tree joining its pins (on a stripboard or a breadboard its strips
// join their holes for nothing, and a link between strips costs a little more), plus each part's own
// leanings (a lead spacing other than its usual one, a connector away from the edge it faces), a
// decoupling capacitor's distance from its chip, and a gentle pull to the middle of the board.
// First each part goes where it's cheapest, the biggest and most connected first; then simulated
// annealing moves, turns and swaps them while it can do better; then each is tried in every shape
// near where it is, keeping what's cheaper.

export interface PlacerSettings {
  // Free holes kept round a chip or module, and round any other part.
  chipGap: number;
  otherGap: number;
  connectorsAtEdges: boolean;
  decouplingNearChips: boolean;
  preferDipClearance: boolean;
}

// How much each thing counts, in holes of wire.
const LINK = 1;
const JUMPER = 1;
const FULL_STRIP = 6;
const ALONG_STRIP = 3;
const FRONT_EDGE = 4;
const NEAR_EDGE = 0.4;
const CENTRE = 0.05;
// A part off the board (on the case, wired in with leads): only where it can't go on the board.
const OFF_BOARD = 8;
const DECOUPLING = 1;
// How far a body may reach past the board's edge: a hair, but for a connector's front (a jack's
// barrel, a screw terminal's wire openings), which may come to the edge's own line and a little past.
const OVERHANG = 0.15;
const FRONT_OVERHANG = 0.6;
const EPS = 0.01;

export class Placer {
  readonly model: PlaceModel;
  readonly settings: PlacerSettings;
  // Each part's shape (-1 while it isn't placed) and the hole its anchor is in.
  shape: Int32Array;
  col: Int32Array;
  row: Int32Array;
  // What the parts placed hold in each hole: their pins through the board, their pads on the copper
  // side, and the holes under their bodies on each face; and their pins' owners.
  pinUse: Uint16Array;
  padUse: Uint16Array;
  topUse: Uint16Array;
  bottomUse: Uint16Array;
  ownerAt: Int32Array;
  // A breadboard's strips: how many of their holes the parts placed hold.
  groupCount: Int32Array;
  // Each part's body where it is.
  boxes: (GridBox | undefined)[];
  // The cost of each net, of each part's own leanings and of each decoupling capacitor's tie.
  netCost: Float64Array;
  selfCost: Float64Array;
  tieCost: Float64Array;
  total = 0;
  // Whether a part may go off the board, in the space it keeps round it: only for the parts that
  // found no room on it, at the very end.
  offBoardAllowed = false;
  // Each part's decoupling ties (indexes into model.decoupling), and the ties naming its pins.
  private tiesOf: number[][];

  constructor(model: PlaceModel, settings: PlacerSettings) {
    this.model = model;
    this.settings = settings;
    const count = model.parts.length;
    this.shape = new Int32Array(count).fill(-1);
    this.col = new Int32Array(count);
    this.row = new Int32Array(count);
    this.pinUse = new Uint16Array(model.n);
    this.padUse = new Uint16Array(model.n);
    this.topUse = new Uint16Array(model.n);
    this.bottomUse = new Uint16Array(model.n);
    this.ownerAt = new Int32Array(model.n).fill(-1);
    this.groupCount = new Int32Array(model.groupHoles.length);
    this.boxes = new Array(count).fill(undefined);
    this.netCost = new Float64Array(model.nets.length);
    this.selfCost = new Float64Array(count);
    this.tieCost = new Float64Array(model.decoupling.length);
    // The fixed pins may already span several islands before the first part goes down.
    model.nets.forEach((net, i) => {
      if (net.fixed.length) this.setNet(i, this.evalNet(i));
    });
    this.tiesOf = model.parts.map(() => []);
    model.decoupling.forEach((tie, i) => {
      this.tiesOf[tie.part].push(i);
      for (const {to} of tie.ties) for (const target of to) if ("part" in target && !this.tiesOf[target.part].includes(i)) this.tiesOf[target.part].push(i);
    });
  }

  hole(c: number, r: number): number {
    return c >= 0 && r >= 0 && c < this.model.cols && r < this.model.rows ? r * this.model.cols + c : -1;
  }

  private gapOf(p: number): number {
    return this.model.parts[p].chip ? this.settings.chipGap : this.settings.otherGap;
  }

  // Whether part `p` (not placed) fits in shape `s` with its anchor at [c, r].
  fits(p: number, s: number, c: number, r: number): boolean {
    const m = this.model;
    const part = m.parts[p];
    const shape = part.info.shapes[s];
    let off = 0;
    for (const pin of shape.pins) if (this.hole(c + pin.dx, r + pin.dy) < 0) off++;
    if (off) return off === shape.pins.length && this.fitsOffBoard(p, shape, c, r);
    // Its body on the board, but for a front, which may hang over the edge it faces.
    const box = shape.box;
    const over = (side: PartSide) => shape.front === side ? FRONT_OVERHANG : OVERHANG;
    if (box.left + c < -0.5 - over("left") || box.right + c > m.cols - 0.5 + over("right")) return false;
    if (box.top + r < -0.5 - over("up") || box.bottom + r > m.rows - 0.5 + over("down")) return false;
    // Its pins, each in a hole of its own.
    for (const pin of shape.pins) {
      const h = this.hole(c + pin.dx, r + pin.dy);
      if (h < 0 || m.blockedPin[h] || this.pinUse[h] || this.padUse[h] || this.bottomUse[h]) return false;
      if (!shape.bottom && this.topUse[h]) return false;
    }
    // The holes under its body, clear of pins and of other bodies on its face.
    for (const cell of shape.cells) {
      const h = this.hole(c + cell.dx, r + cell.dy);
      if (h < 0) continue;
      if (shape.bottom ? m.blockedBottom[h] || this.bottomUse[h] || this.padUse[h] : m.blockedTop[h] || this.topUse[h]) return false;
      if (this.pinUse[h]) return false;
    }
    return this.bodiesClear(p, shape, c, r) && this.stripsAllow(p, shape, c, r);
  }

  // Whether part `p`'s body, in `shape` at [c, r], keeps clear of the others on its face, by the
  // room each keeps.
  private bodiesClear(p: number, shape: PartShape, c: number, r: number): boolean {
    const m = this.model;
    const gap = this.gapOf(p);
    const box = shape.box;
    const left = box.left + c, right = box.right + c, top = box.top + r, bottom = box.bottom + r;
    const clash = (other: GridBox, room: number) =>
      left < other.right + room - EPS && other.left < right + room - EPS && top < other.bottom + room - EPS && other.top < bottom + room - EPS;
    for (const fixed of m.fixedBoxes) {
      if (fixed.bottom !== shape.bottom) continue;
      if (clash(fixed.box, Math.max(gap, fixed.chip ? this.settings.chipGap : this.settings.otherGap))) return false;
    }
    for (let q = 0; q < m.parts.length; q++) {
      const other = this.boxes[q];
      if (!other || q === p || m.parts[q].info.shapes[this.shape[q]].bottom !== shape.bottom) continue;
      if (clash(other, Math.max(gap, this.gapOf(q)))) return false;
    }
    return true;
  }

  // Off the board, in the space it keeps round it (where it's allowed): every pin there, never a
  // surface-mount part (it has no pads there), and its body clear of the board and the other bodies.
  private fitsOffBoard(p: number, shape: PartShape, c: number, r: number): boolean {
    const m = this.model;
    const space = m.space;
    if (!this.offBoardAllowed || !space || shape.bottom) return false;
    for (const pin of shape.pins) {
      const x = c + pin.dx, y = r + pin.dy;
      if (x < -space || y < -space || x >= m.cols + space || y >= m.rows + space) return false;
    }
    const left = shape.box.left + c, right = shape.box.right + c, top = shape.box.top + r, bottom = shape.box.bottom + r;
    if (left < -space - 0.5 || right > m.cols + space - 0.5 || top < -space - 0.5 || bottom > m.rows + space - 0.5) return false;
    if (left < m.cols - 0.5 && right > -0.5 && top < m.rows - 0.5 && bottom > -0.5) return false;
    return this.bodiesClear(p, shape, c, r);
  }

  // What the strips' copper allows: on a breadboard, a strip holds one owner's pins and no part's
  // two pins; on a stripboard, two owners' things on one run need a hole between them to cut it (or,
  // with no cuts allowed, never share a run).
  private stripsAllow(p: number, shape: PartShape, c: number, r: number): boolean {
    const m = this.model;
    if (m.type === "perfboard") return true;
    const part = m.parts[p];
    const holes: number[] = [];
    const owners: number[] = [];
    for (const pin of shape.pins) {
      holes.push(this.hole(c + pin.dx, r + pin.dy));
      owners.push(part.owner.get(pin.pin) as number);
    }
    if (m.type === "breadboard") {
      const groups = new Set<number>();
      for (let i = 0; i < holes.length; i++) {
        const g = m.group[holes[i]];
        if (g < 0) continue;
        // A part's own pins in one strip are joined by it (a warning), a two-lead part's shorted out.
        if (groups.has(g)) return false;
        groups.add(g);
        for (const h of m.groupHoles[g]) {
          const owner = this.occupant(h);
          if (owner >= 0 && owner !== owners[i]) return false;
        }
      }
      return true;
    }
    // A stripboard: things of one owner join along their run; each neighbour of another owner needs
    // a free hole between, for a cut.
    for (let i = 0; i < holes.length; i++) {
      const h = holes[i], g = m.group[h];
      if (g < 0) continue;
      const run = m.groupHoles[g];
      if (m.protectedCopper[h] !== -1 && m.protectedCopper[h] !== owners[i]) return false;
      const k = m.along[h] - m.along[run[0]];
      for (const step of [-1, 1]) {
        for (let j = k + step, gapHoles = 0; j >= 0 && j < run.length; j += step, gapHoles++) {
          const other = run[j];
          const sibling = holes.indexOf(other);
          const owner = sibling >= 0 ? owners[sibling] : this.occupant(other);
          if (owner < 0) continue;
          if (owner !== owners[i] && (!m.cuttable || gapHoles === 0)) return false;
          break;
        }
      }
    }
    return true;
  }

  // The owner of what's in hole `h`, on the board already or placed; -1 for nothing.
  occupant(h: number): number {
    const fixed = this.model.fixedOwner[h];
    return fixed >= 0 ? fixed : this.ownerAt[h];
  }

  // A pin can split or reunite a different net on its strip. Include those nets at both
  // ends of a move, even for a part with no required connections of its own.
  private affectedNets(p: number, previous = this.model.parts[p].nets): number[] {
    const m = this.model;
    if (!m.cuttable) return previous;
    const nets = previous.slice();
    for (const pin of m.parts[p].info.shapes[this.shape[p]].pins) {
      const h = this.hole(this.col[p] + pin.dx, this.row[p] + pin.dy);
      if (h < 0) continue;
      const g = m.group[h];
      // A split needs at least one other contact on each side.
      if (this.groupCount[g] + m.groupUsed[g] < 3) continue;
      for (const other of m.groupHoles[g]) {
        const owner = this.occupant(other);
        if (owner < 0) continue;
        const i = m.netIndex.get(owner);
        if (i !== undefined && !nets.includes(i)) nets.push(i);
      }
    }
    return nets;
  }

  // Puts part `p` in shape `s` at [c, r] (where it fits), and works its costs out again.
  put(p: number, s: number, c: number, r: number, previous?: number[]) {
    this.shape[p] = s;
    this.col[p] = c;
    this.row[p] = r;
    this.mark(p, 1);
    this.refresh(p, this.affectedNets(p, previous));
  }

  // Takes part `p` off the board, and works its costs out again.
  lift(p: number) {
    if (this.shape[p] < 0) return;
    const was = this.pick(p);
    this.refresh(p, was.nets);
  }

  private mark(p: number, d: 1 | -1) {
    const m = this.model;
    const part = m.parts[p];
    const shape = part.info.shapes[this.shape[p]];
    const c = this.col[p], r = this.row[p];
    for (const pin of shape.pins) {
      const h = this.hole(c + pin.dx, r + pin.dy);
      // Off the board: nothing there but the part.
      if (h < 0) continue;
      if (shape.bottom) this.padUse[h] += d;
      else this.pinUse[h] += d;
      this.ownerAt[h] = d > 0 ? part.owner.get(pin.pin) as number : -1;
      if (m.group[h] >= 0) this.groupCount[m.group[h]] += d;
    }
    for (const cell of shape.cells) {
      const h = this.hole(c + cell.dx, r + cell.dy);
      if (h < 0) continue;
      if (shape.bottom) this.bottomUse[h] += d;
      else this.topUse[h] += d;
    }
    this.boxes[p] = d > 0 ? {left: shape.box.left + c, top: shape.box.top + r, right: shape.box.right + c, bottom: shape.box.bottom + r} : undefined;
  }

  // Works out again the costs part `p` takes part in.
  private refresh(p: number, nets: number[]) {
    for (const i of nets) this.setNet(i, this.evalNet(i));
    for (const i of this.tiesOf[p]) this.setTie(i, this.evalTie(i));
    this.setSelf(p, this.evalSelf(p));
  }

  private setNet(i: number, cost: number) {
    this.total += cost - this.netCost[i];
    this.netCost[i] = cost;
  }

  private setTie(i: number, cost: number) {
    this.total += cost - this.tieCost[i];
    this.tieCost[i] = cost;
  }

  private setSelf(p: number, cost: number) {
    this.total += cost - this.selfCost[p];
    this.selfCost[p] = cost;
  }

  // Total after a trial placement. Compare deltas because each destination can affect different nets.
  measure(p: number, s: number, c: number, r: number, previous?: number[]): number {
    this.shape[p] = s;
    this.col[p] = c;
    this.row[p] = r;
    this.mark(p, 1);
    let sum = this.total + this.evalSelf(p) - this.selfCost[p];
    for (const i of this.affectedNets(p, previous)) sum += this.evalNet(i) - this.netCost[i];
    for (const i of this.tiesOf[p]) sum += this.evalTie(i) - this.tieCost[i];
    this.mark(p, -1);
    this.shape[p] = -1;
    return sum;
  }

  // Takes part `p` off the board for a moment, leaving its costs as they were, to try it elsewhere;
  // `back()` puts it back where it was.
  pick(p: number) {
    const was = {s: this.shape[p], c: this.col[p], r: this.row[p], nets: this.affectedNets(p)};
    this.mark(p, -1);
    this.shape[p] = -1;
    return was;
  }

  back(p: number, was: {s: number; c: number; r: number}) {
    this.shape[p] = was.s;
    this.col[p] = was.c;
    this.row[p] = was.r;
    this.mark(p, 1);
  }

  // Where the pin `pin` of placed part `p` is: [column, row], off the board too.
  pinAt(p: number, pin: number): [number, number] | undefined {
    const shape = this.model.parts[p].info.shapes[this.shape[p]];
    const found = shape.pins.find(item => item.pin === pin);
    return found ? [this.col[p] + found.dx, this.row[p] + found.dy] : undefined;
  }

  // Whether placed part `p` is off the board.
  isOffBoard(p: number): boolean {
    const pin = this.model.parts[p].info.shapes[this.shape[p]].pins[0];
    return this.hole(this.col[p] + pin.dx, this.row[p] + pin.dy) < 0;
  }

  // Scratch space for the nets' trees.
  private nodeLeft = new Float64Array(64);
  private nodeTop = new Float64Array(64);
  private nodeRight = new Float64Array(64);
  private nodeBottom = new Float64Array(64);
  private nodeKey = new Int32Array(64);
  private nodeCount = new Int32Array(64);
  private best = new Float64Array(64);
  private done = new Uint8Array(64);

  private grow(size: number) {
    if (size <= this.nodeLeft.length) return;
    const next = Math.max(size, this.nodeLeft.length * 2);
    this.nodeLeft = new Float64Array(next);
    this.nodeTop = new Float64Array(next);
    this.nodeRight = new Float64Array(next);
    this.nodeBottom = new Float64Array(next);
    this.nodeKey = new Int32Array(next);
    this.nodeCount = new Int32Array(next);
    this.best = new Float64Array(next);
    this.done = new Uint8Array(next);
  }

  // Net `i`'s cost: the shortest tree joining its pins on the board, each strip run (or breadboard
  // strip) one node, with a breadboard's supply nets free to use its rails.
  evalNet(i: number): number {
    const m = this.model;
    const net = m.nets[i];
    this.grow(net.fixed.length + net.pins.length + 1);
    let count = 0;
    const cols = m.cols;
    const strips = m.type !== "perfboard";
    // Adds a place to the node of its key, or a node of its own.
    const add = (c: number, r: number, key: number) => {
      for (let k = 0; k < count; k++) {
        if (this.nodeKey[k] !== key) continue;
        if (c < this.nodeLeft[k]) this.nodeLeft[k] = c;
        if (c > this.nodeRight[k]) this.nodeRight[k] = c;
        if (r < this.nodeTop[k]) this.nodeTop[k] = r;
        if (r > this.nodeBottom[k]) this.nodeBottom[k] = r;
        this.nodeCount[k]++;
        return;
      }
      this.nodeKey[count] = key;
      this.nodeLeft[count] = this.nodeRight[count] = c;
      this.nodeTop[count] = this.nodeBottom[count] = r;
      this.nodeCount[count] = 1;
      count++;
    };
    // A stripboard's run: the holes of one owner on a strip between things of other owners. Keyed
    // by the run's first hole of this net's.
    const runKey = (h: number): number => {
      const g = m.group[h];
      if (m.type === "breadboard") return g;
      const run = m.groupHoles[g];
      let k = m.along[h] - m.along[run[0]];
      // Back along the strip while what's there is this net's or nothing.
      let first = h;
      for (k--; k >= 0; k--) {
        const owner = this.occupant(run[k]);
        if (owner < 0) continue;
        if (owner !== net.owner) break;
        first = run[k];
      }
      return first;
    };
    for (const {hole, island} of net.fixed) {
      const c = hole % cols, r = (hole - c) / cols;
      if (strips && m.group[hole] >= 0) add(c, r, 1_000_000 + runKey(hole));
      else add(c, r, -1 - island);
    }
    // A pin of its own: off the board, or where no strip joins it to anything.
    let alone = -2_000_000;
    for (const {part, pin} of net.pins) {
      if (this.shape[part] < 0) continue;
      const at = this.pinAt(part, pin);
      if (!at) continue;
      const h = this.hole(at[0], at[1]);
      if (strips && h >= 0 && m.group[h] >= 0) add(at[0], at[1], 1_000_000 + runKey(h));
      else add(at[0], at[1], alone--);
    }
    if (m.type === "breadboard") {
      // A strip's node is its whole strip: a jumper may start from any free hole of it.
      for (let k = 0; k < count; k++) {
        const key = this.nodeKey[k] - 1_000_000;
        if (key < 0 || key >= m.groupHoles.length) continue;
        const holes = m.groupHoles[key];
        const first = holes[0], last = holes[holes.length - 1];
        this.nodeTop[k] = Math.min(this.nodeTop[k], Math.floor(first / cols));
        this.nodeBottom[k] = Math.max(this.nodeBottom[k], Math.floor(last / cols));
      }
    }
    const rails = m.type === "breadboard" && net.supply && net.supply !== "negative"
      ? m.rails.filter(rail => rail.sign === (net.supply === "positive" ? "+" : "-"))
      : [];
    if (count + (rails.length ? 1 : 0) < 2) return 0;
    // Prim's tree over the nodes, and a node for the rails.
    const link = m.type === "perfboard" ? 0 : m.type === "stripboard" ? LINK : JUMPER;
    const total = count + (rails.length ? 1 : 0);
    const distance = (a: number, b: number): number => {
      if (a === count || b === count) {
        const k = a === count ? b : a;
        let nearest = Infinity;
        for (const rail of rails) {
          const dy = rail.row < this.nodeTop[k] ? this.nodeTop[k] - rail.row : rail.row > this.nodeBottom[k] ? rail.row - this.nodeBottom[k] : 0;
          const dx = this.nodeRight[k] < rail.left ? rail.left - this.nodeRight[k] : this.nodeLeft[k] > rail.right ? this.nodeLeft[k] - rail.right : 0;
          nearest = Math.min(nearest, dx + dy);
        }
        return nearest + JUMPER;
      }
      const dx = Math.max(0, this.nodeLeft[a] - this.nodeRight[b], this.nodeLeft[b] - this.nodeRight[a]);
      const dy = Math.max(0, this.nodeTop[a] - this.nodeBottom[b], this.nodeTop[b] - this.nodeBottom[a]);
      return dx + dy + (link && this.nodeKey[a] !== this.nodeKey[b] ? link : 0);
    };
    for (let k = 0; k < total; k++) {
      this.best[k] = Infinity;
      this.done[k] = 0;
    }
    this.best[0] = 0;
    let sum = 0;
    for (let step = 0; step < total; step++) {
      let next = -1;
      for (let k = 0; k < total; k++) if (!this.done[k] && (next < 0 || this.best[k] < this.best[next])) next = k;
      this.done[next] = 1;
      sum += this.best[next];
      for (let k = 0; k < total; k++) {
        if (this.done[k]) continue;
        const d = distance(next, k);
        if (d < this.best[k]) this.best[k] = d;
      }
    }
    // A breadboard strip full of pins leaves no hole for the jumper it needs.
    if (m.type === "breadboard") {
      for (let k = 0; k < count; k++) {
        const g = this.nodeKey[k] - 1_000_000;
        if (g >= 0 && g < m.groupHoles.length && m.groupUsed[g] + this.groupCount[g] >= m.groupHoles[g].length) sum += FULL_STRIP;
      }
    }
    return sum;
  }

  // A decoupling capacitor's tie: how far each of its pins is from its chip's pin on that rail.
  evalTie(i: number): number {
    if (!this.settings.decouplingNearChips) return 0;
    const tie = this.model.decoupling[i];
    if (this.shape[tie.part] < 0) return 0;
    let sum = 0;
    for (const {pin, to} of tie.ties) {
      const at = this.pinAt(tie.part, pin);
      if (!at) continue;
      let nearest = Infinity;
      for (const target of to) {
        const t = this.targetAt(target);
        if (t) nearest = Math.min(nearest, Math.abs(t[0] - at[0]) + Math.abs(t[1] - at[1]));
      }
      if (Number.isFinite(nearest)) sum += nearest * DECOUPLING;
    }
    return sum;
  }

  // Where a decoupling tie's chip pin is: on the board already, or a placed part's.
  private targetAt(target: {hole: number} | {part: number; pin: number}): [number, number] | undefined {
    if ("hole" in target) {
      const c = target.hole % this.model.cols;
      return [c, (target.hole - c) / this.model.cols];
    }
    return this.shape[target.part] >= 0 ? this.pinAt(target.part, target.pin) : undefined;
  }

  // A part's own leanings where it is: its shape's, a front's distance from the edge it faces, a
  // connector's from the nearest edge, a two-lead part along a stripboard's strip, and the gentle
  // pull to the middle; off the board, only how much better it would be on it.
  evalSelf(p: number): number {
    if (this.shape[p] < 0) return 0;
    const m = this.model;
    const part = m.parts[p];
    const shape = part.info.shapes[this.shape[p]];
    const box = this.boxes[p] as GridBox;
    if (this.isOffBoard(p)) return shape.penalty + OFF_BOARD;
    let cost = shape.penalty;
    // A row flush with the edge has no free holes for jumpers on either side of its pins.
    // Charge one hole per pin in that row, but still let the chip fit on a crowded board.
    if (this.settings.preferDipClearance && shape.dipRows && part.nets.length) {
      const atEdge = shape.dipRows === "horizontal"
        ? box.top < 0 || box.bottom >= m.rows - 1
        : box.left < 0 || box.right >= m.cols - 1;
      if (atEdge) cost += shape.pins.length / 2;
    }
    if (m.type === "stripboard" && part.info.twoLead) {
      const [a, b] = shape.pins.map(pin => this.hole(this.col[p] + pin.dx, this.row[p] + pin.dy));
      if (m.group[a] >= 0 && m.group[a] === m.group[b]) cost += ALONG_STRIP;
    }
    if (this.settings.connectorsAtEdges && m.type !== "breadboard") {
      const toEdge = {
        left: box.left + 0.5, right: m.cols - 0.5 - box.right, up: box.top + 0.5, down: m.rows - 0.5 - box.bottom,
      };
      if (part.info.edge === "front" && shape.front) cost += Math.max(0, toEdge[shape.front]) * FRONT_EDGE;
      else if (part.info.edge) cost += Math.max(0, Math.min(toEdge.left, toEdge.right, toEdge.up, toEdge.down)) * NEAR_EDGE;
    }
    const cx = (box.left + box.right) / 2, cy = (box.top + box.bottom) / 2;
    cost += (Math.abs(cx - (m.cols - 1) / 2) + Math.abs(cy - (m.rows - 1) / 2)) * CENTRE;
    return cost;
  }

  // Where part `p` would be best, by its nets: the middle of what it's to be joined to, weighting a
  // net less the more pins it has, and its decoupling chip's pins most.
  target(p: number): [number, number] | undefined {
    const m = this.model;
    let x = 0, y = 0, weight = 0;
    const take = (at: [number, number] | undefined, w: number) => {
      if (!at) return;
      x += at[0] * w;
      y += at[1] * w;
      weight += w;
    };
    for (const i of m.parts[p].nets) {
      const net = m.nets[i];
      const w = 1 / Math.max(1, net.fixed.length + net.pins.length - 1);
      for (const {hole} of net.fixed) take(this.targetAt({hole}), w);
      for (const {part, pin} of net.pins) if (part !== p && this.shape[part] >= 0) take(this.pinAt(part, pin), w);
    }
    if (this.settings.decouplingNearChips) for (const i of this.tiesOf[p]) {
      const tie = m.decoupling[i];
      if (tie.part !== p) continue;
      for (const {to} of tie.ties) for (const target of to) take(this.targetAt(target), 2);
    }
    return weight > 0 ? [x / weight, y / weight] : undefined;
  }

  // The anchor that puts shape `s`'s middle at [x, y].
  anchorFor(p: number, s: number, x: number, y: number): [number, number] {
    const box = this.model.parts[p].info.shapes[s].box;
    return [Math.round(x - (box.left + box.right) / 2), Math.round(y - (box.top + box.bottom) / 2)];
  }
}
