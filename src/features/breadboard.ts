import type {ProjectFile} from "../project-file/project-file";
import type {LayoutKind} from "../project-file/layouts";
import {BoardState} from "../state/BoardState";
import {LayoutState} from "../state/LayoutState";
import {ViewState} from "../state/ViewState";
import {RequirementsState} from "../state/RequirementsState";
import {SchematicState} from "../state/SchematicState";
import {BreadboardSize, breadboardShape} from "../project-file/breadboard";
import {resizedBreadboard} from "../project-file/breadboard-size";
import {boardProgress, circuitFromBoard} from "../project-file/circuit";
import {computeNets} from "../project-file/nets";
import {checkBoard} from "../project-file/board-checks";
import {fileVersionFor} from "../project-file/project-file";
import {activeLayout, boardSnapshot, savedLayout} from "./project/save-project";
import {layoutFromEntries, layoutName, replaceLayout} from "./layouts";
import {redrawCanvas} from "./draw-canvas";
import {fitToScreen} from "./zoom";
import {askConfirm} from "./ask-dialog";
import {reportUsage} from "./analytics";
import {replaceRequirements} from "./required-nets";
import {toggleRatsnest} from "./ratsnest-view";
import {placeRequiredParts, requiredPartsToPlace} from "./parts-to-place";

// The breadboard in the editor (src/features/layouts.ts has it as one of the project's two layouts):
// its size, and what goes between it and the project's board: the circuit built on one brought onto
// the other, as the project's required connections, so the other lists its parts to place and the
// ratsnest shows what's left to wire.

// The breadboard's size changed, keeping what still fits where it was (resizedBreadboard()), after
// asking when anything doesn't. Resolves whether it changed.
export async function setBreadboardSize(size: BreadboardSize): Promise<boolean> {
  if (!BoardState.isBreadboard || size === BoardState.breadboardSize) return false;
  const {entries, dropped} = resizedBreadboard(savedLayout(activeLayout()), size);
  const lost = [
    dropped.parts ? `${dropped.parts} part${dropped.parts === 1 ? "" : "s"}` : "",
    dropped.wires ? `${dropped.wires} wire${dropped.wires === 1 ? "" : "s"}` : "",
    dropped.notes ? `${dropped.notes} note${dropped.notes === 1 ? "" : "s"}` : "",
  ].filter(Boolean);
  if (lost.length) {
    const what = lost.length > 1 ? `${lost.slice(0, -1).join(", ")} and ${lost[lost.length - 1]}` : lost[0];
    const shape = breadboardShape(size);
    if (!await askConfirm(
      `Change to a ${shape.name.toLowerCase()} breadboard?`,
      `${sentence(what)} won't fit on it and will be removed. Undo restores the previous size and its contents.`,
      "Change size", true,
    )) return false;
  }
  replaceLayout(layoutFromEntries(entries));
  redrawCanvas();
  fitToScreen(true);
  reportUsage({name: "breadboard", breadboard_action: "size"});
  return true;
}

const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

// The layout not being edited as a project file of its own (layouts.ts's layoutProject()), with
// the project's circuit; undefined for a breadboard never opened.
export function otherLayoutProject(): ProjectFile | undefined {
  const held = LayoutState.held;
  if (!held) return undefined;
  // Only the circuit crosses between layouts. The build order and enclosure belong to the board.
  const project: ProjectFile = {...boardSnapshot(), ...savedLayout(held)};
  delete project.build;
  delete project.enclosure;
  return {...project, version: fileVersionFor(project)};
}

// The other layout's name, for the cards: "breadboard", "perfboard" or "stripboard".
export const otherLayoutName = (): string => layoutName(otherLayout());

// How far the other layout has got with the circuit (its parts placed, its nets wired), as the
// schematic's panel shows each build's: worked out again only when it or the circuit changes.
let progressCache: {held?: object; requirements?: object; progress?: ReturnType<typeof boardProgress>} = {};

export function otherLayoutProgress(): ReturnType<typeof boardProgress> | undefined {
  const held = LayoutState.held;
  const requirements = RequirementsState.current;
  if (!held || !requirements) return undefined;
  if (progressCache.held === held && progressCache.requirements === requirements && progressCache.progress) return progressCache.progress;
  const project = otherLayoutProject() as ProjectFile;
  const netlist = computeNets(project);
  const progress = boardProgress(project, netlist.nets, checkBoard(project, netlist));
  progressCache = {held, requirements, progress};
  return progress;
}

// How many parts are on the other layout.
export const otherLayoutParts = () => LayoutState.held?.parts.length ?? 0;

// Whether this layout can be given the other one's circuit: the other has parts, and the project has
// no circuit of its own yet (a schematic, or required connections with any nets or parts to place).
export function canBuildOtherCircuit(): boolean {
  if (!otherLayoutParts() || SchematicState.current) return false;
  const requirements = RequirementsState.current;
  return !requirements || (!requirements.nets.length && !requirements.components.some(component => component.part));
}

// The circuit built on the other layout brought onto this one: its parts and the connections its
// wiring makes become the project's required connections (one undoable step), so this layout lists
// the parts to place, the ratsnest shows what to wire, and both layouts are checked against it from
// then on. Then the first part is armed to place.
export function buildOtherCircuit(): boolean {
  const other = otherLayoutProject();
  if (!other) return false;
  const circuit = circuitFromBoard(other);
  if (!circuit.components.length) return false;
  replaceRequirements(circuit);
  if (!ViewState.showRatsnest) toggleRatsnest();
  reportUsage({name: "breadboard", breadboard_action: "copy_circuit"});
  if (requiredPartsToPlace().length) placeRequiredParts();
  return true;
}

// Which layout the other one is: the one not being edited.
export const otherLayout = (): LayoutKind => LayoutState.active === "board" ? "breadboard" : "board";
