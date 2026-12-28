import {askConfirm} from "../ask-dialog";
import {DotState} from "../../state/DotState";
import {GridConfig} from "../../state/GridConfig";
import {PartState} from "../../state/PartState";
import {IDot} from "../../interfaces/dot.interface";
import {redrawCanvas} from "../draw-canvas";
import {Canvas} from "../../state/Canvas";
import {applyCanvasResolution} from "../canvas-sizing";
import {fitToScreen} from "../zoom";
import {ViewState} from "../../state/ViewState";
import {dotPositionKey} from "../dot-lookup";
import {layoutFromEntries, replaceLayout} from "../layouts";
import {GridPos, holesAlong, toGridPos} from "../../project-file/grid";
import {MAX_OFF_BOARD_SPACE, resizedPlaces} from "../../project-file/off-board";
import {boardSnapshot} from "./save-project";
import {BoardState} from "../../state/BoardState";
import {reportUsage} from "../analytics";
import {breadboardHole, BreadboardSetup} from "../../project-file/breadboard";

// The board's size in holes, as the Board section shows it.
export function boardSize(): {cols: number; rows: number} {
  return {cols: holesAlong(Canvas.gridWidth), rows: holesAlong(Canvas.gridHeight)};
}

// A fresh grid's dots: the board's holes and, `space` holes' worth round them, the places for
// parts off the board (IDot.offBoard). Dots found in `keep` (by position) are reused as-is rather
// than recreated, a hole only as a hole and a place off the board only as one, so their color and
// note survive, and so do the wires and parts anchored to them. On a breadboard of `breadboard`'s
// size, the places it has no hole are marked so (IDot.noHole).
export function makeDotGrid(cols: number, rows: number, keep?: Map<string, IDot>, space = 0, breadboard?: BreadboardSetup): IDot[] {
  const width = cols * GridConfig.dotSpace;
  const height = rows * GridConfig.dotSpace;
  const dots: IDot[] = [];
  for (let x = GridConfig.dotSpace / 2; x < width; x += GridConfig.dotSpace) {
    for (let y = GridConfig.dotSpace / 2; y < height; y += GridConfig.dotSpace) {
      const kept = keep?.get(dotPositionKey(x, y));
      const noHole = breadboard !== undefined && !breadboardHole(breadboard, toGridPos({x, y}));
      if (kept && !kept.offBoard && !!kept.noHole === noHole) dots.push(kept);
      else dots.push({x, y, description: null, ...(noHole ? {noHole: true} : {})});
    }
  }
  const reach = space * GridConfig.dotSpace;
  for (let x = GridConfig.dotSpace / 2 - reach; x < width + reach; x += GridConfig.dotSpace) {
    for (let y = GridConfig.dotSpace / 2 - reach; y < height + reach; y += GridConfig.dotSpace) {
      if (x > 0 && x < width && y > 0 && y < height) continue;
      const kept = keep?.get(dotPositionKey(x, y));
      dots.push(kept?.offBoard ? kept : {x, y, description: null, offBoard: true});
    }
  }
  return dots;
}

// Lays out a fresh grid for the board being edited (makeDotGrid), at its size.
export function createDotGrid(horizontalDotNumbers: number, verticalDotNumbers: number, keep?: Map<string, IDot>, space = 0) {
  Canvas.gridWidth = horizontalDotNumbers * GridConfig.dotSpace;
  Canvas.gridHeight = verticalDotNumbers * GridConfig.dotSpace;
  BoardState.offBoardSpace = space;
  applyCanvasResolution(ViewState.zoom);
  DotState.dots = makeDotGrid(horizontalDotNumbers, verticalDotNumbers, keep, space, BoardState.isBreadboard ? BoardState.breadboard : undefined);
}

const plus = ([col, row]: GridPos, [dc, dr]: GridPos): GridPos => [col + dc, row + dr];

// Resizes the board, or the space round it for parts off it (`space`, in holes), keeping every
// hole, wire and part that still fits: what's off the board keeps its distance from the edges it's
// past (resizedPlaces() in src/project-file/off-board.ts, which the MCP server's set_board follows
// too). Whatever falls off the new board (or out of the new space) is removed, after asking.
// Resolves false if the size isn't one or the user cancelled.
export async function resizeBoard(cols: number, rows: number, space = BoardState.offBoardSpace): Promise<boolean> {
  if (!(cols > 0 && rows > 0 && space >= 0)) return false;
  space = Math.min(Math.round(space), MAX_OFF_BOARD_SPACE);
  const old = boardSize();
  if (BoardState.setup.panels && (cols !== old.cols || rows !== old.rows)) return false;
  const oldSpace = BoardState.offBoardSpace;
  if (cols === old.cols && rows === old.rows && space === oldSpace) return true;
  const project = boardSnapshot();
  // The file lists the wires in LineState's order, and every part by its ref.
  const places = resizedPlaces(project, cols, rows, space);
  const droppedWires = places.wires.filter(route => !route).length;
  const droppedParts = PartState.parts.length - places.parts.size;
  if (droppedWires + droppedParts > 0) {
    const what = [
      droppedWires ? `${droppedWires} wire${droppedWires === 1 ? "" : "s"}` : "",
      droppedParts ? `${droppedParts} part${droppedParts === 1 ? "" : "s"}` : "",
    ].filter(Boolean).join(" and ");
    const resized = cols !== old.cols || rows !== old.rows;
    const question = resized
      ? {title: "Resize the board?", message: `Resizing will remove ${what} that no longer fit on the board. Undo restores them.`, action: "Resize"}
      : space
        ? {title: "Shrink the space round the board?", message: `This will remove ${what} that no longer fit in the space round the board. Undo restores them.`, action: "Shrink"}
        : {title: "Remove the off-board parts?", message: `Turning off the space round the board will remove ${what} off the board. Undo restores them.`, action: "Remove"};
    if (!await askConfirm(question.title, question.message, question.action, true)) return false;
  }

  // Rebuild on an independent grid so earlier edits keep their original anchors.
  const board = {...project.board, cols, rows, offBoardSpace: space};
  const inside = ([col, row]: GridPos) => col < cols && row < rows;
  if (board.type === "stripboard") board.cuts = board.cuts.filter(inside);
  const moved = <T extends {ref: string; at: GridPos}>(entries: T[]) => entries.flatMap(entry => {
    const shift = places.parts.get(entry.ref);
    return shift ? [{...entry, at: plus(entry.at, shift)}] : [];
  });
  const layout = layoutFromEntries({
    board, pads: project.pads.filter(pad => inside(pad.at)),
    placedIcs: moved(project.placedIcs),
    placedAdvancedComponents: moved(project.placedAdvancedComponents),
    placedStandardComponents: project.placedStandardComponents.flatMap(entry => {
      const shift = places.parts.get(entry.ref);
      return shift ? [{...entry, from: plus(entry.from, shift), to: plus(entry.to, shift)}] : [];
    }),
    wires: project.wires.flatMap((wire, i) => {
      const route = places.wires[i];
      return route ? [{...wire, from: route[0], to: route[route.length - 1], via: route.slice(1, -1)}] : [];
    }),
  });
  // Cuts on a board temporarily shown as perfboard are absent from its file.
  // Keep them and the last strip direction if it is switched back to stripboard.
  layout.setup = BoardState.setup;
  if (board.type === "perfboard") {
    const cuts = new Set(DotState.dots.filter(dot => dot.cut).map(dot => dotPositionKey(dot.x, dot.y)));
    for (const dot of layout.dots) if (!dot.offBoard && cuts.has(dotPositionKey(dot.x, dot.y))) dot.cut = true;
  }
  replaceLayout(layout);
  redrawCanvas();
  fitToScreen(true);
  if ((space > 0) !== (oldSpace > 0)) reportUsage({name: "off_board_space", off_board: space > 0 ? "on" : "off"});
  return true;
}

// The Board section's Off-board parts: the space round the board for parts off it, in holes (0 for
// none), the board's size as it is.
export function setOffBoardSpace(space: number): Promise<boolean> {
  const {cols, rows} = boardSize();
  return resizeBoard(cols, rows, space);
}
