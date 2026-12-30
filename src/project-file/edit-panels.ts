import {DEFAULT_APPEARANCES, type BoardAppearance} from "./board-appearance";
import {type GridPos} from "./grid";
import {assembly, globalHole, localHole, panelAt} from "./panels";
import {partPins} from "./pin-positions";
import {fileVersionFor, type Panel, type ProjectFile, type Rotation, type SavedHoleNames, type SavedPerfboard, type SavedStripboard, type SolderedBoardType, type StripDirection} from "./project-file";
import {edgeShift, isInWorkspace, isOffBoardPlace} from "./off-board";
import {cornerHole, cornerIndex} from "./mounting-holes";
import {fullHoleNames, keptHoleNames} from "./hole-names";
import {enclosuresOf, savedEnclosures, turnEnclosure} from "./enclosure";

export interface PanelEdit {
  action: "add" | "update" | "remove";
  id?: string;
  name?: string;
  x?: number;
  y?: number;
  cols?: number;
  rows?: number;
  type?: SolderedBoardType;
  strips?: StripDirection;
  appearance?: BoardAppearance;
  holeNames?: SavedHoleNames;
  rotate?: boolean;
}

// Only these fields belong to the physical board. Keep workspace options and
// assembly coordinates separate when converting to or from a single board.
export function physicalBoard(board: SavedPerfboard | SavedStripboard) {
  const {cols, rows, appearance, holeNames} = board;
  const common = {cols, rows, ...(appearance ? {appearance} : {}), ...(holeNames ? {holeNames} : {})};
  return board.type === "stripboard"
    ? {...common, type: board.type, strips: board.strips, cuts: board.cuts}
    : {...common, type: board.type};
}

export function asPanels({board}: ProjectFile): Panel[] {
  if (board.type === "breadboard") throw new Error("Switch to the soldered layout to arrange boards.");
  if (board.panels) return board.panels;
  return [{...physicalBoard(board), id: "A", x: 0, y: 0}];
}

const turn = (rotation: Rotation) => ((rotation + 90) % 360) as Rotation;

// A change is all or nothing. Coordinates in the gap are reserved for bends.
// Never silently discard a component, wire, cut or note on resize/removal.
export function editPanels(project: ProjectFile, edit: PanelEdit): ProjectFile {
  const before = asPanels(project);
  const adding = edit.action === "add";
  const id = edit.id ?? Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ").find(c => !before.some(p => p.id === c));
  const old = before.find(p => p.id === id);
  if (!id || (adding && old)) throw new Error("Choose an unused board letter from A to Z.");
  if (!adding && !old) throw new Error(`No board ${id}. Choose ${before.map(p => p.id).join(", ")}.`);
  if (!adding && !project.board.panels) throw new Error("Use the single board settings or add a second board first.");
  const turning = !!old && !!edit.rotate;
  if (turning && (edit.cols !== undefined || edit.rows !== undefined)) throw new Error("Rotate and resize in separate steps.");
  const type = edit.type ?? old?.type ?? "perfboard";
  const cols = turning ? old.rows : edit.cols ?? old?.cols ?? before[0].cols;
  const rows = turning ? old.cols : edit.rows ?? old?.rows ?? before[0].rows;
  const name = (edit.name ?? old?.name)?.trim();
  if (name && name.length > 32) throw new Error("Use a board name of up to 32 characters.");
  const x = edit.x ?? old?.x ?? project.board.cols + 8;
  const y = edit.y ?? old?.y ?? 0;
  const appearance = edit.appearance ?? (old?.type === type ? old.appearance : undefined) ?? DEFAULT_APPEARANCES[type];
  const labels = edit.holeNames ? keptHoleNames(edit.holeNames) : old?.holeNames;
  const names = fullHoleNames(labels);
  const holeNames = turning ? keptHoleNames({
    letters: names.letters === "rows" ? "columns" : "rows",
    rowsFrom: names.colsFrom === "left" ? "top" : "bottom",
    colsFrom: names.rowsFrom === "top" ? "right" : "left",
    firstCol: names.firstRow, firstRow: names.firstCol,
  }) : labels;
  const base = {id, x, y, cols, rows, appearance, ...(name ? {name} : {}), ...(holeNames ? {holeNames} : {})};
  const rotate = ([c, r]: GridPos): GridPos => turning ? [old.rows - 1 - r, c] : [c, r];
  const cuts = old?.type === "stripboard" ? old.cuts.map(rotate) : [];
  if (cuts.length && (type !== "stripboard" || edit.action === "remove" || cuts.some(([c, r]) => c >= cols || r >= rows)))
    throw new Error(`Mend the affected cuts on ${id} first.`);
  const horizontal = old?.type !== "stripboard" || old.strips === "horizontal";
  const next: Panel = type === "perfboard" ? {...base, type} : {...base, type, cuts,
    strips: edit.strips ?? (horizontal !== turning ? "horizontal" : "vertical")};
  const panels = adding ? [...before, next] : before.flatMap(p => p !== old ? [p] : edit.action === "remove" ? [] : [next]);
  const space = project.board.offBoardSpace;
  function remaining(p: Panel) {
    return {...physicalBoard(p), ...(space ? {offBoardSpace: space} : {})};
  }
  const board = panels.length === 1 ? remaining(panels[0]) : assembly(panels, space);
  if (panels.length === 1) panels[0] = {...panels[0], x: 0, y: 0};
  const owner = (at: GridPos) => panelAt(before, at);
  const moves = (at: GridPos) => turning && owner(at) === old;
  // An off-board component can straddle the extension of a board edge.
  // Move it as a unit and give attached wires and build steps the same shift.
  const shifts = new Map<string, GridPos>();
  const destinations = new Map<string, string>();
  const original = space ? partPins(project) : [];
  for (const part of original) {
    if (part.cornerMount) continue;
    const pins = part.mountingHole ? [part.mountingHole] : part.pins.map(pin => pin.at);
    if (!pins.length || !pins.every(at => isOffBoardPlace(project.board, at))) continue;
    const shift = edgeShift(project.board, board, pins);
    for (const at of pins) {
      const previous = shifts.get(String(at));
      if (previous && String(previous) !== String(shift))
        throw new Error("That change would separate connected off-board pins.");
      shifts.set(String(at), shift);
    }
  }
  const moveOutside = (at: GridPos): GridPos => {
    const shift = shifts.get(String(at)) ?? edgeShift(project.board, board, [at]);
    const result: GridPos = [at[0] + shift[0], at[1] + shift[1]];
    if (!isOffBoardPlace(board, result)) throw new Error("Move the off-board part or wire closer to the board first.");
    const prior = destinations.get(String(result));
    if (prior && prior !== String(at)) throw new Error("That change would join separate off-board connections.");
    destinations.set(String(result), String(at));
    return result;
  };
  const move = (at: GridPos): GridPos => {
    const p = owner(at);
    if (!p) return moveOutside(at);
    const target = panels.find(q => q.id === p.id);
    if (!target) throw new Error(`Board ${p.id} still has parts, notes or wires. Move or remove them first.`);
    const local = localHole(p, at);
    const result = globalHole(target, p === old ? rotate(local) : local);
    if (!panelAt([target], result)) throw new Error(`That size would leave something outside board ${p.id}.`);
    return result;
  };
  const moveCorner = (at: GridPos): GridPos => {
    const source = before.find(p => cornerHole(p, localHole(p, at)));
    const target = panels.find(p => p.id === source?.id);
    if (!source || !target || !target.appearance?.mounting) throw new Error("Move or remove the corner spacers first.");
    const [x, y] = localHole(source, at);
    const [right, bottom] = turning && source === old ? [!y, !!x] : [!!x, !!y];
    return globalHole(target, [right ? cornerIndex(target.cols) : 0, bottom ? cornerIndex(target.rows) : 0]);
  };
  const moveBend = (at: GridPos, from: GridPos, to: GridPos) => {
    // A passing board cannot pick up a bend on an unrelated jumper.
    const p = owner(at);
    if (p && (p === owner(from) || p === owner(to))) return move(at);
    const [dx, dy] = edgeShift(project.board, board, [at]);
    const bend: GridPos = [at[0] + dx, at[1] + dy];
    if (!isInWorkspace(board, bend)) throw new Error("Move the wire bend closer to the boards first.");
    return bend;
  };
  const draft: ProjectFile = {...project, board,
    pads: project.pads.map(p => ({...p, at: move(p.at)})),
    wires: project.wires.map(w => ({...w, from: move(w.from), to: move(w.to),
      ...(w.via ? {via: w.via.map(at => moveBend(at, w.from, w.to))} : {})})),
    placedStandardComponents: project.placedStandardComponents.map(p => ({...p, from: move(p.from), to: move(p.to)})),
    placedAdvancedComponents: project.placedAdvancedComponents.map(p => ({
      ...p, at: p.cornerMount ? moveCorner(p.at) : move(p.at), rotation: moves(p.at) ? turn(p.rotation) : p.rotation,
    })),
    placedIcs: project.placedIcs.map(p => {
      const at = move(p.at);
      if (!moves(p.at)) return {...p, at};
      at[0] -= p.heightPin - 1;
      return {...p, at, widthPin: p.heightPin, heightPin: p.widthPin, rotation: turn(p.rotation)};
    }),
  };
  if (project.enclosure || project.enclosures) {
    const designs = {...enclosuresOf(project)};
    if (edit.action === "remove") delete designs[id];
    const design = designs[id];
    if (turning && design) designs[id] = turnEnclosure(design);
    // The last board loses its letter, even when A was the one removed.
    const saved = savedEnclosures(board, panels.length === 1 ? {A: designs[panels[0].id]} : designs);
    delete draft.enclosure;
    delete draft.enclosures;
    Object.assign(draft, saved);
  }
  // A lead or pin off the board must still meet its wire after the outer
  // edge moves. Refuse changes that would stretch a part or strand a pin.
  if (space) {
    for (const [i, part] of partPins(draft).entries()) {
      if (part.pins.some((pin, j) => String(pin.at) !== String(move(original[i].pins[j].at))))
        throw new Error(`Move ${part.ref} clear of the board edge first.`);
    }
  }
  if (project.build) {
    draft.build = structuredClone(project.build);
    for (const step of draft.build.steps) for (const item of step.items) {
      if ("wire" in item) item.wire = [move(item.wire[0]), move(item.wire[1])];
      if ("cut" in item) item.cut = move(item.cut);
    }
  }
  const problem = panelProblem(draft);
  if (problem) throw new Error(problem);
  draft.version = fileVersionFor(draft);
  return draft;
}

// Shared by the reader and programmatic edits. Gaps are not off-board space.
export function panelProblem(project: ProjectFile): string | undefined {
  const b = project.board;
  const panels = asPanels(project);
  const where = (at: GridPos) => panelAt(panels, at)?.id ??
    (isInWorkspace(b, at) && (at[0] < 0 || at[0] >= b.cols || at[1] < 0 || at[1] >= b.rows) ? "off" : undefined);
  for (const part of partPins(project)) {
    const points = part.pins.map(pin => pin.at);
    if (part.mountingHole) points.push(part.mountingHole);
    if (part.cornerMount) continue;
    if (points.length && (!where(points[0]) || points.some(at => where(at) !== where(points[0]))))
      return `Keep all pins of ${part.ref} on one board. Use a jumper between boards.`;
  }
  for (const p of project.placedAdvancedComponents) {
    if (p.cornerMount ? !cornerHole(b, p.at) : !where(p.at)) return `Move ${p.ref} to a valid hole first.`;
  }
  for (const p of project.pads) if (!panelAt(panels, p.at)) return "Notes need a board hole.";
  for (const w of project.wires) {
    const start = where(w.from);
    if (!start || !where(w.to)) return "End each jumper on a board hole or an off-board lead.";
    if (w.kind === "solder" && (start === "off" || [w.to, ...w.via ?? []].some(at => where(at) !== start)))
      return "Solder stays on one board. Use a jumper between boards.";
  }
}
