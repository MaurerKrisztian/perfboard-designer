import {NetlistImportError, SchematicNet, SchematicPart, SchematicPin, SchematicNetlist} from "../netlist";

// KiCad netlists: the file KiCad's Schematic Editor saves with File › Export › Netlist in its own
// format (an S-expression, `(export (version "E") ...)`; KiCad 5's `(version "D")` too; KiCad 5 to
// 10 write the same data), read into a SchematicNetlist (../netlist.ts): the schematic's parts and
// which of their pads each net joins. Names come unescaped ("GND", "/VPP_ON", "Net-(R1-Pad2)").

// A list of atoms and lists, as the file nests them. Quoted strings and bare atoms read alike.
type Sexpr = string | Sexpr[];

// Far beyond any schematic: a bigger file is something else, and reading it would hang the tab.
const MAX_FILE_LENGTH = 50_000_000;
const MAX_DEPTH = 200;

function parseSexpr(text: string): Sexpr[] {
  const top: Sexpr[] = [];
  const stack: Sexpr[][] = [top];
  let i = 0;
  const length = text.length;
  while (i < length) {
    const c = text[i];
    if (c === "(") {
      if (stack.length > MAX_DEPTH) throw new NetlistImportError("This file nests deeper than a KiCad netlist does.");
      const list: Sexpr[] = [];
      stack[stack.length - 1].push(list);
      stack.push(list);
      i++;
    } else if (c === ")") {
      if (stack.length === 1) throw new NetlistImportError("This file's brackets don't match: it may be cut short or damaged.");
      stack.pop();
      i++;
    } else if (c === '"') {
      let value = "";
      i++;
      while (i < length && text[i] !== '"') {
        if (text[i] === "\\" && i + 1 < length) {
          const next = text[i + 1];
          value += next === "n" ? "\n" : next === "t" ? "\t" : next;
          i += 2;
        } else {
          value += text[i++];
        }
      }
      if (i >= length) throw new NetlistImportError("A quoted name in this file never ends: it may be cut short or damaged.");
      i++;
      stack[stack.length - 1].push(value);
    } else if (c === " " || c === "\n" || c === "\r" || c === "\t") {
      i++;
    } else {
      const start = i;
      while (i < length && !" \n\r\t()\"".includes(text[i])) i++;
      stack[stack.length - 1].push(text.slice(start, i));
    }
  }
  if (stack.length !== 1) throw new NetlistImportError("This file's brackets don't match: it may be cut short or damaged.");
  return top;
}

const isList = (value: Sexpr | undefined): value is Sexpr[] => Array.isArray(value);
const head = (list: Sexpr[]) => (typeof list[0] === "string" ? list[0] : undefined);

// The sub-lists of `list` named `name`: (comp ...) in (components ...).
function children(list: Sexpr[] | undefined, name: string): Sexpr[][] {
  return (list ?? []).filter((item): item is Sexpr[] => isList(item) && head(item) === name);
}

const child = (list: Sexpr[] | undefined, name: string) => children(list, name)[0];

// The text of (name "text") in `list`.
function field(list: Sexpr[] | undefined, name: string): string | undefined {
  const found = child(list, name);
  return found && typeof found[1] === "string" ? found[1] : undefined;
}

// KiCad writes characters that would break its own syntax as {slash}, {dblquote}... in names.
const ESCAPES: Record<string, string> = {
  slash: "/", backslash: "\\", dblquote: '"', quote: "'", lt: "<", gt: ">", colon: ":", bar: "|",
  space: " ", dollar: "$", tab: "\t", return: "\n", comma: ",", brace: "{",
};

function unescapeKicad(text: string): string {
  return text.replace(/\{(\w+)\}/g, (all, name: string) => ESCAPES[name] ?? all);
}

// A pin's name as people write it here: KiCad's overbar ~{RST} reads /RST, and "~" alone, or a name
// that only repeats its number ("3", "Pin_3", "3_3"), is no name.
function pinName(raw: string | undefined, num: string): string | undefined {
  if (raw === undefined) return undefined;
  let name = unescapeKicad(raw).trim();
  // KiCad 8 and later tell pins sharing a name apart by adding their number: "GND_4".
  if (name.endsWith(`_${num}`) && name.length > num.length + 1) name = name.slice(0, -num.length - 1);
  name = name.replace(/~\{([^}]*)\}/g, "/$1");
  if (!name || name === "~" || name === num || name === `Pin_${num}` || name === `P${num}`) return undefined;
  return name;
}

// What a file is, by how it starts, for a message saying what to export instead.
function notANetlist(text: string): NetlistImportError {
  const start = text.trimStart().slice(0, 200);
  if (start.startsWith("<?xml") || start.startsWith("<export"))
    return new NetlistImportError("This is KiCad's XML netlist. Export the netlist again in KiCad's own format: in the Export Netlist dialog, pick the KiCad tab.");
  if (start.startsWith("(kicad_sch") || start.startsWith("EESchema Schematic"))
    return new NetlistImportError("This is a KiCad schematic, not a netlist. In KiCad's Schematic Editor, choose File › Export › Netlist…, keep the KiCad format, and import the .net file it saves.");
  if (start.startsWith("(kicad_pcb"))
    return new NetlistImportError("This is a KiCad board file, not a netlist. In KiCad's Schematic Editor, choose File › Export › Netlist…, and import the .net file it saves.");
  if (start.startsWith("{"))
    return new NetlistImportError("This looks like a Perfboard Designer project, not a KiCad netlist. Open it with File › Import Project from File.");
  return new NetlistImportError("This file isn't a KiCad netlist. In KiCad's Schematic Editor, choose File › Export › Netlist…, keep the KiCad format, and import the .net file it saves.");
}

// Whether `text` reads as a KiCad netlist at a glance (before it's read in full).
export function looksLikeKicadNetlist(text: string): boolean {
  return /^\s*\(export\s/.test(text.slice(0, 200));
}

export function readKicadNetlist(text: string): SchematicNetlist {
  if (text.length > MAX_FILE_LENGTH) throw new NetlistImportError("This file is far bigger than a schematic's netlist.");
  if (!looksLikeKicadNetlist(text)) throw notANetlist(text);
  const top = parseSexpr(text);
  const exported = top.find((item): item is Sexpr[] => isList(item) && head(item) === "export");
  if (!exported) throw notANetlist(text);

  const design = child(exported, "design");
  const sheet = child(design, "sheet");
  const title = field(child(sheet, "title_block"), "title")?.trim() || undefined;
  // "Eeschema 10.0.8" (or "Eeschema (8.0.1)-1"): "KiCad 10.0.8".
  const tool = field(design, "tool")?.trim().replace(/^Eeschema\s+/, "KiCad ").replace(/^(KiCad [\d.]+).*/, "$1") || undefined;

  // The symbols' pins, by library and name.
  const symbolPins = new Map<string, SchematicPin[]>();
  for (const libpart of children(child(exported, "libparts"), "libpart")) {
    const pins = children(child(libpart, "pins"), "pin").flatMap(pin => {
      const num = field(pin, "num");
      if (num === undefined) return [];
      const name = pinName(field(pin, "name"), num);
      return [{pad: num, ...(name ? {name} : {})}];
    });
    symbolPins.set(`${field(libpart, "lib") ?? ""}:${field(libpart, "part") ?? ""}`, pins);
  }

  const seen = new Set<string>();
  const parts: SchematicPart[] = [];
  for (const comp of children(child(exported, "components"), "comp")) {
    const ref = field(comp, "ref")?.trim();
    // Power symbols (#PWR01) and flags never reach a netlist's parts, but a file may say otherwise.
    if (!ref || ref.startsWith("#") || seen.has(ref.toUpperCase())) continue;
    seen.add(ref.toUpperCase());
    const libsource = child(comp, "libsource");
    const lib = field(libsource, "lib");
    const part = field(libsource, "part");
    const properties: Record<string, string> = {};
    for (const property of children(comp, "property")) {
      const name = field(property, "name");
      if (name) properties[name] = field(property, "value") ?? "";
    }
    for (const item of children(child(comp, "fields"), "field")) {
      const name = field(item, "name");
      const value = item.find((entry, index) => index > 0 && typeof entry === "string");
      if (name && !(name in properties)) properties[name] = typeof value === "string" ? value : "";
    }
    // "Library:Footprint", e.g. "Resistor_THT:R_Axial_DIN0207_L6.3mm_D2.5mm_P10.16mm_Horizontal".
    const footprint = field(comp, "footprint")?.trim();
    const [footprintLibrary, footprintName] = footprint?.includes(":") ? footprint.split(":", 2) : [undefined, footprint];
    const description = (field(comp, "description") ?? field(libsource, "description"))?.trim();
    parts.push({
      ref,
      value: unescapeKicad(field(comp, "value") ?? "").trim(),
      ...(footprintName ? {footprint: footprintName} : {}),
      ...(footprintName && footprintLibrary ? {footprintLibrary} : {}),
      ...(part ? {symbol: part} : {}),
      ...(lib ? {symbolLibrary: lib} : {}),
      ...(description ? {description} : {}),
      properties,
      pins: symbolPins.get(`${lib ?? ""}:${part ?? ""}`) ?? [],
    });
  }

  const nets: SchematicNet[] = [];
  for (const net of children(child(exported, "nets"), "net")) {
    const nodes = children(net, "node").flatMap(node => {
      const ref = field(node, "ref")?.trim();
      const pin = field(node, "pin")?.trim();
      if (!ref || pin === undefined || pin === "") return [];
      const name = pinName(field(node, "pinfunction"), pin);
      // Its electrical type ("passive", "power_in"); "+no_connect" marks one the schematic says is
      // left unconnected.
      const noConnect = !!field(node, "pintype")?.includes("no_connect");
      return [{ref, pad: pin, ...(name ? {name} : {}), ...(noConnect ? {noConnect} : {})}];
    });
    nets.push({name: unescapeKicad(field(net, "name") ?? ""), nodes});
  }

  if (!parts.length && !nets.length)
    throw new NetlistImportError("This KiCad netlist has no parts. Check that the schematic has its parts, then export the netlist again.");
  return {...(title ? {title} : {}), ...(tool ? {tool} : {}), parts, nets};
}
