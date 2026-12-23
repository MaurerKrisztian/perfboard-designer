import {boardOverhang, boardSizePx, drawBoard, iconsUsedBy, PLAIN_VIEW} from "../../board-render";
import {POST_LIMITS} from "../../project-file/build-post";
import type {ProjectFile} from "../../project-file/project-file";
import {browserIcons} from "../board-canvas/browser-icons";
import {CanvasPainter} from "../board-canvas/canvas-painter";
import {compressed} from "./photos";

// The picture shown where a post's link is pasted (Discord, Reddit, a chat): the build's cover, filling it, with
// its title over it. Made here rather than on the server, which would have to unpack photos to do it.

const {width: WIDTH, height: HEIGHT, bytes: MOST_BYTES} = POST_LIMITS.preview;
const MARGIN = 64;
const FONT = '"Barlow", system-ui, -apple-system, "Segoe UI", sans-serif';
const TITLE_SIZES = [84, 74, 64, 56];
const MAX_LINES = 3;

export interface LinkPicture {
  title: string;
  // "Ada · Perfboard · 14 parts".
  line: string;
  // The post's first picture; without one, its board is drawn.
  cover?: Blob;
  board: ProjectFile;
}

type Ctx = CanvasRenderingContext2D;

// The picture filled with `image`, cut off where it doesn't fit, a little above its middle: a photo has more
// table at its bottom than at its top.
function fill(ctx: Ctx, image: HTMLImageElement) {
  const scale = Math.max(WIDTH / image.naturalWidth, HEIGHT / image.naturalHeight);
  const [width, height] = [image.naturalWidth * scale, image.naturalHeight * scale];
  ctx.drawImage(image, (WIDTH - width) / 2, (HEIGHT - height) * 0.45, width, height);
}

async function drawCover(ctx: Ctx, cover: Blob) {
  const url = URL.createObjectURL(cover);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    ctx.imageSmoothingQuality = "high";
    fill(ctx, image);
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function drawBoardCover(ctx: Ctx, board: ProjectFile) {
  await browserIcons.ready(iconsUsedBy(board));
  const {width, height} = boardSizePx(board.board);
  const {left, top, right, bottom} = boardOverhang(board, PLAIN_VIEW);
  const [whole, tall] = [width + left + right, height + top + bottom];
  const scale = Math.min((WIDTH - 2 * MARGIN) / whole, (HEIGHT - 2 * MARGIN) / tall);
  ctx.save();
  ctx.translate((WIDTH - whole * scale) / 2 + left * scale, (HEIGHT - tall * scale) / 2 + top * scale);
  ctx.scale(scale, scale);
  drawBoard(new CanvasPainter(ctx), board, PLAIN_VIEW);
  ctx.restore();
}

// The text over lines of at most `width`, or undefined when it takes more than `most` of them.
function wrapped(ctx: Ctx, text: string, width: number, most: number): string[] | undefined {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const longer = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(longer).width > width) {
      lines.push(line);
      line = word;
    } else line = longer;
  }
  lines.push(line);
  return lines.length <= most && lines.every(each => ctx.measureText(each).width <= width) ? lines : undefined;
}

function drawTitle(ctx: Ctx, title: string, line: string) {
  const room = WIDTH - 2 * MARGIN;
  let size = TITLE_SIZES[TITLE_SIZES.length - 1];
  let lines: string[] | undefined;
  for (const each of TITLE_SIZES) {
    ctx.font = `700 ${each}px ${FONT}`;
    lines = wrapped(ctx, title, room, each > 70 ? 2 : MAX_LINES);
    size = each;
    if (lines) break;
  }
  // Too long even at its smallest: as much of it as fits.
  lines ??= [title];
  const height = size * 1.08;
  const foot = HEIGHT - MARGIN;
  const shade = ctx.createLinearGradient(0, foot - lines.length * height - 230, 0, HEIGHT);
  shade.addColorStop(0, "rgba(6, 13, 10, 0)");
  shade.addColorStop(0.5, "rgba(6, 13, 10, 0.72)");
  shade.addColorStop(1, "rgba(6, 13, 10, 0.94)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#edf2ec";
  lines.forEach((each, i) => ctx.fillText(each, MARGIN, foot - 58 - (lines.length - 1 - i) * height, room));
  ctx.font = `600 32px ${FONT}`;
  ctx.fillStyle = "#eaa96a";
  ctx.fillText(line, MARGIN, foot, room);
}

// The site's mark, a plated hole, and its name in the corner.
function drawBrand(ctx: Ctx) {
  ctx.font = `600 27px ${FONT}`;
  const name = "Perfboard Designer builds";
  const width = ctx.measureText(name).width + 82;
  const [x, y, height] = [MARGIN - 22, 38, 54];
  ctx.fillStyle = "rgba(6, 13, 10, 0.78)";
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, height / 2);
  ctx.fill();
  ctx.strokeStyle = "#d08c4c";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(x + 32, y + height / 2, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#edf2ec";
  ctx.textBaseline = "middle";
  ctx.fillText(name, x + 58, y + height / 2 + 2);
}

export async function linkPicture({title, line, cover, board}: LinkPicture): Promise<Blob> {
  // Without its font, a canvas draws with another at once instead of waiting for it.
  await Promise.all(["700 84px Barlow", "600 32px Barlow"].map(font => document.fonts.load(font, title))).catch(() => undefined);
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser can't draw the picture for the build's link.");
  ctx.fillStyle = "#0b1411";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  if (cover) await drawCover(ctx, cover);
  else await drawBoardCover(ctx, board);
  drawTitle(ctx, title, line);
  drawBrand(ctx);
  return compressed(canvas, MOST_BYTES, "image/jpeg");
}
