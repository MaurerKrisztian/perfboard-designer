import {labelKey, pointKey, SavedSchematic, SchematicLabelKind, SchematicPoint, SchematicWire} from "./schematic-file";
import {symbolPins} from "./schematic-symbols";

// What a schematic connects, from the schematic alone: which pins are on one net, which net each
// wire and label is on, where dots go and what's left hanging. Every check, the requirements
// (schematic-requirements.ts), the drawing and the MCP server read connections from here only.
//
// The rules, as other schematic editors have them: things whose ends meet at a point are joined (a
// wire's end, a pin's end, a label's point); an end lying along a wire joins that wire (a T); two
// wires that only cross aren't joined; and labels with the same name (case aside) are one net
// wherever they are, power ports and ground symbols too.

export interface SchematicNetPin {
  symbolId: string;
  ref: string;
  pin: number;
  name?: string;
}

export interface SchematicNet {
  pins: SchematicNetPin[];
  // The names its labels give it, each once (ground and power ports first): one is its name, more
  // than one is a mistake (two names joined).
  names: string[];
  name?: string;
  // What its labels are: whether it's a ground, a supply or a net with a name.
  kinds: SchematicLabelKind[];
  // Indices into the schematic's wires and labels.
  wires: number[];
  labels: number[];
  // Every point things join at on it, for lighting it up.
  points: SchematicPoint[];
}

export interface SchematicNoConnect {
  at: SchematicPoint;
  // The pin it's on (none: it's on nothing), and whether something joins that pin all the same.
  pin?: {symbolId: string; pin: number};
  joined: boolean;
}

export interface SchematicConnections {
  nets: SchematicNet[];
  // A pin's net, by schematicPinKey(); every pin has one, joined to nothing else or not.
  netOfPin: Map<string, number>;
  // Points to draw a junction's dot on: three or more ends meeting, or an end on a wire.
  junctions: SchematicPoint[];
  // Wire ends joined to nothing.
  danglingEnds: SchematicPoint[];
  // Pins with nothing on them: no wire, label, other pin, or not-connected mark.
  unconnected: {symbolId: string; pin: number}[];
  noConnects: SchematicNoConnect[];
}

export const schematicPinKey = (symbolId: string, pin: number) => `${symbolId}:${pin}`;

// Whether `p` lies on the wire from `a` to `b` but at neither end.
export function onWireInside(p: SchematicPoint, {from: a, to: b}: SchematicWire): boolean {
  if ((p[0] === a[0] && p[1] === a[1]) || (p[0] === b[0] && p[1] === b[1])) return false;
  const cross = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  if (cross !== 0) return false;
  return p[0] >= Math.min(a[0], b[0]) && p[0] <= Math.max(a[0], b[0]) && p[1] >= Math.min(a[1], b[1]) && p[1] <= Math.max(a[1], b[1]);
}

// The wires that `p` lies on (inside them, not at an end), found by the lines they run along.
export class WireIndex {
  private readonly rows = new Map<number, number[]>();
  private readonly columns = new Map<number, number[]>();
  private readonly slanted: number[] = [];

  constructor(private readonly wires: SchematicWire[]) {
    wires.forEach((wire, i) => {
      if (wire.from[1] === wire.to[1]) this.rows.set(wire.from[1], [...(this.rows.get(wire.from[1]) ?? []), i]);
      else if (wire.from[0] === wire.to[0]) this.columns.set(wire.from[0], [...(this.columns.get(wire.from[0]) ?? []), i]);
      else this.slanted.push(i);
    });
  }

  through(p: SchematicPoint): number[] {
    const candidates = [...(this.rows.get(p[1]) ?? []), ...(this.columns.get(p[0]) ?? []), ...this.slanted];
    return candidates.filter(i => onWireInside(p, this.wires[i]));
  }
}

const KIND_ORDER: Record<SchematicLabelKind, number> = {ground: 0, power: 1, net: 2};

export function schematicConnections(schematic: SavedSchematic): SchematicConnections {
  const nodes = new Map<string, number>();
  const points: SchematicPoint[] = [];
  const parent: number[] = [];
  const node = (p: SchematicPoint) => {
    const key = pointKey(p);
    let id = nodes.get(key);
    if (id === undefined) {
      id = points.length;
      nodes.set(key, id);
      points.push(p);
      parent.push(id);
    }
    return id;
  };
  const find = (id: number): number => {
    while (parent[id] !== id) id = parent[id] = parent[parent[id]];
    return id;
  };
  const union = (a: number, b: number) => {
    const ra = find(a), rb = find(b);
    if (ra !== rb) parent[rb] = ra;
  };

  // What's at each point: how many wire ends, wires running through, pins and labels.
  const ends = new Map<number, number>();
  const through = new Map<number, number>();
  const pinsAt = new Map<number, SchematicNetPin[]>();
  const labelsAt = new Map<number, number[]>();
  const count = (map: Map<number, number>, id: number, by = 1) => map.set(id, (map.get(id) ?? 0) + by);

  for (const symbol of schematic.symbols) {
    for (const pin of symbolPins(symbol)) {
      const id = node(pin.at);
      pinsAt.set(id, [...(pinsAt.get(id) ?? []), {symbolId: symbol.id, ref: symbol.ref, pin: pin.pin, ...(pin.name ? {name: pin.name} : {})}]);
    }
  }
  const wireNode: number[] = [];
  schematic.wires.forEach((wire, i) => {
    const a = node(wire.from), b = node(wire.to);
    union(a, b);
    count(ends, a);
    count(ends, b);
    wireNode[i] = a;
  });
  schematic.labels.forEach((label, i) => {
    const id = node(label.at);
    labelsAt.set(id, [...(labelsAt.get(id) ?? []), i]);
  });
  // Every end lying along a wire joins it.
  const index = new WireIndex(schematic.wires);
  for (let id = 0; id < points.length; id++) {
    for (const wire of index.through(points[id])) {
      union(id, wireNode[wire]);
      count(through, id);
    }
  }
  // Labels of one name are one net.
  const byName = new Map<string, number>();
  for (const label of schematic.labels) {
    const key = labelKey(label.name);
    const id = node(label.at);
    const first = byName.get(key);
    if (first === undefined) byName.set(key, id);
    else union(first, id);
  }
  // Not-connected marks sit on pins' ends; they join nothing, but their points are known.
  const ncNodes = schematic.noConnects.map(p => nodes.get(pointKey(p)));

  // How many things meet at a point: a wire running through counts twice (it goes on both ways).
  const degree = (id: number) => (ends.get(id) ?? 0) + 2 * (through.get(id) ?? 0) + (pinsAt.get(id)?.length ?? 0);

  const netOfRoot = new Map<number, number>();
  const nets: SchematicNet[] = [];
  const netFor = (id: number) => {
    const root = find(id);
    let index = netOfRoot.get(root);
    if (index === undefined) {
      index = nets.length;
      netOfRoot.set(root, index);
      nets.push({pins: [], names: [], kinds: [], wires: [], labels: [], points: []});
    }
    return nets[index];
  };
  for (let id = 0; id < points.length; id++) {
    const net = netFor(id);
    net.points.push(points[id]);
    net.pins.push(...(pinsAt.get(id) ?? []));
    net.labels.push(...(labelsAt.get(id) ?? []));
  }
  schematic.wires.forEach((_, i) => netFor(wireNode[i]).wires.push(i));
  for (const net of nets) {
    const labels = [...net.labels].sort((a, b) => KIND_ORDER[schematic.labels[a].kind] - KIND_ORDER[schematic.labels[b].kind] || a - b);
    const seen = new Set<string>();
    for (const i of labels) {
      const label = schematic.labels[i];
      if (!net.kinds.includes(label.kind)) net.kinds.push(label.kind);
      const key = labelKey(label.name);
      if (seen.has(key)) continue;
      seen.add(key);
      net.names.push(label.name.trim());
    }
    if (net.names.length) net.name = net.names[0];
  }

  const netOfPin = new Map<string, number>();
  const unconnected: {symbolId: string; pin: number}[] = [];
  const ncKeys = new Set(schematic.noConnects.map(pointKey));
  for (const [id, pins] of pinsAt) {
    const index = netOfRoot.get(find(id)) as number;
    for (const pin of pins) netOfPin.set(schematicPinKey(pin.symbolId, pin.pin), index);
    if (degree(id) === 1 && !labelsAt.has(id) && !ncKeys.has(pointKey(points[id]))) unconnected.push({symbolId: pins[0].symbolId, pin: pins[0].pin});
  }

  const junctions: SchematicPoint[] = [];
  const danglingEnds: SchematicPoint[] = [];
  for (let id = 0; id < points.length; id++) {
    const d = degree(id);
    if (d >= 3) junctions.push(points[id]);
    if ((ends.get(id) ?? 0) === 1 && d === 1 && !labelsAt.has(id) && !ncKeys.has(pointKey(points[id]))) danglingEnds.push(points[id]);
  }

  const noConnects = schematic.noConnects.map((at, i): SchematicNoConnect => {
    const id = ncNodes[i];
    const pin = id === undefined ? undefined : pinsAt.get(id)?.[0];
    if (id === undefined || !pin) return {at, joined: false};
    const net = nets[netOfRoot.get(find(id)) as number];
    const joined = degree(id) > 1 || labelsAt.has(id) || net.pins.length > 1 || net.labels.length > 0;
    return {at, pin: {symbolId: pin.symbolId, pin: pin.pin}, joined};
  });

  return {nets, netOfPin, junctions, danglingEnds, unconnected, noConnects};
}
