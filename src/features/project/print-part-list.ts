import {DEFAULT_WIRE_COLOR, SOLDER_COLOR} from "../../board-render";
import {breadboardSummary} from "../../project-file/breadboard";
import {PartListGroup, PartListRow, TYPE_SEPARATOR} from "../../project-file/part-list";
import type {SavedBoard} from "../../project-file/project-file";
import {
  stripCell, wireColorText, WireListRow, wireListNote, wireListSum, wireListTotals, wireTotalLength, wireTotalName,
} from "../../project-file/wire-list";
import type {WireKind} from "../../project-file/wire-lengths";
import {escapeHtml, printInFrame} from "./print-frame";
import {facts, iconTile, PAPERS, plural, PRINT_STYLE, regionalPaper, tag, today} from "./print-style";
import {reportUsage} from "../analytics";

// The Component List's tables for paper: each part, or grouped by part and value as a shopping list
// with a box to tick for each, every part with its catalog icon (`iconFor`, which the editor's UI
// looks up), or the wire lengths, a box to tick for each piece as it's cut. The Component List
// prints the one it shows; the project PDF (project-document.ts) uses them all.

export type PartListView = "each" | "grouped" | "wires";

// A part's icon by ref, as an image source; undefined leaves its tile empty.
export type IconFor = (ref: string) => string | undefined;

const text = (value: string | number | undefined) => value === undefined || value === "" ? "—" : escapeHtml(String(value));

function partCell(part: string, type: string[]): string {
  const kind = type.length ? `<span class="type">${escapeHtml(type.join(TYPE_SEPARATOR))}</span>` : "";
  return `<td class="part"><span class="name">${escapeHtml(part)}</span>${kind}</td>`;
}

export function componentTable(rows: PartListRow[], iconFor: IconFor): string {
  const body = rows.map(row => `<tr>
      <td class="tile">${iconTile(row.hardwareIcon ?? iconFor(row.ref))}</td>
      <td>${tag(row.ref)}</td>
      ${partCell(row.part, row.type)}
      <td class="value">${text(row.value)}</td>
      <td class="number">${row.pins}</td>
      <td>${tag(row.position, true)}</td>
    </tr>`).join("");
  return `<table>
    <thead><tr><th></th><th>Ref</th><th>Part</th><th>Value</th><th class="number">Pins</th><th>Hole</th></tr></thead>
    <tbody>${body}</tbody>
  </table>`;
}

export function shoppingTable(groups: PartListGroup[], iconFor: IconFor): string {
  const body = groups.map(group => `<tr>
      <td class="tick"><span class="box"></span></td>
      <td class="qty">${group.refs.length}<span>×</span></td>
      <td class="tile">${iconTile(group.hardwareIcon ?? iconFor(group.refs[0]))}</td>
      ${partCell(group.part, group.type)}
      <td class="value">${text(group.value)}</td>
      <td class="refs">${group.refs.map(ref => tag(ref)).join("")}</td>
    </tr>`).join("");
  return `<table>
    <thead><tr><th></th><th class="number">Qty</th><th></th><th>Part</th><th>Value</th><th>Used as</th></tr></thead>
    <tbody>${body}</tbody>
  </table>`;
}

// A wire's colour as a dot: an SVG, since printing leaves CSS backgrounds out, ringed so a pale one
// still shows on paper. Bare wire is tinned copper.
export function wireSwatch(kind: WireKind, color: string | undefined): string {
  const paint = kind === "bare" ? SOLDER_COLOR : color ?? DEFAULT_WIRE_COLOR;
  return `<svg class="wire-swatch" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4.3" fill="${escapeHtml(paint)}" stroke="#5d6b64" stroke-width="1.2"/></svg>`;
}

// The pieces, each with a box to tick as it's cut, its colour, the piece to cut and how much to
// strip off each end (its `from` end first), its run from hole to hole and what kind of wire it is,
// in the Component List's order.
export function wireTable(rows: WireListRow[]): string {
  const body = rows.map(row => `<tr>
      <td class="tick"><span class="box"></span></td>
      <td>${tag(row.name)}</td>
      <td class="wire-color">${wireSwatch(row.length.kind, row.color)}${escapeHtml(wireColorText(row))}</td>
      <td class="number">${row.length.awg ?? "—"}</td>
      <td class="number value">${row.length.asDrawn ? "≥ " : ""}${row.length.cut} mm</td>
      <td class="number">${row.length.strip ? `${escapeHtml(stripCell(row.length))} mm` : "—"}</td>
      <td class="number">${row.length.span} mm</td>
      <td class="part"><span class="name">${escapeHtml(row.what)}</span>${row.where ? `<span class="type">${escapeHtml(row.where)}</span>` : ""}${
        row.stripText && stripCell(row.length).includes("/") ? `<span class="type">${escapeHtml(row.stripText)}</span>` : ""}</td>
    </tr>`).join("");
  return `<table class="wires">
    <thead><tr><th></th><th>Wire</th><th>Colour</th><th class="number">AWG</th><th class="number">Cut</th><th class="number">Strip</th><th class="number">Hole to hole</th><th>Kind</th></tr></thead>
    <tbody>${body}</tbody>
  </table>`;
}

// How much of each kind and colour of wire the pieces take, then the pieces, then how they're
// measured: the wire lengths as the Component List prints them and the project PDF's section.
export function wireLengthsHtml(rows: WireListRow[], board: Pick<SavedBoard, "type">): string {
  const totals = wireListTotals(rows).map(total => `<li>${wireSwatch(total.kind, total.color)}${
    escapeHtml(wireTotalName(total))}: <strong>${escapeHtml(wireTotalLength(total))}</strong></li>`).join("");
  return `<ul class="wire-totals">${totals}</ul>${wireTable(rows)}<p class="muted wire-note">${escapeHtml(wireListNote(rows, board))}</p>`;
}

export interface PartListPrint {
  projectName: string;
  view: PartListView;
  rows: PartListRow[];
  groups: PartListGroup[];
  wires: WireListRow[];
  board: SavedBoard;
  iconFor: IconFor;
}

// The table the Component List shows, on its own page, through the browser's print dialog
// (print-frame.ts), where "Save as PDF" makes a PDF, named as the CSV download is.
export function printPartList({projectName, view, rows, groups, wires, board, iconFor}: PartListPrint) {
  const what = view === "each" ? "Components" : view === "grouped" ? "Parts to buy" : "Wire lengths";
  const total = wireListSum(wires);
  const figures: [string, string][] = view === "wires"
    ? [[String(wires.length), wires.length === 1 ? "piece" : "pieces"], [`${total.atLeast ? "≥ " : ""}${total.length}`, "mm in all"]]
    : [[String(rows.length), rows.length === 1 ? "part" : "parts"], [String(groups.length), groups.length === 1 ? "kind" : "kinds"]];
  const table = view === "each" ? componentTable(rows, iconFor) : view === "grouped" ? shoppingTable(groups, iconFor) : wireLengthsHtml(wires, board);
  const counted = view === "wires" ? `${plural(wires.length, "piece")} of wire, ${wireTotalLength(total)} in all` : `${plural(rows.length, "part")} in ${plural(groups.length, "kind")}`;
  printInFrame(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${escapeHtml(`${projectName} ${what.toLowerCase()}`)}</title>
<style>
  @page { size: ${PAPERS[regionalPaper()].css}; margin: 14mm 14mm 16mm; }
  ${PRINT_STYLE}
  header { display: flex; align-items: flex-end; justify-content: space-between; gap: 8mm;
    padding-bottom: 5mm; margin-bottom: 6mm; border-bottom: 2px solid #d08c4c; }
  h1 { margin: 0; font-size: 20pt; line-height: 1.15; }
  .subtitle { margin: 1mm 0 0; font-size: 10.5pt; }
  footer { margin-top: 6mm; color: #9aa59f; font-size: 8pt; display: flex; justify-content: space-between; }
</style>
</head>
<body>
  <header>
    <div>
      <p class="brand">Perfboard Designer</p>
      <h1>${escapeHtml(projectName)}</h1>
      <p class="subtitle muted">${what} · ${escapeHtml(today())}</p>
    </div>
    ${facts([
      ...figures,
      board.type === "breadboard" ? [breadboardSummary(board).name, "breadboard"] : [`${board.cols} × ${board.rows}`, board.type],
    ])}
  </header>
  ${table}
  <footer><span>${counted}</span><span>Made with Perfboard Designer · perfboarddesigner.com</span></footer>
</body>
</html>`);
  reportUsage({name: "export", export_format: view === "wires" ? "wires_print" : "parts_print"});
}
