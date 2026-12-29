import {useEffect, useRef} from "react";
import {Canvas} from "../../state/Canvas";
import {attachWheelZoom, fitToScreen} from "../../features/zoom";
import {useEditor} from "../hooks/use-editor";
import {usePhoneLayout} from "../hooks/use-media-query";
import {BoardToolbar} from "./BoardToolbar";
import {BreadboardBridge} from "./BreadboardBridge";
import {BoardCanvas} from "./BoardCanvas";
import {SelectionBar} from "./SelectionBar";
import {HoverReadout} from "./HoverReadout";
import {StatusHints} from "./StatusBadge";
import {EmptyBoardHint} from "./EmptyBoardHint";
import {RequiredNetBar} from "./RequiredNetBar";
import {BuildBar} from "../build/BuildBar";
import {Board3dView} from "./Board3dView";
import {ViewState} from "../../state/ViewState";
import {focusWorkspace} from "../../features/schematic/workspace";
import {SimulationLayer} from "../simulation/SimulationLazy";

// The middle of the page: the board's toolbar, the board (flat, or in 3D) with the selection bar
// (or, while a required net's pins are picked, its bar; in build mode, the build's; with a wide dev
// board to put on a breadboard, how to span two) over its bottom edge (and, while it's
// empty, how to start), and along the foot the status's hints and what's under the pointer. On a
// phone the toolbar, hints and all, floats over the board instead. `hidden` while the schematic
// shows alone (it stays on the page: the core keeps its canvas); `focused`, of the two side by
// side, the one the keys go to.
export function BoardWorkspace({hidden = false, focused = false}: {hidden?: boolean; focused?: boolean}) {
  const phone = usePhoneLayout();
  const board3d = useEditor(() => ViewState.board3d);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (stage.current) return attachWheelZoom(stage.current);
  }, []);
  useFitWholeBoardOnPhone(phone, hidden);
  return (
    <section className="canvas-viewport" id="canvasViewportSection" hidden={hidden} data-focused={focused}
      onPointerDownCapture={() => focusWorkspace("board")}>
      {!phone && <BoardToolbar/>}
      <div ref={stage} className="board-stage" id="boardStage">
        {phone && <BoardToolbar/>}
        <BoardCanvas hidden={board3d}/>
        {board3d && <Board3dView/>}
        {!hidden && <SimulationLayer side="board"/>}
        <SelectionBar/>
        <BreadboardBridge/>
        <RequiredNetBar/>
        <BuildBar/>
        <EmptyBoardHint/>
      </div>
      <footer className="stage-foot">
        {!phone && <StatusHints/>}
        <HoverReadout/>
      </footer>
    </section>
  );
}

// Fit on entry and keep a fitted view current when the screen rotates or the
// start card changes the space available. A manual zoom stays where it was.
function useFitWholeBoardOnPhone(phone: boolean, hidden: boolean) {
  const size = useEditor(() => `${Canvas.gridWidth}x${Canvas.gridHeight}`);
  useEffect(() => {
    if (!phone || hidden || !Canvas.isAttached) return;
    let frame = requestAnimationFrame(() => fitToScreen(true));
    const observer = new ResizeObserver(() => {
      if (!ViewState.fitMode) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => fitToScreen(true));
    });
    observer.observe(Canvas.viewport);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [phone, size, hidden]);
}
