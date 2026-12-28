import type {ModelBlocks} from "./place-model";
import {canSpan, type Placer} from "./placer";

// How the placer looks for a good layout (placer.ts says what a good one is): first each part goes
// where it's cheapest, the biggest and most connected first, each near what it's to be joined to;
// then simulated annealing moves, turns and swaps them, at first freely and then only for the better;
// then each part is tried in every shape near where it is, keeping what's cheaper. Whatever found no
// room is tried again at the end, anywhere on the board.

// Bound expensive scans by the number of positions tested, independently of machine speed.
interface Budget {
  probes: number;
}

// How many places near its target each shape of a part tries, at least, before taking the best.
const NEAR_TRIES = 36;

// How often a breadboard's part tries a strip its nets are in, rather than any place.
const JOIN_MOVES = 0.4;

// On several breadboards, the strips a chip wants free on its board for each one that it and its own
// parts take, and what every strip short of that costs, in holes of wire.
const STRIPS_WANTED = 1.25;
const STRIP_SHORT = 10;

// The order to place the parts in: the biggest first (the chips the rest gather round), then each
// time the part most joined to those placed already, and among equals the bigger. On a breadboard, the
// part with the most of its own connections there already, so each chip's own parts go round it before
// the next chip: its strips fill up fast, and a chip can't be moved once its parts are.
function placingOrder(placer: Placer): number[] {
  const m = placer.model;
  const count = m.parts.length;
  const order: number[] = [];
  const placed = new Uint8Array(count);
  const netSize = m.nets.map(net => net.fixed.length + net.pins.length);
  const connected = m.nets.map(net => net.fixed.length);
  const strength = (p: number) => {
    let sum = 0;
    for (const i of m.parts[p].nets) {
      const others = connected[i];
      if (others) sum += Math.min(others, 2) / Math.max(1, netSize[i] - 1);
    }
    return sum;
  };
  // A decoupling capacitor belongs with its chip, though the supply joins it to everything.
  const besideItsChip = (p: number) => m.decoupling.some(tie => tie.part === p
    && tie.ties.some(({to}) => to.some(target => "part" in target && !!placed[target.part])));
  const joined = (p: number) => m.type === "breadboard"
    ? (strength(p) + (besideItsChip(p) ? 2 : 0)) / Math.max(1, m.parts[p].nets.length) * 1000
    : strength(p) * 100;
  for (let k = 0; k < count; k++) {
    let next = -1, best = -1;
    for (let p = 0; p < count; p++) {
      if (placed[p]) continue;
      const part = m.parts[p];
      const score = (order.length ? joined(p) : 0) + part.info.pinCount + (part.chip ? 50 : 0);
      if (score > best) {
        best = score;
        next = p;
      }
    }
    order.push(next);
    placed[next] = 1;
    for (const i of m.parts[next].nets) {
      for (const pin of m.nets[i].pins) if (pin.part === next) connected[i]++;
    }
  }
  return order;
}

interface Place {
  s: number;
  c: number;
  r: number;
  cost: number;
}

// The best place for part `p` (not placed) near [x, y], each shape tried at the nearest places it
// fits, outwards until enough are found; for a connector with a front, also along the edge it faces.
// `extra` is what a place costs beyond the layout itself.
function bestNear(
  placer: Placer, p: number, x: number, y: number, budget: Budget, extra?: (s: number, c: number, r: number) => number,
): Place | undefined {
  const m = placer.model;
  const shapes = m.parts[p].info.shapes;
  let best: Place | undefined;
  const consider = (s: number, c: number, r: number) => {
    if (c < 0 || c >= m.cols || r < 0 || r >= m.rows) return false;
    if (--budget.probes < 0 || !placer.fits(p, s, c, r)) return false;
    const cost = placer.measure(p, s, c, r) + (extra?.(s, c, r) ?? 0);
    if (!best || cost < best.cost - 1e-9) best = {s, c, r, cost};
    return true;
  };
  for (let s = 0; s < shapes.length; s++) {
    const [ac, ar] = placer.anchorFor(p, s, x, y);
    let found = 0;
    // Visit just the perimeter of each square, in column order.
    for (let radius = 0; radius <= Math.max(m.cols, m.rows); radius++) {
      for (let dc = -radius; dc <= radius; dc++) {
        const step = Math.abs(dc) === radius ? 1 : 2 * radius;
        for (let dr = -radius; dr <= radius; dr += step) {
          if (budget.probes <= 0) return best;
          if (consider(s, ac + dc, ar + dr)) found++;
        }
      }
      if (found >= NEAR_TRIES) break;
    }
    // A front facing out: along its edge too.
    const front = shapes[s].front;
    if (front && placer.settings.connectorsAtEdges && m.type !== "breadboard") {
      const box = shapes[s].box;
      if (front === "left" || front === "right") {
        const c = front === "left" ? Math.ceil(-0.5 - box.left) : Math.floor(m.cols - 0.5 - box.right);
        for (let r = 0; r < m.rows; r++) consider(s, c, r);
      } else {
        const r = front === "up" ? Math.ceil(-0.5 - box.top) : Math.floor(m.rows - 0.5 - box.bottom);
        for (let c = 0; c < m.cols; c++) consider(s, c, r);
      }
    }
    // A module that can stand across the gap between two breadboards: every way it can, nearest
    // first or not.
    if (m.blocks && canSpan(shapes[s])) {
      const rows = shapes[s].pins.map(pin => pin.dy);
      const top = Math.min(...rows), bottom = Math.max(...rows);
      for (let edge = m.blocks.rows; edge < m.rows; edge += m.blocks.rows) {
        for (let r = edge - bottom; r < edge - top; r++) for (let c = 0; c < m.cols; c++) consider(s, c, r);
      }
    }
  }
  return best;
}

// The strips chip `order[k]` takes with its own parts, which come straight after it: one for each of its
// pins, and one for each pin of theirs but the one in a strip there is.
function stripsTaken({model: m}: Placer, order: number[], k: number): number {
  let strips = m.parts[order[k]].info.pinCount;
  for (let i = k + 1; i < order.length && !m.parts[order[i]].chip; i++) strips += m.parts[order[i]].info.pinCount - 1;
  return strips;
}

// The point of one of several breadboards nearest [x, y].
function nearestOn({middles, reach}: ModelBlocks, block: number, x: number, y: number): [number, number] {
  const near = (at: number, middle: number, half: number) => Math.max(middle - half, Math.min(at, middle + half));
  const [mx, my] = middles[block];
  return [near(x, mx, reach[0]), near(y, my, reach[1])];
}

// The best place for chip `order[k]` on several breadboards, looked for on each of them near [x, y]. A
// board without room for the chip's own parts as well costs more the shorter it is of it: two chips
// would share the nearest otherwise, and send their parts to another.
function bestOnBoards(placer: Placer, order: number[], k: number, x: number, y: number, budget: Budget): Place | undefined {
  const m = placer.model;
  const blocks = m.blocks as ModelBlocks;
  const {shapes} = m.parts[order[k]].info;
  const wanted = stripsTaken(placer, order, k) * STRIPS_WANTED;
  const free = placer.freeStrips();
  const short = (s: number, c: number, r: number) => {
    const on = new Set(shapes[s].pins.map(pin => placer.blockOf(c + pin.dx, r + pin.dy)));
    return Math.max(0, wanted - [...on].reduce((sum, b) => sum + free[b], 0)) * STRIP_SHORT;
  };
  let best: Place | undefined;
  for (let b = 0; b < blocks.middles.length; b++) {
    const found = bestNear(placer, order[k], ...nearestOn(blocks, b, x, y), budget, short);
    if (found && (!best || found.cost < best.cost - 1e-9)) best = found;
  }
  return best;
}

// Place near connected parts first. If that leaves parts out, try a tighter packing
// and keep it only if it places more. Small footprints first leave longer runs of free holes.
export function construct(placer: Placer): number[] {
  const m = placer.model;
  const order = placingOrder(placer);
  const unplaced: number[] = [];
  const noRoom = new Set<string>();
  // Several breadboards take more parts, each with more places to try.
  const budget = {probes: m.blocks ? Math.min(2_000_000, Math.max(500_000, order.length * 25_000)) : 500_000};
  for (const [k, p] of order.entries()) {
    const shape = m.type === "perfboard" && !m.panelAt ? m.parts[p].shape : undefined;
    if (shape !== undefined && noRoom.has(shape)) {
      unplaced.push(p);
      continue;
    }
    const {chip, block} = m.parts[p];
    let [x, y] = placer.target(p) ?? placer.middle();
    // Told which breadboard: looked for there.
    const told = m.blocks && block !== undefined && block >= 0;
    if (m.blocks && told) [x, y] = nearestOn(m.blocks, block, x, y);
    const best = m.blocks && chip && !told ? bestOnBoards(placer, order, k, x, y, budget) : bestNear(placer, p, x, y, budget);
    if (best) placer.put(p, best.s, best.c, best.r);
    else {
      unplaced.push(p);
      if (shape !== undefined && budget.probes > 0) noRoom.add(shape);
    }
  }
  if (!unplaced.length || unplaced.length === order.length) return unplaced;
  return pack(placer, order, unplaced);
}

function pack(placer: Placer, order: number[], unplaced: number[]): number[] {
  const m = placer.model;
  const saved = snapshot(placer);
  for (const p of order) placer.lift(p);
  const left: number[] = [];
  // Prioritize parts with few legal positions. Stop counting as soon as there are plenty.
  let probes = 150_000;
  const choices = order.map(p => {
    let count = 0;
    const shapes = m.parts[p].info.shapes;
    countFits: for (let s = 0; s < shapes.length; s++) {
      for (let r = 0; r < m.rows; r++) for (let c = 0; c < m.cols; c++) {
        if (--probes < 0) return {p, count: 64};
        if (placer.fits(p, s, c, r) && ++count === 64) break countFits;
      }
    }
    return {p, count};
  });
  probes = 300_000;
  for (const {p} of choices.sort((a, b) => a.count - b.count)) {
    const shapes = m.parts[p].info.shapes;
    const area = (s: number) => {
      const box = shapes[s].box;
      return (box.right - box.left) * (box.bottom - box.top);
    };
    find: for (const s of shapes.map((_, i) => i).sort((a, b) => area(a) - area(b))) {
      for (let r = 0; r < m.rows; r++) for (let c = 0; c < m.cols; c++) {
        if (--probes < 0) break find;
        if (!placer.fits(p, s, c, r)) continue;
        placer.put(p, s, c, r);
        break find;
      }
    }
    if (placer.shape[p] < 0) left.push(p);
    if (left.length >= unplaced.length || probes <= 0) {
      restore(placer, saved);
      return unplaced;
    }
  }
  return left;
}

// Move, turn and swap parts, keeping the cheapest layout visited. Cooling follows a fixed
// number of steps so both a busy browser and a Worker with a stationary clock replay a seed.
export function anneal(placer: Placer, steps: number, random: () => number, report: (fraction: number) => void) {
  const m = placer.model;
  const parts = m.parts.map((_, p) => p).filter(p => placer.shape[p] >= 0);
  if (!parts.length) return;
  const pickOne = <T>(list: T[]) => list[Math.floor(random() * list.length)];
  const span = Math.max(m.cols, m.rows);

  // The best layout seen.
  let bestTotal = placer.total;
  let best = snapshot(placer);

  // A move of one part to shape `s` at [c, r]: its cost's change, or undefined where it doesn't fit.
  const tryMove = (p: number, s: number, c: number, r: number, temperature: number): boolean => {
    const before = placer.total;
    const was = placer.pick(p);
    if ((s === was.s && c === was.c && r === was.r) || !placer.fits(p, s, c, r)) {
      placer.back(p, was);
      return false;
    }
    const delta = placer.measure(p, s, c, r, was.nets) - before;
    if (delta <= 0 || random() < Math.exp(-delta / temperature)) {
      placer.put(p, s, c, r, was.nets);
      return true;
    }
    placer.back(p, was);
    return false;
  };

  // Two parts trading places (their middles), each in its own shape.
  const trySwap = (p: number, q: number, temperature: number): boolean => {
    const before = placer.total;
    const wasP = {s: placer.shape[p], c: placer.col[p], r: placer.row[p]};
    const wasQ = {s: placer.shape[q], c: placer.col[q], r: placer.row[q]};
    const boxP = placer.boxes[p], boxQ = placer.boxes[q];
    if (!boxP || !boxQ) return false;
    const middle = (box: typeof boxP): [number, number] => [(box.left + box.right) / 2, (box.top + box.bottom) / 2];
    const [pc, pr] = placer.anchorFor(p, wasP.s, ...middle(boxQ));
    const [qc, qr] = placer.anchorFor(q, wasQ.s, ...middle(boxP));
    placer.lift(p);
    placer.lift(q);
    const undo = () => {
      placer.lift(p);
      placer.lift(q);
      placer.put(p, wasP.s, wasP.c, wasP.r);
      placer.put(q, wasQ.s, wasQ.c, wasQ.r);
    };
    if (!placer.fits(p, wasP.s, pc, pr)) {
      undo();
      return false;
    }
    placer.put(p, wasP.s, pc, pr);
    if (!placer.fits(q, wasQ.s, qc, qr)) {
      undo();
      return false;
    }
    placer.put(q, wasQ.s, qc, qr);
    const delta = placer.total - before;
    if (delta <= 0 || random() < Math.exp(-delta / temperature)) return true;
    undo();
    return false;
  };

  // On a breadboard: one of the part's pins into a strip its net has something in already, which
  // joins them with no wire, or into the one beside it. A move at random seldom hits that column.
  const strips = m.type === "breadboard";
  const pinsOnNets = m.parts.map((part, p) => strips && placer.shape[p] >= 0
    ? [...part.owner].flatMap(([pin, owner]) => m.netIndex.has(owner) ? [{pin, net: m.nets[m.netIndex.get(owner) as number]}] : []) : []);
  const tryJoin = (p: number, temperature: number): boolean => {
    if (!pinsOnNets[p].length) return false;
    const {pin, net} = pickOne(pinsOnNets[p]);
    const k = Math.floor(random() * (net.fixed.length + net.pins.length));
    let h: number;
    if (k < net.fixed.length) h = net.fixed[k].hole;
    else {
      const other = net.pins[k - net.fixed.length];
      if (other.part === p || placer.shape[other.part] < 0) return false;
      const at = placer.pinAt(other.part, other.pin);
      h = at ? placer.hole(at[0], at[1]) : -1;
    }
    if (h < 0 || m.group[h] < 0) return false;
    const hole = pickOne(m.groupHoles[m.group[h]]);
    const shapes = m.parts[p].info.shapes;
    const s = random() < 0.5 ? placer.shape[p] : Math.floor(random() * shapes.length);
    const own = shapes[s].pins.find(item => item.pin === pin);
    if (!own) return false;
    const beside = random();
    const c = hole % m.cols + (beside < 0.7 ? 0 : beside < 0.85 ? -1 : 1), r = Math.floor(hole / m.cols);
    return tryMove(p, s, c - own.dx, r - own.dy, temperature);
  };

  const step = (temperature: number, radius: number) => {
    const p = pickOne(parts);
    const shapes = m.parts[p].info.shapes;
    if (strips && random() < JOIN_MOVES) return tryJoin(p, temperature);
    const roll = random();
    const s0 = placer.shape[p], c0 = placer.col[p], r0 = placer.row[p];
    if (roll < 0.5) {
      const dc = Math.round((random() * 2 - 1) * radius), dr = Math.round((random() * 2 - 1) * radius);
      return tryMove(p, s0, c0 + dc, r0 + dr, temperature);
    }
    if (roll < 0.7) {
      const s = Math.floor(random() * shapes.length);
      const box = placer.boxes[p];
      if (!box) return false;
      const [c, r] = placer.anchorFor(p, s, (box.left + box.right) / 2 + Math.round(random() * 2 - 1), (box.top + box.bottom) / 2 + Math.round(random() * 2 - 1));
      return tryMove(p, s, c, r, temperature);
    }
    if (roll < 0.85) {
      const target = placer.target(p);
      if (!target) return false;
      const s = random() < 0.5 ? s0 : Math.floor(random() * shapes.length);
      const jitter = () => Math.round((random() * 2 - 1) * Math.max(1, radius / 2));
      const [c, r] = placer.anchorFor(p, s, target[0] + jitter(), target[1] + jitter());
      return tryMove(p, s, c, r, temperature);
    }
    if (parts.length < 2) return false;
    let q = pickOne(parts);
    if (q === p) q = parts[(parts.indexOf(p) + 1) % parts.length];
    return trySwap(p, q, temperature);
  };

  // How hot to start: about what a typical move that makes things worse costs.
  const deltas: number[] = [];
  for (let k = 0; k < 40; k++) {
    const p = pickOne(parts);
    const s = placer.shape[p];
    const c = placer.col[p] + Math.round((random() * 2 - 1) * 3), r = placer.row[p] + Math.round((random() * 2 - 1) * 3);
    const before = placer.total;
    const was = placer.pick(p);
    if (placer.fits(p, s, c, r)) {
      const delta = placer.measure(p, s, c, r, was.nets) - before;
      if (delta > 0) deltas.push(delta);
    }
    placer.back(p, was);
  }
  deltas.sort((a, b) => a - b);
  const hot = Math.max(0.5, deltas.length ? deltas[Math.floor(deltas.length / 2)] : 2);
  const cold = 0.02;

  for (let k = 0; k < steps; k++) {
    const progress = k / steps;
    if ((k & 2047) === 0) report(progress);
    const temperature = hot * Math.pow(cold / hot, progress);
    const radius = Math.max(1, Math.round(span / 3 * (1 - progress)));
    step(temperature, radius);
    if (placer.total < bestTotal - 1e-9) {
      bestTotal = placer.total;
      best = snapshot(placer);
    }
  }
  restore(placer, best);
}

// Each part tried in every shape within two holes of where it is, keeping what's cheaper, round and
// round while that helps.
export function polish(placer: Placer) {
  const m = placer.model;
  for (let round = 0; round < 6; round++) {
    let better = false;
    for (let p = 0; p < m.parts.length; p++) {
      if (placer.shape[p] < 0) continue;
      const before = placer.total;
      const was = placer.pick(p);
      let best: Place | undefined;
      const shapes = m.parts[p].info.shapes;
      for (let s = 0; s < shapes.length; s++) {
        const box = shapes[was.s].box;
        const [ac, ar] = s === was.s ? [was.c, was.r] : placer.anchorFor(p, s, was.c + (box.left + box.right) / 2, was.r + (box.top + box.bottom) / 2);
        for (let dc = -2; dc <= 2; dc++) {
          for (let dr = -2; dr <= 2; dr++) {
            const c = ac + dc, r = ar + dr;
            if (!placer.fits(p, s, c, r)) continue;
            const cost = placer.measure(p, s, c, r, was.nets);
            if (cost < before - 1e-6 && (!best || cost < best.cost)) best = {s, c, r, cost};
          }
        }
      }
      if (best) {
        placer.put(p, best.s, best.c, best.r, was.nets);
        better = true;
      } else placer.back(p, was);
    }
    if (!better) return;
  }
}

// The whole layout slid as one across the board to where it's cheapest: nothing between the parts
// changes, only how far they are from the middle, the edges and what's on the board already, which
// moving one part at a time seldom gets right (a layout bunched in a corner).
export function recentre(placer: Placer) {
  const m = placer.model;
  const parts = m.parts.map((_, p) => p).filter(p => placer.shape[p] >= 0);
  if (!parts.length) return;
  const was = snapshot(placer);
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  for (const p of parts) {
    const box = placer.boxes[p];
    if (!box) continue;
    left = Math.min(left, box.left);
    top = Math.min(top, box.top);
    right = Math.max(right, box.right);
    bottom = Math.max(bottom, box.bottom);
  }
  let best = {dc: 0, dr: 0, total: placer.total};
  const fitsAt = (dc: number, dr: number) => {
    for (const p of parts) placer.lift(p);
    for (const p of parts) {
      const s = was.shape[p], c = was.col[p] + dc, r = was.row[p] + dr;
      if (!placer.fits(p, s, c, r)) return false;
      placer.put(p, s, c, r);
    }
    return true;
  };
  // Every other place first, nearest first, then each place round the best of those.
  const tried = new Set<string>();
  const tryAt = (dc: number, dr: number) => {
    const key = `${dc},${dr}`;
    if ((!dc && !dr) || tried.has(key)) return;
    tried.add(key);
    if (fitsAt(dc, dr) && placer.total < best.total - 1e-6) best = {dc, dr, total: placer.total};
  };
  const shifts: [number, number][] = [];
  for (let dr = Math.floor(-0.5 - top); dr <= Math.ceil(m.rows - 0.5 - bottom); dr++) {
    for (let dc = Math.floor(-0.5 - left); dc <= Math.ceil(m.cols - 0.5 - right); dc++) {
      if (dc % 2 === 0 && dr % 2 === 0) shifts.push([dc, dr]);
    }
  }
  shifts.sort((a, b) => Math.abs(a[0]) + Math.abs(a[1]) - Math.abs(b[0]) - Math.abs(b[1]));
  for (const [dc, dr] of shifts.slice(0, Math.ceil(12_000 / parts.length))) {
    tryAt(dc, dr);
  }
  const around = {...best};
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) tryAt(around.dc + dc, around.dr + dr);
  restore(placer, {shape: was.shape, col: was.col.map(c => c + best.dc), row: was.row.map(r => r + best.dr)});
}

// Temporarily take out the nearest parts, put the difficult one in first and find
// new places for its neighbours. Keep the whole move only if all of them fit.
function reinsert(placer: Placer, p: number, x: number, y: number, budget: Budget): boolean {
  const distance = (q: number) => {
    const box = placer.boxes[q];
    if (!box) return Infinity;
    return Math.max(0, box.left - x, x - box.right) + Math.max(0, box.top - y, y - box.bottom);
  };
  const nearby = placer.model.parts.map((_, q) => q).filter(q => placer.shape[q] >= 0 && q !== p)
    .sort((a, b) => distance(a) - distance(b)).slice(0, 3);
  const saved = snapshot(placer);
  const group = [p, ...nearby];
  for (const q of group) placer.lift(q);
  for (const q of group) {
    const [cx, cy] = q === p ? [x, y] : placer.target(q) ?? [saved.col[q], saved.row[q]];
    const best = bestNear(placer, q, cx, cy, budget);
    if (!best) {
      restore(placer, saved);
      return false;
    }
    placer.put(q, best.s, best.c, best.r);
  }
  return true;
}

// A pin on a failed net may need to move even when that lengthens the estimated tree.
// Try the least costly alternatives first. Only the router can tell if the move helped.
export function repairRoute(placer: Placer, failed: Set<string>, limit: number, accept: () => boolean) {
  const saved = snapshot(placer);
  const parts = new Set(placer.model.nets.filter(net => failed.has(net.id)).flatMap(net => net.pins.map(pin => pin.part)));
  const moves: (Place & {p: number})[] = [];
  let probes = 20_000;
  for (const p of parts) {
    if (probes <= 0) break;
    const was = placer.pick(p);
    for (let s = 0; s < placer.model.parts[p].info.shapes.length; s++) {
      for (let dc = -3; dc <= 3; dc++) for (let dr = -3; dr <= 3; dr++) {
        const c = was.c + dc, r = was.r + dr;
        if (--probes < 0 || (s === was.s && !dc && !dr) || !placer.fits(p, s, c, r)) continue;
        moves.push({p, s, c, r, cost: placer.measure(p, s, c, r, was.nets)});
      }
    }
    placer.back(p, was);
  }
  for (const {p, s, c, r} of moves.sort((a, b) => a.cost - b.cost).slice(0, limit)) {
    placer.lift(p);
    placer.put(p, s, c, r);
    if (accept()) return;
    restore(placer, saved);
  }
}

// Try every leftover on the board, then repair crowded neighbourhoods. Only then
// use the space around the board, so repairs never have to move off-board parts.
export function placeLeftovers(placer: Placer, unplaced: number[]) {
  const m = placer.model;
  const budget = {probes: 300_000};
  const repair = {probes: 150_000};
  const still = unplaced.filter(p => {
    const [x, y] = placer.target(p) ?? placer.middle();
    const best = bestNear(placer, p, x, y, budget);
    if (best) {
      placer.put(p, best.s, best.c, best.r);
      return false;
    }
    return repair.probes <= 0 || !reinsert(placer, p, x, y, repair);
  });
  if (!m.space) return;
  const outside = {probes: 300_000};
  for (const p of still) {
    if (outside.probes <= 0) break;
    const best = bestOffBoard(placer, p, outside);
    if (best) placer.put(p, best.s, best.c, best.r);
  }
}

// The cheapest place for part `p` off the board, in the space the board keeps round it (none
// without it).
function bestOffBoard(placer: Placer, p: number, budget: Budget): Place | undefined {
  const m = placer.model;
  if (!m.space) return undefined;
  placer.offBoardAllowed = true;
  let best: Place | undefined;
  const shapes = m.parts[p].info.shapes;
  try {
    for (let s = 0; s < shapes.length; s++) {
      for (let r = -m.space; r < m.rows + m.space; r++) {
        for (let c = -m.space; c < m.cols + m.space; c++) {
          if (placer.hole(c, r) >= 0) continue;
          if (--budget.probes < 0) return best;
          if (!placer.fits(p, s, c, r)) continue;
          const cost = placer.measure(p, s, c, r);
          if (!best || cost < best.cost - 1e-9) best = {s, c, r, cost};
        }
      }
    }
  } finally {
    placer.offBoardAllowed = false;
  }
  return best;
}

export interface Snapshot {
  shape: Int32Array;
  col: Int32Array;
  row: Int32Array;
}

export function snapshot(placer: Placer): Snapshot {
  return {shape: placer.shape.slice(), col: placer.col.slice(), row: placer.row.slice()};
}

// Puts every part back as a snapshot had it (a layout the placer was in, so everything fits).
export function restore(placer: Placer, saved: Snapshot) {
  for (let p = 0; p < saved.shape.length; p++) placer.lift(p);
  for (let p = 0; p < saved.shape.length; p++) if (saved.shape[p] >= 0) placer.put(p, saved.shape[p], saved.col[p], saved.row[p]);
}
