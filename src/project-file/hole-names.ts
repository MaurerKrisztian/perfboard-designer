import {GridPos} from "./grid";
import {panelAt, localHole} from "./panels";
import type {Panel, BoardType, SavedBoard, SavedHoleNames} from "./project-file";
import {breadboardColumnLabel, breadboardHoleName, breadboardRowLabel, BreadboardSetup} from "./breadboard";

// A hole's name as printed round a real board's edge, for people: "A1" for the top-left hole of a
// board named the usual way (rows lettered from A at the top, columns numbered from 1 at the left),
// or whatever the board's own `holeNames` say (a piece cut from a bigger board, lettered along the
// top and numbered up from the bottom: "A14"). Every name the editor, the view page and the PDF
// give a hole comes from here. Files count [col, row] from 0 instead, and so does the MCP server but on
// a breadboard, whose holes agents know by their names too (breadboard.ts's breadboardPlaceNamed() reads
// one back).

// What naming a hole needs: the board's size (a count from the far edge runs back from it) and its
// own names, if any; or a breadboard's setup, as a breadboard prints its holes' names
// (breadboard.ts: "a12", "top +3").
export type NamedBoard = Pick<SavedBoard, "cols" | "rows" | "holeNames"> & {type?: BoardType; panels?: Panel[]} & Partial<BreadboardSetup>;

const breadboardOf = ({type, size, arrangement, gap}: NamedBoard): BreadboardSetup | undefined =>
  type === "breadboard" && size ? {size, arrangement, gap} : undefined;

// The highest first label a board may give (9999, or "NTP" lettered): far past any real board's.
export const MAX_FIRST_LABEL = 9999;

// A label counted from 1 as letters: 1 is "A", 26 "Z", 27 "AA".
export function letters(n: number): string {
  let name = "";
  for (; n > 0; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + (n - 1) % 26) + name;
  return name;
}

// Letters read back as the label they are ("aa" is 27), else undefined.
export function lettersValue(text: string): number | undefined {
  const name = text.trim().toUpperCase();
  if (!/^[A-Z]{1,3}$/.test(name)) return undefined;
  let n = 0;
  for (const ch of name) n = n * 26 + ch.charCodeAt(0) - 64;
  return n;
}

// A label as the board prints it: letters or a number.
export function labelText(n: number, lettered: boolean): string {
  return lettered ? letters(n) : String(n);
}

// A label typed as the board prints it ("C", "14"), read as a label counted from 1, else undefined.
export function labelValue(text: string, lettered: boolean): number | undefined {
  const n = lettered ? lettersValue(text) : /^\s*\d+\s*$/.test(text) ? Number(text) : undefined;
  return n !== undefined && n >= 1 && n <= MAX_FIRST_LABEL ? n : undefined;
}

// Every field filled in: the board's own names, else the usual ones.
export function fullHoleNames(names: SavedHoleNames | undefined): Required<SavedHoleNames> {
  return {
    letters: names?.letters ?? "rows",
    colsFrom: names?.colsFrom ?? "left",
    rowsFrom: names?.rowsFrom ?? "top",
    firstCol: names?.firstCol ?? 1,
    firstRow: names?.firstRow ?? 1,
  };
}

// Only what differs from the usual names, as a file keeps it (undefined when nothing does), from
// anything: fields that aren't one of their values are left out. The reader, the editor and the
// MCP server keep a board's names by this one rule.
export function keptHoleNames(value: unknown): SavedHoleNames | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const entry = value as Record<string, unknown>;
  const first = (n: unknown) => typeof n === "number" && Number.isInteger(n) && n > 1 && n <= MAX_FIRST_LABEL ? n : undefined;
  const firstCol = first(entry.firstCol);
  const firstRow = first(entry.firstRow);
  const names: SavedHoleNames = {
    ...(entry.letters === "columns" ? {letters: "columns" as const} : {}),
    ...(entry.colsFrom === "right" ? {colsFrom: "right" as const} : {}),
    ...(entry.rowsFrom === "bottom" ? {rowsFrom: "bottom" as const} : {}),
    ...(firstCol ? {firstCol} : {}),
    ...(firstRow ? {firstRow} : {}),
  };
  return Object.keys(names).length ? names : undefined;
}

export function sameHoleNames(a: SavedHoleNames | undefined, b: SavedHoleNames | undefined): boolean {
  const [x, y] = [fullHoleNames(a), fullHoleNames(b)];
  return x.letters === y.letters && x.colsFrom === y.colsFrom && x.rowsFrom === y.rowsFrom
    && x.firstCol === y.firstCol && x.firstRow === y.firstRow;
}

// Column `col`'s label (counted from 0 at the left, as files do), as printed along the top: a
// breadboard's column's number.
export function columnLabel(board: NamedBoard, col: number): string {
  const breadboard = breadboardOf(board);
  if (breadboard) return breadboardColumnLabel(breadboard, col);
  const names = fullHoleNames(board.holeNames);
  const along = names.colsFrom === "right" ? board.cols - 1 - col : col;
  return labelText(names.firstCol + along, names.letters === "columns");
}

// Row `row`'s label (counted from 0 at the top), as printed down the side: a breadboard's row's
// letter, or its rail's sign.
export function rowLabel(board: NamedBoard, row: number): string {
  const breadboard = breadboardOf(board);
  if (breadboard) return breadboardRowLabel(breadboard, row);
  const names = fullHoleNames(board.holeNames);
  const along = names.rowsFrom === "bottom" ? board.rows - 1 - row : row;
  return labelText(names.firstRow + along, names.letters === "rows");
}

// A hole's name: its lettered line's label, then its numbered line's; a breadboard's as it prints it.
export function holeName(board: NamedBoard, [col, row]: GridPos): string {
  if (board.panels) {
    const p = panelAt(board.panels, [col, row]);
    return p ? p.id + ":" + holeName(p, localHole(p, [col, row])) : "Between boards";
  }
  const breadboard = breadboardOf(board);
  if (breadboard) return breadboardHoleName(breadboard, [col, row]);
  const column = columnLabel(board, col);
  const line = rowLabel(board, row);
  return board.holeNames?.letters === "columns" ? `${column}${line}` : `${line}${column}`;
}

// Inverse of holeName for agents. The board letter is stable when it moves,
// and rotating a board rotates its printing along with the component pins.
export function panelPlaceNamed(board: NamedBoard, name: string): GridPos | undefined {
  const match = /^([A-Z]):([A-Z]{1,3})([1-9]\d{0,4})$/.exec(name.trim().toUpperCase());
  const p = match && board.panels?.find(p => p.id === match[1]);
  if (!p || !match) return;
  const n = fullHoleNames(p.holeNames);
  const a = lettersValue(match[2]), b = Number(match[3]);
  if (a === undefined) return;
  const c = (n.letters === "columns" ? a : b) - n.firstCol;
  const r = (n.letters === "rows" ? a : b) - n.firstRow;
  if (c < 0 || c >= p.cols || r < 0 || r >= p.rows) return;
  return [p.x + (n.colsFrom === "left" ? c : p.cols - 1 - c), p.y + (n.rowsFrom === "top" ? r : p.rows - 1 - r)];
}
