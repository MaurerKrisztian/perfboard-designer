import {initWasm, Resvg} from "@resvg/resvg-wasm";
import {boardOverhang, GRID_PITCH_PX, GridPos, NO_OVERHANG, ProjectFile} from "./editor";
import {boardSvg, schematicSvg} from "./board-image";

// Pictures of a board as PNG, for agents to look at: an agent reads an SVG as markup, but sees a
// PNG. Drawn from the same SVG as /render.svg (board-image.ts) by resvg, an SVG renderer compiled
// to WebAssembly so it runs on the Worker too, with the fonts build.mjs bakes in (fonts/), since
// it can't use the system's.

// How to get resvg's WebAssembly, which differs by platform: server.ts reads the file next to
// it, worker.ts has the module the Worker was uploaded with. Loaded the first time a picture is
// asked for, so a server that draws none never pays for it.
export type ResvgWasm = () => Promise<WebAssembly.Module | BufferSource>;

let loadWasm: ResvgWasm | undefined;
let ready: Promise<void> | undefined;

export function setResvgWasm(load: ResvgWasm): void {
  loadWasm = load;
}

function resvgReady(): Promise<void> {
  if (!loadWasm) return Promise.reject(new Error("This server can't draw PNG pictures."));
  ready ??= initWasm(loadWasm()).catch(err => {
    ready = undefined;
    throw err;
  });
  return ready;
}

let fonts: Uint8Array[] | undefined;
const fontBuffers = () => (fonts ??= PNG_FONTS.map(base64 => Uint8Array.from(atob(base64), c => c.charCodeAt(0))));

// The longest side of a picture: the board at its natural size (50 px per hole) up to this, scaled
// down past it, so a picture costs an agent about a thousand tokens at most.
const MAX_SIDE_PX = 1000;
// The longest picture of a part, in holes (a keypad and its tail), and how much room to draw round an area
// this many holes across, to be cut off again: resvg can't draw a part's picture much bigger than its
// canvas, or a faded or clipped piece of one far outside it, so a small area beside a big part needs it.
const LONGEST_PART = 40;
const roomFor = (holes: number) => Math.max(0, Math.ceil((LONGEST_PART - holes) / 3));
// The biggest board a picture is drawn of, in holes: the whole board is gone through even for an area
// of it, and drawing grows with it. Callers check it, each with its own way out.
export const MAX_PNG_HOLES = 40000;

export interface BoardPng {
  png: Uint8Array<ArrayBuffer>;
  width: number;
  height: number;
  // How far apart neighbouring holes are in the picture.
  holePx: number;
  // The corner holes it shows.
  shown: {from: GridPos; to: GridPos};
}

// The board, or only the holes from `area.from` to `area.to` (on the board, either way round).
export async function boardPng(project: ProjectFile, area?: {from: GridPos; to: GridPos}): Promise<BoardPng> {
  await resvgReady();
  const {cols, rows} = project.board;
  const [c0, c1] = area ? span(area.from[0], area.to[0], cols) : [0, cols - 1];
  const [r0, r1] = area ? span(area.from[1], area.to[1], rows) : [0, rows - 1];
  const shown: BoardPng["shown"] = {from: [c0, r0], to: [c1, r1]};
  const cells = [c1 - c0 + 1, r1 - r0 + 1] as const;
  // The whole board shows what parts reach past its edges; an area shows only its holes.
  const {left, top, right, bottom} = area ? NO_OVERHANG : boardOverhang(project, {partLabels: true});
  const width = cells[0] * GRID_PITCH_PX + left + right, height = cells[1] * GRID_PITCH_PX + top + bottom;
  const scale = Math.min(1, MAX_SIDE_PX / Math.max(width, height));
  const holePx = GRID_PITCH_PX * scale;
  if (!area) return {...rasterize(boardSvg(project), scale), holePx, shown};
  const room = [roomFor(cells[0]), roomFor(cells[1])] as const;
  const [x, y] = room.map(holes => Math.round(holes * holePx));
  const cut = {left: x, top: y, right: x + Math.round(width * scale), bottom: y + Math.round(height * scale)};
  return {...rasterize(boardSvg(project, {...shown, room}), scale, cut), holePx, shown};
}

// The project's schematic as a PNG, on paper, scaled down to fit MAX_SIDE_PX (and up a little,
// for one so small its words would be hard to read). Undefined without a schematic.
export async function schematicPng(project: ProjectFile): Promise<{png: Uint8Array<ArrayBuffer>; width: number; height: number} | undefined> {
  const drawn = schematicSvg(project);
  if (!drawn) return undefined;
  await resvgReady();
  return rasterize(drawn.svg, Math.min(1.5, MAX_SIDE_PX / Math.max(drawn.width, drawn.height)));
}

// Any other picture this server draws (a simulated circuit's chart) as a PNG.
export async function svgPng(svg: string, scale = 1): Promise<{png: Uint8Array<ArrayBuffer>; width: number; height: number}> {
  await resvgReady();
  return rasterize(svg, scale);
}

// An SVG drawn at `scale` by resvg, or only the part of it inside `crop` (px of the picture).
function rasterize(
  svg: string, scale: number, crop?: {left: number; top: number; right: number; bottom: number},
): {png: Uint8Array<ArrayBuffer>; width: number; height: number} {
  const resvg = new Resvg(svg, {
    fitTo: {mode: "zoom", value: scale},
    crop,
    font: {fontBuffers: fontBuffers(), defaultFontFamily: "Noto Sans", sansSerifFamily: "Noto Sans", monospaceFamily: "Noto Sans Mono"},
  });
  // Not freed if this fails: it can't be then, and trying would only hide why it failed.
  const image = resvg.render();
  try {
    // asPng copies the picture out of resvg's memory into a buffer of its own.
    return {png: image.asPng() as Uint8Array<ArrayBuffer>, width: image.width, height: image.height};
  } finally {
    image.free();
    resvg.free();
  }
}

// The first and last index from a to b that are on a board `length` long.
const span = (a: number, b: number, length: number) =>
  [Math.max(0, Math.min(a, b)), Math.min(length - 1, Math.max(a, b))];
