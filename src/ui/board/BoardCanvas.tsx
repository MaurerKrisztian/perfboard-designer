import {PanelHandles, PanelDialog} from "./Panels";
import {BoardState} from "../../state/BoardState";
import {DotState} from "../../state/DotState";
import {SelectionState} from "../../state/SelectionState";
import {openHoleName} from "../../features/hole-names";
import {breadboardBlocks} from "../../project-file/breadboard";
import {toGridPos} from "../../project-file/grid";
import {useEffect, useRef} from "react";
import {attachBoard} from "../../features/editor";
import {Canvas} from "../../state/Canvas";
import {shallowEqual, useEditor} from "../hooks/use-editor";
import {cx} from "../lib/class-names";
import {useStore} from "../lib/store";
import {AddBreadboardSlots} from "./AddBreadboardSlots";
import {boardSides, breadboardSides, inset} from "./board-inset";
import {pointedBreadboard} from "./pointed-breadboard";

// The board itself: a canvas the editor core draws on and takes input from (attachBoard), in a
// viewport that scrolls when the board is bigger than it. React only puts the elements on the
// page: the core sizes the canvas and sets its cursor, so it gets no size or style from here. The
// canvas can reach past the board to show parts that pass its edge, so the board's shadow is its
// own element, under the canvas, on the board's part of it: one for each of several breadboards.
// While the 3D board shows, the flat one is `hidden`: still on the page, since the editor core
// keeps its canvas, but out of sight.
export function BoardCanvas({hidden = false}: {hidden?: boolean}) {
  const viewport = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const shadows = useEditor(shadowInsets, shallowEqual);
  const [label, left, top, transform] = useEditor(holeMarker, shallowEqual);

  useEffect(() => {
    if (!canvas.current || !viewport.current) return;
    return attachBoard(canvas.current, viewport.current);
  }, []);

  return (
    <div id="canvas-container" ref={viewport} hidden={hidden}>
      <div id="canvasZoomWrapper">
        {shadows.map((shadow, i) => <div key={i} className="board-shadow" style={{inset: shadow}}/>)}
        <canvas id="myCanvas" ref={canvas}/>
        <PanelHandles/>
        <PanelDialog/>
        <PointedBreadboard/>
        <AddBreadboardSlots/>
        {label && <span className="hole-coordinate" aria-hidden="true"
          style={{left, top, transform}}>{label}</span>}
      </div>
    </div>
  );
}

// The breadboard pointed at in the Breadboard section's map, outlined.
function PointedBreadboard() {
  const letter = useStore(pointedBreadboard, state => state.letter);
  const removing = useStore(pointedBreadboard, state => state.removing);
  const outline = useEditor(() => {
    const board = BoardState.isBreadboard && breadboardBlocks(BoardState.breadboard).find(({label}) => label === letter);
    return board ? inset(breadboardSides(BoardState.breadboard, board)) : "";
  });
  return outline ? <div className={cx("breadboard-pointed", removing && "is-removing")} style={{inset: outline}}/> : null;
}

function shadowInsets(): string[] {
  if (BoardState.setup.panels) return [];
  if (!BoardState.isBreadboard) return [inset(boardSides())];
  return breadboardBlocks(BoardState.breadboard).map(board => inset(breadboardSides(BoardState.breadboard, board)));
}

// Keep the coordinate readable even when the board is fitted to a phone.
function holeMarker(): string[] {
  const dot = DotState.hoverDot ?? SelectionState.dot;
  if ((!BoardState.isBreadboard && !BoardState.setup.panels) || !dot || dot.noHole || dot.offBoard) return [];
  const x = (Canvas.mirrorX(dot.x) + Canvas.margin.left) / Canvas.drawingWidth;
  const y = (dot.y + Canvas.margin.top) / Canvas.drawingHeight;
  const dx = x < 0.25 ? "0" : x > 0.75 ? "-100%" : "-50%";
  const dy = y < 0.35 ? "16px" : "calc(-100% - 16px)";
  return [openHoleName(toGridPos(dot)), `${100 * x}%`, `${100 * y}%`, `translate(${dx}, ${dy})`];
}
