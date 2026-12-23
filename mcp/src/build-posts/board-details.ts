import {
  billOfMaterials, boardOverhang, boardSizeMm, boardSizePx, type BoardView, breadboardProject, breadboardShape, buildSteps, computeNets, describeBuildSteps,
  GRID_PITCH_PX, groupPartList, hasLayoutItems, initialLayout, isSolderPath, layoutProject, partIcons, partList, partPins, pinName,
  type ProjectFile, renderBoardSvg, solderJoints, supplyRails, wireColorText, wireList, wireListNote, wireListSum, wireTotalLength,
} from "../editor";
import {schematicSvg} from "../board-image";

// What a post's page says and shows of its board, worked out once when it's published and kept with the
// post, so that showing the page costs next to nothing: its parts, wires, connections and build steps
// in words, and its pictures. All from the project file, by the same code the editor shows them with.

export interface BoardDetails {
  // The shape of this, so what was kept by an older Worker is worked out again (DETAILS_VERSION).
  version: number;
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

export const DETAILS_VERSION = 1;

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
  const size = board.type === "breadboard" ? undefined : boardSizeMm(board);

  return {
    version: DETAILS_VERSION,
    board: board.type === "breadboard"
      ? `${TYPE_NAMES.breadboard}, ${breadboardShape(board.size).name.toLowerCase()}`
      : `${TYPE_NAMES[board.type]}, ${board.cols} × ${board.rows} holes`,
    ...(size ? {size: `${mm(size.width)} × ${mm(size.height)} mm`} : {}),
    counts: {
      parts: rows.length, wires: jumpers, solderPaths: project.wires.length - jumpers,
      joints: board.type === "breadboard" ? 0 : solderJoints(project).length, nets: nets.length,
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

function partBoxes(project: ProjectFile): BoardDetails["boxes"] {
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
export function boardPictures(file: ProjectFile): BoardPicture[] {
  const draw = (kind: PictureKind, project: ProjectFile, view: BoardView): BoardPicture => {
    const {width, height} = boardSizePx(project.board);
    const over = boardOverhang(project, view);
    return {
      kind, svg: renderBoardSvg(project, {icons: icon => COMPONENT_ICONS[icon], view}),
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
