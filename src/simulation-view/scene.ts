import {
  advancedPartGeometry, boardSizePx, DEFAULT_WIRE_WIDTH, DIP_OVERHANG, type Point, type Rect, roundedWireLine, SOLDER_PATH_WIDTH, standardPartSpan,
} from "../board-render";
import {footprintCorrection} from "../parts/custom-parts";
import {getComponentDefinition} from "../parts/component-definitions";
import {SMD_PACKAGES} from "../parts/smd-packages";
import {GRID_PITCH_PX, gridToPx, HOLE_PITCH_MM} from "../project-file/grid";
import {layoutProject} from "../project-file/layouts";
import {placedEntries, type PlacedEntry} from "../project-file/part-plans";
import type {ProjectFile} from "../project-file/project-file";
import {SCHEMATIC_GRID_PX} from "../project-file/schematic/schematic-file";
import {symbolBounds} from "../project-file/schematic/schematic-symbols";
import {STRIP_WIDTH_PITCH} from "../project-file/stripboard-geometry";
import {conductorsOf, type SimConductor, type SimPlace, type SimulationCircuit, type SimulationSource} from "../simulation";
import {actionsOn, controlsOn, lampsOn, type SceneAction, type SceneControl, type SceneLamp, type SceneScreen, screensOn} from "./places";

// Where everything in a running circuit is on its picture, in the picture's own pixels (the board's
// drawing px, the schematic's sheet px): the metal its currents run through, its parts, and on them
// the lights, what moves and what can be worked. It's worked out once for a circuit, from its project
// and nothing else, using the board renderer's geometry, so it agrees with the picture under it.

/** A stretch of metal, as it's drawn. */
export interface SceneConductor extends Omit<SimConductor, "points" | "along"> {
  points: Point[];
  // How far along it each of its points is, and how far along its chain it starts, in px.
  lengths: number[];
  length: number;
  along: number;
  width: number;
  // It's on the board's copper side.
  under: boolean;
  box: Rect;
}

/** A part's body: a box of its own width and height round its middle, turned with it. */
export interface PartFrame {
  middle: Point;
  angle: number;
  width: number;
  height: number;
}

export interface ScenePart extends PartFrame {
  pins: Point[];
  // On the board's copper side.
  under: boolean;
  // On the footprint it had before its catalog entry was corrected, so it looks as it did then.
  uncorrected?: boolean;
}

export interface SimulationScene {
  source: SimulationSource;
  // The board's size; nothing for a schematic, whose sheet has no end.
  size?: {width: number; height: number};
  // How far apart its holes, or its sheet's points, are, and where one of them is.
  pitch: number;
  place(at: SimPlace): Point;
  conductors: SceneConductor[];
  // How many chains the conductors are in, and one conductor of each to read its current from.
  chains: (SceneConductor | undefined)[];
  // As the circuit lists them.
  parts: ScenePart[];
  lamps: SceneLamp[];
  screens: SceneScreen[];
  actions: SceneAction[];
  controls: SceneControl[];
}

export function simulationScene(project: ProjectFile, circuit: SimulationCircuit): SimulationScene {
  const {source} = circuit;
  const schematic = source === "schematic";
  const place = schematic ? ([x, y]: SimPlace): Point => ({x: x * SCHEMATIC_GRID_PX, y: y * SCHEMATIC_GRID_PX}) : ([col, row]: SimPlace): Point => ({x: gridToPx(col), y: gridToPx(row)});
  const layout = schematic ? project : layoutProject(project, source);
  const frames = schematic ? symbolFrames(project) : bodyFrames(layout);
  const parts = circuit.parts.map((part): ScenePart => {
    const pins = part.pins.map(pin => place(pin.at));
    return {...(frames.get(part.id) ?? frameRound(pins)), pins};
  });
  const conductors = conductorsOf(project, circuit).map(conductor => drawn(conductor, conductor.points.map(place), layout, schematic));
  const size = schematic ? undefined : boardSizePx(layout.board);
  return {
    source, ...(size ? {size} : {}), pitch: schematic ? SCHEMATIC_GRID_PX : GRID_PITCH_PX, place, conductors, chains: inChains(conductors), parts,
    lamps: parts.flatMap((frame, i) => lampsOn(circuit, i, frame, schematic)),
    screens: parts.flatMap((frame, i) => screensOn(circuit, i, frame, schematic)),
    actions: circuit.actions.map((action, i) => actionsOn(circuit, i, parts[action.part], schematic)),
    controls: circuit.controls.flatMap((control, i) => controlsOn(circuit, i, parts[control.part], schematic) ?? []),
  };
}

// --- The metal ---

function drawn(conductor: SimConductor, corners: Point[], layout: ProjectFile, schematic: boolean): SceneConductor {
  const {kind, wire} = conductor;
  const saved = wire === undefined || schematic ? undefined : layout.wires[wire];
  // A jumper's bends are drawn rounded.
  const points = kind === "wire" && !schematic ? roundedWireLine(corners) : corners;
  const lengths = [0];
  for (let i = 1; i < points.length; i++) lengths.push(lengths[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
  const xs = points.map(point => point.x), ys = points.map(point => point.y);
  const left = Math.min(...xs), top = Math.min(...ys);
  return {
    ...conductor, points, lengths, length: lengths[lengths.length - 1], along: 0,
    width: schematic ? 2 : kind === "solder" ? SOLDER_PATH_WIDTH : kind === "strip" ? stripWidth(layout) : kind === "wire" ? saved?.width ?? DEFAULT_WIRE_WIDTH : 4,
    under: !schematic && (kind === "solder" || kind === "strip" || saved?.side === "bottom"),
    box: {x: left, y: top, w: Math.max(...xs) - left, h: Math.max(...ys) - top},
  };
}

const stripWidth = (layout: ProjectFile) => (layout.board.type === "breadboard" ? 0.3 : STRIP_WIDTH_PITCH) * GRID_PITCH_PX;

// Stretches one after another, each starting where the one before it ends, as they're drawn: a wire's
// rounded bends are a little shorter than its corners.
function inChains(conductors: SceneConductor[]): (SceneConductor | undefined)[] {
  const chains: (SceneConductor | undefined)[] = [];
  const reached = new Map<number, number>();
  // The simulator lists a chain's stretches in their order along it.
  for (const conductor of conductors) {
    conductor.along = reached.get(conductor.chain) ?? 0;
    reached.set(conductor.chain, conductor.along + conductor.length);
    chains[conductor.chain] ??= conductor;
  }
  return chains;
}

// --- The parts ---

function bodyFrames(layout: ProjectFile): Map<string, Omit<ScenePart, "pins">> {
  const frames = new Map<string, Omit<ScenePart, "pins">>();
  for (const [id, placed] of placedEntries(layout)) {
    const frame = bodyFrame(placed);
    if (frame) frames.set(id, frame);
  }
  return frames;
}

function bodyFrame(placed: PlacedEntry): Omit<ScenePart, "pins"> | undefined {
  if (placed.kind === "standard-component") {
    const {entry} = placed;
    const definition = getComponentDefinition(entry.definitionId);
    if (!definition) return undefined;
    const from = {x: gridToPx(entry.from[0]), y: gridToPx(entry.from[1])}, to = {x: gridToPx(entry.to[0]), y: gridToPx(entry.to[1])};
    const {angle, bodySize, bodyAcross} = standardPartSpan(from, to, definition);
    const middle = {x: (from.x + to.x) / 2, y: (from.y + to.y) / 2};
    const smd = definition.smd ? SMD_PACKAGES[definition.smd] : undefined;
    const mm = GRID_PITCH_PX / HOLE_PITCH_MM;
    if (smd) return {middle, angle, width: smd.length * mm, height: smd.width * mm, under: true};
    // The artwork leaves a margin along the leads, and says itself how thick it is.
    return {middle, angle, width: bodySize * 0.92, height: bodyAcross * 2 * (definition.artworkHalfThickness ?? 46) / 100, under: false};
  }
  if (placed.kind === "ic") {
    const {at: [col, row], widthPin, heightPin} = placed.entry;
    const width = (widthPin - 1) * GRID_PITCH_PX, height = (heightPin - 1) * GRID_PITCH_PX;
    return {middle: {x: gridToPx(col) + width / 2, y: gridToPx(row) + height / 2}, angle: 0, width: width + DIP_OVERHANG, height: height + DIP_OVERHANG, under: false};
  }
  const geometry = advancedPartGeometry(placed.entry);
  if (!geometry) return undefined;
  const {bodyRect: {x, y, w, h}, iconAnchor, def} = geometry;
  const {rotation} = placed.entry;
  const turned = rotation === 90 || rotation === 270;
  return {
    middle: def.iconFillsBody ? iconAnchor : {x: x + w / 2, y: y + h / 2}, angle: rotation * Math.PI / 180,
    width: turned ? h : w, height: turned ? w : h, under: false, ...(footprintCorrection(placed.entry) ? {uncorrected: true} : {}),
  };
}

function symbolFrames({schematic}: ProjectFile): Map<string, Omit<ScenePart, "pins">> {
  const G = SCHEMATIC_GRID_PX;
  return new Map((schematic?.symbols ?? []).map(symbol => {
    const {x, y, w, h} = symbolBounds(symbol);
    return [symbol.id, {middle: {x: (x + w / 2) * G, y: (y + h / 2) * G}, angle: 0, width: w * G, height: h * G, under: false}];
  }));
}

// A part the picture doesn't know: a box round its pins.
function frameRound(pins: Point[]): Omit<ScenePart, "pins"> {
  if (!pins.length) return {middle: {x: 0, y: 0}, angle: 0, width: 0, height: 0, under: false};
  const xs = pins.map(pin => pin.x), ys = pins.map(pin => pin.y);
  const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys), bottom = Math.max(...ys);
  return {middle: {x: (left + right) / 2, y: (top + bottom) / 2}, angle: 0, width: right - left + 30, height: bottom - top + 30, under: false};
}

/** The point so far along a conductor, in px from its first end. */
export function pointAlong({points, lengths}: Pick<SceneConductor, "points" | "lengths">, distance: number): Point {
  let i = 1;
  while (i < points.length - 1 && lengths[i] < distance) i++;
  const [a, b] = [points[i - 1], points[i]];
  const share = (distance - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1);
  return {x: a.x + (b.x - a.x) * share, y: a.y + (b.y - a.y) * share};
}
