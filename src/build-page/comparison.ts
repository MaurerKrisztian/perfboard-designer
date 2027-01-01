import {renderBoardSvg} from "../board-render";
import {initialLayout, layoutProject} from "../project-file/layouts";
import {partList} from "../project-file/part-list";
import type {ProjectFile, SavedWire} from "../project-file/project-file";
import {partBoxes, wirePaths} from "./board-details";
import {html, type Html} from "./html";

type Icons = (name: string) => string | undefined;

function snapshot(file: ProjectFile, icons: Icons) {
  const board = layoutProject(file, initialLayout(file));
  const parts = [...board.placedIcs, ...board.placedStandardComponents, ...board.placedAdvancedComponents];
  const rows = new Map(partList(board).map(row => [row.ref, row]));
  const boxes = partBoxes(board);
  const paths = wirePaths(board);
  const marks: Html[] = [];
  return {
    parts, wires: board.wires,
    part(ref: string, change: string) {
      const row = rows.get(ref);
      if (boxes[ref]) {
        const [x, y, w, h] = boxes[ref];
        marks.push(html`<rect class="${change}" x="${x}" y="${y}" width="${w}" height="${h}"/>`);
      }
      return [ref, row?.part, row?.value, row?.position].filter(Boolean).join(" ");
    },
    wire(index: number, change: string) {
      marks.push(html`<polyline class="${change}" points="${paths[index].join(" ")}"/>`);
      return "Wire " + (index + 1);
    },
    picture() {
      const svg = renderBoardSvg(board, {icons, view: {partLabels: true, holeLabels: true}});
      return {svg, overlay: html`<svg aria-hidden="true" class="pin-highlight" viewBox="0 0 100 100" preserveAspectRatio="none">${marks}</svg>`.text};
    },
  };
}

const different = (a: unknown, b: unknown) => JSON.stringify(a) !== JSON.stringify(b);
function wireKey(wire: SavedWire, route: boolean) {
  const points = [wire.from, ...(route ? wire.via ?? [] : []), wire.to];
  const key = [points.join("/"), points.reverse().join("/")].sort()[0];
  return route ? JSON.stringify([key, wire.kind, wire.side, wire.color, wire.width]) : key;
}

export function changesBetween(before: ProjectFile, after: ProjectFile, icons: Icons) {
  const a = snapshot(before, icons), b = snapshot(after, icons);
  const changes: Html[] = [];
  const counts = {added: 0, removed: 0, changed: 0};
  function note(change: keyof typeof counts, text: string) {
    counts[change]++;
    changes.push(html`<li class="${change}"><strong>${change}</strong> ${text}</li>`);
  }
  const byId = new Map(b.parts.filter(part => part.instanceId).map(part => [part.instanceId, part]));
  const remaining = new Map(b.parts.map(part => [part.ref, part]));
  for (const part of a.parts) {
    const next = (part.instanceId && byId.get(part.instanceId)) || remaining.get(part.ref);
    if (!next || !remaining.delete(next.ref)) note("removed", a.part(part.ref, "removed"));
    else if (different({...part, instanceId: undefined}, {...next, instanceId: undefined})) {
      const left = a.part(part.ref, "changed"), right = b.part(next.ref, "changed");
      note("changed", left === right ? left : left + " → " + right);
    }
  }
  for (const ref of remaining.keys()) note("added", b.part(ref, "added"));

  // Match exact routes before matching edited wires with the same terminals. Neither
  // changing their stacking order nor reversing the drawing direction is an edit.
  const old = new Set(a.wires.keys()), recent = new Set(b.wires.keys());
  for (const exact of [true, false]) {
    const index = new Map<string, number[]>();
    for (const i of recent) {
      const key = wireKey(b.wires[i], exact);
      const group = index.get(key);
      if (group) group.push(i);
      else index.set(key, [i]);
    }
    for (const i of old) {
      const j = index.get(wireKey(a.wires[i], exact))?.pop();
      if (j === undefined) continue;
      old.delete(i);
      recent.delete(j);
      if (!exact) {
        const left = a.wire(i, "changed"), right = b.wire(j, "changed");
        note("changed", left === right ? left : left + " → " + right);
      }
    }
  }
  for (const i of old) note("removed", a.wire(i, "removed"));
  for (const i of recent) note("added", b.wire(i, "added"));
  const fields = {board: "Board", pads: "Pads", schematic: "Schematic", requirements: "Circuit requirements",
    customIcs: "Custom parts", programs: "Programs", build: "Build order", breadboard: "Breadboard layout"} as const;
  for (const key of Object.keys(fields) as (keyof typeof fields)[]) {
    if (different(before[key], after[key])) note("changed", fields[key]);
  }
  return {counts, pictures: [a.picture(), b.picture()], list: html`<ul>${changes.length ? changes : html`<li>No layout changes detected.</li>`}</ul>`.text};
}
