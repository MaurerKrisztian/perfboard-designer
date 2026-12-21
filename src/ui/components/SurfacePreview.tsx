import {useEffect, useRef} from "react";
import {boardSizePx, drawBoard} from "../../board-render";
import {CanvasPainter} from "../../features/board-canvas/canvas-painter";
import {emptyProjectOn, NewBoard} from "../../features/project/new-board";
import type {BoardAppearance} from "../../project-file/board-appearance";
import {boardMarginPx} from "../../project-file/board-size";
import type {SavedHoleNames} from "../../project-file/project-file";

// Render the actual bare board, including its margins and printed coordinates.
// The little samples show the metal side so single-sided stock is identifiable.
export function SurfacePreview({board, surface, below, small, holeNames}: {
  board: NewBoard; surface: BoardAppearance; below: boolean; small?: boolean; holeNames?: SavedHoleNames;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const {type, strips, cols, rows, appearances} = board;
  useEffect(() => {
    const target = canvas.current;
    const ctx = target?.getContext("2d");
    if (!target || !ctx) return;
    const file = emptyProjectOn({
      type, strips, cols: small ? 9 : cols, rows: small ? 3 : rows,
      appearances: {...appearances, [type]: small ? {...surface, mounting: false, edgePads: false} : surface},
    });
    if (file.board.type !== "breadboard") file.board.holeNames = holeNames;
    const size = boardSizePx(file.board);
    const margin = boardMarginPx(file.board);
    const width = size.width + 2 * margin.x, height = size.height + 2 * margin.y;
    const scale = (small ? 240 : 960) / Math.max(width, height);
    target.width = Math.ceil(width * scale);
    target.height = Math.ceil(height * scale);
    ctx.setTransform(scale, 0, 0, scale, margin.x * scale, margin.y * scale);
    drawBoard(new CanvasPainter(ctx), file, {solderSide: below, holeLabels: !small});
  }, [type, strips, cols, rows, appearances, surface, below, small, holeNames]);
  return <canvas ref={canvas} aria-hidden="true"/>;
}
