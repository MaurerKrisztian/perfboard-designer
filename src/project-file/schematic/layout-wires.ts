import type {RequiredPin} from "../requirements";
import {pointKey, samePoint, SavedSchematic, SchematicLabel, SchematicLabelKind, SchematicPoint, SchematicWire} from "./schematic-file";
import {schematicPinKey} from "./schematic-nets";
import {keepouts} from "./schematic-routing";
import {
  Box, labelDirection, labelRotationFor, PinDirection, pinVector, symbolBounds, symbolPins, symbolShape,
  symbolTextPlaces, type SymbolPin,
} from "./schematic-symbols";
import type {LayoutOptions} from "./schematic-layout";

// Reserve enough room for names when placing parts, even if a signal eventually gets a direct wire.
// The schematic uses 20 px per grid step. A wide capital is about half a step wide.
export function labelReach(kind: SchematicLabelKind, name: string): number {
  return (kind === "net" ? 0.9 : kind === "ground" ? 1.65 : 1.15) + name.length * 0.43;
}

export interface NamedNet {
  name: string;
  kind: SchematicLabelKind;
  pins: RequiredPin[];
  // Keep at least one label when a name was supplied, even if every pin joins by wire.
  explicit: boolean;
  reserve?: boolean;
}

export const pinKey = (pin: RequiredPin) => schematicPinKey(pin.componentId, pin.pin);

export function textBox({at, text}: SavedSchematic["texts"][number]): Box {
  const lines = text.split("\n");
  return {x: at[0], y: at[1] - 0.5, w: 0.45 * Math.max(...lines.map(line => line.length)), h: lines.length * 0.8 + 0.2};
}

export function symbolBoxes(symbol: SavedSchematic["symbols"][number]): Box[] {
  return [symbolBounds(symbol), ...symbolTextBoxes(symbol)];
}

function symbolTextBoxes(symbol: SavedSchematic["symbols"][number]): Box[] {
  const boxes: Box[] = [];
  const places = symbolTextPlaces(symbol);
  for (const [place, text] of [[places.ref, symbol.ref], [places.title, symbolShape(symbol).title]] as const) {
    if (!text) continue;
    const w = text.length * 0.43;
    const x = place.align === "left" ? place.x : place.align === "right" ? place.x - w : place.x - w / 2;
    boxes.push({x, y: place.y - 0.45, w, h: 0.9});
  }
  return boxes;
}

export function labelBox(label: SchematicLabel): Box {
  const [dx, dy] = pinVector(labelDirection(label.kind, label.rotation));
  const verticalRail = dy && label.kind !== "net";
  const length = verticalRail ? (label.kind === "ground" ? 2 : 1.5) : labelReach(label.kind, label.name);
  const half = verticalRail ? Math.max(0.55, label.name.length * 0.215) : 0.45;
  const w = dx ? length : half * 2;
  const h = dy ? length : half * 2;
  return {x: label.at[0] + (dx * length - w) / 2, y: label.at[1] + (dy * length - h) / 2, w, h};
}

const distance = (a: SchematicPoint, b: SchematicPoint) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);

export function stubEnd(pin: SymbolPin): SchematicPoint {
  const [dx, dy] = pinVector(pin.dir);
  return [pin.at[0] + dx, pin.at[1] + dy];
}

// Each occupied grid point is counted. Temporarily lifting a label to route a wire must leave
// its pin, stub and any other overlapping obstacles intact. A long imported wire is stored
// as a single obstacle instead of allocating an entry for each point of it.
class RoutingSpace {
  private readonly counts = new Map<string, number>();
  private readonly longWires: Box[] = [];

  constructor(sheet: SavedSchematic) {
    for (const box of keepouts({symbols: sheet.symbols, labels: []})) this.reserve(box);
    for (const symbol of sheet.symbols) {
      for (const box of symbolTextBoxes(symbol)) this.reserve(box);
      for (const pin of symbolPins(symbol)) this.mark(pin.at, 1);
    }
    for (const text of sheet.texts) this.reserve(textBox(text));
    for (const label of sheet.labels) this.reserve(labelBox(label));
    for (const at of sheet.noConnects) this.mark(at, 1);
    for (const {from, to} of sheet.wires) {
      const w = Math.abs(to[0] - from[0]), h = Math.abs(to[1] - from[1]);
      // A hand-drawn diagonal isn't a candidate for a new automatic connection.
      if ((w && h) || w + h > 200) this.longWires.push({x: Math.min(from[0], to[0]), y: Math.min(from[1], to[1]), w, h});
      else this.reserve({x: Math.min(from[0], to[0]), y: Math.min(from[1], to[1]), w, h});
    }
  }

  private mark(at: SchematicPoint, delta: number) {
    const key = pointKey(at);
    const count = (this.counts.get(key) ?? 0) + delta;
    if (count) this.counts.set(key, count);
    else this.counts.delete(key);
  }

  reserve(box: Box, delta = 1) {
    for (let x = Math.ceil(box.x); x <= box.x + box.w; x++) {
      for (let y = Math.ceil(box.y); y <= box.y + box.h; y++) this.mark([x, y], delta);
    }
  }

  clear([x, y]: SchematicPoint) {
    return !this.counts.has(pointKey([x, y]))
      && !this.longWires.some(box => x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h);
  }

  available(label: SchematicLabel) {
    const box = labelBox(label);
    for (let x = Math.ceil(box.x); x <= box.x + box.w; x++) {
      for (let y = Math.ceil(box.y); y <= box.y + box.h; y++) {
        if (!samePoint([x, y], label.at) && !this.clear([x, y])) return false;
      }
    }
    return true;
  }

  // Try short straight, elbow and two-bend routes first. A blocked or distant connection gets a
  // pair of labels. Keeping bends off all other wires also avoids unintended T junctions.
  route(a: SchematicPoint, b: SchematicPoint): SchematicPoint[] | undefined {
    if (samePoint(a, b)) return [a];
    const [x, y] = a, [u, v] = b;
    const paths: SchematicPoint[][] = [];
    if (x === u || y === v) paths.push([a, b]);
    else paths.push([a, [u, y], b], [a, [x, v], b]);
    for (const d of [0, -1, 1, -2, 2]) {
      const midX = Math.round((x + u) / 2) + d, midY = Math.round((y + v) / 2) + d;
      if (y !== v && midX !== x && midX !== u) paths.push([a, [midX, y], [midX, v], b]);
      if (x !== u && midY !== y && midY !== v) paths.push([a, [x, midY], [u, midY], b]);
    }
    for (const path of paths) {
      if (this.walk(path, point => samePoint(point, b) || this.clear(point))) return path;
    }
  }

  walk(path: SchematicPoint[], accept: (point: SchematicPoint) => boolean): boolean {
    if (path.some(point => !point.every(Number.isSafeInteger))) return false;
    for (let i = 1; i < path.length; i++) {
      let [x, y] = path[i - 1];
      const [u, v] = path[i];
      while (x !== u || y !== v) {
        x += Math.sign(u - x);
        y += Math.sign(v - y);
        if (!accept([x, y])) return false;
      }
    }
    return true;
  }
}

// A pin's short wire out of its symbol. A connected group of stubs needs at most one label.
interface Stub {
  at: SchematicPoint;
  dir: PinDirection;
  group: StubGroup;
}
interface StubGroup {
  stubs: Stub[];
  label?: SchematicLabel;
}

function placeLabel(space: RoutingSpace, net: NamedNet, stubs: Stub[]): SchematicLabel | undefined {
  const dirs: PinDirection[] = net.kind === "ground" ? ["down", "left", "right", "up"] : ["up", "right", "left", "down"];
  for (const stub of stubs) {
    for (const dir of [stub.dir, ...dirs]) {
      const label = {kind: net.kind, name: net.name, at: stub.at, rotation: labelRotationFor(net.kind, dir)};
      if (space.available(label)) return label;
    }
  }
}

function joinNearby(space: RoutingSpace, wires: SchematicWire[], net: NamedNet, stubs: Stub[], limit: number) {
  // A large bus or rail can have thousands of pins. Only consider pairs in nearby cells.
  const cells = new Map<string, Stub[]>();
  const pairs: {a: Stub; b: Stub; cost: number}[] = [];
  for (const a of stubs) {
    const [x, y] = a.at.map(n => Math.floor(n / limit));
    for (let i = x - 1; i <= x + 1; i++) {
      for (let j = y - 1; j <= y + 1; j++) {
        for (const b of cells.get(pointKey([i, j])) ?? []) {
          const length = distance(a.at, b.at);
          if (length > limit) continue;
          const straight = a.at[0] === b.at[0] || a.at[1] === b.at[1];
          if (net.kind !== "net" && !straight) continue;
          pairs.push({a, b, cost: length + (straight ? 0 : 4)});
        }
      }
    }
    const key = pointKey([x, y]);
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key)?.push(a);
  }

  for (const {a, b} of pairs.sort((p, q) => p.cost - q.cost)) {
    if (a.group === b.group) continue;
    const old = [a.group.label, b.group.label];
    for (const label of old) if (label) space.reserve(labelBox(label), -1);
    const path = space.route(a.at, b.at);
    if (path) {
      // Mark the new wire while fitting a label. If neither label can be kept clear, abandon
      // the route. An unnamed signal fully joined by wire doesn't need a generated name.
      const markPath = (delta: number) => space.walk(path, ([x, y]) => {
        space.reserve({x, y, w: 0, h: 0}, delta);
        return true;
      });
      markPath(1);
      const members = [...a.group.stubs, ...b.group.stubs];
      const needsName = net.explicit || members.length < net.pins.length || net.kind !== "net";
      const label = needsName ? placeLabel(space, net, members) : undefined;
      if (label || !needsName) {
        const group = {stubs: members, label};
        for (const stub of members) stub.group = group;
        if (label) space.reserve(labelBox(label));
        for (let i = 1; i < path.length; i++) wires.push({from: path[i - 1], to: path[i]});
        continue;
      }
      markPath(-1);
    }
    for (const label of old) if (label) space.reserve(labelBox(label));
  }
}

// Appends wires and labels for new nets only. First give every pin a clear way to its name,
// then replace pairs of labels by short wires where the sheet has room.
export function routeLayoutNets(sheet: SavedSchematic, nets: NamedNet[], options: LayoutOptions): SavedSchematic | undefined {
  const space = new RoutingSpace(sheet);
  const pins = new Map<string, SymbolPin>();
  for (const symbol of sheet.symbols) {
    for (const pin of symbolPins(symbol)) pins.set(schematicPinKey(symbol.id, pin.pin), pin);
  }
  const wires = [...sheet.wires], labels = [...sheet.labels];
  const routes: {net: NamedNet; stubs: Stub[]}[] = [];
  for (const net of nets) {
    const stubs: Stub[] = [];
    for (const required of net.pins) {
      const pin = pins.get(pinKey(required));
      if (!pin) return undefined;
      const end = stubEnd(pin);
      const at = space.clear(end) ? end : pin.at;
      if (at === end) {
        wires.push({from: pin.at, to: end});
        space.reserve({x: end[0], y: end[1], w: 0, h: 0});
      }
      const stub: Stub = {at, dir: pin.dir, group: {stubs: []}};
      stub.group.stubs.push(stub);
      stubs.push(stub);
    }
    routes.push({net, stubs});
  }
  for (const {net, stubs} of routes) {
    for (const stub of stubs) {
      const label = placeLabel(space, net, [stub]);
      if (label) {
        stub.group.label = label;
        space.reserve(labelBox(label));
      }
    }
  }
  for (const {net, stubs} of routes) {
    if (options.connections !== "labels") {
      const limit = options.connections === "prefer-wires" ? 32 : net.kind === "net" ? 17 : 10;
      joinNearby(space, wires, net, stubs, limit);
    }
    for (const group of new Set(stubs.map(stub => stub.group))) {
      if (group.label) labels.push(group.label);
      else if (net.explicit || group.stubs.length < net.pins.length) return undefined;
    }
  }
  return {...sheet, wires, labels};
}
