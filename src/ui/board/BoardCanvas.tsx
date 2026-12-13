import {BoardState} from "../../state/BoardState";
import {DotState} from "../../state/DotState";
import {SelectionState} from "../../state/SelectionState";
import {breadboardHoleName} from "../../project-file/breadboard";
import {toGridPos} from "../../project-file/grid";
import {useEffect, useRef} from "react";
import {attachBoard} from "../../features/editor";
import {Canvas} from "../../state/Canvas";
import {shallowEqual, useEditor} from "../hooks/use-editor";

// The board itself: a canvas the editor core draws on and takes input from (attachBoard), in a
// viewport that scrolls when the board is bigger than it. React only puts the elements on the
// page: the core sizes the canvas and sets its cursor, so it gets no size or style from here. The
// canvas can reach past the board to show parts that pass its edge, so the board's shadow is its
// own element, under the canvas, on the board's part of it.
// While the 3D board shows, the flat one is `hidden`: still on the page, since the editor core
// keeps its canvas, but out of sight.
export function BoardCanvas({hidden = false}: {hidden?: boolean}) {
  const viewport = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const shadowInset = useEditor(boardInset);
  const [label, left, top, transform] = useEditor(holeMarker, shallowEqual);

  useEffect(() => {
    if (!canvas.current || !viewport.current) return;
    return attachBoard(canvas.current, viewport.current);
  }, []);

  return (
    <div id="canvas-container" ref={viewport} hidden={hidden}>
      <div id="canvasZoomWrapper">
        <div className="board-shadow" style={{inset: shadowInset}}/>
        <canvas id="myCanvas" ref={canvas}/>
        {label && <span className="hole-coordinate" aria-hidden="true"
          style={{left, top, transform}}>{label}</span>}
      </div>
    </div>
  );
}

// Where the board is within the canvas, as a CSS inset: in percent, so zooming leaves it alone.
function boardInset(): string {
  const {top, right, bottom, left} = Canvas.margin;
  const percent = (part: number, whole: number) => `${part / whole * 100}%`;
  return [
    percent(top, Canvas.drawingHeight), percent(right, Canvas.drawingWidth),
    percent(bottom, Canvas.drawingHeight), percent(left, Canvas.drawingWidth),
  ].join(" ");
}

// Keep the coordinate readable even when the board is fitted to a phone.
function holeMarker(): string[] {
  const dot = DotState.hoverDot ?? SelectionState.dot;
  if (!BoardState.isBreadboard || !dot || dot.noHole || dot.offBoard) return [];
  const x = (dot.x + Canvas.margin.left) / Canvas.drawingWidth;
  const y = (dot.y + Canvas.margin.top) / Canvas.drawingHeight;
  const dx = x < 0.25 ? "0" : x > 0.75 ? "-100%" : "-50%";
  const dy = y < 0.35 ? "16px" : "calc(-100% - 16px)";
  return [breadboardHoleName(BoardState.breadboardSize, toGridPos(dot)), `${100 * x}%`, `${100 * y}%`, `translate(${dx}, ${dy})`];
}
