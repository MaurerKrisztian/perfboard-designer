import type {Rotation} from "../project-file";
import type {RequiredPart, RequiredPin} from "../requirements";
import {railSide} from "../rails";
import {labelKey, SavedSchematic, SchematicLabelKind, SchematicPoint, SymbolVariant} from "./schematic-file";
import {MAX_COORDINATE, MAX_ENTRIES} from "./read-schematic";
import {symbolPins, symbolShape} from "./schematic-symbols";
import {schematicConnections, SchematicNet} from "./schematic-nets";
import {tidyWires} from "./schematic-edit";
import {placeLayoutParts} from "./layout-parts";
import {NamedNet, pinKey, routeLayoutNets} from "./layout-wires";

// The editor, imports and agent use the same positions, wires and labels for a given circuit.
// An explicit position pins a part for this layout. A lock keeps it there in future layouts too.
export interface LayoutPart {
  id: string;
  ref: string;
  part: RequiredPart;
  variant?: SymbolVariant;
  at?: SchematicPoint;
  rotation?: Rotation;
  mirror?: boolean;
  locked?: boolean;
}

export interface LayoutNet {
  name?: string;
  // A custom supply or ground port on an existing drawing keeps its symbol.
  kind?: SchematicLabelKind;
  pins: RequiredPin[];
}

export interface LayoutOptions {
  origin?: SchematicPoint;
  width?: number;
  // Named groups of part references in reading order.
  groups?: Record<string, string[]>;
  direction?: "left-to-right" | "top-to-bottom";
  connections?: "auto" | "prefer-wires" | "labels";
  // Rewire an existing sheet in place, keeping all symbol positions.
  preservePositions?: boolean;
  // Simultaneous symbol moves use the original sheet for connectivity, even
  // when moving a single symbol first would temporarily short two pins.
  positions?: ReadonlyMap<string, Pick<LayoutPart, "at" | "rotation" | "mirror">>;
}

const MAX_NAME = 40;

// A net's label kind from its name: a ground's symbol, a supply's port, else a net label.
export function labelKindFor(name: string): SchematicLabelKind {
  const side = railSide(name);
  return side === "ground" ? "ground" : side ? "power" : "net";
}

// Give each net a unique name so that labels join only what they should. Claim existing names
// before generating ones from rails, signal pins, then N1, N2... Preserve routing order so that
// a second pass over newly named nets produces the same drawing.
function nameNets(nets: LayoutNet[], parts: Map<string, LayoutPart>, taken = new Set<string>()): NamedNet[] {
  const pinName = (pin: RequiredPin) => {
    const part = parts.get(pin.componentId);
    if (!part || part.part.kind === "standard-component") return undefined;
    const shape = symbolShape(part);
    return shape.pins.find(item => item.pin === pin.pin)?.name;
  };
  const unique = (wanted: string) => {
    let name = wanted.slice(0, MAX_NAME);
    for (let n = 2; taken.has(labelKey(name)); n++) {
      const suffix = `_${n}`;
      name = wanted.slice(0, MAX_NAME - suffix.length) + suffix;
    }
    taken.add(labelKey(name));
    return name;
  };
  const usable = nets.flatMap(net => {
    const pins = net.pins.filter(pin => parts.has(pin.componentId));
    const own = net.name?.trim().replace(/\s+/g, " ");
    if (pins.length < (own ? 1 : 2)) return [];
    return [{pins, own: own && unique(own), kind: net.kind}];
  });
  let numbered = 0;
  return usable.map(({pins, own, kind}) => {
    // A pin's name reads as a net's when it's a word, not a polarity mark or a transistor's
    // terminal letter (B, C, E, G, D, S: two transistors would make B and B_2).
    const names = pins.map(pinName).filter((name): name is string => !!name && /^[\w+\-./]{2,20}$/.test(name));
    const name = own || unique(names.find(name => railSide(name)) || names[0] || `N${++numbered}`);
    return {name, kind: kind ?? labelKindFor(name), pins, explicit: !!own};
  });
}

// A generated sheet must survive a save and reload, even when extending a drawing near
// the reader's limits. A legal anchor can still put a wire end outside those limits.
const fitsSheet = (point: SchematicPoint) => point.every(n => Number.isInteger(n) && Math.abs(n) <= MAX_COORDINATE);

function fitsFile({symbols, labels, texts, noConnects, wires}: SavedSchematic): boolean {
  return [symbols, labels, texts, noConnects, wires].every(list => list.length <= MAX_ENTRIES)
    && symbols.every(s => fitsSheet(s.at)) && labels.every(l => fitsSheet(l.at)) && texts.every(t => fitsSheet(t.at))
    && noConnects.every(fitsSheet) && wires.every(w => fitsSheet(w.from) && fitsSheet(w.to));
}

// Confirm the finished geometry, including every initially unconnected pin. The editor uses
// the same connectivity rules, so an accidental T junction can't silently rewrite the circuit.
function matches(sheet: SavedSchematic, nets: LayoutNet[], unused: RequiredPin[]): boolean {
  if (!fitsFile(sheet)) return false;
  const connections = schematicConnections(sheet);
  const seen = new Set<number>();
  for (const net of nets) {
    const index = connections.netOfPin.get(pinKey(net.pins[0]));
    if (index === undefined || seen.has(index)) return false;
    const joined = connections.nets[index];
    if (joined.pins.length !== net.pins.length || net.pins.some(pin => connections.netOfPin.get(pinKey(pin)) !== index)) return false;
    const wanted = net.name && labelKey(net.name);
    if (wanted && !joined.names.some(name => labelKey(name) === wanted)) return false;
    seen.add(index);
  }
  if (connections.nets.some((net, i) => net.pins.length > 1 && !seen.has(i))) return false;
  const marked = new Set(connections.noConnects.flatMap(mark => mark.pin && !mark.joined ? [pinKey(layoutPin(mark.pin))] : []));
  return unused.every(pin => marked.has(pinKey(pin))) && marked.size === unused.length;
}

function draw(
  parts: LayoutPart[], named: NamedNet[], unused: RequiredPin[], options: LayoutOptions, notes: SavedSchematic["texts"],
): SavedSchematic | undefined {
  if (parts.length > MAX_ENTRIES || unused.length > MAX_ENTRIES || (options.origin && !fitsSheet(options.origin))
    || parts.some(part => part.at && !fitsSheet(part.at))) return undefined;
  const {symbols, texts} = placeLayoutParts(parts, named, options, notes);
  const requested = new Set(unused.map(pinKey));
  const noConnects = symbols.flatMap(symbol => symbolPins(symbol)
    .filter(pin => requested.has(pinKey({componentId: symbol.id, pin: pin.pin}))).map(pin => pin.at));
  const routed = routeLayoutNets({symbols, texts, wires: [], labels: [], noConnects}, named, options);
  if (!routed) {
    // Dense nets may have no path through a compact arrangement. In a second pass leave room
    // for a full label on every pin, even those expected to be near their neighbours.
    if (!named.some(net => !net.reserve) || !parts.some(part => !part.at)) return undefined;
    return draw(parts, named.map(net => ({...net, reserve: true})), unused, options, notes);
  }
  const result = tidyWires(routed);
  const nets = named.map(net => ({pins: net.pins, name: net.explicit ? net.name : undefined}));
  return matches(result, nets, unused) ? result : undefined;
}

export function layoutSchematic(
  parts: LayoutPart[], nets: LayoutNet[], unused: RequiredPin[] = [], options: LayoutOptions = {},
): SavedSchematic {
  const named = nameNets(nets, new Map(parts.map(part => [part.id, part])));
  const sheet = draw(parts, named, unused, options, []);
  if (!sheet) throw new Error("Can't route the schematic without changing connections. Give fixed parts more room or let them be placed automatically.");
  return sheet;
}

function layoutPin({symbolId, pin}: {symbolId: string; pin: number}): RequiredPin {
  return {componentId: symbolId, pin};
}

function netPins(net: SchematicNet): RequiredPin[] {
  return net.pins.map(layoutPin);
}

// Rebuild a complete circuit. If it contains unfinished wires, ambiguous names or an
// impossible locked placement, keep the original drawing intact.
export function relayoutSchematic(sheet: SavedSchematic, options: LayoutOptions = {}): SavedSchematic {
  if (!fitsFile(sheet)) return sheet;
  const connections = schematicConnections(sheet);
  if (connections.danglingEnds.length || connections.noConnects.some(mark => !mark.pin || mark.joined)
    || connections.nets.some(net => !net.pins.length || net.names.length > 1)) return sheet;
  const unused = connections.noConnects.flatMap(mark => mark.pin ? [layoutPin(mark.pin)] : []);
  const parts = sheet.symbols.map(symbol => {
    if (symbol.locked) return symbol;
    const move = options.positions?.get(symbol.id);
    if (move) return {...symbol, ...move};
    if (options.preservePositions) return symbol;
    const {id, ref, part, variant} = symbol;
    return {id, ref, part, ...(variant ? {variant} : {})};
  });
  const nets = connections.nets.filter(net => net.pins.length > 1 || net.name)
    .map(net => ({name: net.name, kind: net.kinds[0], pins: netPins(net)}));
  const named = nameNets(nets, new Map(parts.map(part => [part.id, part])));
  const result = draw(parts, named, unused, options, sheet.texts);
  return result ? {...sheet, ...result} : sheet;
}

// Incremental addition for agents. The new pins may join one existing net. Keep every
// unrelated wire and label exactly where it was and refuse an implicit merge of two nets.
export function addLayoutNet(sheet: SavedSchematic, net: LayoutNet, options: LayoutOptions = {}): SavedSchematic | undefined {
  if (!fitsFile(sheet) || net.pins.length < 2 || new Set(net.pins.map(pinKey)).size !== net.pins.length) return undefined;
  const before = schematicConnections(sheet);
  const free = new Set(before.unconnected.map(layoutPin).map(pinKey));
  const fresh = net.pins.filter(pin => free.has(pinKey(pin)));
  const existing = new Set(net.pins.filter(pin => !free.has(pinKey(pin))).map(pin => before.netOfPin.get(pinKey(pin))));
  if (existing.size > 1 || !fresh.length || existing.has(undefined)) return undefined;
  const [index] = existing;
  const prior = index === undefined ? undefined : before.nets[index];
  if (prior && (!prior.name && prior.pins.length < 2 || prior.names.length > 1)) return undefined;
  if (prior?.name && net.name && labelKey(prior.name) !== labelKey(net.name)) return undefined;
  const name = prior?.name ?? net.name;
  const taken = new Set(before.nets.filter(item => item !== prior).flatMap(item => item.names.map(labelKey)));
  if (name && taken.has(labelKey(name))) return undefined;
  const byId = new Map(sheet.symbols.map(symbol => [symbol.id, symbol]));
  const [named] = nameNets([{name, kind: prior?.kinds[0] ?? net.kind, pins: net.pins}], byId, taken);
  if (!named) return undefined;
  if (prior?.name) {
    // Matching labels join new pins to the existing net without disturbing its routing.
    named.pins = fresh;
  } else if (prior) {
    const source = net.pins.find(pin => !free.has(pinKey(pin))) as RequiredPin;
    named.pins = [source, ...fresh];
  }
  const routed = routeLayoutNets(sheet, [named], options);
  if (!routed) return undefined;
  const all = before.nets.filter(item => item !== prior && item.pins.length > 1).map(item => ({name: item.name, pins: netPins(item)}));
  all.push({name, pins: prior ? [...netPins(prior), ...fresh] : fresh});
  const unused = before.noConnects.flatMap(mark => mark.pin ? [layoutPin(mark.pin)] : []);
  return matches(routed, all, unused) ? routed : undefined;
}
