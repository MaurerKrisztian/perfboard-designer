import type {ILine} from "../interfaces/line.interface";
import type {ProjectFile} from "../project-file/project-file";
import {WireLength, wireLengths} from "../project-file/wire-lengths";
import {LineState} from "../state/LineState";
import {boardNets} from "./board-nets";
import {savedWire} from "./project/save-project";

// A wire's length on the open board (src/project-file/wire-lengths.ts), as the build guide and the
// Component List give it: from the board as its nets last saw it (board-nets.ts), so the lengths are
// worked out once a change rather than at every look.

const lengthsOf = new WeakMap<ProjectFile, (WireLength | undefined)[]>();

// Undefined for a solder bridge, and while the nets are behind the wire (it's being drawn or bent).
export function boardWireLength(line: ILine): WireLength | undefined {
  const project = boardNets()?.project;
  const index = LineState.lines.indexOf(line);
  const wire = project?.wires[index];
  if (!project || !wire || JSON.stringify(wire) !== JSON.stringify(savedWire(line))) return undefined;
  let lengths = lengthsOf.get(project);
  if (!lengths) {
    lengths = wireLengths(project);
    lengthsOf.set(project, lengths);
  }
  return lengths[index];
}
