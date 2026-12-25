import {Group, Material, Mesh, Vector2} from "three";
import {LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {loft, Outline, prism, rectangle} from "../shapes";

// Pin headers: a strip of black plastic, grooved between its pins where it's snapped to length, and
// square gold pins through it. The sockets (female-header.ts), a module's posts and the headers standing
// on a dev board are made from the same pieces.

const PLASTIC_HEIGHT = 2.5;
const PIN_ABOVE = 6;
export const HEADER_PIN = 0.64;

/** A pin's place on the board, mm. */
export interface PinSpot {
  x: number;
  z: number;
}

/** Pins next to each other in rows and columns, which one header holds: its middle, and how many. */
export interface PinBlock extends PinSpot {
  cols: number;
  rows: number;
}

/** The headers that hold these pins: as few and as big as they go. */
export function pinBlocks(spots: readonly PinSpot[], pitch = PITCH): PinBlock[] {
  const cell = ({x, z}: PinSpot) => [Math.round(x / pitch * 100), Math.round(z / pitch * 100)] as const;
  const left = new Set(spots.map(spot => cell(spot).join()));
  const has = (x: number, z: number) => left.has([x, z].join());
  const blocks: PinBlock[] = [];
  for (const spot of [...spots].sort((a, b) => a.z - b.z || a.x - b.x)) {
    const [x, z] = cell(spot);
    if (!has(x, z)) continue;
    let cols = 1, rows = 1;
    while (has(x + cols * 100, z)) cols++;
    while (Array.from({length: cols}, (_, i) => has(x + i * 100, z + rows * 100)).every(Boolean)) rows++;
    for (let col = 0; col < cols; col++) for (let row = 0; row < rows; row++) left.delete([x + col * 100, z + row * 100].join());
    blocks.push({x: spot.x + (cols - 1) * pitch / 2, z: spot.z + (rows - 1) * pitch / 2, cols, rows});
  }
  return blocks;
}

/** One side of a header's outline from `a` to `b`, its inside on the left as it goes: `corner` short of
 *  each end, with a groove between each of its `cells` and the next. */
export function groovedSide(a: Vector2, b: Vector2, cells: number, groove: number, corner = groove): Outline {
  const along = b.clone().sub(a).normalize(), inward = new Vector2(-along.y, along.x);
  const points = [a.clone().addScaledVector(along, corner)];
  for (let i = 1; i < cells; i++) {
    const at = a.clone().lerp(b, i / cells);
    points.push(at.clone().addScaledVector(along, -groove), at.clone().addScaledVector(inward, groove), at.clone().addScaledVector(along, groove));
  }
  points.push(b.clone().addScaledVector(along, -corner));
  return points;
}

/** A header's outline round its middle: corners cut by `corner`, and a groove between each pin and the
 *  next along its long sides. */
export function headerOutline(cols: number, rows: number, groove: number, corner = groove, pitch = PITCH): Outline {
  const w = cols * pitch / 2 - 0.02, d = rows * pitch / 2 - 0.02;
  const [across, down] = cols >= rows ? [cols, 1] : [1, rows];
  const corners = [new Vector2(w, d), new Vector2(-w, d), new Vector2(-w, -d), new Vector2(w, -d)];
  return corners.flatMap((from, i) => groovedSide(from, corners[(i + 1) % 4], i % 2 ? down : across, groove, corner));
}

/** A square header pin through the board, cut to a point at both ends. One a wire can't be soldered to
 *  (standing on a module) is in a metal of its own. */
export function headerPin(kit: SceneKit, {x, z}: PinSpot, top: number, bottom = LEAD_TIP_Y, metal: Material = kit.goldPinMaterial): Mesh {
  const half = HEADER_PIN / 2;
  return kit.solid(loft(rectangle(HEADER_PIN, HEADER_PIN), [[bottom, half * 0.55], [bottom + 0.5, 0], [top - 0.5, 0], [top, half * 0.55]]), metal, x, 0, z);
}

/** The plastic round a header's pins. */
export function headerPlastic(kit: SceneKit, spots: readonly PinSpot[], {plastic = kit.blackPlasticMaterial as Material, height = PLASTIC_HEIGHT} = {}): Group {
  const group = new Group();
  for (const {x, z, cols, rows} of pinBlocks(spots)) {
    group.add(kit.solid(prism(headerOutline(cols, rows, 0.42), height, {chamfer: 0.12}), plastic, x, 0, z));
  }
  return group;
}

export function buildHeaderPins(kit: SceneKit, rows: number, cols: number): Group {
  const spots = Array.from({length: rows * cols}, (_, i) => ({x: i % cols * PITCH, z: Math.floor(i / cols) * PITCH}));
  const group = headerPlastic(kit, spots);
  for (const spot of spots) group.add(headerPin(kit, spot, PLASTIC_HEIGHT + PIN_ABOVE));
  return group;
}
