import type {Part} from "../interfaces/placed-part.interface";
import type {IDot} from "../interfaces/dot.interface";
import {plannedDefinitionFor} from "../parts/custom-parts";
import {GRID_PITCH_PX, gridToPx, HOLE_PITCH_MM, holesAlong} from "../project-file/grid";
import {MOUNT_MM, MountingHole, mountingHoles} from "../project-file/mounting-holes";
import {BoardState} from "../state/BoardState";
import {Canvas} from "../state/Canvas";
import {DotState} from "../state/DotState";
import {PartState} from "../state/PartState";
import {ToolState} from "../state/ToolState";

// Mechanical anchors never enter DotState.dots or the wire/pad lookup.
export function mountDot(mount: MountingHole): IDot {
  return {x: gridToPx(mount.center[0]), y: gridToPx(mount.center[1]), mount};
}

export function spacerMountAt(x: number, y: number): IDot | undefined {
  const {type, appearances} = BoardState.setup;
  if (type === "breadboard" || !appearances[type].mounting) return;
  const board = {type, panels: BoardState.setup.panels, appearance: appearances[type], cols: holesAlong(Canvas.gridWidth), rows: holesAlong(Canvas.gridHeight)};
  for (const hole of mountingHoles(board)) {
    const dot = mountDot(hole);
    if (Math.hypot(x - dot.x, y - dot.y) <= MOUNT_MM * GRID_PITCH_PX / HOLE_PITCH_MM / 2) return dot;
  }
}

export function placingSpacer() {
  const tool = ToolState.active;
  return tool.kind === "advanced-component" && !tool.custom && !!plannedDefinitionFor(tool)?.spacerHeightMm;
}

export function previewDot() {
  return placingSpacer() ? DotState.hoverTarget : DotState.hoverDot;
}

export function mountOccupied(dot: IDot, except?: Part) {
  return !!dot.mount && PartState.parts.some(part => part !== except && part.kind === "advanced-component"
    && part.anchorDot.mount && part.anchorDot.x === dot.x && part.anchorDot.y === dot.y);
}
