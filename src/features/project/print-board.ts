import {renderBoardSvg} from "../../board-render";
import type {BoardView, SvgIcons} from "../../board-render";
import {boardSizeMm} from "../../project-file/board-size";
import type {ProjectFile} from "../../project-file/project-file";

// The board's pictures for paper (project-document.ts): drawn by the board renderer as SVG, either
// scaled to fit the page or at true size, 2.54 mm a hole, with a 50 mm bar to check the printer
// kept the scale. A print dialog that shrinks the page can't be told not to from here, so what the
// bar measured on paper can be given (printScale()), and everything drawn 1:1 is made that much bigger.

export const CHECK_BAR_MM = 50;
// The bar lengths taken as a measurement (mm): anything further off is a slip, not a printer.
export const CHECK_BAR_RANGE = {min: 40, max: 60};

// How much bigger to draw 1:1 things for a printer that printed the uncorrected bar this long.
export function printScale(measured: number): number {
  const {min, max} = CHECK_BAR_RANGE;
  return measured >= min && measured <= max ? CHECK_BAR_MM / measured : 1;
}

export const TOP_VIEW: BoardView = {partLabels: true, holeLabels: true};
export const SOLDER_VIEW: BoardView = {solderSide: true, holeLabels: true};
// The circuit view: every net in a colour of its own and the parts as schematic symbols.
export const CIRCUIT_VIEW: BoardView = {style: "circuit", partLabels: true, holeLabels: true};

// For people: to 0.1 mm. For the page itself, exact, so a big board doesn't drift off size.
export const mm = (value: number) => `${Math.round(value * 10) / 10}`;
const exactMm = (value: number) => `${Number(value.toFixed(3))}mm`;

// The colours a board's pictures are printed in: as the board looks, or for a black and white
// printer (the renderer's ink.ts), where a dark board comes out a grey block that hides its wires.
export type PrintInk = "color" | "mono";
const inked = (view: BoardView, ink: PrintInk): BoardView => ink === "mono" ? {...view, ink} : view;

// The board as an SVG, with what parts reach past its edges; its size is set by the page's CSS.
// `idPrefix` keeps the ids of several pictures in one page apart.
export function boardPicture(project: ProjectFile, view: BoardView, icons: SvgIcons, idPrefix: string, ink: PrintInk = "color"): string {
  return renderBoardSvg(project, {icons, view: inked(view, ink), idPrefix});
}

export function trueSizePicture(project: ProjectFile, view: BoardView, icons: SvgIcons, idPrefix: string, scale = 1, ink: PrintInk = "color"): string {
  const {width, height} = boardSizeMm(project.board);
  // Only the board's own area, sized to the real board: a picture to lay the real one on.
  const picture = renderBoardSvg(project, {icons, view: inked(view, ink), idPrefix, crop: "board"});
  return `<div class="true-size" style="--width: ${exactMm(width * scale)}; --height: ${exactMm(height * scale)}">${picture}</div>`;
}

// A 50 mm bar with a tick each 10 mm: measured, it shows whether the printout is true to size.
export function checkBar(scale = 1): string {
  // A 2 × 1/4 inch viewport is exactly 192 × 24 CSS pixels, avoiding fractional layout
  // rounding. Keep the padding outside the measured 50 mm between tick centers.
  const ticks = [0, 10, 20, 30, 40, 50].map(x => `<line x1="${x}" y1="${x % 50 ? 2.5 : 0}" x2="${x}" y2="5"/>`).join("");
  const advice = scale === 1
    ? `This bar should measure 50 mm. If it doesn't, print again at 100% (Actual size), or enter what it measured in the Export PDF dialog to correct the size.`
    : `This bar should measure 50 mm. The size is corrected for a printer that made it ${mm(CHECK_BAR_MM / scale)} mm: print with the same settings as then. If it's still off, set the Export PDF dialog back to 50 and measure again.`;
  return `<div class="check-bar">
    <svg viewBox="-0.4 -0.675 50.8 6.35" width="${exactMm(50.8 * scale)}" height="${exactMm(6.35 * scale)}" stroke="#16201c" stroke-width="0.3"><line x1="0" y1="5" x2="50" y2="5"/>${ticks}</svg>
    <p>${advice}</p>
  </div>`;
}

export const BOARD_PRINT_STYLE = `
  /* True size: the SVG's drawing px are scaled to millimetres, whatever its own size says. */
  .true-size svg { display: block; width: var(--width); height: var(--height); }
  .check-bar { margin-top: 6mm; }
  .check-bar svg { display: block; }
  .check-bar p { margin: 1mm 0 0; color: #5d6b64; font-size: 8.5pt; }
`;
