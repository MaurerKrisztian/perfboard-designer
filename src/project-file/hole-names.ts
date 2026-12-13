import {GridPos} from "./grid";
import type {BoardType, SavedBoard, SavedHoleNames} from "./project-file";
import {breadboardHole, breadboardHoleName, BreadboardSize} from "./breadboard";

// A hole's name as printed round a real board's edge, for people: "A1" for the top-left hole of a
// board named the usual way (rows lettered from A at the top, columns numbered from 1 at the left),
// or whatever the board's own `holeNames` say (a piece cut from a bigger board, lettered along the
// top and numbered up from the bottom: "A14"). Every name the editor, the view page and the PDF
// give a hole comes from here. Files and the MCP server count [col, row] from 0 instead.

// What naming a hole needs: the board's size (a count from the far edge runs back from it) and its
// own names, if any; or a breadboard's size, as a breadboard prints its holes' names
// (breadboard.ts: "a12", "top +3").
export type NamedBoard = Pick<SavedBoard, "cols" | "rows" | "holeNames"> & {type?: BoardType; size?: BreadboardSize};

const breadboardOf = (board: NamedBoard): BreadboardSize | undefined => board.type === "breadboard" ? board.size : undefined;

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

// Column `col`'s label (counted from 0 at the left, as files do), as printed along the top. A
// breadboard's numbered columns are its grid's, its margins unnumbered.
export function columnLabel(board: NamedBoard, col: number): string {
  const size = breadboardOf(board);
  if (size) return col >= 1 && col < board.cols - 1 ? String(col) : "";
  const names = fullHoleNames(board.holeNames);
  const along = names.colsFrom === "right" ? board.cols - 1 - col : col;
  return labelText(names.firstCol + along, names.letters === "columns");
}

// Row `row`'s label (counted from 0 at the top), as printed down the side: a breadboard's row's
// letter, or its rail's sign.
export function rowLabel(board: NamedBoard, row: number): string {
  const size = breadboardOf(board);
  if (size) {
    const hole = breadboardHole(size, [1, row]) ?? breadboardHole(size, [2, row]);
    return !hole ? "" : hole.kind === "strip" ? hole.letter : hole.rail.sign === "+" ? "+" : "−";
  }
  const names = fullHoleNames(board.holeNames);
  const along = names.rowsFrom === "bottom" ? board.rows - 1 - row : row;
  return labelText(names.firstRow + along, names.letters === "rows");
}

// A hole's name: its lettered line's label, then its numbered line's; a breadboard's as it prints it.
export function holeName(board: NamedBoard, [col, row]: GridPos): string {
  const size = breadboardOf(board);
  if (size) return breadboardHoleName(size, [col, row]);
  const column = columnLabel(board, col);
  const line = rowLabel(board, row);
  return board.holeNames?.letters === "columns" ? `${column}${line}` : `${line}${column}`;
}
