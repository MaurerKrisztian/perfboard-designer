import type {ProjectFile, SavedBoard} from "./project-file";
import {buildSteps, describeWire} from "./build-order";
import {computeNets} from "./nets";
import {pluggedParts} from "./plugged-parts";
import {csvText} from "./part-list";
import {isSolderPath} from "./wire-path";
import {END_ALLOWANCES, HUMP_MM, WireKind, WireLength, wireLengths, wireStripText} from "./wire-lengths";

// The board's wires as a cut list: every piece of wire to cut, with how long and how much to strip at
// each end (wire-lengths.ts), named as the build guide names it, the pieces from one reel together (a
// kind of wire in one colour and gauge) and each reel's in the order they go on the board. Worked out from a
// project file alone, like the nets, so the editor's Component List, the project PDF and the view
// page agree. Solder bridges are only solder, so they aren't on it.

export interface WireListRow {
  // The wire's index in the project's wires.
  index: number;
  // As the build guide names it: "E10 to C10".
  name: string;
  // "Wire link", "Wire link on the copper side", "Bare wire", "Wire off the board",
  // "Jumper between boards".
  what: string;
  // The pins it joins: "joins U1.4 and R1.1".
  where?: string;
  // How to cut it, in words, as its line in the build guide says it, its ends named: "cut 28 mm,
  // strip 4 mm at each end", "...; strip 5 mm at SW1.4 and 2 mm at J5.1".
  cutText: string;
  // How much to strip, in words, its ends named where they differ: "strip 5 mm at SW1.4 and 2 mm at
  // J5.1". None for bare wire.
  stripText?: string;
  // An insulated wire's colour as the file has it, when it's plain colour syntax (none: the default
  // grey, or a colour that isn't), and its name: "Red".
  color?: string;
  colorName?: string;
  length: WireLength;
}

// The pieces cut from one reel: one kind of wire in one colour and gauge.
export interface WireListTotal {
  kind: WireKind;
  awg?: number;
  color?: string;
  colorName?: string;
  count: number;
  // Their cut lengths added up (mm). At least that, with a lead among them (`atLeast`).
  length: number;
  atLeast?: true;
  // Leads from one soldered board to another, not to a part on the case.
  betweenBoards?: true;
}

const hexColor = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
// Plain colour syntax ("#ef4444", "red", "rgb(239,68,68)"), as the SVG painter lets through: a
// colour from a file, which anyone can write, goes into pages and printouts, so never markup or url().
const PLAIN_COLOR = /^(?!url)[#a-z0-9\s(),.%-]+$/i;

// A wire colour's name, as a builder would ask for the wire: "Red", "Black", "Grey"... A colour
// written as a word ("red") is that word; one that's neither has no name.
export function wireColorName(color: string | undefined): string | undefined {
  const text = (color ?? "").trim();
  if (!text) return "Grey";
  if (/^[a-z]+$/i.test(text)) return text[0].toUpperCase() + text.slice(1).toLowerCase();
  const match = hexColor.exec(text);
  if (!match) return undefined;
  const digits = match[1].length === 3 ? [...match[1]].map(d => d + d).join("") : match[1];
  const [r, g, b] = [0, 2, 4].map(i => parseInt(digits.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const light = (max + min) / 2;
  const chroma = max - min;
  const saturation = chroma === 0 ? 0 : chroma / (1 - Math.abs(2 * light - 1));
  if (light <= 0.2) return "Black";
  if (saturation < 0.15) return light >= 0.85 ? "White" : "Grey";
  if (light >= 0.92) return "White";
  const hue = (max === r ? ((g - b) / chroma + 6) % 6 : max === g ? (b - r) / chroma + 2 : (r - g) / chroma + 4) * 60;
  if (hue < 15 || hue >= 345) return "Red";
  if (hue < 45) return light < 0.35 ? "Brown" : "Orange";
  if (hue < 70) return "Yellow";
  if (hue < 170) return "Green";
  if (hue < 255) return "Blue";
  return hue < 290 ? "Purple" : "Pink";
}

// Which reel a piece comes from.
const reelOf = (row: WireListRow) => `${row.length.kind}${row.length.betweenBoards ? " between" : ""}|${row.colorName ?? ""}|${row.length.awg ?? ""}`;

// Every wire to cut: the pieces from one reel together, the reels in the order their first piece goes
// on the board, and each reel's pieces in the build guide's order.
export function wireList(project: ProjectFile): WireListRow[] {
  const lengths = wireLengths(project);
  if (!lengths.some(Boolean)) return [];
  const netlist = computeNets(project);
  const plugged = new Set(pluggedParts(project).keys());
  // The build guide's order.
  const order = buildSteps(project).flatMap(step => step.items.flatMap(item => item.kind === "wire" ? [item.index] : []));
  const rank = new Map(order.map((index, i) => [index, i]));
  const rows = lengths.flatMap((length, index): WireListRow[] => {
    if (!length) return [];
    const wire = project.wires[index];
    const text = describeWire(project, index, netlist, plugged, length);
    const insulated = !isSolderPath(wire);
    const colorName = insulated ? wireColorName(wire.color) : undefined;
    return [{
      index, name: text.name, what: text.what, ...(text.where ? {where: text.where} : {}), cutText: text.length ?? "",
      ...(length.strip ? {stripText: wireStripText(length.strip, text.ends)} : {}),
      ...(insulated && wire.color && PLAIN_COLOR.test(wire.color) ? {color: wire.color} : {}), ...(colorName ? {colorName} : {}), length,
    }];
  });
  const built = (row: WireListRow) => rank.get(row.index) ?? order.length + row.index;
  const firstOfReel = new Map<string, number>();
  for (const row of [...rows].sort((a, b) => built(a) - built(b))) if (!firstOfReel.has(reelOf(row))) firstOfReel.set(reelOf(row), built(row));
  return rows.sort((a, b) => (firstOfReel.get(reelOf(a)) as number) - (firstOfReel.get(reelOf(b)) as number) || built(a) - built(b));
}

// How much of each reel the board takes, in the list's order.
export function wireListTotals(rows: WireListRow[]): WireListTotal[] {
  const totals = new Map<string, WireListTotal>();
  for (const row of rows) {
    const reel = reelOf(row);
    const total = totals.get(reel);
    if (total) {
      total.count++;
      total.length += row.length.cut;
      if (row.length.asDrawn) total.atLeast = true;
      continue;
    }
    totals.set(reel, {
      kind: row.length.kind, awg: row.length.awg, ...(row.color ? {color: row.color} : {}), ...(row.colorName ? {colorName: row.colorName} : {}),
      count: 1, length: row.length.cut, ...(row.length.asDrawn ? {atLeast: true} : {}),
      ...(row.length.betweenBoards ? {betweenBoards: true} : {}),
    });
  }
  return [...totals.values()];
}

const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

// What a reel's pieces are, in words: "3 red 24 AWG wire links", "2 pieces of bare wire".
export function wireTotalName(total: WireListTotal): string {
  const color = total.colorName ? `${total.colorName.toLowerCase()} ` : "";
  const wire = `${color}${total.awg ? `${total.awg} AWG ` : ""}wire`;
  switch (total.kind) {
    case "link": return plural(total.count, `${wire} link`);
    case "copper-link": return `${plural(total.count, `${wire} link`)} on the copper side`;
    case "bare": return plural(total.count, "piece", "pieces") + " of bare wire";
    case "lead": return `${plural(total.count, wire)} ${total.betweenBoards ? "between boards" : "off the board"}`;
  }
}

// How much wire that is: "98 mm", or "at least 120 mm" with leads among it.
export function wireTotalLength(total: Pick<WireListTotal, "length" | "atLeast">): string {
  return `${total.atLeast ? "at least " : ""}${total.length} mm`;
}

// What a piece is cut from, as the list names it: its colour, or bare wire.
export const wireColorText = (row: Pick<WireListRow, "colorName" | "length">) => row.length.kind === "bare" ? "Bare" : row.colorName ?? "Other";

// The pieces' cut lengths added up (mm): at least that, with a lead among them.
export function wireListSum(rows: WireListRow[]): Pick<WireListTotal, "length" | "atLeast"> {
  const length = rows.reduce((sum, row) => sum + row.length.cut, 0);
  return rows.some(row => row.length.asDrawn) ? {length, atLeast: true} : {length};
}

// How much to strip, for a table: "4" (both ends), "4 / 5" (its `from` end first), or "" for bare wire.
export function stripCell(length: WireLength): string {
  if (!length.strip) return "";
  const [a, b] = length.strip;
  return a === b ? String(a) : `${a} / ${b}`;
}

// One line per piece, in the Component List's columns, lengths in mm, and how to cut it in words (a
// lead's says to cut it longer, its length being as drawn).
export function wireListCsv(rows: WireListRow[]): string {
  return csvText([
    ["Wire", "Colour", "AWG", "Cut (mm)", "Strip (mm)", "Hole to hole (mm)", "Kind", "Connects", "How to cut"],
    ...rows.map(row => [
      row.name, wireColorText(row), row.length.awg ?? "", row.length.cut, stripCell(row.length), row.length.span, row.what, row.where ?? "", row.cutText,
    ]),
  ]);
}

// How the lengths on the list are worked out, a sentence for each kind of wire on it, with the
// numbers wire-lengths.ts works with.
export function wireListNote(rows: WireListRow[], board: Pick<SavedBoard, "type">): string {
  const kinds = new Set(rows.map(row => row.length.kind));
  const {hole, joint, bare, pin, screw, plug, breadboard} = END_ALLOWANCES;
  const sentences = ["Each piece is its run from hole to hole, plus what its ends take."];
  if (kinds.has("link")) {
    sentences.push(board.type === "breadboard"
      ? `Each end goes ${breadboard.extra} mm down into the breadboard: strip that much.`
      : `A link goes down through each hole to be soldered below: strip ${hole.strip} mm at each end, so its insulation runs from hole to hole.`);
  }
  if (kinds.has("copper-link")) sentences.push(`A link on the copper side is tacked onto the joints: strip ${joint.strip} mm at each end.`);
  if (kinds.has("bare")) sentences.push(`Bare wire runs ${bare.extra} mm on past each end hole, across its joint.`);
  if (rows.some(row => row.length.humps)) sentences.push(`A link takes about ${HUMP_MM} mm more for each wire or pin it rises over.`);
  if (rows.some(row => row.length.betweenBoards)) {
    sentences.push(`A wire between boards is measured as drawn: cut it longer, for some slack. Strip ${hole.strip} mm for a hole, ${screw.strip} mm for a screw terminal and ${plug.strip} mm to crimp into a plug.`);
  }
  if (rows.some(row => row.length.kind === "lead" && !row.length.betweenBoards)) {
    sentences.push(`A wire off the board is measured as drawn: cut it longer, to reach its part on the case. Strip ${pin.strip} mm for a part's pin, ${screw.strip} mm for a screw terminal and ${plug.strip} mm to crimp into a plug.`);
  }
  return sentences.join(" ");
}

// What a length given as a minimum leaves for whoever cuts it, for the wires in `rows`: "to reach the
// part on the case", "for slack between the boards", or both. Empty with no such wire.
export function extraWireFor(rows: Pick<WireListRow, "length">[]): string {
  const leads = rows.filter(row => row.length.asDrawn);
  return [
    leads.some(row => !row.length.betweenBoards) ? "to reach the part on the case" : "",
    leads.some(row => row.length.betweenBoards) ? "for slack between the boards" : "",
  ].filter(Boolean).join(" and ");
}
