import type {Rotation} from "../project-file";
import type {RequiredPart} from "../requirements";
import {BoardRefs} from "../part-refs";
import {requiredPartRefPrefix} from "../part-plans";
import {
  SavedSchematic, SchematicLabel, SchematicLabelKind, SchematicPoint, SchematicSymbol, SchematicText, SchematicWire, SymbolVariant,
} from "./schematic-file";

// Reads a project file's `schematic` (schematic-file.ts) as strictly as the board: an entry that
// isn't one is left out and counted, a symbol's part is read as a plan is (read-project-file.ts
// hands over its reader), and refs that are missing or taken are numbered anew. Undefined when
// there's no schematic of this shape at all: a `schematic` from older editors, which had a view of
// another shape, has none of these entries, and is dropped.

// Far beyond any real drawing: more means a corrupt or hostile file.
export const MAX_ENTRIES = 20000;
// Points stay within this far from the sheet's origin.
export const MAX_COORDINATE = 100000;
const MAX_NAME = 40;
const MAX_TEXT = 500;
const ID = /^[\w-]{1,100}$/;
const RESERVED = ["__proto__", "constructor", "prototype"];
const VARIANTS: SymbolVariant[] = ["npn", "pnp", "nmos", "pmos"];
const LABEL_KINDS: SchematicLabelKind[] = ["net", "power", "ground"];

type Entry = Record<string, unknown>;

const asEntry = (value: unknown): Entry | undefined =>
  value && typeof value === "object" && !Array.isArray(value) ? value as Entry : undefined;

function point(value: unknown): SchematicPoint | undefined {
  if (!Array.isArray(value) || value.length !== 2) return undefined;
  const [x, y] = value;
  const whole = (n: unknown) => typeof n === "number" && Number.isInteger(n) && Math.abs(n) <= MAX_COORDINATE;
  return whole(x) && whole(y) ? [x + 0, y + 0] : undefined;
}

function rotation(value: unknown): Rotation {
  return value === 90 || value === 180 || value === 270 ? value : 0;
}

export interface ReadSchematicResult {
  schematic?: SavedSchematic;
  skipped: number;
}

export function readSchematic(value: unknown, readPart: (value: unknown) => RequiredPart | undefined): ReadSchematicResult {
  const data = asEntry(value);
  if (!data || !Array.isArray(data.symbols) || !Array.isArray(data.wires)) return {skipped: 0};
  let skipped = 0;
  const list = <T>(raw: unknown, read: (entry: unknown) => T | undefined): T[] => {
    if (!Array.isArray(raw)) return [];
    const out: T[] = [];
    for (const entry of raw.slice(0, MAX_ENTRIES)) {
      const item = read(entry);
      if (item === undefined) skipped++;
      else out.push(item);
    }
    skipped += Math.max(0, raw.length - MAX_ENTRIES);
    return out;
  };

  const ids = new Set<string>();
  const symbols = list<SchematicSymbol>(data.symbols, raw => {
    const entry = asEntry(raw);
    if (!entry) return undefined;
    const id = entry.id;
    if (typeof id !== "string" || !ID.test(id) || RESERVED.includes(id) || ids.has(id)) return undefined;
    const part = readPart(entry.part);
    const at = point(entry.at);
    if (!part || !at) return undefined;
    ids.add(id);
    const variant = VARIANTS.find(v => v === entry.variant);
    return {
      id, ref: typeof entry.ref === "string" ? entry.ref.trim() : "", part, at, rotation: rotation(entry.rotation),
      ...(entry.locked === true ? {locked: true} : {}),
      ...(entry.mirror === true ? {mirror: true} : {}), ...(variant ? {variant} : {}),
    };
  });

  const wires = list<SchematicWire>(data.wires, raw => {
    const entry = asEntry(raw);
    const from = entry && point(entry.from);
    const to = entry && point(entry.to);
    if (!from || !to || (from[0] === to[0] && from[1] === to[1])) return undefined;
    return {from, to};
  });

  const labels = list<SchematicLabel>(data.labels, raw => {
    const entry = asEntry(raw);
    if (!entry) return undefined;
    const kind = LABEL_KINDS.find(k => k === entry.kind);
    const name = typeof entry.name === "string" ? entry.name.trim().replace(/\s+/g, " ") : "";
    const at = point(entry.at);
    if (!kind || !name || name.length > MAX_NAME || !at) return undefined;
    return {kind, name, at, rotation: rotation(entry.rotation)};
  });

  const noConnects = list<SchematicPoint>(data.noConnects, point);

  const texts = list<SchematicText>(data.texts, raw => {
    const entry = asEntry(raw);
    const at = entry && point(entry.at);
    const text = entry && typeof entry.text === "string" ? entry.text.replace(/\r\n?/g, "\n").trim() : "";
    if (!at || !text || text.length > MAX_TEXT) return undefined;
    return {at, text};
  });

  // Entries were there, but none of this shape: a view from older editors, not a schematic.
  const given = [data.symbols, data.wires, data.labels, data.noConnects, data.texts].reduce<number>(
    (sum, raw) => sum + (Array.isArray(raw) ? raw.length : 0), 0);
  if (given > 0 && !symbols.length && !wires.length && !labels.length && !noConnects.length && !texts.length) return {skipped: 0};

  // Every symbol a usable ref of its own, ignoring case.
  const refs = new BoardRefs();
  const unnamed = symbols.filter(symbol => !refs.claim(symbol.ref));
  for (const symbol of unnamed) symbol.ref = refs.claimNext(requiredPartRefPrefix(symbol.part));

  return {schematic: {symbols, wires, labels, noConnects, texts}, skipped};
}
