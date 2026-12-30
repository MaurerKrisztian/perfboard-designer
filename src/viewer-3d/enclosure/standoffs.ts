import {MOUNT_CORNERS, pilotDiameter, type Enclosure} from "../../project-file/enclosure";
import {MOUNT_MM} from "../../project-file/mounting-holes";
import type {BoardMeasurements, Point} from "./fit";

type Board = Pick<BoardMeasurements, "width" | "depth" | "holeWidth" | "holeDepth" | "holes" | "underneath" | "obstacles">;
type Shell = Point & {width: number; depth: number; radius: number; posts: Point[]; postRadius: number};

// Keep the four identities even when holes are occupied or disabled. Coordinates
// stay relative to the board centre until the final translation into the base.
export function planStandoffs(board: Board, settings: Enclosure, shell: Shell) {
  const {postDiameter, wall} = settings;
  const radius = postDiameter / 2, pilot = pilotDiameter(settings.boardScrew);
  const active = board.holes && settings.supports && !settings.edges;
  const sites = active ? settings.standoffs.map(({dx, dz, enabled}, i) => {
    const homeX = (i % 2 ? -1 : 1) * board.holeWidth / 2;
    const homeZ = (i < 2 ? 1 : -1) * board.holeDepth / 2;
    const x = homeX + dx, z = homeZ + dz;
    const hits = (x0: number, x1: number, z0: number, z1: number) =>
      Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)) < radius + 0.1;
    const occupied = board.underneath.some(b => hits(b.min.x, b.max.x, b.min.z, b.max.z)) ||
      board.obstacles.below.some(b => hits(b.x0, b.x1, b.z0, b.z1));
    return {x, z, homeX, homeZ, enabled, occupied, error: ""};
  }) : [];

  const free = sites.filter(site => site.enabled && !site.occupied);
  const edge = Math.max(MOUNT_MM, pilot) / 2;
  const margin = wall + radius + 0.1;
  const corner = Math.max(0, shell.radius - margin);
  for (const site of free) {
    const {x, z} = site;
    const u = shell.x + x, v = shell.z + z;
    const dx = Math.max(0, Math.abs(u) + margin + corner - shell.width / 2);
    const dz = Math.max(0, Math.abs(v) + margin + corner - shell.depth / 2);
    if (Math.abs(x) + edge > board.width / 2 + 1e-6 || Math.abs(z) + edge > board.depth / 2 + 1e-6) {
      site.error = "Move the pilot hole inside the board.";
    } else if (Math.hypot(dx, dz) > corner || shell.posts.some(p => Math.hypot(p.x - u, p.z - v) < radius + shell.postRadius + 0.1)) {
      site.error = "Too close to the wall or lid screw. Increase side clearance or reduce post diameter.";
    } else if (free.some(other => other !== site && Math.hypot(other.x - x, other.z - z) < postDiameter + 0.1)) {
      site.error = "Separate overlapping standoffs or disable one.";
    }
  }
  const invalid = sites.findIndex(site => site.error);
  const mountError = free.length && postDiameter <= pilot
    ? "Post diameter must be larger than pilot diameter."
    : invalid >= 0 ? MOUNT_CORNERS[invalid] + " standoff. " + sites[invalid].error : "";
  const mounts = mountError ? [] : free.map(({x, z}) => ({x: shell.x + x, z: shell.z + z}));
  return {sites, mounts, mountError};
}
