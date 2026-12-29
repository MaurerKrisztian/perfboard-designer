// The displays' glass: where on its part a display's dots are, and what they look like. Its 3D model is made
// to it (src/viewer-3d/parts/display-module.ts, which the flat board's picture is drawn from too), and what
// it shows in a running circuit is drawn by it, everywhere. In mm.

export interface ScreenLook {
  // The glass's left and top edge, from the middle of the part's board, and its size.
  left: number;
  top: number;
  width: number;
  height: number;
  // Its first dot, from the glass's corner, how far apart they are and how big one is.
  first: readonly [number, number];
  step: number;
  size: number;
  // A character display's dots are in blocks of so many, so far apart, a shade lighter than the glass.
  block?: {columns: number; rows: number; across: number; down: number; color: string};
  glass: string;
  // Its dots' colours: from which row on, and which.
  dots: readonly {from: number; color: string}[];
  // Lit from behind: what's left of its glass's, its blocks' and its dots' colour without.
  unlit?: {glass: string; block: string; dots: string};
}

// A 0.96" one in two colours: its upper quarter is yellow.
const OLED: ScreenLook = {
  left: -10.9, top: -5.8, width: 21.8, height: 11, first: [0, 0.05], step: 21.8 / 128, size: 0.15,
  glass: "#030406", dots: [{from: 0, color: "#f3c63a"}, {from: 16, color: "#5fd0f5"}],
};

const CHARACTERS: ScreenLook = {
  left: -32.25, top: -6.2, width: 64.5, height: 14.4, first: [4.3, 1.35], step: 0.62, size: 0.55,
  block: {columns: 5, rows: 8, across: 3.52, down: 6.1, color: "#2349d6"},
  glass: "#1737b8", dots: [{from: 0, color: "#f2f6ff"}], unlit: {glass: "#0d1634", block: "#101b40", dots: "#33426f"},
};

/** By the part's id in the catalog. */
export const SCREENS: Readonly<Record<string, ScreenLook>> = {
  "oled-ssd1306-i2c": OLED, "oled-ssd1306-spi": OLED, "lcd-1602": CHARACTERS,
};

/** Where a dot's corner is, from the glass's. */
export function dotAt({first: [x, y], step, block}: ScreenLook, column: number, row: number): [number, number] {
  if (!block) return [x + column * step, y + row * step];
  const {columns, rows, across, down} = block;
  return [x + Math.floor(column / columns) * across + column % columns * step, y + Math.floor(row / rows) * down + row % rows * step];
}

/** The block round a character, in the same measure: its corner and its size. */
export function blockAt(look: ScreenLook, column: number, row: number): [number, number, number, number] {
  const {columns, rows} = look.block ?? {columns: 1, rows: 1};
  const [x, y] = dotAt(look, column * columns, row * rows), edge = look.step * 0.15;
  return [x - edge, y - edge, columns * look.step + edge, rows * look.step + edge];
}
