import type {Panel, SavedBoard, SavedPerfboard, StripDirection} from "./project-file";
import {GRID_PITCH_PX, type GridPos} from "./grid";
import {boardMarginPx} from "./board-size";

export const MAX_PANELS = 26;
export const MAX_BOARD_SIDE = 500;

export function panelAt(panels: readonly Panel[], [x, y]: GridPos) {
  return panels.find(p => x >= p.x && x < p.x + p.cols && y >= p.y && y < p.y + p.rows);
}

// A board as people see it named: "A · Timer", or "Board A" without a name.
export const panelTitle = (p: Panel) => p.name ? `${p.id} · ${p.name}` : `Board ${p.id}`;

export const localHole = (p: Panel, [x, y]: GridPos): GridPos => [x - p.x, y - p.y];
export const globalHole = (p: Panel, [x, y]: GridPos): GridPos => [x + p.x, y + p.y];

export function panelCuts(board: SavedBoard): GridPos[] {
  return board.panels?.flatMap(p => p.type === "stripboard" ? p.cuts.map(at => globalHole(p, at)) : [])
    ?? (board.type === "stripboard" ? board.cuts : []);
}

// The way the copper strips run on the board a hole is on; none on a perfboard or a breadboard. Several
// boards together are always of type "perfboard", so ask this about a hole, not `board.type`.
export function stripsAt(board: SavedBoard, at: GridPos): StripDirection | undefined {
  const on = board.panels ? panelAt(board.panels, at) : board;
  return on?.type === "stripboard" ? on.strips : undefined;
}

export function withPanelCuts(panels: Panel[], cuts: GridPos[]): Panel[] {
  return panels.map(p => p.type === "stripboard"
    ? {...p, cuts: cuts.filter(at => panelAt([p], at)).map(at => localHole(p, at))} : p);
}

// The board cut at these holes and no others: as it stands while it's being built.
export function withCuts(board: SavedBoard, cuts: GridPos[]): SavedBoard {
  if (board.panels) return {...board, panels: withPanelCuts(board.panels, cuts)};
  return board.type === "stripboard" ? {...board, cuts} : board;
}

// Validate the physical outlines too. Stock mounting borders can project several
// pitches beyond the last pad. Keep a little room for the edge labels.
export function assembly(panels: Panel[], space = 0): SavedPerfboard {
  if (panels.length < 2 || panels.length > MAX_PANELS) throw new Error("An assembly needs 2 to 26 boards.");
  const ids = new Set<string>();
  let cols = 0, rows = 0;
  for (const p of panels) {
    if (!/^[A-Z]$/.test(p.id) || ids.has(p.id)) throw new Error("Give each board a different letter from A to Z.");
    ids.add(p.id);
    if (![p.x, p.y, p.cols, p.rows].every(Number.isInteger) || p.x < 0 || p.y < 0 || p.cols < 1 || p.rows < 1)
      throw new Error("Use positive whole numbers for sizes and zero or more for X and Y.");
    cols = Math.max(cols, p.x + p.cols);
    rows = Math.max(rows, p.y + p.rows);
    if (cols > MAX_BOARD_SIDE || rows > MAX_BOARD_SIDE) throw new Error(`Keep all boards within ${MAX_BOARD_SIDE} × ${MAX_BOARD_SIDE} holes.`);
    const margin = boardMarginPx(p);
    for (const q of panels) {
      if (q === p) break;
      const other = boardMarginPx(q);
      const gapX = Math.max(q.x - p.x - p.cols, p.x - q.x - q.cols);
      const gapY = Math.max(q.y - p.y - p.rows, p.y - q.y - q.rows);
      if (gapX < 1 + (margin.x + other.x) / GRID_PITCH_PX && gapY < 1 + (margin.y + other.y) / GRID_PITCH_PX)
        throw new Error(`Boards ${p.id} and ${q.id} are too close. Leave space between their edges.`);
    }
  }
  return {type: "perfboard", cols, rows, panels, ...(space ? {offBoardSpace: space} : {})};
}

// For the placer and router, one byte per cell (0 in gaps) and a shared
// list of cell indices per unbroken strip. Cuts are fixed in assemblies.
export function panelGrid(panels: Panel[], cols: number, rows: number) {
  const boardAt = new Uint8Array(cols * rows);
  const runs: number[][] = [], cuts: number[] = [];
  panels.forEach((p, index) => {
    const vertical = p.type === "stripboard" && p.strips === "vertical";
    const cell = (x: number, y: number) => (y + p.y) * cols + x + p.x;
    const cut = new Set(p.type === "stripboard" ? p.cuts.map(([x, y]) => cell(x, y)) : []);
    for (let line = 0; line < (vertical ? p.cols : p.rows); line++) {
      let run: number[] = [];
      for (let i = 0; i < (vertical ? p.rows : p.cols); i++) {
        const h = vertical ? cell(line, i) : cell(i, line);
        boardAt[h] = index + 1;
        if (p.type === "perfboard") continue;
        if (cut.has(h)) {
          cuts.push(h);
          run = [];
        } else {
          if (!run.length) runs.push(run);
          run.push(h);
        }
      }
    }
  });
  return {boardAt, runs, cuts};
}
