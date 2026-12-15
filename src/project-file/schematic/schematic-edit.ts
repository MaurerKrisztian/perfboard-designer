import type {ProjectFile, Rotation} from "../project-file";
import type {RequiredPart} from "../requirements";
import {BoardRefs} from "../part-refs";
import {placedEntries, placedPartPlan, planInPackage, requiredPartRefPrefix} from "../part-plans";
import {pointKey, samePoint, SavedSchematic, SchematicPoint, SchematicSymbol, SchematicWire} from "./schematic-file";
import {Box, labelRotationFor, PinDirection, pinVector, symbolPins, symbolShape} from "./schematic-symbols";
import {onWireInside, schematicConnections, schematicPinKey, WireIndex} from "./schematic-nets";
import {keepouts, WireRouter} from "./schematic-routing";

// Changes to a schematic, each returning a new one and leaving the one given as it was, so the
// editor can record both for undo and the MCP server can make them all or none. Wires follow what
// they're joined to: moving, turning or mirroring a symbol drags the ends of the wires on its pins
// along (with a bend, so they stay straight lines across and down), as it does labels and
// not-connected marks on them.

// One thing on the sheet: a symbol by its id, the rest by their index in their list.
export type SchematicItem =
  | {kind: "symbol"; id: string}
  | {kind: "wire"; index: number}
  | {kind: "label"; index: number}
  | {kind: "no-connect"; index: number}
  | {kind: "text"; index: number};

export const itemKey = (item: SchematicItem) => item.kind === "symbol" ? `symbol:${item.id}` : `${item.kind}:${item.index}`;

const clone = (schematic: SavedSchematic): SavedSchematic => ({
  ...schematic,
  symbols: [...schematic.symbols], wires: [...schematic.wires], labels: [...schematic.labels],
  noConnects: [...schematic.noConnects], texts: [...schematic.texts],
});

const plus = (p: SchematicPoint, dx: number, dy: number): SchematicPoint => [p[0] + dx, p[1] + dy];

// Where a point that's moving goes, and (for a pin turned or mirrored) the way its pin now points.
interface PointMove {
  to: SchematicPoint;
  dir?: PinDirection;
}

// A geometric edit must preserve the partition of pins and labels, even if a moved pin
// lands exactly on a bend. Compare the actual drawing rather than trusting a proposed route.
function circuit(sheet: SavedSchematic): string {
  const {nets, noConnects} = schematicConnections(sheet);
  // An unplaced header may grow or shrink. Only completely unused pins can
  // appear or disappear without an intentional change to the circuit.
  const groups = nets.filter(net => net.pins.length !== 1 || net.labels.length || net.wires.length).map(net => JSON.stringify([
    net.pins.map(p => schematicPinKey(p.symbolId, p.pin)).sort(), net.labels.slice().sort(),
  ])).sort();
  return JSON.stringify([groups, noConnects.map(({pin, joined}) => [pin, joined])]);
}

function preserve(before: SavedSchematic, after: SavedSchematic): SavedSchematic {
  return before === after || circuit(before) === circuit(after) ? after : before;
}

// A branch can end anywhere along a wire. Before bending the wire, give it an end at each
// such contact, so the route goes through the junction even when its old line moves away.
// Only ends, pins and labels count here, never a bare crossing. A wire picked up as a whole
// carries its junctions with it. Append the extra pieces to keep the picked wires' indices.
function splitAtContacts(
  before: SavedSchematic, moved: SavedSchematic, moves: Map<string, PointMove>, moving: Set<number>, reroute: boolean,
) {
  const index = new WireIndex(before.wires);
  const changes = new WireRouter({
    symbols: moved.symbols.filter((symbol, i) => symbol !== before.symbols[i]),
    labels: moved.labels.filter((label, i) => label !== before.labels[i]),
    noConnects: [],
  }, [...moving].map(i => moved.wires[i]));
  const contacts = new Map<number, SchematicPoint[]>();
  const junctions = new Set<string>();
  const seen = new Set<string>();
  const visit = (point: SchematicPoint) => {
    const key = pointKey(point);
    if (seen.has(key)) return;
    seen.add(key);
    for (const i of index.through(point)) {
      junctions.add(key);
      if (moving.has(i)) {
        const from = before.wires[i].from;
        const to = moved.wires[i].from;
        moves.set(key, {to: plus(point, to[0] - from[0], to[1] - from[1])});
      } else {
        const points = contacts.get(i) ?? [];
        points.push(point);
        contacts.set(i, points);
      }
    }
  };
  for (const wire of before.wires) {
    visit(wire.from);
    visit(wire.to);
  }
  for (const label of before.labels) visit(label.at);
  // An attached or deliberately unused pin can land in the middle of another
  // wire when a symbol grows or moves. Route that wire around the pin too.
  const attached = new Set([...seen, ...before.noConnects.map(pointKey)]);
  const detours = new Set<number>();
  before.wires.forEach(({from, to}, i) => {
    if (!moving.has(i) && changes.hidden(from, to)) detours.add(i);
  });
  const pins = new Set<string>();
  const fixedPins = new Map<string, SchematicPoint>();
  before.symbols.forEach((symbol, i) => {
    for (const pin of symbolPins(symbol)) {
      visit(pin.at);
      const key = pointKey(pin.at);
      pins.add(key);
      const move = moves.get(key);
      if (!move) continue;
      if (symbol === moved.symbols[i]) fixedPins.set(key, pin.at);
      else if (attached.has(key) || junctions.has(key) || symbol.part !== moved.symbols[i].part) {
        for (const wire of index.through(move.to)) detours.add(wire);
      }
    }
  });

  const wires = [...before.wires];
  for (const [i, points] of contacts) {
    const {from, to} = wires[i];
    if (!reroute && !detours.has(i) && !moves.has(pointKey(from)) && !moves.has(pointKey(to)) &&
        !changes.has(from) && !changes.has(to) && !points.some(p => moves.has(pointKey(p)))) continue;
    const distance = (p: SchematicPoint) => Math.abs(p[0] - from[0]) + Math.abs(p[1] - from[1]);
    points.sort((a, b) => distance(a) - distance(b));
    wires[i] = {from, to: points[0]};
    points.forEach((point, j) => {
      if (detours.has(i)) detours.add(wires.length);
      wires.push({from: point, to: points[j + 1] ?? to});
    });
  }
  return {wires, junctions, detours, pins, fixedPins, changes};
}

// Moves what's joined at each point in `moves` that isn't moving anyway (`moving` wires, labels
// and marks): a wire from a moved pin to a label, or to nothing, comes along whole with what's on
// its end (turned with the pin when the pin turned); a wire joining a moved point to something
// else bends to keep joining both; labels and marks on a moved point come along.
function follow(
  before: SavedSchematic, schematic: SavedSchematic, moves: Map<string, PointMove>, moving: Set<number>, movingLabels: Set<number>, movingMarks: Set<number>,
  reroute = false,
): SavedSchematic {
  if (!moves.size && !movingLabels.size && !schematic.symbols.some((s, i) => s !== before.symbols[i])) return schematic;
  const {wires, junctions, detours, pins, fixedPins, changes} = splitAtContacts(before, schematic, moves, moving, reroute);
  // A point with one wire's end and no pin or junction is the end of a stub.
  const ends = new Map<string, number>();
  wires.forEach(wire => {
    for (const end of [wire.from, wire.to]) ends.set(pointKey(end), (ends.get(pointKey(end)) ?? 0) + 1);
  });
  const leaf = (key: string) => ends.get(key) === 1 && !pins.has(key) && !junctions.has(key);

  // Keep the label in place and bend its wire if carrying it along would hit a
  // stationary pin, label or wire. A wire just crossing the stub is still fine.
  const stationary = (p: SchematicPoint) => !moves.has(pointKey(p)) && !leaf(pointKey(p));
  const obstacles = new WireRouter({
    ...schematic, labels: before.labels.filter(label => stationary(label.at)),
  }, wires.filter(w => !moves.has(pointKey(w.from)) && !moves.has(pointKey(w.to))));
  const all = new Map(moves);
  const rigid = new Map<number, SchematicWire>();
  wires.forEach((wire, i) => {
    if (moving.has(i)) return;
    const [from, to] = [moves.get(pointKey(wire.from)), moves.get(pointKey(wire.to))];
    if (!!from === !!to) return;
    const [start, far, move] = from ? [wire.from, wire.to, from] : [wire.to, wire.from, to as PointMove];
    if (!leaf(pointKey(far))) return;
    // A stub out of a pin: as long as before, out the way the pin points now.
    let end = plus(far, move.to[0] - start[0], move.to[1] - start[1]);
    if (move.dir) {
      const length = Math.abs(far[0] - start[0]) + Math.abs(far[1] - start[1]);
      const [dx, dy] = pinVector(move.dir);
      end = [move.to[0] + dx * length, move.to[1] + dy * length];
    }
    if (obstacles.has(end) || !obstacles.clear([move.to, end])) return;
    all.set(pointKey(far), {to: end, ...(move.dir ? {dir: move.dir} : {})});
    rigid.set(i, from ? {from: move.to, to: end} : {from: end, to: move.to});
  });

  const labels = schematic.labels.map((label, i) => {
    const move = movingLabels.has(i) ? undefined : all.get(pointKey(label.at));
    if (!move) return label;
    return {...label, at: move.to, ...(move.dir ? {rotation: labelRotationFor(label.kind, move.dir)} : {})};
  });
  const noConnects = schematic.noConnects.map((mark, i) => (movingMarks.has(i) ? undefined : all.get(pointKey(mark))?.to) ?? mark);

  const movedLabels = new WireRouter({symbols: [], labels: labels.filter((l, i) => l !== before.labels[i]), noConnects: []});
  // A corner belongs to the route, not to the net. If the new position of a pin or
  // body would swallow it, replace the two legs with one connection to route afresh.
  // Never remove a branch, a picked segment, or a terminal of any kind.
  const protectedPoints = new Set([...pins, ...junctions, ...before.labels.map(l => pointKey(l.at)), ...before.noConnects.map(pointKey)]);
  const corners = new Map<string, Set<number>>();
  const removed = new Set<number>();
  const flexible = new Set<string>();
  if (reroute) for (const {from, to} of wires) {
    if (all.has(pointKey(from))) flexible.add(pointKey(to));
    if (all.has(pointKey(to))) flexible.add(pointKey(from));
  }
  wires.forEach(({from, to}, i) => {
    if (!moving.has(i) && movedLabels.hidden(from, to)) detours.add(i);
    for (const p of [from, to]) {
      const key = pointKey(p);
      if (protectedPoints.has(key) || all.has(key) || !(flexible.has(key) || changes.has(p) || movedLabels.has(p))) continue;
      const at = corners.get(key) ?? new Set<number>();
      at.add(i);
      corners.set(key, at);
    }
  });
  for (const [key, at] of corners) {
    if (at.size !== 2) continue;
    const [a, b] = at;
    const far = (w: SchematicWire) => pointKey(w.from) === key ? w.to : w.from;
    const to = far(wires[b]);
    wires[a] = {from: far(wires[a]), to};
    detours.add(a);
    removed.add(b);
    const next = corners.get(pointKey(to));
    next?.delete(b);
    next?.add(a);
  }

  const kept: SchematicWire[] = [];
  const bent: {index: number; fixed: SchematicPoint; moved: SchematicPoint; horizontal: boolean; reversed: boolean}[] = [];
  const placed: SchematicWire[][] = [];
  wires.forEach((wire, i) => {
    if (removed.has(i)) return;
    if (moving.has(i)) placed[i] = [schematic.wires[i]];
    else if (rigid.has(i)) placed[i] = [rigid.get(i) as SchematicWire];
    else {
      const [from, to] = [all.get(pointKey(wire.from)), all.get(pointKey(wire.to))];
      if (from && to && !detours.has(i) &&
          from.to[0] - wire.from[0] === to.to[0] - wire.to[0] && from.to[1] - wire.from[1] === to.to[1] - wire.to[1]) {
        placed[i] = [{from: from.to, to: to.to}];
      } else if (from || to || detours.has(i)) {
        bent.push({index: i, fixed: from ? to?.to ?? wire.to : wire.from, moved: from?.to ?? to?.to ?? wire.to, horizontal: wire.from[1] === wire.to[1], reversed: !!from});
        return;
      } else placed[i] = [wire];
    }
    kept.push(...placed[i]);
  });

  const after: SavedSchematic = {...schematic, labels, noConnects, wires: kept};
  const occupied = new WireRouter(after, kept);
  for (const index of moving) {
    const {from, to} = schematic.wires[index];
    if (occupied.hidden(from, to)) return before;
  }
  // A picked-up wire or shared pin leaves a connection back to each stationary pin.
  let extra = wires.length;
  for (const [key, fixed] of fixedPins) {
    const move = moves.get(key);
    if (!move) continue;
    bent.push({index: extra++, fixed, moved: move.to, horizontal: fixed[1] === move.to[1], reversed: false});
  }
  const pending = new Set<string>();
  for (const {fixed, moved} of bent) {
    occupied.reserve(fixed);
    occupied.reserve(moved);
    pending.add(pointKey(fixed));
    pending.add(pointKey(moved));
  }
  // Reserve the first step out of each pin. A route made for an earlier pin must
  // not put a bend where the next one has its only way out.
  for (const symbol of schematic.symbols) {
    for (const pin of symbolPins(symbol)) {
      if (!pending.has(pointKey(pin.at))) continue;
      const [x, y] = pinVector(pin.dir);
      occupied.protect(pin.at, plus(pin.at, x, y));
    }
  }
  for (const {index, fixed, moved, horizontal, reversed} of bent) {
    occupied.release(fixed);
    occupied.release(moved);
    let route = occupied.route(fixed, moved, horizontal);
    // If a junction is surrounded (e.g. a nearby resistor was flipped), branch
    // from a free point one step along the same wire instead.
    if (!route && junctions.has(pointKey(fixed))) {
      for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const neighbour = plus(fixed, x, y);
        if (!kept.some(w => (samePoint(w.from, fixed) || samePoint(w.to, fixed)) && onWireInside(neighbour, w))) continue;
        route = occupied.route(neighbour, moved, horizontal);
        if (route) break;
      }
    }
    // A bend just outside a moved pin may block another pin's only exit.
    // Try once more, allowing the first bend of each affected route to move.
    if (!route) return reroute ? before : follow(before, schematic, moves, moving, movingLabels, movingMarks, true);
    const legs: SchematicWire[] = [];
    for (let i = 1; i < route.length; i++) legs.push({from: route[i - 1], to: route[i]});
    const routed = reversed ? legs.map(leg => ({from: leg.to, to: leg.from})).reverse() : legs;
    for (const wire of routed) occupied.add(wire);
    placed[index] = routed;
  }
  // In the order they were in, a bent wire's legs where it was.
  const result = {...after, wires: placed.flat()};
  return moving.size ? result : tidyWires(result);
}

function indices(items: SchematicItem[], kind: SchematicItem["kind"]): Set<number> {
  return new Set(items.flatMap(item => item.kind === kind && item.kind !== "symbol" ? [item.index] : []));
}

const symbolIds = (items: SchematicItem[]) => new Set(items.flatMap(item => item.kind === "symbol" ? [item.id] : []));

// Where each moved symbol's pins go, as old point → new point (and the way a turned pin points).
function pinMoves(before: SchematicSymbol[], after: SchematicSymbol[]): Map<string, PointMove> {
  const moves = new Map<string, PointMove>();
  before.forEach((symbol, i) => {
    if (symbol === after[i]) return;
    const now = new Map(symbolPins(after[i]).map(pin => [pin.pin, pin]));
    for (const pin of symbolPins(symbol)) {
      const next = now.get(pin.pin);
      if (!next) continue;
      const turned = pin.dir !== next.dir;
      if (!samePoint(pin.at, next.at) || turned) moves.set(pointKey(pin.at), {to: next.at, ...(turned ? {dir: next.dir} : {})});
    }
  });
  return moves;
}

// Moves items by (dx, dy) grid steps, the wires on them following.
export function moveItems(schematic: SavedSchematic, items: SchematicItem[], dx: number, dy: number): SavedSchematic {
  return moveSelection(schematic, items, dx, dy).schematic;
}

// On a sideways drag, an adjacent pin can block the straight return to the
// original pin. Leave one grid step of the old lead in that case, so that
// the return doesn't need to cross the very segment that was just dragged.
function shortenBlockedLead(sheet: SavedSchematic, index: number, moved: SchematicWire) {
  const wire = sheet.wires[index];
  if (wire.from[0] !== wire.to[0] && wire.from[1] !== wire.to[1]) return;
  const axis = wire.from[0] === wire.to[0] ? 1 : 0;
  if (wire.from[axis] !== moved.from[axis] || Math.abs(wire.from[axis] - wire.to[axis]) < 3) return;
  for (const point of contacts(sheet)) if (onWireInside(point, wire)) return;
  const obstacles = new WireRouter(sheet, sheet.wires.filter((_, i) => i !== index));
  for (const end of ["from", "to"] as const) {
    const point = wire[end];
    if (obstacles.clear([point, moved[end]])) continue;
    if (!sheet.symbols.some(s => symbolPins(s).some(p => samePoint(p.at, point)))) continue;
    if (sheet.labels.some(l => samePoint(l.at, point)) || sheet.wires.some(w => w !== wire &&
      (samePoint(w.from, point) || samePoint(w.to, point) || onWireInside(point, w)))) continue;
    const delta = Math.sign(wire[end === "from" ? "to" : "from"][axis] - point[axis]);
    const inset = (p: SchematicPoint) => plus(p, axis === 0 ? delta : 0, axis === 1 ? delta : 0);
    if (!obstacles.has(inset(moved[end])) && obstacles.clear([point, inset(point), inset(moved[end])])) moved[end] = inset(moved[end]);
  }
}

// For keyboard and pointer moves, return the selection too. A bend can insert
// or remove legs before a picked wire. Track that wire by identity through the reroute.
export function moveSelection(schematic: SavedSchematic, items: SchematicItem[], dx: number, dy: number) {
  if (!dx && !dy) return {schematic, selected: items};
  const ids = symbolIds(items);
  const wires = indices(items, "wire");
  const labels = indices(items, "label");
  const marks = indices(items, "no-connect");
  const texts = indices(items, "text");
  const moved = clone(schematic);
  if (schematic.symbols.some(symbol => ids.has(symbol.id) && symbol.locked)) return {schematic, selected: items};
  moved.symbols = schematic.symbols.map(symbol => ids.has(symbol.id) ? {...symbol, at: plus(symbol.at, dx, dy)} : symbol);
  if (ids.size && ids.size < schematic.symbols.length && bodyOverlap(
    moved.symbols.filter(s => !ids.has(s.id)), moved.symbols.filter(s => ids.has(s.id)),
  )) return {schematic, selected: items};
  moved.wires = schematic.wires.map((wire, i) => wires.has(i) ? {from: plus(wire.from, dx, dy), to: plus(wire.to, dx, dy)} : wire);
  if (items.length === 1 && items[0].kind === "wire") shortenBlockedLead(schematic, items[0].index, moved.wires[items[0].index]);
  moved.labels = schematic.labels.map((label, i) => labels.has(i) ? {...label, at: plus(label.at, dx, dy)} : label);
  moved.noConnects = schematic.noConnects.map((mark, i) => marks.has(i) ? plus(mark, dx, dy) : mark);
  moved.texts = schematic.texts.map((text, i) => texts.has(i) ? {...text, at: plus(text.at, dx, dy)} : text);
  // What the moved pins, wire ends and labels were joined to comes along.
  const moves = pinMoves(schematic.symbols, moved.symbols);
  for (const i of wires) for (const end of ["from", "to"] as const) moves.set(pointKey(schematic.wires[i][end]), {to: moved.wires[i][end]});
  for (const i of labels) moves.set(pointKey(schematic.labels[i].at), {to: plus(schematic.labels[i].at, dx, dy)});
  const next = preserve(schematic, follow(schematic, moved, moves, wires, labels, marks));
  if (next === schematic) return {schematic, selected: items};
  if (!wires.size) return {schematic: next, selected: items};
  const indicesByWire = new Map(next.wires.map((wire, i) => [wire, i]));
  const selected = items.flatMap((item): SchematicItem[] => {
    if (item.kind !== "wire") return [item];
    const index = indicesByWire.get(moved.wires[item.index]);
    return index === undefined ? [] : [{kind: "wire", index}];
  });
  return {schematic: next, selected};
}

// Turns symbols and labels a quarter turn clockwise (or back) where they are, the wires on their
// pins following.
export function rotateItems(schematic: SavedSchematic, items: SchematicItem[], clockwise = true): SavedSchematic {
  const step = clockwise ? 90 : 270;
  const turn = (rotation: Rotation) => ((rotation + step) % 360) as Rotation;
  return reshapeSymbols(schematic, items, symbol => ({...symbol, rotation: turn(symbol.rotation)}), label => turn(label));
}

// Mirrors symbols left to right where they are.
export function mirrorItems(schematic: SavedSchematic, items: SchematicItem[]): SavedSchematic {
  return reshapeSymbols(schematic, items, symbol => {
    const {mirror, ...rest} = symbol;
    return mirror ? rest : {...rest, mirror: true};
  }, (rotation, kind) => {
    const horizontal = kind === "net" ? rotation % 180 === 0 : rotation % 180 === 90;
    return horizontal ? (rotation + 180) % 360 as Rotation : rotation;
  });
}

function reshapeSymbols(
  schematic: SavedSchematic, items: SchematicItem[], change: (symbol: SchematicSymbol) => SchematicSymbol, turnLabel: (rotation: Rotation, kind: SavedSchematic["labels"][number]["kind"]) => Rotation,
): SavedSchematic {
  const ids = symbolIds(items);
  const labels = indices(items, "label");
  if (schematic.symbols.some(symbol => ids.has(symbol.id) && symbol.locked)) return schematic;
  const changed = clone(schematic);
  changed.symbols = schematic.symbols.map(symbol => ids.has(symbol.id) ? change(symbol) : symbol);
  changed.labels = schematic.labels.map((label, i) => labels.has(i) ? {...label, rotation: turnLabel(label.rotation, label.kind)} : label);
  return preserve(schematic, follow(schematic, changed, pinMoves(schematic.symbols, changed.symbols), new Set(), labels, new Set()));
}

// Aligning or distributing a selection is one simultaneous move. Intermediate, overlapping
// positions are irrelevant and the whole action is declined if any route would change a net.
export function moveSymbols(schematic: SavedSchematic, positions: ReadonlyMap<string, SchematicPoint>): SavedSchematic {
  if (schematic.symbols.some(s => s.locked && positions.has(s.id))) return schematic;
  const symbols = schematic.symbols.map(symbol => {
    const at = positions.get(symbol.id);
    return !at || samePoint(at, symbol.at) ? symbol : {...symbol, at};
  });
  if (symbols.every((s, i) => s === schematic.symbols[i])) return schematic;
  // A row or column of isolated parts has no connections to protect it from stacking.
  const bodies = keepouts({symbols, labels: []});
  for (const [i, symbol] of symbols.entries()) {
    if (symbol === schematic.symbols[i]) continue;
    if (bodies.some((other, j) => i !== j && bodiesIntersect(bodies[i], other))) return schematic;
  }
  return updateSymbols(schematic, symbols);
}

// Changing pin names can widen a symbol or rearrange its pins. Keep each wire, label
// and unused mark attached to the same pin number, as when turning the symbol.
export function updateSymbols(schematic: SavedSchematic, symbols: SchematicSymbol[]): SavedSchematic {
  const moves = pinMoves(schematic.symbols, symbols);
  // Value, ref and colour edits leave the drawing exactly as it was. A header can
  // gain a pin without moving the others, so also check the pin set and bounds.
  if (!moves.size && symbols.every((symbol, i) => {
    if (symbol === schematic.symbols[i]) return true;
    const before = symbolShape(schematic.symbols[i]), after = symbolShape(symbol);
    return before.body.kind === after.body.kind && JSON.stringify(before.bounds) === JSON.stringify(after.bounds) &&
      before.pins.length === after.pins.length && before.pins.every((pin, j) => pin.pin === after.pins[j].pin);
  })) return {...schematic, symbols};
  const next = preserve(schematic, follow(schematic, {...schematic, symbols}, moves, new Set(), new Set(), new Set()));
  if (next !== schematic) return next;

  // A connector whose pins all face one way can grow away from its terminals. If keeping
  // its centre would run into another part, keep the wired edge fixed instead.
  const changed = symbols.filter((symbol, i) => symbol !== schematic.symbols[i]);
  if (changed.length !== 1) return schematic;
  const [symbol] = changed;
  const before = schematic.symbols[symbols.indexOf(symbol)];
  if (before.locked || symbol.locked || symbol.part === before.part || !samePoint(before.at, symbol.at)
    || before.rotation !== symbol.rotation || before.mirror !== symbol.mirror) return schematic;
  const pins = symbolPins(before);
  const after = symbolPins(symbol);
  if (!pins.length || pins.length !== after.length || !pins.every(pin => pin.dir === pins[0].dir)) return schematic;
  const at = plus(symbol.at, pins[0].at[0] - after[0].at[0], pins[0].at[1] - after[0].at[1]);
  const anchored = {...symbol, at};
  if (!symbolPins(anchored).every((pin, i) => pin.pin === pins[i].pin && samePoint(pin.at, pins[i].at))) return schematic;
  const other = {...schematic, symbols: schematic.symbols.filter(s => s !== before)};
  if (obscuresDrawing(other, {symbols: [anchored], wires: []})) return schematic;
  return {...schematic, symbols: symbols.map(s => s === symbol ? anchored : s)};
}

// Takes `items` out. Wires on a symbol taken out stay, as other schematic editors leave them.
export function deleteItems(schematic: SavedSchematic, items: SchematicItem[]): SavedSchematic {
  const ids = symbolIds(items);
  const drop = (kind: SchematicItem["kind"]) => indices(items, kind);
  const [wires, labels, marks, texts] = [drop("wire"), drop("label"), drop("no-connect"), drop("text")];
  return tidyWires({
    ...schematic,
    symbols: schematic.symbols.filter(symbol => !ids.has(symbol.id)),
    wires: schematic.wires.filter((_, i) => !wires.has(i)),
    labels: schematic.labels.filter((_, i) => !labels.has(i)),
    noConnects: schematic.noConnects.filter((_, i) => !marks.has(i)),
    texts: schematic.texts.filter((_, i) => !texts.has(i)),
  });
}

// Wires along `points`, in order (each a straight line from one to the next).
export function addWires(schematic: SavedSchematic, points: SchematicPoint[]): SavedSchematic {
  const wires: SchematicWire[] = [];
  for (let i = 1; i < points.length; i++) if (!samePoint(points[i - 1], points[i])) wires.push({from: points[i - 1], to: points[i]});
  if (!wires.length) return schematic;
  return tidyWires({...schematic, wires: [...schematic.wires, ...wires]});
}

// Moving one endpoint detaches just that branch. Keep the rest of the original
// segment up to the nearest contact, including any pins or T junctions on it.
export function detachWireEnd(schematic: SavedSchematic, index: number, end: "from" | "to") {
  const wire = schematic.wires[index];
  const start = wire[end], far = end === "from" ? wire.to : wire.from;
  const distance = (p: SchematicPoint) => Math.abs(p[0] - start[0]) + Math.abs(p[1] - start[1]);
  let fixed = far;
  for (const point of contacts(schematic)) {
    if (onWireInside(point, wire) && distance(point) < distance(fixed)) fixed = point;
  }
  const wires = schematic.wires.filter((_, i) => i !== index);
  if (!samePoint(fixed, far)) wires.push({from: far, to: fixed});
  return {sheet: {...schematic, wires}, from: fixed, across: start[1] === far[1]};
}

function* contacts(schematic: SavedSchematic) {
  for (const wire of schematic.wires) {
    yield wire.from;
    yield wire.to;
  }
  for (const label of schematic.labels) yield label.at;
  for (const symbol of schematic.symbols) for (const pin of symbolPins(symbol)) yield pin.at;
  yield* schematic.noConnects;
}

// Body rectangles may touch but must not overlap. Keep pin ends free to meet at the same grid point.
function bodiesIntersect(a: Box, b: Box) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

function bodyOverlap(existing: SchematicSymbol[], added: SchematicSymbol[]) {
  if (!added.length || !existing.length) return false;
  const bodies = keepouts({symbols: existing, labels: []});
  return keepouts({symbols: added, labels: []}).some(a => bodies.some(b => bodiesIntersect(a, b)));
}

export function obscuresDrawing(sheet: SavedSchematic, added: Pick<SavedSchematic, "symbols" | "wires">) {
  const hidden = (symbols: SchematicSymbol[], wires: SchematicWire[]) => {
    if (!symbols.length || !wires.length) return false;
    const body = new WireRouter({symbols, labels: [], noConnects: []});
    return wires.some(w => body.hidden(w.from, w.to));
  };
  return bodyOverlap(sheet.symbols, added.symbols) || hidden(sheet.symbols, added.wires) || hidden(added.symbols, sheet.wires);
}

// Drop a two-terminal part in series when both pins sit on one straight wire.
// Never remove a branch to make room for a part, or leave a bypass underneath it.
export function insertInWire(schematic: SavedSchematic, symbol: SchematicSymbol): SavedSchematic | "blocked" | undefined {
  const blocked = () => obscuresDrawing(schematic, {symbols: [symbol], wires: []}) ? "blocked" : undefined;
  if (symbolShape(symbol).body.kind !== "two-terminal") return blocked();
  const [{at: a}, {at: b}] = symbolPins(symbol);
  const on = (point: SchematicPoint, wire: SchematicWire) =>
    samePoint(wire.from, point) || samePoint(wire.to, point) || onWireInside(point, wire);
  const wire = schematic.wires.find(w => on(a, w) && on(b, w));
  if (!wire) return blocked();
  if (bodyOverlap(schematic.symbols, [symbol])) return "blocked";
  for (const point of contacts(schematic)) if (onWireInside(point, {from: a, to: b})) return "blocked";
  const distance = (p: SchematicPoint) => Math.abs(p[0] - wire.from[0]) + Math.abs(p[1] - wire.from[1]);
  const [first, last] = distance(a) < distance(b) ? [a, b] : [b, a];
  const wires = schematic.wires.filter(w => w !== wire);
  const body = new WireRouter({symbols: [symbol], labels: [], noConnects: []});
  if (wires.some(w => body.hidden(w.from, w.to))) return "blocked";
  if (!samePoint(wire.from, first)) wires.push({from: wire.from, to: first});
  if (!samePoint(wire.to, last)) wires.push({from: last, to: wire.to});
  return {...schematic, wires, symbols: [...schematic.symbols, symbol]};
}

// Wires kept tidy: none of no length, none twice, and two in one line meeting end to end with
// nothing else there made one.
export function tidyWires(schematic: SavedSchematic): SavedSchematic {
  const key = (wire: SchematicWire) => [pointKey(wire.from), pointKey(wire.to)].sort().join("|");
  const seen = new Set<string>();
  let wires = schematic.wires.filter(wire => {
    if (samePoint(wire.from, wire.to)) return false;
    const k = key(wire);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  // Points something else joins at: pins, labels and marks, where two wires stay two.
  const fixed = new Set<string>([
    ...schematic.symbols.flatMap(symbol => symbolPins(symbol).map(pin => pointKey(pin.at))),
    ...schematic.labels.map(label => pointKey(label.at)),
    ...schematic.noConnects.map(pointKey),
  ]);
  let merged = true;
  while (merged) {
    merged = false;
    const ends = new Map<string, number[]>();
    wires.forEach((wire, i) => {
      for (const end of [wire.from, wire.to]) ends.set(pointKey(end), [...(ends.get(pointKey(end)) ?? []), i]);
    });
    for (const [point, at] of ends) {
      if (at.length !== 2 || fixed.has(point)) continue;
      const [a, b] = at.map(i => wires[i]);
      const p = point.split(",").map(Number) as SchematicPoint;
      const farA = samePoint(a.from, p) ? a.to : a.from;
      const farB = samePoint(b.from, p) ? b.to : b.from;
      // In one line, on either side of the point, and no wire runs through it.
      const cross = (farA[0] - p[0]) * (farB[1] - p[1]) - (farA[1] - p[1]) * (farB[0] - p[0]);
      const opposite = (farA[0] - p[0]) * (farB[0] - p[0]) + (farA[1] - p[1]) * (farB[1] - p[1]) < 0;
      if (cross !== 0 || !opposite || wires.some(wire => onWireInside(p, wire))) continue;
      wires = wires.filter((_, i) => !at.includes(i));
      wires.push({from: farA, to: farB});
      merged = true;
      break;
    }
  }
  return wires.length === schematic.wires.length && wires.every((wire, i) => wire === schematic.wires[i]) ? schematic : {...schematic, wires};
}

// The lowest free ref with `prefix` among the schematic's symbols and the board's parts.
export function nextSymbolRef(schematic: SavedSchematic, boardRefs: Iterable<string>, prefix: string): string {
  return new BoardRefs([...schematic.symbols.map(symbol => symbol.ref), ...boardRefs]).claimNext(prefix);
}

export function refPrefixOf(part: RequiredPart): string {
  return requiredPartRefPrefix(part);
}

// What decides how a part looks and what its pins are, besides where it's turned on the board.
const partLook = (part: RequiredPart) => {
  const copy: Record<string, unknown> = {...part};
  delete copy.rotation;
  // A JSON replacer array would also filter the numeric keys inside pinDescription.
  return JSON.stringify(Object.keys(copy).sort().map(key => [key, copy[key]]));
};

const samePart = (a: RequiredPart, b: RequiredPart) =>
  a.kind === b.kind && (a.kind === "ic" ? b.kind === "ic" && a.name === b.name : b.kind !== "ic" && a.definitionId === b.definitionId);

// The schematic with each symbol whose part is on the board in step with it: the board part's
// ref, value, colour and pin names, which are edited on either side. A symbol keeps its own package
// where the part is the same one in another (planInPackage()). The same schematic when nothing
// differs.
export function withBoardParts(schematic: SavedSchematic, project: Pick<ProjectFile, "placedIcs" | "placedStandardComponents" | "placedAdvancedComponents">): SavedSchematic {
  const board = placedEntries(project);
  let changed = false;
  const symbols = schematic.symbols.map(symbol => {
    const entry = board.get(symbol.id);
    if (!entry) return symbol;
    const plan = planInPackage(placedPartPlan(entry), symbol.part);
    const ref = entry.entry.ref;
    const keepPart = !samePart(symbol.part, plan) || partLook(symbol.part) === partLook(plan);
    if (symbol.ref === ref && keepPart) return symbol;
    changed = true;
    return {...symbol, ref, ...(keepPart ? {} : {part: plan})};
  });
  return changed ? updateSymbols(schematic, symbols) : schematic;
}
