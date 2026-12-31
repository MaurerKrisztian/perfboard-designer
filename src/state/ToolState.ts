import {IDot} from "../interfaces/dot.interface";
import type {Ic} from "../features/ic";
import type {PlacedStandardComponent} from "../features/standard-components/placed-standard-component";
import type {CustomPartSpec} from "../parts/custom-parts";
import type {GridPos} from "../project-file/grid";
import {NEW_WIRE_WIDTH} from "../project-file/wire-gauge";
import type {WireSide} from "../project-file/project-file";
import {ViewState} from "./ViewState";
import {BoardState} from "./BoardState";
import type {RequiredPart, RequiredPin} from "../project-file/requirements";

export type Rotation = 0 | 90 | 180 | 270;

// A pin picked for a required net: which one, its name ("U1.8 VCC"), and its hole (absent for a
// pin of a part no longer on the board, kept from the net being edited).
export interface PickedPin extends RequiredPin {
  name: string;
  at?: GridPos;
}

// A required part being placed from the Nets panel's To place list (parts-to-place.ts): which one,
// its ref, and what to place (its value, colour, size and pin names come with it). A pin block's
// (header pins') `rows` and `cols` are the block's as it's turned before it's placed.
export interface PlannedPlacement {
  componentId: string;
  ref: string;
  part: RequiredPart;
  rows?: number;
  cols?: number;
}

// What a left click on the board does: one of the toolbar's modes, or a placement tool picked
// from the wire button or a catalog. A placement tool's `start` is its first click, while it
// waits for the second. What each tool does lives in src/features/tools/.
export type ActiveTool =
  | {kind: "select"}
  | {kind: "eraser"}
  | {kind: "note"}
  // Stripboard only: cuts the strip at a hole, or mends a cut.
  | {kind: "cut"}
  // Wire runs chain: each wire's end pad becomes the next one's start. `via`: the holes the wire
  // being drawn bends at so far, after `start`.
  | {kind: "wire"; start?: IDot; via?: IDot[]}
  // The same for solder paths on the copper side (ILine.kind "solder").
  | {kind: "solder"; start?: IDot; via?: IDot[]}
  // A clone of the catalog entry, so rotating it before placing leaves the catalog alone.
  | {kind: "ic"; template: Ic; planned?: PlannedPlacement}
  | {kind: "standard-component"; definitionId: string; start?: IDot; planned?: PlannedPlacement}
  // The context menu's Change Length: a placed two-lead part's one end moves to the hole clicked
  // next. `start` is the end that stays put (marked as a placement's first click is); `movesStart`
  // says whether the part's start lead is the one moving, so its leads keep their order (polarity).
  | {kind: "lead-length"; part: PlacedStandardComponent; start: IDot; movesStart: boolean}
  // Only grid-sizable parts (header pins) take two clicks; the rest place on one. `custom`: a
  // user-made part's spec (src/parts/custom-parts.ts), whose definitionId is "custom".
  | {kind: "advanced-component"; definitionId: string; rotation: Rotation; start?: IDot; custom?: CustomPartSpec; planned?: PlannedPlacement}
  // Picks the pins of a required net (the Nets panel's Required connections) by clicking them:
  // the net `netId` being edited, or a new one. Nothing changes until it's saved (Enter).
  | {kind: "required-net"; netId?: string; picked: PickedPin[]};

// The tools that draw a wire's route hole by hole: jumper wires and solder paths.
export type RouteTool = Extract<ActiveTool, {kind: "wire" | "solder"}>;

export function isRouteTool(tool: ActiveTool): tool is RouteTool {
  return tool.kind === "wire" || tool.kind === "solder";
}

// The toolbar's mode buttons. Everything else is a placement tool.
export type ToolMode = "select" | "eraser" | "note" | "cut";

export function isPlacementTool(tool: ActiveTool): boolean {
  return tool.kind !== "select" && tool.kind !== "eraser" && tool.kind !== "note" && tool.kind !== "cut";
}

export class ToolState {
  static active: ActiveTool = {kind: "select"};
  static activeWireColor = "#3b82f6";
  static halfGridBends = false;
  static wireSide: WireSide | "auto" = "auto";

  static get newWireSide(): WireSide {
    if (BoardState.isBreadboard) return "top";
    if (ToolState.wireSide !== "auto") return ToolState.wireSide;
    const fromBelow = ViewState.board3d ? ViewState.board3dFromBelow : ViewState.solderSide;
    return fromBelow ? "bottom" : "top";
  }

  // Keep the last choice for each board type. This only affects new wires, never how an
  // existing wire with no saved width is interpreted.
  private static wireWidths = {...NEW_WIRE_WIDTH};

  static get selectedWireWidth(): number {
    return ToolState.wireWidths[BoardState.setup.type];
  }

  static set selectedWireWidth(width: number) {
    ToolState.wireWidths[BoardState.setup.type] = width;
  }

  // The placement tool's first click, while it waits for the second.
  static get pendingStart(): IDot | undefined {
    const tool = ToolState.active;
    return "start" in tool ? tool.start : undefined;
  }
}
