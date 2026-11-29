import type {BoardStyle} from "../board-render";
import {ViewState} from "../state/ViewState";
import {redrawCanvas} from "./draw-canvas";
import {setSolderSide} from "./solder-view";
import {reportUsage} from "./analytics";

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

// Whether the circuit view is what's showing: not while the solder side is, which has a look of its own.
export function circuitViewShowing(): boolean {
  return ViewState.boardStyle === "circuit" && !ViewState.solderSide;
}

// From the solder side, straight to the circuit view.
export function toggleCircuitView() {
  const showing = circuitViewShowing();
  setSolderSide(false);
  setBoardStyle(showing ? "realistic" : "circuit");
}
