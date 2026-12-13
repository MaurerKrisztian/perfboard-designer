import {onRedraw} from "../draw-canvas";
import {boardSnapshot} from "../project/save-project";
import {requestRedraw} from "../redraw-request";
import {NetHighlightState} from "../../state/NetHighlightState";
import {SchematicState} from "../../state/SchematicState";
import {boardLayout} from "../../project-file/circuit";
import {requiredPinKey} from "../../project-file/requirements";
import {boardNets, markRequiredPins, pickedNet} from "../board-nets";
import {connectionsOf, netKey, netMarks, syncWithBoard} from "./schematic-document";
import {drawSchematicView} from "./schematic-view";
import {mirrorSelection} from "./workspace";

// The schematic following every change to the editor (every one ends in a redraw): drawn again,
// its selection mirrored on the board while both show, and shortly after a change to the board,
// in step with the board's parts (their refs, values and pin names) and its requirements with it.

const SYNC_DELAY_MS = 60;
let pendingSync: number | undefined;

function sync() {
  pendingSync = undefined;
  if (syncWithBoard(boardSnapshot())) requestRedraw();
}

// A picked board net can touch several intended nets when there's a short. Show all of them.
// Only react to a change in the originating selection, never feed a mirrored selection back.
let lastBoard: typeof NetHighlightState.current;
let lastSheet: typeof SchematicState.highlight;
function mirrorHighlight() {
  const schematic = SchematicState.current;
  const board = boardNets();
  const lit = SchematicState.highlight;
  const physical = NetHighlightState.current;
  if (physical === lastBoard && lit === lastSheet) return false;
  if (board && schematic) {
    const drawing = connectionsOf(schematic);
    const layout = boardLayout(board.project, board.nets);
    if (lit !== lastSheet) {
      const pin = lit?.key.startsWith("net:") ? lit.key.slice(4) : undefined;
      const index = pin ? drawing.netOfPin.get(pin) : undefined;
      const net = index === undefined ? undefined : drawing.nets[index];
      if (net || lastSheet?.key.startsWith("net:") || lastSheet?.key === "board") {
        markRequiredPins(net?.pins.map(p => layout.mapPin({componentId: p.symbolId, pin: p.pin})) ?? []);
      }
    } else if (physical !== lastBoard) {
      const selected = pickedNet();
      const pins = physical?.requirements ?? (selected ? layout.nets[board.nets.indexOf(selected)]?.pins : undefined);
      const indices = new Set(pins?.map(pin => drawing.netOfPin.get(requiredPinKey(layout.mapPin(pin)))));
      const nets = [...indices].flatMap(index => index === undefined ? [] : drawing.nets[index]);
      if (nets.length) {
        const marks = nets.map(netMarks);
        SchematicState.highlight = {
          key: nets.length === 1 ? netKey(nets[0]) ?? "board" : "board",
          marks: {
            wires: marks.flatMap(m => m.wires), labels: marks.flatMap(m => m.labels),
            pins: marks.flatMap(m => m.pins ?? []), points: marks.flatMap(m => m.points),
          },
        };
      } else if (lit?.key.startsWith("net:") || lit?.key === "board") SchematicState.highlight = undefined;
    }
  }
  lastSheet = SchematicState.highlight;
  lastBoard = NetHighlightState.current;
  return physical !== lastBoard;
}

export function trackSchematic() {
  onRedraw(() => {
    if (mirrorHighlight() || mirrorSelection()) {
      requestRedraw();
      return;
    }
    drawSchematicView();
    if (pendingSync === undefined) pendingSync = window.setTimeout(sync, SYNC_DELAY_MS);
  });
}
