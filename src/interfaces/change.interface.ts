import type {Enclosures} from "../project-file/enclosure";
import type {Ic} from "../features/ic";
import type {LayoutContents} from "../state/LayoutState";
import {ILine} from "./line.interface";
import {IDot} from "./dot.interface";
import type {Part, RotatablePart} from "./placed-part.interface";
import type {RotationSnapshot} from "../features/part-rotation";
import type {PlacedAdvancedComponent} from "../features/advanced-components/placed-advanced-component";
import type {PinNames} from "../parts/pin-names";
import type {BoardSetup} from "../state/BoardState";
import type {CircuitRequirements} from "../project-file/requirements";
import type {SavedBuildPlan, SavedHoleNames} from "../project-file/project-file";
import type {SavedSchematic} from "../project-file/schematic/schematic-file";

// What the schematic edits of a part on the board too (src/features/part-facts.ts): its ref, value,
// an LED's colour and a fixed-pin part's own pin names.
export interface PartFacts {
  definitionId?: string;
  ref: string;
  value?: string;
  color?: string;
  pinDescription?: PinNames;
}

export interface MountingSettings {
  mounting?: RotatablePart["mounting"];
  upright?: true;
}

type IcFootprint = Pick<Ic, "name" | "widthPin" | "heightPin" | "topLeftDot" | "definitionId">;

// A drag records the part's anchor dots before and after (see PlacedPart.getAnchorDots), so one
// from/to shape covers every kind of part.
export type IChange =
  | {type: "set"; kind: "ic-footprint"; part: Ic; from: IcFootprint; to: IcFootprint}
  // A placed fixed-pin part given its corrected footprint (SavedAdvancedComponent.footprint).
  | {type: "set"; kind: "footprint"; part: PlacedAdvancedComponent; from: 2 | undefined; to: 2 | undefined}
  | {type: "set"; kind: "layout"; from: LayoutContents; to: LayoutContents}
  | {type: "set"; kind: "requirements"; from?: CircuitRequirements; to?: CircuitRequirements}
  | {type: "set"; kind: "enclosure"; from: Enclosures; to: Enclosures}
  | {type: "set"; kind: "description"; from?: string; to?: string}
  // The board's own build order (build-plan.ts); absent: the automatic order.
  | {type: "set"; kind: "build"; from?: SavedBuildPlan; to?: SavedBuildPlan}
  // Every build guide tick's key where its thing was and is, once a board has moved with what's on it
  // (movedBuildTicks() in build-order.ts), in the batch that moves the board.
  | {type: "set"; kind: "build-ticks"; from: string[]; to: string[]}
  // The project's schematic (src/features/schematic/schematic-document.ts), recorded with the
  // requirements it makes in one batch; absent: none.
  | {type: "set"; kind: "schematic"; from?: SavedSchematic; to?: SavedSchematic}
  // A part's facts changed from its symbol in the schematic, in the schematic's batch.
  | {type: "set"; kind: "part-facts"; part: Part; from: PartFacts; to: PartFacts}
  | {type: "batch"; kind: "batch"; changes: IChange[]}
  | { type: "add" | "remove"; kind: "line"; line: ILine }
  // Placing a wire changed others too: it split the wires it ends on (so it joins them), or folded
  // same-color collinear wires into itself. Recorded as one entry so undo/redo treats the whole
  // placement as a single step.
  | { type: "replace"; kind: "line"; removed: ILine[]; added: ILine[] }
  | { type: "add" | "remove"; kind: "part"; part: Part }
  | { type: "move"; kind: "part"; part: Part; from: IDot[]; to: IDot[] }
  // A rotation changes the part's angle and, depending on its kind, its pin counts, rows/cols and
  // pin names. The whole rotation state is snapshotted so undo/redo restore it exactly.
  | { type: "rotate"; kind: "part"; part: RotatablePart; from: RotationSnapshot; to: RotationSnapshot }
  // A wire moved with the parts and wires selected with it: its points (start, corners, end;
  // linePoints) before and after. Same shape, so the wire stays the same object.
  | { type: "move"; kind: "line"; line: ILine; from: IDot[]; to: IDot[] }
  // A fixed-pin part's own pin names, as SavedAdvancedComponent.pinDescription holds them.
  | { type: "set"; kind: "mounting"; part: RotatablePart; from: MountingSettings; to: MountingSettings }
  | { type: "set"; kind: "pin-names"; part: PlacedAdvancedComponent; from?: PinNames; to?: PinNames }
  // `cut` is the hole's state after the change.
  | { type: "set"; kind: "cut"; dot: IDot; cut: boolean }
  | { type: "set"; kind: "board"; from: BoardSetup; to: BoardSetup }
  // How the board's own printing names its holes (hole-names.ts); absent: the usual names.
  | { type: "set"; kind: "hole-names"; from?: SavedHoleNames; to?: SavedHoleNames };
