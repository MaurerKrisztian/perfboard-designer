import {extraWireFor, WireListRow, wireListTotals} from "../../project-file/wire-list";
import type {WireLength} from "../../project-file/wire-lengths";
import {checkBar} from "./print-board";
import {escapeHtml} from "./print-frame";
import {wireSwatch} from "./print-part-list";

// One template per cut and stripping pattern. A lead to the case or another board is only a minimum,
// so keep its endpoints and instructions together and never draw a cut mark for it.
function cuttingGroups(rows: WireListRow[]): WireListRow[][] {
  const groups = new Map<string, WireListRow[]>();
  const leads: WireListRow[][] = [];
  for (const row of rows) {
    const {cut, kind, strip, asDrawn} = row.length;
    if (asDrawn) {
      leads.push([row]);
      continue;
    }
    const key = `${kind}|${cut}|${strip}`;
    const group = groups.get(key);
    if (group) group.push(row);
    else groups.set(key, [row]);
  }
  return [...groups.values()].sort(([a], [b]) => a.length.cut - b.length.cut).concat(leads);
}

// Absolute SVG lengths, with no viewBox to scale them. The ticks extend beyond the wire
// so both cuts and the insulation edges are visible with a real wire laid over the line.
function template({cut, strip}: WireLength, width: number, scale: number): string {
  const start = 1, end = start + cut * scale;
  if (end + 1 > width) return `<div class="muted">Too long for this sheet. Measure with a ruler.</div>`;
  const line = (a: number, b: number, thickness: number, color: string) =>
    `<line x1="${a}mm" x2="${b}mm" y1="2.5mm" y2="2.5mm" stroke="${color}" stroke-width="${thickness}mm"/>`;
  const tick = (x: number, dashed = false) =>
    `<line x1="${x}mm" x2="${x}mm" y1="0" y2="5mm"${dashed ? ' stroke-dasharray="0.7mm 0.4mm"' : ""}/>`;
  const left = strip ? start + strip[0] * scale : start, right = strip ? end - strip[1] * scale : end;
  return `<svg class="cut-template" width="100%" height="5mm" stroke="#16201c" stroke-width="0.3mm">
    ${line(start, end, 0.6, "#a45b25")}
    ${strip ? line(left, right, 1.4, "#344b44") + tick(left, true) + tick(right, true) : ""}
    ${tick(start)}${tick(end)}
  </svg>`;
}

function cuttingRow(group: WireListRow[], width: number, scale: number): string {
  const {length, name, stripText} = group[0];
  const colors = wireListTotals(group).map(({kind, color, colorName, count, awg}) => {
    const label = kind === "bare" ? "Bare wire" : `${colorName ?? "Other"}${awg ? ` ${awg} AWG` : ""}`;
    return `<span class="cut-color"><span class="box"></span>${wireSwatch(kind, color)}<b>${count}×</b> ${escapeHtml(label)}</span>`;
  }).join("");
  const detail = length.asDrawn ? escapeHtml(name) : length.kind === "copper-link" ? "Copper side" : "";
  return `<tr><td>
    <div class="cut-label">
      <strong>${length.asDrawn ? "≥ " : ""}${length.cut} mm</strong>
      <span class="muted">${[detail, escapeHtml(stripText ?? "")].filter(Boolean).join(" · ")}</span>
      <div class="cut-colors">${colors}</div>
    </div>
    ${length.asDrawn ? "" : template(length, width, scale)}
  </td></tr>`;
}

// Repeat the instructions and the scale check on every sheet, even when printed separately.
export function cuttingGuide(rows: WireListRow[], width: number, heading: string, scale = 1): string {
  const extra = extraWireFor(rows);
  const leads = extra ? `<p class="lead-note">Lengths marked ≥ are minimums. Allow extra wire ${extra}.</p>` : "";
  return `<section class="page">
    <table class="cut-guide">
      <thead><tr><td>${heading}${leads}${checkBar(scale)}</td></tr></thead>
      <tbody>${cuttingGroups(rows).map(group => cuttingRow(group, width, scale)).join("")}</tbody>
    </table>
  </section>`;
}

export const CUTTING_GUIDE_STYLE = `
  .cut-guide { table-layout: fixed; font-size: 9.5pt; overflow-wrap: anywhere; }
  .cut-guide td { padding: 0.65mm 0; }
  .cut-guide thead td { padding: 0 0 3mm; border-bottom: 2px solid #d08c4c; }
  .cut-guide .section-head { margin: 0; padding: 0; border: 0; }
  .cut-guide .section-head .num, .cut-label strong { flex: none; }
  .cut-guide .section-head p { font-size: 10pt; }
  .cut-guide .lead-note { margin: 2mm 0 0; color: #7a4518; }
  .cut-guide .check-bar { margin-top: 3mm; display: flex; align-items: center; gap: 5mm; }
  .cut-guide .check-bar svg { flex: none; }
  .cut-guide .check-bar p { margin: 0; }
  .cut-label, .cut-colors { display: flex; align-items: center; flex-wrap: wrap; gap: 1mm 4mm; }
  .cut-label strong { font-size: 11pt; }
  .cut-colors { margin-left: auto; }
  .cut-color { display: inline-flex; align-items: center; gap: 1mm; }
  .cut-color .box { width: 3.5mm; height: 3.5mm; margin-right: 0.5mm; }
  .cut-color .wire-swatch { margin: 0; }
  .cut-template { display: block; margin-top: 0.25mm; }
`;
