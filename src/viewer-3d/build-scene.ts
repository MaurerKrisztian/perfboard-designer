import type {ProjectFile} from "../project-file/project-file";
import {BoardModel} from "./board-model";

// Keep the model itself so a live viewer can update it and read the current frame and counts.
export type BuiltBoard = BoardModel;

/** Builds the whole board - perf- or stripboard, wires, every placed part and the solder joints
 *  under it - from a project file, as the read-only viewer shows it (board-model.ts). Each part's
 *  group is named after it ("R1 Resistor 10kΩ"), and the rest after what it is, for an exported
 *  model's outliner. */
export function buildBoardScene(project: ProjectFile): BuiltBoard {
  const model = new BoardModel();
  model.update(project);
  return model;
}
