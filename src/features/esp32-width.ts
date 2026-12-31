import {wireDotAt} from "./wire-grid";
import type {IChange} from "../interfaces/change.interface";
import {icDefinitionByName} from "../parts/ic-definitions";
import {resolveEsp32Width} from "../project-file/esp32-width";
import {GridPos, toGridPos} from "../project-file/grid";
import {layoutEntries, LAYOUT_KINDS} from "../project-file/layouts";
import {wirePoints} from "../project-file/wire-path";
import {LayoutState} from "../state/LayoutState";
import {tell} from "./ask-dialog";
import {linePoints} from "./line-path";
import {activeLayout, getSaveJson} from "./project/save-project";
import {applyAndRecord} from "./project/undo-redo";
import {resetInteraction} from "./reset-interaction";

export function fixEsp32Width(id: string, columns: 10 | 11) {
  const before = getSaveJson();
  const after = resolveEsp32Width(before, id, columns);
  const blocked = () => tell("Couldn’t change ESP32 spacing", "Nothing changed. Check for obstacles and wiring beside both headers on the board and breadboard.");
  if (!after) return void blocked();

  // Keep the live parts and lines so earlier history entries still point to them.
  const changes: IChange[] = [];
  for (const kind of LAYOUT_KINDS) {
    const layout = kind === LayoutState.active ? activeLayout() : LayoutState.held;
    if (!layout) continue;
    const ic = layout.parts.find(p => p.instanceId === id);
    if (ic?.kind !== "ic") continue;
    const from = layoutEntries(before, kind), to = layoutEntries(after, kind);
    const next = to.placedIcs.find(p => p.instanceId === id);
    if (!next) return void blocked();
    const dots = new Map(layout.dots.map(dot => [String(toGridPos(dot)), dot]));
    const dotAt = (at: GridPos) => dots.get(String(at));
    const anchor = dotAt(next.at);
    if (!anchor) return void blocked();
    const {name, widthPin, heightPin, topLeftDot, definitionId} = ic;
    changes.push({
      type: "set", kind: "ic-footprint", part: ic,
      from: {name, widthPin, heightPin, topLeftDot, definitionId},
      to: {name: next.name, widthPin: next.widthPin, heightPin: next.heightPin, topLeftDot: anchor, definitionId: icDefinitionByName(next.name)?.id},
    });
    for (const [i, wire] of to.wires.entries()) {
      if (wire === from.wires[i]) continue;
      const line = layout.lines[i];
      const points = wirePoints(wire).map(at => wireDotAt(at, dotAt));
      if (!points.every(dot => dot !== undefined)) return void blocked();
      changes.push({kind: "line", type: "move", line, from: linePoints(line), to: points});
    }
    for (const [i, entry] of to.placedAdvancedComponents.entries()) {
      if (entry === from.placedAdvancedComponents[i]) continue;
      const part = layout.parts.find(p => p.ref === entry.ref);
      const dot = dotAt(entry.at);
      if (!part || !dot) return void blocked();
      changes.push({kind: "part", type: "move", part, from: part.getAnchorDots(), to: [dot]});
    }
  }
  if (before.requirements !== after.requirements) changes.push({kind: "requirements", type: "set", from: before.requirements, to: after.requirements});
  if (before.schematic !== after.schematic) changes.push({kind: "schematic", type: "set", from: before.schematic, to: after.schematic});
  resetInteraction();
  applyAndRecord({kind: "batch", type: "batch", changes});
}
