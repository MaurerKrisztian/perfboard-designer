import type {Rotation} from "../project-file";
import type {SavedSchematic, SchematicPoint, SchematicSymbol} from "./schematic-file";
import {Box, pinVector, SymbolPin, symbolPins, symbolShape} from "./schematic-symbols";
import {labelReach, NamedNet, pinKey, stubEnd, symbolBoxes, textBox} from "./layout-wires";
import type {LayoutOptions, LayoutPart} from "./schematic-layout";

// Place each signal cluster around its largest symbol. Prefer a part facing the pin it connects
// to, a supply above its load and ground below. Reserve room for labels even if a direct wire
// might fit: a blocked route should never mean a missing connection.
const GAP = 1;
const union = (a: Box, b: Box): Box => {
  const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
  return {x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y};
};
const shift = (box: Box, x: number, y: number): Box => ({...box, x: box.x + x, y: box.y + y});
const overlaps = (a: Box, b: Box) =>
  a.x < b.x + b.w + 1 && a.x + a.w + 1 > b.x && a.y < b.y + b.h + 1 && a.y + a.h + 1 > b.y;

interface Placement {
  symbol: SchematicSymbol;
  room: Box;
  pins: SymbolPin[];
}

type NetOf = (id: string, pin: number) => NamedNet | undefined;

function placement(symbol: SchematicSymbol, netOf: NetOf): Placement {
  const pins = symbolPins(symbol);
  let room = symbolBoxes(symbol).reduce(union);
  for (const pin of pins) {
    const net = netOf(symbol.id, pin.pin);
    const [dx, dy] = pinVector(pin.dir);
    // Keep an exit even on open pins so a later incremental connection can be added in place.
    const reach = 1 + (net && (net.kind !== "net" || net.reserve) ? labelReach(net.kind, net.name) : 0);
    const x = pin.at[0] + dx * reach, y = pin.at[1] + dy * reach;
    const r = dy && net && net.kind !== "net" ? Math.max(0.6, net.name.length * 0.22) : 0.6;
    room = union(room, {x: x - r, y: y - 0.6, w: 2 * r, h: 1.2});
  }
  return {symbol, room, pins};
}

function rotations(part: LayoutPart, netOf: NetOf, vertical: boolean): Rotation[] {
  if (part.rotation !== undefined) return [part.rotation];
  const shape = symbolShape(part);
  if (shape.body.kind !== "two-terminal") return [0];
  const [left, right] = shape.pins.map(pin => netOf(part.id, pin.pin)?.kind);
  if (right === "ground" || left === "power") return [90, 180, 0];
  if (left === "ground" || right === "power") return [270, 0, 180];
  return vertical ? [90, 270, 0, 180] : [0, 180, 90, 270];
}

function connector(part: LayoutPart) {
  const shape = symbolShape(part);
  return shape.body.kind === "box" && shape.pins.every(pin => pin.dir === "left");
}

// Walk signals from the largest part to the smallest. A rail or a large bus does not imply
// proximity. Avoid making a quadratic list of neighbours for those.
function orderParts(parts: LayoutPart[], netOf: NetOf): LayoutPart[] {
  const sorted = [...parts].sort((a, b) => symbolShape(b).pins.length - symbolShape(a).pins.length
    || Number(connector(b)) - Number(connector(a)) || a.ref.localeCompare(b.ref, undefined, {numeric: true}));
  const left = new Map(sorted.map(part => [part.id, part]));
  const order: LayoutPart[] = [];
  for (const start of sorted) {
    if (!left.delete(start.id)) continue;
    const queue = [start];
    for (const part of queue) {
      order.push(part);
      const rank = (pin: SymbolPin) => netOf(part.id, pin.pin)?.pins.length ?? Infinity;
      for (const pin of [...symbolShape(part).pins].sort((a, b) => rank(a) - rank(b))) {
        const net = netOf(part.id, pin.pin);
        if (!net || net.kind !== "net" || net.pins.length > 16) continue;
        for (const {componentId} of net.pins) {
          const neighbour = left.get(componentId);
          if (!neighbour) continue;
          queue.push(neighbour);
          left.delete(componentId);
        }
      }
    }
  }
  return order;
}

// Try aligning with a related pin on each side of its symbol. Score short paths without
// a bend first, then prefer to grow the drawing in its intended reading direction.
function beside(
  choices: Placement[], placed: Map<string, Placement>, netOf: NetOf, vertical: boolean, free: (box: Box) => boolean,
): Placement | undefined {
  let best: Placement | undefined, cost = Infinity;
  for (const [index, choice] of choices.entries()) {
    const {symbol, room} = choice;
    const turn = symbolShape(symbol).pins.some(p => netOf(symbol.id, p.pin)?.kind !== "net");
    for (const pin of choice.pins) {
      const net = netOf(symbol.id, pin.pin);
      if (!net || net.kind !== "net" || net.pins.length > 16) continue;
      for (const other of net.pins) {
        const anchor = placed.get(other.componentId);
        const source = anchor?.pins.find(p => p.pin === other.pin);
        if (!anchor || !source) continue;
        const [ax, ay] = stubEnd(source), [bx, by] = stubEnd(pin);
        const [sx, sy] = pinVector(source.dir), [dx, dy] = pinVector(pin.dir);
        for (const [i, j] of [[sx, sy], [-dx, -dy], [0, 1], [1, 0], [0, -1], [-1, 0]]) {
          const x = i > 0 ? Math.ceil(anchor.room.x + anchor.room.w + GAP - room.x)
            : i < 0 ? Math.floor(anchor.room.x - GAP - room.w - room.x) : ax - bx;
          const y = j > 0 ? Math.ceil(anchor.room.y + anchor.room.h + GAP - room.y)
            : j < 0 ? Math.floor(anchor.room.y - GAP - room.h - room.y) : ay - by;
          for (const offset of [0, 3, -3, 6, -6, 9, -9]) {
            const u = x + offset * j, v = y + offset * i;
            const tx = u + bx - ax, ty = v + by - ay;
            const facing = i * (sx - dx) + j * (sy - dy);
            const score = Math.abs(tx) + Math.abs(ty) + (tx && ty ? 2 : 0) - 4 * facing
              + index * (turn && !connector(anchor.symbol) ? 8 : 1) + ((vertical ? j : i) > 0 ? 0 : 1)
              + (net.pins.length > 2 && anchor.pins.length > 2 && dy && tx === 0 ? 6 : 0);
            if (score >= cost) continue;
            const candidate = shift(room, u, v);
            if (!free(candidate)) continue;
            best = placement({...symbol, at: [u, v]}, netOf);
            cost = score;
          }
        }
      }
    }
  }
  return best;
}

interface Block {
  heading?: string;
  parts: LayoutPart[];
}

function blocks(parts: LayoutPart[], groups: LayoutOptions["groups"]): Block[] {
  const left = new Map(parts.map(part => [part.ref.toUpperCase(), part]));
  const result: Block[] = [];
  for (const [name, refs] of Object.entries(groups ?? {})) {
    const members: LayoutPart[] = [];
    for (const ref of refs) {
      const key = ref.trim().toUpperCase();
      const part = left.get(key);
      if (part) members.push(part);
      left.delete(key);
    }
    if (members.length) result.push({heading: name.trim().slice(0, 100), parts: members});
  }
  if (left.size) result.push({parts: [...left.values()]});
  return result;
}

export function placeLayoutParts(
  parts: LayoutPart[], nets: NamedNet[], options: LayoutOptions, notes: SavedSchematic["texts"],
): Pick<SavedSchematic, "symbols" | "texts"> {
  const vertical = options.direction === "top-to-bottom";
  const lookup = new Map<string, NamedNet>();
  for (const net of nets) for (const pin of net.pins) lookup.set(pinKey(pin), net);
  const netOf: NetOf = (componentId, pin) => lookup.get(pinKey({componentId, pin}));
  const texts = [...notes];
  const placed = new Map<string, Placement>();
  const occupied = texts.map(textBox);
  const choices = new Map<string, Placement[]>();
  let area = 0;
  for (const part of parts) {
    const positions = rotations(part, netOf, vertical).map(rotation => placement({
      ...part, at: part.at ?? [0, 0], rotation,
      ...(!part.at && !vertical && part.mirror === undefined && connector(part) ? {mirror: true} : {}),
    }, netOf));
    const first = positions[0];
    if (part.at) {
      placed.set(part.id, first);
      occupied.push(first.room);
    } else {
      choices.set(part.id, positions);
      area += (first.room.w + GAP) * (first.room.h + GAP);
    }
  }
  const [originX, originY] = options.origin ?? [4, 4];
  const span = Math.max(48, Math.ceil(Math.sqrt(area) * 1.5));
  const width = options.width ?? (vertical ? Math.max(48, Math.ceil(Math.sqrt(area) * 0.85)) : span);
  const free = (room: Box) => !occupied.some(other => overlaps(room, other));
  // Stack functional groups in the requested direction. A fixed symbol keeps its exact
  // position and can act as an anchor. With no signal partner start a fresh row of parts.
  const groups = blocks(parts, options.groups);
  let groupX = originX, groupY = originY;
  for (const group of groups) {
    const members = orderParts(group.parts, netOf);
    const adjacent = groups.length === 1 ? placed : new Map<string, Placement>();
    let groupRoom: Box | undefined;
    // Let long series chains turn at the edge of a block instead of stretching the sheet
    // indefinitely. A fixed or unusually large part can already exceed the preferred width.
    const fits = (box: Box) => {
      if (groupRoom) {
        const room = union(groupRoom, box);
        if (room.w > Math.max(width, groupRoom.w) || room.h > Math.max(span, groupRoom.h)) return false;
      }
      return free(box);
    };
    let previous: Placement | undefined;
    for (const part of members) {
      const fixed = placed.get(part.id);
      if (!fixed) continue;
      adjacent.set(part.id, fixed);
      if (group.heading) {
        previous = fixed;
        groupRoom = groupRoom ? union(groupRoom, fixed.room) : fixed.room;
      }
    }
    let x = groupX, y = previous ? Math.floor(previous.room.y) : groupY, bottom = y;
    let linked = 0;
    for (const part of members) {
      const variants = choices.get(part.id);
      if (!variants) continue;
      let next = beside(variants, adjacent, netOf, vertical, fits);
      if (next) linked++;
      if (!next) {
        if (linked >= 2 && groupRoom) {
          x = Math.floor(groupRoom.x);
          y = bottom + 3;
          previous = undefined;
          linked = 0;
        }
        const {symbol, room} = variants[0];
        const first = variants[0].pins.find(pin => netOf(symbol.id, pin.pin)?.kind === "power");
        const anchor = previous;
        const match = first && anchor?.pins.find(pin => netOf(anchor.symbol.id, pin.pin) === netOf(symbol.id, first.pin));
        if (match && anchor) x = Math.max(x, Math.ceil(anchor.room.x + anchor.room.w + GAP));
        let align = true;
        while (!next) {
          if (x > groupX && x + room.w > groupX + width) {
            x = groupX;
            y = bottom;
            align = false;
          }
          const at: SchematicPoint = [Math.ceil(x - room.x), Math.ceil(y - room.y)];
          if (first && match && align) at[1] = stubEnd(match)[1] - stubEnd(first)[1];
          const box = shift(room, ...at);
          const hit = occupied.find(other => overlaps(box, other));
          if (hit) {
            if (align && match && first) {
              const beyond = Math.ceil(hit.x + hit.w + GAP);
              if (beyond + room.w <= groupX + width) {
                x = beyond;
                continue;
              }
            }
            align = false;
            x = Math.ceil(hit.x + hit.w + GAP);
            bottom = Math.max(bottom, Math.ceil(hit.y + hit.h + GAP));
          } else {
            next = placement({...symbol, at}, netOf);
            x = Math.ceil(box.x + box.w + GAP);
          }
        }
      }
      previous = next;
      adjacent.set(part.id, next);
      placed.set(part.id, next);
      occupied.push(next.room);
      groupRoom = groupRoom ? union(groupRoom, next.room) : next.room;
      bottom = Math.max(bottom, Math.ceil(next.room.y + next.room.h + GAP));
    }
    if (!groupRoom) continue;
    const room = groupRoom;
    if (group.heading && !texts.some(text => text.text === group.heading)) {
      // Move the heading up a little when a manual note occupies its preferred spot.
      for (let gap = 2; gap <= 6; gap++) {
        const at: SchematicPoint = [Math.floor(room.x), Math.floor(room.y - gap)];
        const heading = {at, text: group.heading};
        const box = textBox(heading);
        if (!free(box)) continue;
        texts.push(heading);
        occupied.push(box);
        break;
      }
    }
    if (vertical) groupY = Math.ceil(room.y + room.h + 5);
    else groupX = Math.ceil(room.x + room.w + 5);
  }
  const symbols = parts.map(part => (placed.get(part.id) as Placement).symbol);
  // Keep the requested origin as the top left unless the sheet already has fixed positions.
  if (!notes.length && !parts.some(part => part.at) && occupied.length) {
    const room = occupied.reduce(union);
    const x = originX - Math.floor(room.x), y = originY - Math.floor(room.y);
    for (const item of [...symbols, ...texts]) item.at = [item.at[0] + x, item.at[1] + y];
  }
  return {symbols, texts};
}
