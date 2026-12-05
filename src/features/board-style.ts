import type {BoardStyle} from "../board-render";
import {ViewState} from "../state/ViewState";
import {redrawCanvas} from "./draw-canvas";
import {setSolderSide} from "./solder-view";
import {reportUsage} from "./analytics";
import {setBoard3d} from "./board-3d/board-3d";

// The circuit view (the board bar's Circuit view button, V): the board drawn for checking what's
// connected, like a circuit diagram on the board: every net in a colour of its own and the parts as
// schematic symbols (the board renderer's view.style). Only the drawing changes: the board works as
// usual in it, and downloads show it too. Remembered between visits, like the labels.

const STORAGE_KEY = "board_style";

export function restoreBoardStyle() {
  try {
    ViewState.boardStyle = localStorage.getItem(STORAGE_KEY) === "circuit" ? "circuit" : "realistic";
  } catch (e) {
    console.error("Failed to load the board style from localStorage", e);
  }
}

function setBoardStyle(style: BoardStyle) {
  ViewState.boardStyle = style;
  try {
    localStorage.setItem(STORAGE_KEY, style);
  } catch (e) {
    console.error("Failed to save the board style to localStorage", e);
  }
  if (style === "circuit") reportUsage({name: "view_circuit"});
  redrawCanvas();
}

// Whether the circuit view is what's showing: not while the solder side or the 3D board is, which
// have looks of their own.
export function circuitViewShowing(): boolean {
  return ViewState.boardStyle === "circuit" && !ViewState.solderSide && !ViewState.board3d;
}

// The board's views, one at a time: the layout (the board as it's laid out, the normal view), the
// circuit view, the solder side and the 3D board. The board bar's picker shows which and picks one;
// V, B and 3 turn their own on and off.
export type BoardViewName = "layout" | "circuit" | "solder" | "3d";

export function shownBoardView(): BoardViewName {
  if (ViewState.board3d) return "3d";
  if (ViewState.solderSide) return "solder";
  return ViewState.boardStyle === "circuit" ? "circuit" : "layout";
}

export function showBoardView(view: BoardViewName) {
  if (view === "3d") {
    setBoard3d(true);
    return;
  }
  if (view === "solder") {
    setSolderSide(true);
    return;
  }
  setBoard3d(false);
  setSolderSide(false);
  setBoardStyle(view === "circuit" ? "circuit" : "realistic");
}

// From the solder side or the 3D board, straight to the circuit view.
export function toggleCircuitView() {
  const showing = circuitViewShowing();
  setSolderSide(false);
  setBoard3d(false);
  setBoardStyle(showing ? "realistic" : "circuit");
}
