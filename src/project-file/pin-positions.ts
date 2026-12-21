import {physicalPlacement} from "./mounting-holes";
import {GridPos} from "./grid";
import {ProjectFile} from "./project-file";
import {getComponentDefinition} from "../parts/component-definitions";
import {SMD_PACKAGES, smdCoveredHoles} from "../parts/smd-packages";
import {advancedDefinitionFor} from "../parts/custom-parts";
import {advancedPartShape, BODY_PAD, boxAround, GridBox, GridPoint, icPins} from "../parts/part-geometry";
import {PartKind} from "./part-refs";
import {isModulePart} from "../parts/ic-package";

// Where each placed part's pins land on the board, in grid [column, row] holes: the facts a
// project file leaves out because they follow from it, for the nets (nets.ts) and for any program
// reading project files. The geometry itself is src/parts/part-geometry.ts, shared with the board
// renderer, the editor and the 3D viewer.

export interface PlacedPin {
  pin: number;
  label?: string;
  at: GridPos;
}

// A part's box in grid units, edges included: the holes and the space it takes up.
export type Box = GridBox;

export interface PartPins {
  ref: string;
  kind: PartKind;
  // An IC entry can also be a module standing on headers.
  dip?: true;
  // definitionId, or a chip's or a custom part's name.
  part: string;
  known: boolean;
  pins: PlacedPin[];
  // Pinless hardware occupies this hole on both faces without making an electrical connection.
  mountingHole?: GridPos;
  // This is a separate stock drill, identified by its nearest grid corner.
  cornerMount?: true;
  // Holes under the body that aren't pins (a chip's middle, a pot's skipped holes).
  coveredHoles: GridPos[];
  // Where the body sits, for overlap checks. Absent for two-lead parts, whose body hangs between
  // their leads and can sit next to anything, but for a surface-mount chip, whose body lies flat on
  // the board.
  body?: Box;
  // The face of the board the part is on, where it isn't the component side with its pins through the
  // board: "bottom", a surface-mount part on the copper side (src/parts/smd-packages.ts). Its pins are
  // pads there, not leads through the holes, and its body and the holes it covers are there too, so
  // it meets only what's on that face: it shares a pad with a lead soldered there, but never a hole
  // with a chip lying on the other side.
  side?: "bottom";
  // Header bodies can sit underneath while their pins still occupy the drills on both faces.
  bottomHeader?: boolean;
}

const hole = (p: GridPoint): GridPos => [Math.round(p.x), Math.round(p.y)];

// A grid unit is 2.54 mm.
const MM_PER_HOLE = 2.54;

// The box round a surface-mount chip `length` by `width` mm, centred between its pads and turned
// along them.
function chipBox(from: GridPos, to: GridPos, length: number, width: number): Box {
  const dx = to[0] - from[0], dy = to[1] - from[1];
  const span = Math.hypot(dx, dy) || 1;
  const along = length / MM_PER_HOLE / 2, across = width / MM_PER_HOLE / 2;
  const reachX = Math.abs(dx / span) * along + Math.abs(dy / span) * across;
  const reachY = Math.abs(dy / span) * along + Math.abs(dx / span) * across;
  const cx = (from[0] + to[0]) / 2, cy = (from[1] + to[1]) / 2;
  return {left: cx - reachX, top: cy - reachY, right: cx + reachX, bottom: cy + reachY};
}

export function partPins(project: Pick<ProjectFile, "placedIcs" | "placedStandardComponents" | "placedAdvancedComponents"> & Partial<Pick<ProjectFile, "board">>): PartPins[] {
  const parts: PartPins[] = [];

  for (const ic of project.placedIcs) {
    const pins: PlacedPin[] = icPins(ic).map(({pin, at}) => ({pin, ...(ic.pinDescription[pin] ? {label: ic.pinDescription[pin]} : {}), at}));
    const isPin = new Set(pins.map(p => `${p.at[0]},${p.at[1]}`));
    const coveredHoles: GridPos[] = [];
    for (let col = ic.at[0]; col < ic.at[0] + ic.widthPin; col++) {
      for (let row = ic.at[1]; row < ic.at[1] + ic.heightPin; row++) {
        if (!isPin.has(`${col},${row}`)) coveredHoles.push([col, row]);
      }
    }
    parts.push({
      ref: ic.ref, kind: "ic", part: ic.name, known: true, pins, coveredHoles,
      ...(!isModulePart(ic.category, ic.name) ? {dip: true as const} : {}),
      body: boxAround(pins.map(p => ({x: p.at[0], y: p.at[1]})), BODY_PAD),
    });
  }

  for (const part of project.placedStandardComponents) {
    const def = getComponentDefinition(part.definitionId);
    const lead = (pin: 1 | 2, at: GridPos): PlacedPin => ({pin, ...(def?.leadLabels ? {label: def.leadLabels[pin - 1]} : {}), at});
    const smd = def?.smd ? SMD_PACKAGES[def.smd] : undefined;
    parts.push({
      ref: part.ref, kind: "standard-component", part: part.definitionId, known: !!def,
      pins: [lead(1, part.from), lead(2, part.to)],
      coveredHoles: smd ? smdCoveredHoles(part.from, part.to) : [],
      ...(smd ? {body: chipBox(part.from, part.to, smd.length, smd.width), side: "bottom" as const} : {}),
    });
  }

  for (const part of project.placedAdvancedComponents) {
    const def = advancedDefinitionFor(part);
    if (!def) {
      parts.push({ref: part.ref, kind: "advanced-component", part: part.definitionId, known: false, pins: [{pin: 1, at: part.at}], coveredHoles: []});
      continue;
    }
    const shape = advancedPartShape(def, project.board ? physicalPlacement(project.board, part) : part);
    parts.push({
      ref: part.ref, kind: "advanced-component", part: part.custom?.name ?? part.definitionId, known: true,
      // Any pin with a name (its own, the definition's, or a pin block's renamed one) is labelled
      // with it, so the nets name it that way; a numbered pin is not.
      pins: shape.pins.map((p, i) => ({pin: i + 1, ...(def.pinLabels?.[i] ? {label: def.pinLabels[i]} : {}), at: hole(p)})),
      ...(shape.pins.length ? {} : {mountingHole: part.at}),
      ...(part.cornerMount ? {cornerMount: true as const} : {}),
      coveredHoles: shape.covered.map(hole),
      body: shape.body,
      ...(part.mounting === "bottom" ? {bottomHeader: true} : {}),
    });
  }

  return parts;
}
