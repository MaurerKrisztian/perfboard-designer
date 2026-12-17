// Surface-mount packages that fit a perfboard's or stripboard's 2.54 mm grid: a chip soldered flat
// on the copper side, across the pads of two holes in a row or a column, with no leads through the
// board. The one place their sizes are: the 2D drawing (board-render's artists/smd-chip.ts), the 3D
// model (viewer-3d's build-standard-parts.ts), the checks (project-file's pin-positions.ts) and the
// editor's placing all read them here. A part in one (a definition's `smd`) is its own part, the
// surface-mount version of a through-hole one (component-definitions.ts).

export type SmdPackageId = "1206" | "sod-123";

export interface SmdPackage {
  id: SmdPackageId;
  // As people write it: "1206", "SOD-123".
  name: string;
  // How it's made: "chip", a ceramic block with a tinned cap over each end (resistors, capacitors,
  // LEDs); "sod", a moulded body with a flat metal lead out of each end (diodes).
  shape: "chip" | "sod";
  // Its size in mm: end to end (caps or leads included), across, and how far it stands off the board.
  length: number;
  width: number;
  height: number;
  // Each end's cap or lead, in mm: how far it reaches in from the end, and how wide it is.
  terminal: number;
  terminalWidth: number;
  // How many holes apart its two pads are, in a row or a column: 1 is neighbouring holes.
  span: number;
}

export const SMD_PACKAGES: Readonly<Record<SmdPackageId, SmdPackage>> = {
  // 3.2 x 1.6 mm: its caps sit on the pads of neighbouring holes, 2.54 mm apart.
  "1206": {id: "1206", name: "1206", shape: "chip", length: 3.2, width: 1.6, height: 0.6, terminal: 0.5, terminalWidth: 1.6, span: 1},
  // A 2.7 x 1.6 mm body with a lead out of each end, 3.7 mm over the leads.
  "sod-123": {id: "sod-123", name: "SOD-123", shape: "sod", length: 3.7, width: 1.6, height: 1.15, terminal: 0.5, terminalWidth: 0.65, span: 1},
};

// Whether pads at `from` and `to` (grid [col, row]) are where the package's go: `span` holes apart,
// in a row or a column.
export function smdPadsFit(pkg: SmdPackage, from: readonly number[], to: readonly number[]): boolean {
  const dx = Math.abs(to[0] - from[0]), dy = Math.abs(to[1] - from[1]);
  return (dx === pkg.span && dy === 0) || (dy === pkg.span && dx === 0);
}

// The holes a chip's body sits over between its pads (none for one on neighbouring holes), when its
// pads are in a row or a column.
export function smdCoveredHoles(from: readonly number[], to: readonly number[]): [number, number][] {
  const dx = Math.sign(to[0] - from[0]), dy = Math.sign(to[1] - from[1]);
  if (dx && dy) return [];
  const steps = Math.max(Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]));
  const holes: [number, number][] = [];
  for (let i = 1; i < steps; i++) holes.push([from[0] + dx * i, from[1] + dy * i]);
  return holes;
}
