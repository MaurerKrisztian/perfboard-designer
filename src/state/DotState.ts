import {IDot} from "../interfaces/dot.interface";

export class DotState {
  static dots: IDot[] = [];
  static hoverTarget?: IDot;

  // A drill can preview a spacer, but never start a wire, select a pad or get a note.
  static get hoverDot(): IDot | undefined {
    return DotState.hoverTarget?.mount ? undefined : DotState.hoverTarget;
  }

  // Wires can bend over a breadboard gap, but there's no pad there to select.
  static get hoverHole(): IDot | undefined {
    return DotState.hoverDot?.noHole ? undefined : DotState.hoverDot;
  }
}
