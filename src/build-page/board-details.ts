import {boardOverhang, boardSizePx, type BoardView, partIcons, renderBoardSvg, renderSchematicSvg, schematicBounds, solderJoints} from "../board-render";
import {boardSizeMm} from "../project-file/board-size";
import {breadboardSummary} from "../project-file/breadboard";
import {buildSteps, describeBuildSteps} from "../project-file/build-order";
import {GRID_PITCH_PX} from "../project-file/grid";
import {breadboardProject, hasLayoutItems, initialLayout, layoutProject} from "../project-file/layouts";
import {computeNets, pinName} from "../project-file/nets";
import {billOfMaterials, groupPartList, partList} from "../project-file/part-list";
import {partPins} from "../project-file/pin-positions";
import type {ProjectFile} from "../project-file/project-file";
import {supplyRails} from "../project-file/rails";
import {hasSchematicItems, SCHEMATIC_GRID_PX} from "../project-file/schematic/schematic-file";
import {wireColorText, wireList, wireListNote, wireListSum, wireTotalLength} from "../project-file/wire-list";
import {isSolderPath} from "../project-file/wire-path";

// Grid steps of paper round a schematic's picture.
const SCHEMATIC_MARGIN = 2;

// The project's schematic as SVG, as on paper (the editor's light theme, its download), with its
// size; undefined without a drawing.
export function schematicSvg(project: ProjectFile): {svg: string; width: number; height: number} | undefined {
  const schematic = project.schematic;
  if (!schematic) return undefined;
  const bounds = schematicBounds(schematic);
  if (!bounds) return undefined;
  return {
    svg: renderSchematicSvg(schematic, {view: {theme: "light", pinNumbers: true}, margin: SCHEMATIC_MARGIN}),
    width: (bounds.w + 2 * SCHEMATIC_MARGIN) * SCHEMATIC_GRID_PX,
    height: (bounds.h + 2 * SCHEMATIC_MARGIN) * SCHEMATIC_GRID_PX,
  };
}

// What a post's page says and shows of its board, worked out once when it's published and kept with the
// post, so that showing the page costs next to nothing: its parts, wires, connections and build steps
// in words, and its pictures. All from the project file, by the same code the editor shows them with.

export interface BoardDetails {
  // The shape of this, so what was kept by an older Worker is worked out again (DETAILS_VERSION).
  version: number;
  hasSchematic: boolean;
  difficulty: string;
  paths: [number, number][][];
  // "Stripboard, 24 × 18 holes".
  board: string;
  // "61 × 46 mm".
  size?: string;
  counts: {parts: number; wires: number; solderPaths: number; joints: number; nets: number};
  parts: {name: string; kind?: string; value?: string; refs: string[]; icon?: string}[];
  // Where each part is on the picture from above, in % of it: x, y, width, height.
  boxes: Record<string, [number, number, number, number]>;
  wires: {name: string; what: string; color: string; swatch?: string; cut: string; strip?: string}[];
  wireNote?: string;
  nets: {name: string; rail?: "supply" | "ground" | "negative"; pins: string[]}[];
  steps: {title: string; note?: string; copperSide?: true; items: {name: string; what: string; where?: string; tip?: string}[]}[];
  // How many lines were left out of a list this long.
  more?: Partial<Record<"parts" | "wires" | "nets" | "steps", number>>;
}

export const DETAILS_VERSION = 3;

// A rough assembly estimate, not a measure of electrical safety or design quality.
export function difficultyOf(parts: number, joints: number, traces: number, bends: number, holes: number) {
  const score = parts + joints / 6 + traces / 2 + bends / 3 + Math.min(20, 100 * parts / Math.max(1, holes));
  return score < 36 ? "Beginner" : score < 94 ? "Intermediate" : "Advanced";
}

export function wirePaths(project: ProjectFile): BoardDetails["paths"] {
  const {width, height} = boardSizePx(project.board);
  const over = boardOverhang(project, TOP);
  return project.wires.map(wire => [wire.from, ...(wire.via ?? []), wire.to].map(([x, y]) => [
    Math.round(1000 * ((x + 0.5) * GRID_PITCH_PX + over.left) / (width + over.left + over.right)) / 10,
    Math.round(1000 * ((y + 0.5) * GRID_PITCH_PX + over.top) / (height + over.top + over.bottom)) / 10,
  ]));
}

// Enough for any real board: past them a page is only slower, so the rest is counted, not listed.
const MOST = {parts: 150, wires: 250, nets: 150, steps: 400};

const TYPE_NAMES = {perfboard: "Perfboard", stripboard: "Stripboard", breadboard: "Breadboard"} as const;
const mm = (length: number) => String(Math.round(length));

// Icons as the site can show them: the main site's own files, or a drawing in the address itself.
const iconAddress = (icon: string, siteUrl: string) => icon.startsWith("data:image/svg+xml") ? icon : new URL(icon.replace(/^(\.\.\/)+/, ""), siteUrl).href;

export function boardDetails(file: ProjectFile, siteUrl: string): BoardDetails {
  const project = layoutProject(file, initialLayout(file));
  const {board} = project;
  const rows = partList(project);
  const netlist = computeNets(project);
  const nets = netlist.nets.filter(net => net.pins.length > 1);
  const rails = supplyRails(project, netlist);
  const icons = partIcons(project);
  const wires = wireList(project);
  const groups = groupPartList(billOfMaterials(project));
  const jumpers = project.wires.filter(wire => !isSolderPath(wire)).length;
  const more: NonNullable<BoardDetails["more"]> = {};
  const some = <T>(list: T[], what: "parts" | "wires" | "nets"): T[] => {
    if (list.length > MOST[what]) more[what] = list.length - MOST[what];
    return list.slice(0, MOST[what]);
  };
  const joints = board.type === "breadboard" ? 0 : solderJoints(project).length;
  const bends = project.wires.reduce((sum, wire) => sum + (wire.via?.length ?? 0), 0);
  const size = board.type === "breadboard" ? undefined : boardSizeMm(board);

  return {
    version: DETAILS_VERSION,
    hasSchematic: hasSchematicItems(file.schematic),
    difficulty: difficultyOf(rows.length, joints, project.wires.length, bends, board.cols * board.rows),
    paths: wirePaths(project),
    board: board.type === "breadboard"
      ? `${TYPE_NAMES.breadboard}, ${breadboardSummary(board).name.toLowerCase()}`
      : `${TYPE_NAMES[board.type]}, ${board.cols} × ${board.rows} holes`,
    ...(size ? {size: `${mm(size.width)} × ${mm(size.height)} mm`} : {}),
    counts: {
      parts: rows.length, wires: jumpers, solderPaths: project.wires.length - jumpers,
      joints, nets: nets.length,
    },
    parts: some(groups, "parts").map(group => {
      const icon = group.hardwareIcon ?? icons.get(group.refs[0]);
      return {
        name: group.part, ...(group.type.length ? {kind: group.type.join(" › ")} : {}), ...(group.value ? {value: group.value} : {}),
        refs: group.refs, ...(icon ? {icon: iconAddress(icon, siteUrl)} : {}),
      };
    }),
    boxes: partBoxes(project),
    wires: some(wires, "wires").map(wire => ({
      name: wire.name, what: wire.what, color: wireColorText(wire), ...(wire.color ? {swatch: wire.color} : {}),
      cut: `${wire.length.asDrawn ? "at least " : ""}${wire.length.cut} mm`, ...(wire.stripText ? {strip: wire.stripText} : {}),
    })),
    ...(wires.length ? {wireNote: `${wires.length === 1 ? "1 piece" : `${wires.length} pieces`} of wire to cut, ${wireTotalLength(wireListSum(wires))} in all. ${wireListNote(wires, board)}`} : {}),
    nets: some(nets, "nets").map((net, index) => {
      const level = rails.get(net)?.level;
      return {
        name: net.name ?? `Net ${index + 1}`,
        ...(level ? {rail: level === "positive" ? "supply" as const : level} : {}),
        pins: net.pins.map(pinName),
      };
    }),
    steps: stepList(project, more),
    ...(Object.keys(more).length ? {more} : {}),
  };
}

function stepList(project: ProjectFile, more: NonNullable<BoardDetails["more"]>): BoardDetails["steps"] {
  const steps = buildSteps(project);
  const texts = describeBuildSteps(steps, project);
  const list: BoardDetails["steps"] = [];
  let lines = 0;
  for (const step of steps) {
    const items = step.items.flatMap(item => {
      const text = texts.get(item.key);
      if (!text || lines >= MOST.steps) {
        if (text) more.steps = (more.steps ?? 0) + 1;
        return [];
      }
      lines++;
      const where = [text.where, text.length].filter(Boolean).join("; ");
      return [{name: text.name, what: text.what, ...(where ? {where} : {}), ...(text.tip ? {tip: text.tip} : {})}];
    });
    if (items.length) list.push({title: step.title, ...(step.note ? {note: step.note} : {}), ...(step.copperSide ? {copperSide: true as const} : {}), items});
  }
  return list;
}

const TOP: BoardView = {partLabels: true, holeLabels: true};

// Room round a part's pins for its body, in holes: a ring round it needs no more than about where it is.
const AROUND = 0.7;

export function partBoxes(project: ProjectFile): BoardDetails["boxes"] {
  const {width, height} = boardSizePx(project.board);
  const over = boardOverhang(project, TOP);
  const across = width + over.left + over.right, down = height + over.top + over.bottom;
  const percent = (value: number) => Math.round(value * 1000) / 10;
  const boxes: BoardDetails["boxes"] = {};
  for (const part of partPins(project)) {
    const holes = [...part.pins.map(pin => pin.at), ...part.coveredHoles, ...(part.mountingHole ? [part.mountingHole] : [])];
    if (!holes.length) continue;
    const cols = holes.map(([col]) => col), rows = holes.map(([, row]) => row);
    // In holes from the grid's corner, where a hole's middle is half a hole in.
    const left = Math.min(...cols, part.body?.left ?? Infinity) + 0.5 - AROUND, right = Math.max(...cols, part.body?.right ?? -Infinity) + 0.5 + AROUND;
    const top = Math.min(...rows, part.body?.top ?? Infinity) + 0.5 - AROUND, bottom = Math.max(...rows, part.body?.bottom ?? -Infinity) + 0.5 + AROUND;
    boxes[part.ref] = [
      percent((left * GRID_PITCH_PX + over.left) / across), percent((top * GRID_PITCH_PX + over.top) / down),
      percent((right - left) * GRID_PITCH_PX / across), percent((bottom - top) * GRID_PITCH_PX / down),
    ];
  }
  return boxes;
}

export type PictureKind = "top" | "circuit" | "bottom" | "schematic" | "breadboard";

export interface BoardPicture {
  kind: PictureKind;
  svg: string;
  width: number;
  height: number;
}

// The board as the shared board's page shows it: from above, its circuit, from below, its schematic, and
// on the breadboard, whichever of them it has.
export function boardPictures(file: ProjectFile, icons: (icon: string) => string | undefined): BoardPicture[] {
  const draw = (kind: PictureKind, project: ProjectFile, view: BoardView): BoardPicture => {
    const {width, height} = boardSizePx(project.board);
    const over = boardOverhang(project, view);
    return {
      kind, svg: renderBoardSvg(project, {icons, view}),
      width: width + over.left + over.right, height: height + over.top + over.bottom,
    };
  };
  const onlyBreadboard = initialLayout(file) === "breadboard";
  const pictures: BoardPicture[] = onlyBreadboard ? [] : [
    draw("top", file, TOP),
    draw("circuit", file, {style: "circuit", ...TOP}),
    draw("bottom", file, {solderSide: true, holeLabels: true}),
  ];
  const schematic = schematicSvg(file);
  if (schematic) pictures.push({kind: "schematic", ...schematic});
  if (onlyBreadboard || (file.breadboard && hasLayoutItems(file.breadboard))) {
    const picture = draw("breadboard", file.board.type === "breadboard" ? file : breadboardProject(file), TOP);
    if (onlyBreadboard) pictures.unshift(picture);
    else pictures.push(picture);
  }
  return pictures;
}
