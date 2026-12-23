// The choices that travel with a board. Dimensions, mounting positions and meshes are derived
// afresh from its current layout. All lengths are in mm.
export const FACES = ["front", "right", "back", "left", "lid"] as const;
export type Face = typeof FACES[number];
export type Opening = {
  face: Face;
  shape: "round" | "rectangle" | "slot";
  width: number;
  height: number;
  // Across from the case centre (+right on front/back, +front on left/right), then up from the
  // outside bottom (+front from centre on the lid). On a linked opening both are offsets instead.
  u: number;
  v: number;
  follow?: string;
};

export interface Enclosure {
  wall: number;
  radius: number;
  gap: number;
  headroom: number;
  lift: number;
  // The bare board, as measured. The pegs, linked cutouts and the case's height go by it.
  boardThickness: number;
  // How much the real board differs from its layout: its size, and its mounting holes' spacing
  // from centre to centre. Differences, so a design still follows the layout's own size.
  widthOffset: number;
  depthOffset: number;
  holeWidthOffset: number;
  holeDepthOffset: number;
  closure: "screws" | "rim";
  tolerance: number;
  // Whether the case holds the board: by standoffs under its mounting holes, or by its edges.
  supports: boolean;
  // Ledges and lid pegs at the board's edges though it has mounting holes. Without any it always gets them.
  edges: boolean;
  // Between the board's edge and the wall of an edge support, per side.
  clearance: number;
  vents: number;
  color: string;
  openings: Opening[];
}

export const DEFAULT_ENCLOSURE: Enclosure = {
  wall: 2, radius: 5, gap: 2, headroom: 3, lift: 5, boardThickness: 1.6,
  widthOffset: 0, depthOffset: 0, holeWidthOffset: 0, holeDepthOffset: 0, closure: "screws", tolerance: 0.25,
  supports: true, edges: false, clearance: 0.3, vents: 7, color: "#536880", openings: [],
};

export const MAX_OPENINGS = 64;
export const LIMITS = {
  wall: [1.2, 6], radius: [0, 20], gap: [0.5, 50], headroom: [1, 100], lift: [2, 50], boardThickness: [0.4, 3.2],
  widthOffset: [-10, 50], depthOffset: [-10, 50], holeWidthOffset: [-10, 50], holeDepthOffset: [-10, 50],
  tolerance: [0.05, 0.8], clearance: [0.1, 0.8], vents: [0, 24], width: [1, 1500], height: [1, 1500],
  u: [-1500, 1500], v: [-1500, 1500],
} as const;

export function limit(key: keyof typeof LIMITS, value: number): number {
  const [min, max] = LIMITS[key];
  return Math.max(min, Math.min(max, key === "vents" ? Math.round(value) : Math.round(value * 100) / 100));
}

// Keep malformed or excessive geometry out of the solid modeller, including in shared links.
export function readEnclosure(raw: unknown): Enclosure | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return;
  const data = raw as Record<string, unknown>;
  const settings = {...DEFAULT_ENCLOSURE, openings: [] as Opening[]};
  for (const key of ["wall", "radius", "gap", "headroom", "lift", "boardThickness", "tolerance", "clearance", "vents",
    "widthOffset", "depthOffset", "holeWidthOffset", "holeDepthOffset"] as const) {
    const n = data[key];
    if (typeof n === "number" && Number.isFinite(n)) settings[key] = limit(key, n);
  }
  if (typeof data.color === "string" && /^#[0-9a-f]{6}$/i.test(data.color)) settings.color = data.color;
  if (data.closure === "rim") settings.closure = "rim";
  if (data.supports === false) settings.supports = false;
  if (data.edges === true) settings.edges = true;
  if (Array.isArray(data.openings)) {
    for (const item of data.openings.slice(0, MAX_OPENINGS)) {
      if (!item || typeof item !== "object") continue;
      const {face, shape, width, height, u, v, follow} = item;
      if (!FACES.includes(face) || !["round", "rectangle", "slot"].includes(shape)
        || ![u, v, width, height].every(Number.isFinite)) continue;
      settings.openings.push({
        face, shape, width: limit("width", width), height: limit("height", height), u: limit("u", u), v: limit("v", v),
        ...(typeof follow === "string" && follow && follow.length <= 128 ? {follow} : {}),
      });
    }
  }
  return settings;
}
