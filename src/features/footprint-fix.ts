import {wireDotAt} from "./wire-grid";
import type {IChange} from "../interfaces/change.interface";
import {correctFootprint, FootprintFix, outdatedFootprints} from "../project-file/footprint-fix";
import {GridPos, toGridPos} from "../project-file/grid";
import type {ProjectFile} from "../project-file/project-file";
import {problemText} from "../project-file/problem-text";
import {wirePoints} from "../project-file/wire-path";
import {tell} from "./ask-dialog";
import {linePoints} from "./line-path";
import {activeLayout, boardSnapshot} from "./project/save-project";
import {applyAndRecord} from "./project/undo-redo";
import {resetInteraction} from "./reset-interaction";

// Putting right the footprints the catalog had wrong (src/project-file/footprint-fix.ts), one part's or every
// one's on the layout that's open, as one step to undo. Only ever from a click.

type Refusal = Extract<FootprintFix, {refused: unknown}>["refused"];

const WHY: Record<Refusal, string> = {
  "own-pin-names": "its + and − pins swap, and it has pin names of its own that may allow for that already. Clear its pin names, then update it and check its wiring.",
  "hole-note": "one of its pins' holes has a note that would be left behind. Clear the note, then update it.",
  "no-room": "there's nowhere nearby that keeps all its connections. Take its wires off, update it, then wire it again.",
};

export function fixFootprints(refs: readonly string[] = outdatedFootprints(boardSnapshot())) {
  const before = boardSnapshot();
  let after = before;
  const fixed: string[] = [], refused: string[] = [], news: string[] = [];
  for (const ref of refs) {
    const fix = correctFootprint(after, ref);
    if (!fix) continue;
    if ("refused" in fix) {
      refused.push(`${ref} wasn't changed: ${WHY[fix.refused]}`);
      continue;
    }
    after = fix.project;
    fixed.push(ref);
    for (const problem of fix.news) {
      const {title} = problemText(problem, after);
      if (!news.includes(title)) news.push(title);
    }
  }
  if (fixed.length) {
    const changes = changesBetween(before, after);
    if (!changes) return void tell("Couldn’t update the footprint", "Nothing changed. Move the part to a clear part of the board and try again.");
    resetInteraction();
    applyAndRecord({kind: "batch", type: "batch", changes});
  }
  const notes = [...refused, ...(news.length ? [`The real body takes up space something else is in. Check: ${news.join("; ")}.`] : [])];
  if (notes.length) void tell(refused.length ? "Some footprints need a hand" : "Footprint updated", notes.join(" "));
}

// The live parts and lines the fix changed, kept as they are so earlier history entries still point to them.
function changesBetween(before: ProjectFile, after: ProjectFile): IChange[] | undefined {
  const {dots, lines, parts} = activeLayout();
  const byPlace = new Map(dots.map(dot => [String(toGridPos(dot)), dot]));
  const dotAt = (at: GridPos) => byPlace.get(String(at));
  const changes: IChange[] = [];
  for (const [i, wire] of after.wires.entries()) {
    if (wire === before.wires[i]) continue;
    const to = wirePoints(wire).map(at => wireDotAt(at, dotAt));
    if (!to.every(dot => dot !== undefined)) return undefined;
    changes.push({kind: "line", type: "move", line: lines[i], from: linePoints(lines[i]), to});
  }
  for (const [i, entry] of after.placedAdvancedComponents.entries()) {
    const old = before.placedAdvancedComponents[i];
    if (entry === old) continue;
    const part = parts.find(placed => placed.ref === entry.ref);
    if (part?.kind !== "advanced-component") return undefined;
    if (entry.footprint !== old.footprint) changes.push({kind: "footprint", type: "set", part, from: part.footprint, to: entry.footprint});
    if (String(entry.at) !== String(old.at)) {
      const dot = dotAt(entry.at);
      if (!dot) return undefined;
      changes.push({kind: "part", type: "move", part, from: part.getAnchorDots(), to: [dot]});
    }
  }
  return changes;
}
