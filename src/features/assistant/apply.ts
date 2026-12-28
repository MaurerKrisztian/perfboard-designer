import type {IChange} from "../../interfaces/change.interface";
import {GridPos, gridToPx} from "../../project-file/grid";
import {BuildState} from "../../state/BuildState";
import {HistoryState} from "../../state/HistoryState";
import {LineState} from "../../state/LineState";
import {PartState} from "../../state/PartState";
import {ProjectState} from "../../state/ProjectState";
import {ViewState} from "../../state/ViewState";
import {WorkspaceState} from "../../state/WorkspaceState";
import {buildDotIndex, dotPositionKey} from "../dot-lookup";
import {redrawCanvas} from "../draw-canvas";
import {projectRefsBesides} from "../layouts";
import {partRefusal} from "../off-board";
import {applyPartFacts, partFacts} from "../part-facts";
import {placeNewParts} from "../placed-parts";
import {lineFromWire, partFromEntry} from "../project/board-entries";
import {boardSnapshot} from "../project/save-project";
import {withSyncedSchematic} from "../schematic/schematic-document";
import type {Preview} from "./edits";

export function canEditBoard() {
  return WorkspaceState.focus === "board" && !BuildState.on && !ViewState.solderSide;
}

// Local only. Include the other layout's reserved references and the project identity.
export function editBase() {
  const project = boardSnapshot();
  const reserved = projectRefsBesides();
  return {project, reserved, stamp: JSON.stringify([ProjectState.current?.id, project, reserved])};
}

export function applyEdits(preview: Preview, stamp: string) {
  if (!canEditBoard() || editBase().stamp !== stamp) {
    throw new Error("The board changed. Ask for a fresh proposal in board view.");
  }
  // Resolve every target before mutating any editor object.
  const dots = buildDotIndex();
  const dotAt = ([x, y]: GridPos) => {
    const dot = dots.get(dotPositionKey(gridToPx(x), gridToPx(y)));
    if (!dot || dot.offBoard) throw new Error("Target hole unavailable.");
    return dot;
  };
  const parts = preview.parts.map(entry => partFromEntry(structuredClone(entry), dotAt));
  if (parts.some(part => partRefusal(part))) throw new Error("Part placement unavailable.");
  const lines = preview.wires.map(wire => lineFromWire(wire, dotAt));
  const edits = [...preview.values].map(([ref, value]) => {
    const part = PartState.parts.find(p => p.ref === ref);
    if (!part || part.kind !== "standard-component") throw new Error("Part unavailable.");
    const from = partFacts(part);
    return {part, from, to: {...from, ...value}};
  });
  const changes: IChange[] = [];
  for (const {part, from, to} of edits) {
    applyPartFacts(part, to);
    changes.push(withSyncedSchematic({type: "set", kind: "part-facts", part, from, to}));
  }
  for (const line of lines) {
    LineState.lines.push(line);
    changes.push({type: "add", kind: "line", line});
  }
  const {change} = placeNewParts(parts, parts.map(p => p.ref), changes);
  redrawCanvas();
  return change;
}

export function latestChange() {
  return HistoryState.changes[HistoryState.changeIndex];
}

type ChangeStatus = "latest" | "applied" | "undone";

function changeStatus(change: IChange): ChangeStatus {
  const index = HistoryState.changes.indexOf(change);
  if (index < 0 || index > HistoryState.changeIndex) return "undone";
  return index === HistoryState.changeIndex ? "latest" : "applied";
}

// Follows a change just made for as long as Undo can reach it. Opening another project starts a new
// history, which leaves the change as it was in the project it belongs to.
export function followChange(change: IChange) {
  const history = HistoryState.changes;
  let status: ChangeStatus = "latest";
  return () => {
    if (HistoryState.changes === history) status = changeStatus(change);
    else if (status === "latest") status = "applied";
    return status;
  };
}
