// Small helpers the 3D board's wires share (wire-stack.ts lays them out, build-board.ts builds them).

/** Estimated outer radius in mm, including insulation. */
export function wireRadius(width: number): number {
  return 0.25 + width * 0.09;
}

/** The key the solder registry uses for a hole (see SceneKit.solder). */
export function holeKey(px: number, py: number): string {
  return `${Math.round(px)},${Math.round(py)}`;
}
