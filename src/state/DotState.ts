import {IDot} from "../interfaces/dot.interface";

export class DotState {
  static dots: IDot[] = [];
  static hoverDot?: IDot;

  // Wires can bend over a breadboard gap, but there's no pad there to select.
  static get hoverHole(): IDot | undefined {
    return DotState.hoverDot?.noHole ? undefined : DotState.hoverDot;
  }
}
