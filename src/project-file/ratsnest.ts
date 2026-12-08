import {GridPos} from "./grid";
import {ProjectFile} from "./project-file";
import {computeNets, Net} from "./nets";
import {partPins} from "./pin-positions";
import {alignedRequirements, RequiredPin, requiredPinKey} from "./requirements";

// The ratsnest: for each required net (the project's requirements, requirements.ts), the straight
// lines between its pins that the board doesn't connect yet, for placing parts so they're easy to
// wire. Worked out from a project file alone, like the nets, so it follows every part as it moves.
//
// Each required net's pins are joined by a minimum spanning tree (the shortest set of lines that
// joins them all), where pins the board already connects count as one: so a net the board wires
// shows no lines, and one half wired shows only the shortest lines still missing. Pins of parts no
// longer on the board are left out.

export interface RatsnestPin {
  ref: string;
  pin: number;
  at: GridPos;
}

export interface RatsnestLine {
  // The required net it belongs to (RequiredNet.id).
  net: string;
  from: RatsnestPin;
  to: RatsnestPin;
}

export function ratsnest(project: ProjectFile, actualNets?: Net[]): RatsnestLine[] {
  if (!project.requirements?.nets.length) return [];
  const actual = actualNets ?? computeNets(project).nets;
  // A two-lead part whose leads are alike is taken the way round the board has it.
  const required = alignedRequirements(project, actual)?.nets ?? [];
  const ids = new Map([...project.placedIcs, ...project.placedStandardComponents, ...project.placedAdvancedComponents]
    .map(part => [part.ref, part.instanceId ?? part.ref]));
  const onBoard = new Map<string, RatsnestPin>();
  for (const part of partPins(project)) {
    const componentId = ids.get(part.ref) as string;
    for (const {pin, at} of part.pins) onBoard.set(requiredPinKey({componentId, pin}), {ref: part.ref, pin, at});
  }
  // Which board net each pin is on, by index into `actual`.
  const netIndex = new Map<string, number>();
  actual.forEach((net, i) => {
    for (const pin of net.pins) netIndex.set(`${pin.ref}.${pin.pin}`, i);
  });

  const lines: RatsnestLine[] = [];
  for (const net of required) {
    const pins = net.pins.flatMap((pin: RequiredPin) => onBoard.get(requiredPinKey(pin)) ?? []);
    lines.push(...spanningLines(net.id, pins, pin => netIndex.get(`${pin.ref}.${pin.pin}`)));
  }
  return lines;
}

const distance = (a: RatsnestPin, b: RatsnestPin) => Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]);

// Kruskal's algorithm over every pair of pins, starting with the pins on one board net joined.
function spanningLines(net: string, pins: RatsnestPin[], boardNet: (pin: RatsnestPin) => number | undefined): RatsnestLine[] {
  if (pins.length < 2) return [];
  const parent = pins.map((_, i) => i);
  const find = (i: number): number => {
    while (parent[i] !== i) i = parent[i] = parent[parent[i]];
    return i;
  };
  const union = (a: number, b: number) => {
    const ra = find(a);
    const rb = find(b);
    if (ra === rb) return false;
    parent[ra] = rb;
    return true;
  };
  const firstOnNet = new Map<number, number>();
  pins.forEach((pin, i) => {
    const onNet = boardNet(pin);
    if (onNet === undefined) return;
    const first = firstOnNet.get(onNet);
    if (first === undefined) firstOnNet.set(onNet, i);
    else union(first, i);
  });

  const pairs: {a: number; b: number; length: number}[] = [];
  for (let a = 0; a < pins.length; a++) {
    for (let b = a + 1; b < pins.length; b++) {
      if (find(a) !== find(b)) pairs.push({a, b, length: distance(pins[a], pins[b])});
    }
  }
  pairs.sort((x, y) => x.length - y.length);
  const lines: RatsnestLine[] = [];
  for (const {a, b} of pairs) {
    if (union(a, b)) lines.push({net, from: pins[a], to: pins[b]});
  }
  return lines;
}
