import {ViewState} from "../state/ViewState";
import {redrawCanvas} from "./draw-canvas";
import {refreshSchematicView} from "./schematic/schematic-view";

// The View menu's US (ANSI) Symbols: resistors and potentiometers drawn with a zigzag in place of
// the box, on the schematic and the circuit view alike. Remembered between visits.

const STORAGE_KEY = "us_symbols";

export function restoreUsSymbols() {
  try {
    ViewState.usSymbols = localStorage.getItem(STORAGE_KEY) === "true";
  } catch (e) {
    console.error("Failed to load the symbol standard from localStorage", e);
  }
}

export function toggleUsSymbols() {
  ViewState.usSymbols = !ViewState.usSymbols;
  try {
    localStorage.setItem(STORAGE_KEY, String(ViewState.usSymbols));
  } catch (e) {
    console.error("Failed to save the symbol standard to localStorage", e);
  }
  redrawCanvas();
  refreshSchematicView();
}
