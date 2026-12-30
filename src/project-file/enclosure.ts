import type {ProjectFile, SavedBoard} from "./project-file";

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

// Coarse-thread tap drill starting points in mm. A number stores a custom pilot.
export const BOARD_PILOTS = {M2: 1.6, "M2.5": 2.05, M3: 2.5} as const;
export type BoardScrew = keyof typeof BOARD_PILOTS | number;
export const pilotDiameter = (screw: BoardScrew) => typeof screw === "number" ? screw : BOARD_PILOTS[screw];

// Same order as mountingHoles(). Offsets from the measured hole pattern
// preserve individual corrections when the board is resized.
export const MOUNT_CORNERS = ["Front right", "Front left", "Back right", "Back left"] as const;
export type Standoff = {enabled: boolean; dx: number; dz: number};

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
  closure: "screws" | "rim" | "snap" | "slide";
  tolerance: number;
  // How far the relaxed hook reaches into the wall, independent of the rim clearance.
  engagement: number;
  // Whether the case holds the board: by standoffs under its mounting holes, or by its edges.
  supports: boolean;
  boardScrew: BoardScrew;
  postDiameter: number;
  standoffs: Standoff[];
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
  widthOffset: 0, depthOffset: 0, holeWidthOffset: 0, holeDepthOffset: 0, closure: "screws", tolerance: 0.25, engagement: 0.5,
  boardScrew: "M3", postDiameter: 5, standoffs: MOUNT_CORNERS.map(() => ({enabled: true, dx: 0, dz: 0})),
  supports: true, edges: false, clearance: 0.3, vents: 7, color: "#536880", openings: [],
};

export function editStandoff(settings: Enclosure, index: number, patch: Partial<Standoff>) {
  return {standoffs: settings.standoffs.map((post, i) => i === index ? {...post, ...patch} : post)};
}

export const MAX_OPENINGS = 64;
export const LIMITS = {
  wall: [1.2, 6], radius: [0, 20], gap: [0.5, 50], headroom: [1, 100], lift: [2, 50], boardThickness: [0.4, 3.2],
  widthOffset: [-10, 50], depthOffset: [-10, 50], holeWidthOffset: [-10, 50], holeDepthOffset: [-10, 50],
  tolerance: [0.05, 0.8], engagement: [0.35, 0.7], clearance: [0.1, 0.8], vents: [0, 24], width: [1, 1500], height: [1, 1500],
  postDiameter: [3, 16], pilot: [0.8, 8], mountOffset: [-1500, 1500],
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
  for (const key of ["wall", "radius", "gap", "headroom", "lift", "boardThickness", "tolerance", "engagement", "postDiameter", "clearance", "vents",
    "widthOffset", "depthOffset", "holeWidthOffset", "holeDepthOffset"] as const) {
    const n = data[key];
    if (typeof n === "number" && Number.isFinite(n)) settings[key] = limit(key, n);
  }
  const screw = data.boardScrew;
  if (screw === "M2" || screw === "M2.5" || screw === "M3") settings.boardScrew = screw;
  if (typeof screw === "number" && Number.isFinite(screw)) settings.boardScrew = limit("pilot", screw);
  const posts = data.standoffs;
  if (Array.isArray(posts)) {
    const offset = (v: unknown) => typeof v === "number" && Number.isFinite(v) ? limit("mountOffset", v) : 0;
    settings.standoffs = MOUNT_CORNERS.map((_, i) => ({
      enabled: posts[i]?.enabled !== false, dx: offset(posts[i]?.dx), dz: offset(posts[i]?.dz),
    }));
  }
  if (typeof data.color === "string" && /^#[0-9a-f]{6}$/i.test(data.color)) settings.color = data.color;
  if (data.closure === "rim" || data.closure === "snap" || data.closure === "slide") settings.closure = data.closure;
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

// A single board becomes A when the second board is added. Use that identity in the
// editor too, while keeping existing single-board files unchanged.
export type Enclosures = Partial<Record<string, Enclosure>>;
type Designs = Pick<ProjectFile, "enclosure" | "enclosures">;

export function enclosuresOf(project: Designs): Enclosures {
  return project.enclosures ?? (project.enclosure ? {A: project.enclosure} : {});
}

export function savedEnclosures(board: SavedBoard, designs: Enclosures): Designs {
  if (board.type === "breadboard") return {};
  if (board.panels) return Object.keys(designs).length ? {enclosures: designs} : {};
  return designs.A ? {enclosure: designs.A} : {};
}

export function readEnclosures(board: SavedBoard, data: Record<string, unknown>): Designs {
  if (board.type === "breadboard") return {};
  if (!board.panels) {
    const enclosure = readEnclosure(data.enclosure);
    return enclosure ? {enclosure} : {};
  }
  // Earlier versions kept a single design in the file after adding more boards.
  const raw = data.enclosures && typeof data.enclosures === "object" && !Array.isArray(data.enclosures)
    ? data.enclosures as Record<string, unknown> : {};
  const designs: Enclosures = {};
  for (const {id} of board.panels) {
    const design = readEnclosure(raw[id] ?? (id === "A" ? data.enclosure : undefined));
    if (design) designs[id] = design;
  }
  return savedEnclosures(board, designs);
}

// A clockwise quarter turn in the layout maps (right, front) to (-front, right).
// Side openings measure u towards the front on both ends and to the right on both long walls.
export function turnEnclosure(design: Enclosure): Enclosure {
  const turn = {front: "left", left: "back", back: "right", right: "front"} as const;
  return {
    ...design, widthOffset: design.depthOffset, depthOffset: design.widthOffset,
    holeWidthOffset: design.holeDepthOffset, holeDepthOffset: design.holeWidthOffset,
    standoffs: [2, 0, 3, 1].map(i => {
      const {enabled, dx, dz} = design.standoffs[i];
      return {enabled, dx: -dz || 0, dz: dx};
    }),
    openings: design.openings.map(hole => {
      if (hole.face === "lid") return {...hole, u: -hole.v || 0, v: hole.u,
        ...(hole.shape === "round" ? {} : {width: hole.height, height: hole.width})};
      return {...hole, face: turn[hole.face], u: hole.face === "left" || hole.face === "right" ? -hole.u || 0 : hole.u};
    }),
  };
}
