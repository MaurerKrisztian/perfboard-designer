import {labelKey, SavedSchematic, SchematicPoint} from "./schematic-file";
import {schematicConnections, SchematicConnections, schematicPinKey} from "./schematic-nets";
import {symbolShape} from "./schematic-symbols";
import {railSide, railVolts} from "../rails";

// A schematic's likely mistakes, from the schematic alone (and the board's refs, for a name two
// parts would share), so the editor and the MCP server report the same ones. An error makes it
// wrong (supplies joined together, a name taken); a warning is likely a mistake (a pin left
// unconnected, a wire or label leading nowhere); a note is worth a look but often meant.

export type SchematicProblemKind =
  | "unconnected-pins"
  | "dangling-wires"
  | "lone-label"
  | "two-names"
  | "shorted-rails"
  | "shorted-part"
  | "joined-no-connect"
  | "stray-no-connect"
  | "ref-taken";

export type SchematicProblemLevel = "error" | "warning" | "note";

export interface SchematicProblem {
  kind: SchematicProblemKind;
  level: SchematicProblemLevel;
  message: string;
  // What to light up: symbols by id, points, and wires and labels by index.
  symbols: string[];
  points: SchematicPoint[];
  wires: number[];
  labels: number[];
}

const LEVEL_ORDER: Record<SchematicProblemLevel, number> = {error: 0, warning: 1, note: 2};

const list = (items: string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

// Whether rails named so, joined, are shorted: a supply with ground or a negative supply, ground
// with a negative one, or two supplies of different voltages. VCC and 5V aren't: one rail's names.
function railsShorted(names: string[]): boolean {
  const sides = new Set(names.map(railSide).filter(Boolean));
  if (sides.has("positive") && (sides.has("ground") || sides.has("negative") || sides.has("low"))) return true;
  if (sides.has("ground") && sides.has("negative")) return true;
  return new Set(names.map(railVolts).filter(v => v !== undefined)).size > 1;
}

export function schematicChecks(
  schematic: SavedSchematic,
  // The board's parts, by identity and ref: a symbol mustn't take the ref of another one.
  boardParts: {id: string; ref: string}[] = [],
  connections: SchematicConnections = schematicConnections(schematic),
): SchematicProblem[] {
  const problems: SchematicProblem[] = [];
  const problem = (p: Omit<SchematicProblem, "symbols" | "points" | "wires" | "labels"> & Partial<SchematicProblem>) =>
    problems.push({symbols: [], points: [], wires: [], labels: [], ...p});
  const byId = new Map(schematic.symbols.map(symbol => [symbol.id, symbol]));

  // Refs: one per part, the board's included.
  const owners = new Map<string, string>();
  for (const part of boardParts) owners.set(part.ref.toUpperCase(), part.id);
  for (const symbol of schematic.symbols) {
    const owner = owners.get(symbol.ref.toUpperCase());
    if (owner !== undefined && owner !== symbol.id) {
      problem({
        kind: "ref-taken", level: "error", symbols: [symbol.id],
        message: `${symbol.ref} is the name of another part${boardParts.some(p => p.id === owner) ? " on the board" : ""}: give this one a name of its own.`,
      });
    } else owners.set(symbol.ref.toUpperCase(), symbol.id);
  }

  // Pins with nothing on them, a symbol at a time.
  const unconnected = new Map<string, number[]>();
  for (const {symbolId, pin} of connections.unconnected) unconnected.set(symbolId, [...(unconnected.get(symbolId) ?? []), pin]);
  for (const [id, pins] of unconnected) {
    const symbol = byId.get(id);
    if (!symbol) continue;
    const shape = symbolShape(symbol);
    const named = pins.sort((a, b) => a - b).map(pin => {
      const name = shape.pins.find(item => item.pin === pin)?.name;
      return shape.body.kind === "two-terminal" && name ? `${symbol.ref}.${name}` : name ? `${symbol.ref}.${pin} (${name})` : `${symbol.ref}.${pin}`;
    });
    problem({
      kind: "unconnected-pins", level: "warning", symbols: [id],
      message: pins.length === 1
        ? `${named[0]} isn't connected to anything. Wire it, or mark it not connected if it's meant to be left free.`
        : `${list(named)} aren't connected to anything. Wire them, or mark them not connected if they're meant to be left free.`,
    });
  }

  if (connections.danglingEnds.length) {
    const count = connections.danglingEnds.length;
    problem({
      kind: "dangling-wires", level: "warning", points: connections.danglingEnds,
      message: count === 1 ? "A wire ends on nothing: join its end to a pin, a wire or a label, or take it out."
        : `${count} wire ends end on nothing: join each to a pin, a wire or a label, or take them out.`,
    });
  }

  // Names: how many labels have each, sheet-wide.
  const uses = new Map<string, number>();
  for (const label of schematic.labels) uses.set(labelKey(label.name), (uses.get(labelKey(label.name)) ?? 0) + 1);
  connections.nets.forEach(net => {
    if (net.names.length > 1) {
      const rails = net.names.filter(name => railSide(name));
      if (railsShorted(rails)) {
        problem({
          kind: "shorted-rails", level: "error", wires: net.wires, labels: net.labels, points: net.points,
          message: `${list(rails)} are joined together: that shorts the supply. Take out the wire or label that joins them.`,
        });
      } else {
        problem({
          kind: "two-names", level: "note", wires: net.wires, labels: net.labels, points: net.points,
          message: `One net has the names ${list(net.names)}, which joins everything named either. Fine if they're one net, else take out a label.`,
        });
      }
    }
    if (net.pins.length < 2 && net.labels.length && net.labels.every(i => uses.get(labelKey(schematic.labels[i].name)) === 1)) {
      const label = schematic.labels[net.labels[0]];
      problem({
        kind: "lone-label", level: "warning", labels: net.labels, points: [label.at],
        message: net.pins.length
          ? `${label.name} joins ${net.pins[0].ref}.${net.pins[0].pin} to nothing: no other pin is on ${label.name}.`
          : `The label ${label.name} is on nothing: put its point on a wire or a pin's end.`,
      });
    }
  });

  // Two-lead parts with both leads on one net.
  for (const symbol of schematic.symbols) {
    const shape = symbolShape(symbol);
    if (shape.body.kind !== "two-terminal" || shape.pins.length !== 2) continue;
    const [a, b] = shape.pins.map(pin => connections.netOfPin.get(schematicPinKey(symbol.id, pin.pin)));
    if (a === undefined || a !== b) continue;
    const net = connections.nets[a];
    if (net.pins.length < 2) continue;
    problem({
      kind: "shorted-part", level: "warning", symbols: [symbol.id], wires: net.wires,
      message: `Both of ${symbol.ref}'s leads are on one net${net.name ? ` (${net.name})` : ""}, so it does nothing: one lead should go elsewhere.`,
    });
  }

  for (const mark of connections.noConnects) {
    if (!mark.pin) {
      problem({kind: "stray-no-connect", level: "note", points: [mark.at], message: "A not-connected mark isn't on a pin's end: move it onto the pin it's for."});
    } else if (mark.joined) {
      const symbol = byId.get(mark.pin.symbolId);
      problem({
        kind: "joined-no-connect", level: "warning", points: [mark.at], symbols: symbol ? [symbol.id] : [],
        message: `${symbol?.ref ?? "A pin"}.${mark.pin.pin} is marked not connected, but something joins it: take the mark or the connection out.`,
      });
    }
  }
  return problems.sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]);
}
