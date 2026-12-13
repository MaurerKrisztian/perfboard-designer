import {pointKey, samePoint, SavedSchematic, SchematicPoint, SchematicWire} from "./schematic-file";
import {onWireInside} from "./schematic-nets";
import {Box, labelDirection, pinVector, symbolPins, symbolShape, toSheet} from "./schematic-symbols";

// The wire router works on the same integer grid as the sheet. Bodies and tags are solid.
// A wire may cross another wire, but a corner on it or a leg through a pin would join it.
type Point = SchematicPoint;
const MAX_SEARCH_STATES = 4096;

function boxBetween(a: Point, b: Point): Box {
  return {x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), w: Math.abs(a[0] - b[0]), h: Math.abs(a[1] - b[1])};
}

function overlaps(a: Box, b: Box): boolean {
  return a.x <= b.x + b.w && b.x <= a.x + a.w && a.y <= b.y + b.h && b.y <= a.y + a.h;
}

// Use the symbol's body, leaving the pins free for the wires. Non-box symbols have room
// for a lead at the edge of their bounds. Label anchors likewise remain available.
export function keepouts(sheet: Pick<SavedSchematic, "symbols" | "labels">): Box[] {
  const boxes = sheet.symbols.map(symbol => {
    const {body, bounds} = symbolShape(symbol);
    const rect = body.kind === "box" || body.kind === "regulator" ? body.box : bounds;
    const inset = body.kind === "box" || body.kind === "regulator" ? 0 : 0.6;
    return boxBetween(
      toSheet(symbol, [rect.x + inset, rect.y + inset]),
      toSheet(symbol, [rect.x + rect.w - inset, rect.y + rect.h - inset]),
    );
  });
  for (const {kind, name, at, rotation} of sheet.labels) {
    const [dx, dy] = pinVector(labelDirection(kind, rotation));
    const length = kind === "net" ? 1 + name.length * 0.36 : 1.8;
    const half = kind === "net" ? 0.45 : Math.max(0.55, name.length * 0.18);
    boxes.push(boxBetween(
      [at[0] + dx * 0.25 - dy * half, at[1] + dy * 0.25 + dx * half],
      [at[0] + dx * length + dy * half, at[1] + dy * length - dx * half],
    ));
  }
  return boxes;
}

function simplify(path: Point[]): Point[] {
  const points: Point[] = [];
  for (const p of path) {
    const n = points.length;
    const b = points[n - 1], a = points[n - 2];
    if (b && samePoint(b, p)) continue;
    if (a && ((a[0] === b[0] && b[0] === p[0]) || (a[1] === b[1] && b[1] === p[1]))) points.pop();
    points.push(p);
  }
  return points;
}

export class WireRouter {
  private readonly points = new Map<string, Point>();
  private readonly wires: SchematicWire[] = [];
  private readonly boxes: Box[];
  private readonly exits = new Map<string, Point>();

  constructor(sheet: Pick<SavedSchematic, "symbols" | "labels" | "noConnects">, keptWires: SchematicWire[] = []) {
    this.boxes = keepouts(sheet);
    for (const symbol of sheet.symbols) for (const pin of symbolPins(symbol)) this.reserve(pin.at);
    for (const label of sheet.labels) this.reserve(label.at);
    for (const mark of sheet.noConnects) this.reserve(mark);
    for (const wire of keptWires) this.add(wire);
  }

  reserve(point: Point) {
    this.points.set(pointKey(point), point);
  }

  protect(pin: Point, exit: Point) {
    if (!this.has(exit)) {
      this.exits.set(pointKey(pin), exit);
      this.reserve(exit);
    }
  }

  release(pin: Point) {
    const key = pointKey(pin);
    const exit = this.exits.get(key);
    if (exit) this.points.delete(pointKey(exit));
    this.exits.delete(key);
  }

  add(wire: SchematicWire) {
    this.wires.push(wire);
    this.reserve(wire.from);
    this.reserve(wire.to);
  }

  hidden(from: Point, to = from) {
    const line = boxBetween(from, to);
    return this.boxes.some(box => overlaps(line, box));
  }

  has(point: Point): boolean {
    return this.points.has(pointKey(point)) || this.hidden(point) || this.wires.some(wire => onWireInside(point, wire));
  }

  clear(route: Point[]): boolean {
    for (let i = 1; i < route.length - 1; i++) if (this.has(route[i])) return false;
    for (let i = 1; i < route.length; i++) {
      const from = route[i - 1], to = route[i];
      if (this.hidden(from, to)) return false;
      const leg = {from, to};
      for (const point of this.points.values()) if (onWireInside(point, leg)) return false;
    }
    return true;
  }

  // First try a straight connection or one bend, then two bends. Try a short jog just
  // outside the span as well, e.g. when a symbol has been mirrored. Bound the work even
  // when a loaded file has wires thousands of grid steps long.
  route(from: Point, to: Point, horizontal: boolean): Point[] | undefined {
    if (samePoint(from, to)) return [from];
    if (this.hidden(from) || this.hidden(to)) return undefined;
    if ((from[0] === to[0] || from[1] === to[1]) && this.clear([from, to])) return [from, to];
    const axes = horizontal ? [0, 1] : [1, 0];
    if (from[0] !== to[0] && from[1] !== to[1]) {
      for (const axis of axes) {
        const corner: Point = axis === 0 ? [to[0], from[1]] : [from[0], to[1]];
        if (this.clear([from, corner, to])) return [from, corner, to];
      }
    }
    for (const axis of axes) {
      if (from[1 - axis] === to[1 - axis]) continue;
      const middle = Math.round((from[axis] + to[axis]) / 2);
      const low = Math.min(from[axis], to[axis]), high = Math.max(from[axis], to[axis]);
      for (let step = 0; step <= 6; step++) {
        const positions = step ? [middle - step, middle + step, low - step, high + step] : [middle];
        for (const at of positions) {
          if (at === low || at === high) continue;
          const path: Point[] = axis === 0
            ? [from, [at, from[1]], [at, to[1]], to]
            : [from, [from[0], at], [to[0], at], to];
          if (this.clear(path)) return path;
        }
      }
    }
    return this.detour(from, to, horizontal);
  }

  // Dense clusters sometimes need more bends. Search locally with a cost for turns and
  // crossings. Only pass straight through a crossing, so it never becomes a junction.
  private detour(start: Point, end: Point, horizontal: boolean): Point[] | undefined {
    interface Step {at: Point; axis: number; cost: number; previous?: Step}
    const distance = (at: Point) => Math.abs(at[0] - end[0]) + Math.abs(at[1] - end[1]);
    if (distance(start) > 160) return undefined;
    const queue = new Map<number, Step[]>();
    const best = new Map<string, number>();
    const push = (step: Step) => {
      const key = pointKey(step.at) + ":" + step.axis;
      if ((best.get(key) ?? Infinity) <= step.cost) return;
      best.set(key, step.cost);
      const score = step.cost + distance(step.at);
      const bucket = queue.get(score) ?? [];
      bucket.push(step);
      queue.set(score, bucket);
    };
    push({at: start, axis: horizontal ? 0 : 1, cost: 0});
    for (let score = distance(start); score <= distance(start) + 60 && best.size < MAX_SEARCH_STATES; score++) {
      const bucket = queue.get(score);
      while (bucket?.length && best.size < MAX_SEARCH_STATES) {
        const step = bucket.pop() as Step;
        if (samePoint(step.at, end)) {
          const path: Point[] = [];
          for (let s: Step | undefined = step; s; s = s.previous) path.push(s.at);
          const route = simplify(path.reverse());
          return this.clear(route) ? route : undefined;
        }
        const crossing = step.previous && this.wires.some(wire => onWireInside(step.at, wire));
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const axis = dx ? 0 : 1;
          const turn = step.axis !== axis;
          if (turn && crossing) continue;
          const at: Point = [step.at[0] + dx, step.at[1] + dy];
          if (!samePoint(at, end) && this.points.has(pointKey(at))) continue;
          if (this.hidden(step.at, at)) continue;
          push({at, axis, cost: step.cost + 1 + (turn ? 3 : 0) + (crossing ? 2 : 0), previous: step});
        }
      }
    }
    return undefined;
  }
}
