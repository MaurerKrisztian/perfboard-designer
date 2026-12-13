import {attachSchematicCanvas} from "./schematic-view";
import {attachSchematicInput} from "./schematic-input";
import {restoreSchematicSettings} from "./schematic-view";
import {registerSchematicShortcuts} from "./schematic-shortcuts";
import {restoreWorkspace} from "./workspace";
import {trackSchematic} from "./schematic-sync";

// The schematic editor's entry points, as editor.ts's are the board's: the UI hands it the canvas
// it draws on, and the editor starts it once with the rest.

// Hands the schematic's canvas to the editor, which draws the schematic there and takes the input
// on it. Returns a function that lets it go again (the pane may be put away).
export function attachSchematic(canvas: HTMLCanvasElement): () => void {
  const detachInput = attachSchematicInput(canvas);
  const detachCanvas = attachSchematicCanvas(canvas);
  return () => {
    detachInput();
    detachCanvas();
  };
}

export function startSchematicEditor() {
  restoreSchematicSettings();
  restoreWorkspace();
  registerSchematicShortcuts();
  trackSchematic();
}
