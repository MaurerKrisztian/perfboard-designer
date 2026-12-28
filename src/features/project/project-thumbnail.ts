import {boardOverhang, boardSizePx, BoardView, drawBoard, iconsUsedBy, PLAIN_VIEW} from "../../board-render";
import {breadboardBlocks, breadboardShape} from "../../project-file/breadboard";
import {GRID_PITCH_PX} from "../../project-file/grid";
import type {ProjectFile} from "../../project-file/project-file";
import {CanvasPainter} from "../board-canvas/canvas-painter";
import {browserIcons} from "../board-canvas/browser-icons";

// A small picture of a project for the Projects dialog, where it tells projects apart at a glance:
// the board as the editor draws it (by the board renderer, from the project file), scaled to fit
// and lifted off the backdrop by a soft shadow.

// Drawn at a fixed size and scaled by CSS: 16:10, and sharp on a 2x screen at the cards' width.
const WIDTH = 480;
const HEIGHT = 300;
const MARGIN = 22;

function draw(canvas: HTMLCanvasElement, project: ProjectFile, view: BoardView) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const {width, height} = boardSizePx(project.board);
  const overhang = boardOverhang(project, view);
  const wholeWidth = width + overhang.left + overhang.right, wholeHeight = height + overhang.top + overhang.bottom;
  const scale = Math.min((canvas.width - 2 * MARGIN) / wholeWidth, (canvas.height - 2 * MARGIN) / wholeHeight);
  // Where the board's corner goes, so the board and what passes its edges are centred together.
  const left = (canvas.width - wholeWidth * scale) / 2 + overhang.left * scale;
  const top = (canvas.height - wholeHeight * scale) / 2 + overhang.top * scale;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = "#000";
  // Breadboards side by side cast a shadow each: there's nothing where none of them is.
  const {board} = project;
  const hole = GRID_PITCH_PX * scale;
  if (board.type === "breadboard") {
    const {cols, rows} = breadboardShape(board.size);
    for (const each of breadboardBlocks(board)) {
      ctx.fillRect(left + each.left * hole, top + each.top * hole, cols * hole, rows * hole);
    }
  } else ctx.fillRect(left, top, width * scale, height * scale);
  ctx.restore();

  ctx.setTransform(scale, 0, 0, scale, left, top);
  drawBoard(new CanvasPainter(ctx), project, view);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

export function drawProjectThumbnail(canvas: HTMLCanvasElement, project: ProjectFile,
  {width = WIDTH, height = HEIGHT, view = PLAIN_VIEW} = {}) {
  canvas.width = width;
  canvas.height = height;
  draw(canvas, project, view);
  // Parts whose icon hasn't loaded yet got their stand-in box: draw it again once they have.
  const icons = iconsUsedBy(project);
  if (icons.some(icon => !browserIcons.image(icon))) void browserIcons.ready(icons).then(() => draw(canvas, project, view));
}
