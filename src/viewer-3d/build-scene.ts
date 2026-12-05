import {Group} from "three";
import type {ProjectFile} from "../project-file/project-file";
import {BoardFrame} from "./scene-kit";
import {BoardModel} from "./board-model";

export interface BuiltBoard {
  root: Group;
  frame: BoardFrame;
  partCount: number;
  wireCount: number;
  // Frees what it holds on the GPU.
  dispose(): void;
}

/** Builds the whole board - perf- or stripboard, wires, every placed part and the solder joints
 *  under it - from a project file, as the read-only viewer shows it (board-model.ts, with wires
 *  that meet at a plain bend joined into one). Each part's group is named after it ("R1 Resistor
 *  10kΩ"), and the rest after what it is, for an exported model's outliner. */
export function buildBoardScene(project: ProjectFile): BuiltBoard {
  const model = new BoardModel({chainWires: true});
  model.update(project);
  return {
    root: model.root, frame: model.frame, partCount: model.partCount, wireCount: model.wireCount,
    dispose: () => model.dispose(),
  };
}
