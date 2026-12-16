import {hasLayoutItems, initialLayout, layoutEntries, LayoutKind} from "../project-file/layouts";
import {placedEntries} from "../project-file/part-plans";
import {ProjectFile, SavedWire} from "../project-file/project-file";
import {PictureView} from "./board-picture";

export interface PreviewChanges {
  view: PictureView;
  summary: string;
  refs: string[];
  wires: SavedWire[];
}

const different = (a: unknown, b: unknown) => JSON.stringify(a) !== JSON.stringify(b);
const list = (refs: string[]) => refs.slice(0, 4).join(", ") + (refs.length > 4 ? ` +${refs.length - 4} more` : "");

// Compare the actual saved snapshots. This also covers autorouting and changes missed offline.
function layoutChanges(before: ProjectFile, after: ProjectFile, kind: LayoutKind): PreviewChanges | undefined {
  const old = layoutEntries(before, kind);
  const next = layoutEntries(after, kind);
  if (!different(old, next)) return;
  const previous = placedEntries(old);
  const current = placedEntries(next);
  const added: string[] = [];
  const updated: string[] = [];
  for (const [id, part] of current) {
    if (!previous.has(id)) added.push(part.entry.ref);
    else if (different(previous.get(id), part)) updated.push(part.entry.ref);
  }
  const removed = [...previous].filter(([id]) => !current.has(id)).map(([, part]) => part.entry.ref);
  const existing = new Set(old.wires.map(wire => JSON.stringify(wire)));
  const wires = next.wires.filter(wire => !existing.has(JSON.stringify(wire)));
  const delta = next.wires.length - old.wires.length;
  const summary = [
    added.length && `Added ${list(added)}`,
    updated.length && `Updated ${list(updated)}`,
    removed.length && `Removed ${list(removed)}`,
    delta ? `${delta > 0 ? "Added" : "Removed"} ${Math.abs(delta)} wire${Math.abs(delta) === 1 ? "" : "s"}` : wires.length && "Updated wiring",
    different(old.board, next.board) && "Changed board",
    different(old.pads, next.pads) && "Updated pads",
  ].filter(Boolean).join(" · ");
  return {view: kind === "board" ? "top" : kind, summary: summary || "Updated layout", refs: [...added, ...updated], wires};
}

export function previewChanges(before: ProjectFile | undefined, after: ProjectFile): PreviewChanges {
  const view = initialLayout(after) === "breadboard" ? "breadboard" : after.schematic && !hasLayoutItems(after) ? "schematic" : "top";
  if (!before) return {view, summary: "Preview opened", refs: [], wires: []};
  const layout = layoutChanges(before, after, "board") ?? layoutChanges(before, after, "breadboard");
  if (layout) return layout;
  if (after.schematic && different(before.schematic, after.schematic)) {
    const old = new Map(before.schematic?.symbols.map(symbol => [symbol.id, symbol]));
    const refs = after.schematic.symbols.filter(symbol => different(old.get(symbol.id), symbol)).map(symbol => symbol.ref);
    return {view: "schematic", summary: refs.length ? `Updated ${list(refs)}` : "Updated schematic", refs, wires: []};
  }
  return {view, summary: before.description !== after.description ? "Updated description" : "Updated project", refs: [], wires: []};
}
