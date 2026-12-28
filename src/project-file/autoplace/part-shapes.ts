import type {Rotation, SavedAdvancedComponent, SavedIc, SavedStandardComponent} from "../project-file";
import type {RequiredPart} from "../requirements";
import type {PlacedEntry} from "../part-plans";
import {partPins} from "../pin-positions";
import {getComponentBodyAcross, getComponentBodySize, getComponentDefinition, type ComponentDefinition} from "../../parts/component-definitions";
import {newFootprint, plannedDefinitionFor} from "../../parts/custom-parts";
import type {PartSide} from "../../parts/advanced-component-definitions";
import {turnedSide, type GridBox} from "../../parts/part-geometry";
import {GRID_PITCH_PX, HOLE_PITCH_MM} from "../grid";

// The ways a part to place can lie on the board, each a shape: where its pins are and how much of the
// board its body takes, from one hole (its anchor: a chip's or fixed-pin part's `at`, a two-lead
// part's `from`), so the auto-placer only moves shapes about. Every shape is worked out from the
// shared part geometry (partPins(), on a part placed at [0, 0]), so where the placer puts a pin is
// where the board, the nets and the checks find it. A two-lead part's body, which the checks don't
// box (it hangs between its leads), gets a box here from its real size: an axial part lies between its
// leads, a disc, can or LED stands over them.

export interface ShapePin {
  pin: number;
  dx: number;
  dy: number;
}

export interface PartShape {
  // The part's entry with its anchor at [0, 0], less its ref and identity: shifted to place it.
  entry: PlacedEntry;
  pins: ShapePin[];
  // Holes under its body that aren't its pins: nothing else may go in them.
  cells: {dx: number; dy: number}[];
  // The box its body takes, from the anchor, in holes: kept clear of other bodies.
  box: GridBox;
  // On the copper side (a surface-mount part): it meets only what's on that face.
  bottom: boolean;
  // A DIP needs space outside its two rows for jumper ends.
  dipRows?: "horizontal" | "vertical";
  // Which way its front faces (a definition's `front`: a jack's opening, a screw terminal's wire
  // openings), once turned.
  front?: PartSide;
  // How much less tidy this way is than the part's best (a lead spacing other than its usual one).
  penalty: number;
  // The two-lead part's lead spacing, and whether it lies along a row (else a column); absent for
  // other parts.
  span?: number;
  horizontal?: boolean;
}

// What the placer knows of a part to place: its shapes, and what it is.
export interface PartKindInfo {
  shapes: PartShape[];
  // A chip or module (six pins or more): kept a hole clear of with "normal" spacing.
  chip: boolean;
  // Two leads.
  twoLead: boolean;
  // Goes at the board's edge: a connector facing out (it has a front), or nearer it: any other
  // connector or a battery holder ("near").
  edge?: "front" | "near";
  // A capacitor (its ref's letters are C), for decoupling.
  capacitor: boolean;
  pinCount: number;
}

const ROTATIONS: Rotation[] = [0, 90, 180, 270];

// Two-lead parts' lead spacings in holes, the usual one first, with how much less tidy each other is.
type Spans = [span: number, penalty: number][];
const AXIAL_SPANS: Spans = [[4, 0], [3, 0.3]];
const DISC_SPANS: Spans = [[2, 0], [1, 0.3], [3, 0.6]];
const LED_SPANS: Spans = [[1, 0], [2, 0.8]];
const OTHER_SPANS: Spans = [[3, 0], [2, 0.3], [4, 0.3]];

const MM_PER_HOLE = HOLE_PITCH_MM;
// A quarter-watt resistor's body, laid flat: 2.5 mm across, so two of them fit side by side in
// neighbouring rows.
const AXIAL_HALF_ACROSS = 0.45;
// A little room round a round body (a can, an LED's flange), so two never quite touch.
const ROUND_MARGIN = 0.08;

function spansFor(def: ComponentDefinition): Spans {
  if (def.smd) return [];
  if (def.can) {
    const pitch = Math.max(1, Math.round(def.can.leadPitch / MM_PER_HOLE));
    return [[pitch, 0], [pitch + 1, 0.8]];
  }
  if (def.led) return LED_SPANS;
  if (def.bodyAcrossSize !== undefined) return DISC_SPANS;
  if (def.symbol === "resistor" || def.symbol === "diode" || def.symbol === "inductor") return AXIAL_SPANS;
  return OTHER_SPANS;
}

// How far a two-lead part's body reaches from the middle between its leads, along them and across
// them, in holes. A can or an LED's flange is round; a ceramic disc stands up, its face along its
// leads; an axial part lies flat between them.
function leadedReach(def: ComponentDefinition, span: number): {along: number; across: number} {
  if (def.can) {
    const radius = def.can.diameter / 2 / MM_PER_HOLE + ROUND_MARGIN;
    return {along: Math.max(radius, span / 2), across: radius};
  }
  if (def.led) {
    // The flange fills 96 of its icon's 100 units (component-definitions.ts).
    const radius = getComponentBodySize(def) * 0.96 / 2 / GRID_PITCH_PX + ROUND_MARGIN;
    return {along: Math.max(radius, span / 2), across: radius};
  }
  if (def.bodyAcrossSize !== undefined) {
    // A ceramic disc's face fills 92 of its icon's units along, its thickness 75 across.
    const along = getComponentBodySize(def) * 0.92 / 2 / GRID_PITCH_PX;
    const across = getComponentBodyAcross(def) * 0.75 / 2 / GRID_PITCH_PX;
    return {along: Math.max(along, span / 2), across};
  }
  return {along: span / 2, across: AXIAL_HALF_ACROSS};
}

const noParts = {placedIcs: [] as SavedIc[], placedStandardComponents: [] as SavedStandardComponent[], placedAdvancedComponents: [] as SavedAdvancedComponent[]};

// The holes whose middles are inside the box, but for the shape's own pins.
function cellsIn(box: GridBox, pins: ShapePin[]): {dx: number; dy: number}[] {
  const eps = 0.05;
  const pinAt = new Set(pins.map(p => `${p.dx},${p.dy}`));
  const cells: {dx: number; dy: number}[] = [];
  for (let dy = Math.ceil(box.top + eps); dy <= Math.floor(box.bottom - eps); dy++) {
    for (let dx = Math.ceil(box.left + eps); dx <= Math.floor(box.right - eps); dx++) {
      if (!pinAt.has(`${dx},${dy}`)) cells.push({dx, dy});
    }
  }
  return cells;
}

function twoLeadShapes(plan: Extract<RequiredPart, {kind: "standard-component"}>): PartShape[] {
  const def = getComponentDefinition(plan.definitionId);
  if (!def) return [];
  const extra = {...(plan.value ? {value: plan.value} : {}), ...(plan.color ? {color: plan.color} : {})};
  const shapes: PartShape[] = [];
  const dirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  if (def.smd) {
    // A surface-mount part's pads, and its body, from the shared geometry.
    for (const [ux, uy] of dirs) {
      const entry: SavedStandardComponent = {ref: "P0", definitionId: def.id, from: [0, 0], to: [ux, uy], ...extra};
      const placed = partPins({...noParts, placedStandardComponents: [entry]})[0];
      const pins = placed.pins.map(p => ({pin: p.pin, dx: p.at[0], dy: p.at[1]}));
      const box = placed.body ?? {left: Math.min(0, ux), top: Math.min(0, uy), right: Math.max(0, ux), bottom: Math.max(0, uy)};
      const span = Math.abs(ux) + Math.abs(uy);
      shapes.push({
        entry: {kind: "standard-component", entry}, pins, cells: cellsIn(box, pins), box, bottom: true, penalty: 0,
        span, horizontal: uy === 0,
      });
    }
    return shapes;
  }
  for (const [span, penalty] of spansFor(def)) {
    const {along, across} = leadedReach(def, span);
    for (const [ux, uy] of dirs) {
      const to: [number, number] = [ux * span, uy * span];
      const entry: SavedStandardComponent = {ref: "P0", definitionId: def.id, from: [0, 0], to, ...extra};
      const placed = partPins({...noParts, placedStandardComponents: [entry]})[0];
      const pins = placed.pins.map(p => ({pin: p.pin, dx: p.at[0], dy: p.at[1]}));
      const cx = to[0] / 2, cy = to[1] / 2;
      const ax = ux ? along : across, ay = ux ? across : along;
      const box = {left: cx - ax, top: cy - ay, right: cx + ax, bottom: cy + ay};
      shapes.push({
        entry: {kind: "standard-component", entry}, pins, cells: cellsIn(box, pins), box, bottom: false, penalty,
        span, horizontal: uy === 0,
      });
    }
  }
  return shapes;
}

function shapeOf(entry: PlacedEntry, front?: PartSide): PartShape | undefined {
  const lists = {...noParts};
  if (entry.kind === "ic") lists.placedIcs = [entry.entry];
  else if (entry.kind === "advanced-component") lists.placedAdvancedComponents = [entry.entry];
  else lists.placedStandardComponents = [entry.entry];
  const placed = partPins(lists)[0];
  if (!placed?.known || !placed.pins.length) return undefined;
  const pins = placed.pins.map(p => ({pin: p.pin, dx: p.at[0], dy: p.at[1]}));
  const box = placed.body ?? boxAround(pins);
  const cells = cellsIn(box, pins);
  for (const [dx, dy] of placed.coveredHoles) if (!cells.some(c => c.dx === dx && c.dy === dy)) cells.push({dx, dy});
  const shape: PartShape = {entry, pins, cells, box, bottom: false, ...(front ? {front} : {}), penalty: 0};
  if (placed.dip && entry.kind === "ic") shape.dipRows = entry.entry.rotation % 180 ? "horizontal" : "vertical";
  return shape;
}

function boxAround(pins: ShapePin[]): GridBox {
  const xs = pins.map(p => p.dx), ys = pins.map(p => p.dy);
  return {left: Math.min(...xs) - 0.32, top: Math.min(...ys) - 0.32, right: Math.max(...xs) + 0.32, bottom: Math.max(...ys) + 0.32};
}

// Every way the part `plan` can lie on the board, and what it is. Turned shapes whose pins land in
// the same holes as another's (a part symmetric under a half turn) are left out.
export function partKind(plan: RequiredPart, refPrefix: string): PartKindInfo {
  if (plan.kind === "standard-component") {
    const def = getComponentDefinition(plan.definitionId);
    const shapes = twoLeadShapes(plan);
    return {shapes, chip: false, twoLead: true, capacitor: refPrefix === "C" || def?.unit === "F", pinCount: 2};
  }
  if (plan.kind === "ic") {
    const shapes = ROTATIONS.flatMap(rotation => {
      const turned = rotation === 90 || rotation === 270;
      const entry: SavedIc = {
        ref: "U0", name: plan.name, widthPin: turned ? plan.heightPin : plan.widthPin, heightPin: turned ? plan.widthPin : plan.heightPin,
        rotation, pinDescription: {...plan.pinDescription}, at: [0, 0], ...(plan.category ? {category: plan.category} : {}),
        ...(plan.datasheet ? {datasheet: plan.datasheet} : {}),
      };
      return shapeOf({kind: "ic", entry}) ?? [];
    });
    return {shapes: distinct(shapes), chip: true, twoLead: false, capacitor: false, pinCount: plan.heightPin * 2};
  }
  const def = plannedDefinitionFor(plan);
  // An upright card slot or USB socket opens above the board.
  const front = plan.upright ? undefined : def?.front;
  const planned = [plan.rows ?? 1, plan.cols ?? 1];
  // A pin block turns by swapping its rows and columns. One line of pins keeps their numbers, so it can lie
  // either way (on a breadboard only along the rows, each pin on a strip of its own); a wider block's pins
  // would get others, so it stays as planned.
  const ways: [rotation: Rotation, rows: number, cols: number][] = !def?.gridSizable
    ? ROTATIONS.map(rotation => [rotation, planned[0], planned[1]])
    : [[0, planned[0], planned[1]], ...(Math.min(...planned) === 1 ? [[0, planned[1], planned[0]] as [Rotation, number, number]] : [])];
  const shapes = ways.flatMap(([rotation, rows, cols]) => {
    const entry: SavedAdvancedComponent = {
      ref: "X0", definitionId: plan.definitionId, at: [0, 0], rotation, rows, cols, ...newFootprint(plan),
      ...(plan.upright ? {upright: true} : {}),
      ...(plan.value ? {value: plan.value} : {}),
      ...(plan.pinDescription ? {pinDescription: {...plan.pinDescription}} : {}),
      ...(plan.custom ? {custom: structuredClone(plan.custom)} : {}),
    };
    return shapeOf({kind: "advanced-component", entry}, front ? turnedSide(front.side, rotation) : undefined) ?? [];
  });
  const pinCount = shapes[0]?.pins.length ?? 0;
  const connector = def?.category === "connectors" && def.connector !== "socket";
  const edge = front ? "front" as const : connector || def?.powerSource ? "near" as const : undefined;
  return {
    shapes: distinct(shapes), chip: pinCount >= 6, twoLead: false, capacitor: refPrefix === "C",
    ...(edge ? {edge} : {}), pinCount,
  };
}

// Shapes whose every pin lands where another's does, the same pin in the same hole, and whose body
// takes the same box, are one shape.
function distinct(shapes: PartShape[]): PartShape[] {
  const seen = new Set<string>();
  return shapes.filter(shape => {
    const key = JSON.stringify([shape.pins, shape.box, shape.front ?? ""]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// The part's entry with its anchor at `at`.
export function entryAt(shape: PartShape, at: [number, number]): PlacedEntry {
  const shift = (p: readonly number[]): [number, number] => [p[0] + at[0], p[1] + at[1]];
  const {entry} = shape;
  if (entry.kind === "standard-component") return {kind: entry.kind, entry: {...entry.entry, from: shift(entry.entry.from), to: shift(entry.entry.to)}};
  if (entry.kind === "ic") return {kind: entry.kind, entry: {...entry.entry, at: shift(entry.entry.at), pinDescription: {...entry.entry.pinDescription}}};
  return {kind: entry.kind, entry: {...structuredClone(entry.entry), at: shift(entry.entry.at)}};
}
