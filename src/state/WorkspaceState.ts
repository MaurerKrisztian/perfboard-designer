// The project's two sides: its schematic, the circuit as it's drawn, and its board, the circuit as
// it's built. The editor shows one, or both side by side (src/features/schematic/workspace.ts).
export type Workspace = "schematic" | "board";
export type WorkspaceLayout = Workspace | "split";

export class WorkspaceState {
  static layout: WorkspaceLayout = "board";
  // The side that takes the keys, the tool rail, the parts list and the right panel: the one shown,
  // or of the two side by side, the one used last.
  static focus: Workspace = "board";
}
