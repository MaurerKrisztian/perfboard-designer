import type {Part} from "../interfaces/placed-part.interface";

// The parts shown see-through, to look and work under them (src/features/see-through.ts): some
// one by one, or every large part at once.
export class SeeThroughState {
  // The board bar's See through: every part that hides something. Never remembered, since with it
  // on parts can only be picked up by their pins and edges.
  static all = false;
  // The ones made see-through on their own, by instanceId: kept in this browser, beside the project.
  static parts = new Set<string>();
  // The see-through part the pointer is on, by its pins or edge, on the flat board: its edge lights up,
  // since a click a little further in would go through it.
  static hovered?: Part;
}
