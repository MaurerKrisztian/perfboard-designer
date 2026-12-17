import {
  CircleGeometry, DoubleSide, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry, Matrix4,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, RingGeometry, Shape, Vector2, Vector3,
} from "three";
import {BOARD_BOTTOM_Y, BOARD_THICKNESS, BoardFrame, PITCH, SceneKit, SolderedHole, tubeGeometry} from "./scene-kit";
import type {StackedWire} from "./wire-stack";
import {CUT_GAP_PITCH, STRIP_WIDTH_PITCH} from "../project-file/stripboard-geometry";
import {ViewerBoard, ViewerBoardLayout, ViewerDot, ViewerSolderPath} from "./project-data";
import {breadboardShape, BreadboardSize} from "../project-file/breadboard";
import {gridToPx} from "../project-file/grid";

const PERFBOARD_COLOR = "#0e5a27";
// Stripboards are usually SRBP (paper-based), a warm brown.
const STRIPBOARD_COLOR = "#7a5230";
const COPPER_COLOR = "#c98a4f";
const HOLE_RADIUS = 0.5;
const PAD_RADIUS = 0.95;
const CORNER_RADIUS = 1.2;
// A stripboard's strips and the gap at each cut, the same sizes the editor draws (in mm here).
// Strips stop just short of the grid edges, leaving the board margins bare.
const STRIP_WIDTH = STRIP_WIDTH_PITCH * PITCH;
const CUT_GAP = CUT_GAP_PITCH * PITCH;
const STRIP_END_INSET = 0.4;
// Lifts pads/holes off the faces they sit on so they don't z-fight with the board.
const SURFACE_LIFT = 0.015;

function roundedRect(width: number, depth: number, radius: number): Shape {
  const x = -width / 2, y = -depth / 2;
  const shape = new Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + depth - radius);
  shape.quadraticCurveTo(x + width, y + depth, x + width - radius, y + depth);
  shape.lineTo(x + radius, y + depth);
  shape.quadraticCurveTo(x, y + depth, x, y + depth - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

function instanced(geometry: CircleGeometry | RingGeometry, material: MeshBasicMaterial | MeshStandardMaterial, positions: Vector3[]): InstancedMesh {
  const mesh = new InstancedMesh(geometry, material, positions.length);
  const matrix = new Matrix4();
  positions.forEach((position, i) => mesh.setMatrixAt(i, matrix.makeTranslation(position.x, position.y, position.z)));
  mesh.receiveShadow = true;
  return mesh;
}

function buildSlab(frame: BoardFrame, color: string): Mesh {
  const geometry = new ExtrudeGeometry(roundedRect(frame.width, frame.depth, CORNER_RADIUS), {depth: BOARD_THICKNESS, bevelEnabled: false, curveSegments: 6});
  // The shape is drawn in XY and extruded along +z; lay it flat with the top face at y=0.
  geometry.rotateX(Math.PI / 2);
  const slab = new Mesh(geometry, new MeshStandardMaterial({color, roughness: 0.78}));
  slab.receiveShadow = true;
  return slab;
}

/** The holes, on both faces, with a copper ring round each on a perfboard (a stripboard's copper
 *  is its strips). */
function buildPadsAndHoles(frame: BoardFrame, dots: ViewerDot[], padEveryHole: boolean): Group {
  const group = new Group();
  const padMaterial = new MeshStandardMaterial({color: COPPER_COLOR, metalness: 1, roughness: 0.38, side: DoubleSide});
  const holeMaterial = new MeshBasicMaterial({color: "#040604", side: DoubleSide});
  const padGeometry = new RingGeometry(HOLE_RADIUS, PAD_RADIUS, 24).rotateX(-Math.PI / 2);
  const holeGeometry = new CircleGeometry(HOLE_RADIUS, 16).rotateX(-Math.PI / 2);

  for (const faceY of [SURFACE_LIFT, BOARD_BOTTOM_Y - SURFACE_LIFT]) {
    if (padEveryHole) group.add(instanced(padGeometry, padMaterial, dots.map(dot => frame.point(dot.x, dot.y, faceY))));
    // Holes sit a hair above their pads' plane so the black disc always wins the depth test.
    const holeY = faceY + Math.sign(faceY || 1) * 0.002;
    group.add(instanced(holeGeometry, holeMaterial, dots.map(dot => frame.point(dot.x, dot.y, holeY))));
  }
  return group;
}

// The stretches of copper along one strip, as [from, to] in mm along it: the whole strip, minus a
// gap at each cut.
function stripRuns(start: number, end: number, cuts: number[]): [number, number][] {
  const runs: [number, number][] = [];
  let from = start;
  for (const cut of [...cuts].sort((a, b) => a - b)) {
    if (cut - CUT_GAP / 2 > from) runs.push([from, cut - CUT_GAP / 2]);
    from = Math.max(from, cut + CUT_GAP / 2);
  }
  if (end > from) runs.push([from, end]);
  return runs;
}

/** A stripboard's copper strips, on its bottom face: one per row (or column) of holes. */
function buildStrips(frame: BoardFrame, board: Extract<ViewerBoard, {type: "stripboard"}>, dots: ViewerDot[]): Group {
  const group = new Group();
  const material = new MeshStandardMaterial({color: COPPER_COLOR, metalness: 1, roughness: 0.38, side: DoubleSide});
  const y = BOARD_BOTTOM_Y - SURFACE_LIFT;
  const horizontal = board.strips === "horizontal";
  // Each strip runs through one line of holes: a row's y, or a column's x (in canvas pixels).
  const lines = Array.from(new Set(dots.map(dot => horizontal ? dot.y : dot.x)));
  const halfLength = (horizontal ? frame.gridWidth : frame.gridDepth) / 2 - STRIP_END_INSET;

  for (const line of lines) {
    const cuts = board.cuts
      .filter(cut => (horizontal ? cut.y : cut.x) === line)
      .map(cut => horizontal ? frame.x(cut.x) : frame.z(cut.y));
    for (const [from, to] of stripRuns(-halfLength, halfLength, cuts)) {
      const length = to - from;
      const geometry = horizontal ? new PlaneGeometry(length, STRIP_WIDTH) : new PlaneGeometry(STRIP_WIDTH, length);
      // PlaneGeometry stands in XY; lay it flat, facing down.
      geometry.rotateX(Math.PI / 2);
      const strip = new Mesh(geometry, material);
      const middle = (from + to) / 2;
      strip.position.set(horizontal ? middle : frame.x(line), y, horizontal ? frame.z(line) : middle);
      strip.receiveShadow = true;
      group.add(strip);
    }
  }
  return group;
}

/** The board itself: a rounded slab with a hole at every grid dot, and its copper. A perfboard
 *  has a pad around every hole, on both faces; a stripboard has bare SRBP on top and copper
 *  strips underneath, broken at each cut. */
export function buildBoard(kit: SceneKit, project: Pick<ViewerBoardLayout, "board" | "dots">): Group {
  const {frame} = kit;
  const {board, dots} = project;
  const group = new Group();
  if (board.type === "breadboard") {
    group.add(buildBreadboard(frame, board.size, dots));
  } else if (board.type === "stripboard") {
    group.add(buildSlab(frame, STRIPBOARD_COLOR));
    group.add(buildStrips(frame, board, dots));
    group.add(buildPadsAndHoles(frame, dots, false));
  } else {
    group.add(buildSlab(frame, PERFBOARD_COLOR));
    group.add(buildPadsAndHoles(frame, dots, true));
  }
  return group;
}

// A solderless breadboard: a thick off-white block, its top at the board's top face so the parts
// stand on it as on any board, with a square opening at each hole, the channel down its middle, and
// a red line beside each + rail and a blue one beside each − rail. Nothing on it is soldered.
const BREADBOARD_THICKNESS = 8.5;
const BREADBOARD_COLOR = "#eeebe2";
const HOLE_SIDE = 1.05;

function buildBreadboard(frame: BoardFrame, size: BreadboardSize, dots: ViewerDot[]): Group {
  const group = new Group();
  const geometry = new ExtrudeGeometry(roundedRect(frame.width, frame.depth, CORNER_RADIUS), {depth: BREADBOARD_THICKNESS, bevelEnabled: false, curveSegments: 6});
  geometry.rotateX(Math.PI / 2);
  const block = new Mesh(geometry, new MeshStandardMaterial({color: BREADBOARD_COLOR, roughness: 0.62}));
  block.receiveShadow = true;
  group.add(block);
  const y = SURFACE_LIFT;
  // The holes: dark squares on the top face.
  const holeGeometry = new PlaneGeometry(HOLE_SIDE, HOLE_SIDE).rotateX(-Math.PI / 2);
  const holeMaterial = new MeshBasicMaterial({color: "#2a2926"});
  const holes = new InstancedMesh(holeGeometry, holeMaterial, dots.length);
  const matrix = new Matrix4();
  dots.forEach((dot, i) => {
    const at = frame.point(dot.x, dot.y, y + 0.002);
    holes.setMatrixAt(i, matrix.makeTranslation(at.x, at.y, at.z));
  });
  group.add(holes);
  const shape = breadboardShape(size);
  const pxOf = (grid: number) => gridToPx(grid);
  // The channel: a shaded groove between rows e and f, the length of the strips.
  const [first, second] = shape.channel;
  const top = frame.z(pxOf(first) - 9), bottom = frame.z(pxOf(second) + 9);
  const left = frame.x(pxOf(0) + 25), right = frame.x(pxOf(shape.columns + 1) - 25);
  const channel = new Mesh(new PlaneGeometry(right - left, bottom - top).rotateX(-Math.PI / 2), new MeshStandardMaterial({color: "#d8d4c8", roughness: 0.8}));
  channel.position.set((left + right) / 2, y, (top + bottom) / 2);
  group.add(channel);
  // The rails' lines, on the side of each rail away from its partner.
  for (const rail of shape.rails) {
    const partner = shape.rails.find(other => other.side === rail.side && other !== rail);
    const outward = partner && partner.row > rail.row ? -1 : 1;
    const z = frame.z(pxOf(rail.row) + outward * 18);
    const from = frame.x(pxOf(rail.cols[0]) - 20), to = frame.x(pxOf(rail.cols[rail.cols.length - 1]) + 20);
    const line = new Mesh(new PlaneGeometry(to - from, 0.35).rotateX(-Math.PI / 2), new MeshBasicMaterial({color: rail.sign === "+" ? "#d63a3a" : "#2f62c9"}));
    line.position.set((from + to) / 2, y, z);
    group.add(line);
  }
  return group;
}

// A solder path's trail between its holes: a rod this thick, squashed flat against the copper.
const SOLDER_PATH_RADIUS = 0.5;
const SOLDER_PATH_FLATTEN = 0.45;

/** A solder path on the bottom face: a flattened trail of solder from hole to hole, and a joint on
 *  every hole it covers (registered with the kit, for buildSolderJoints). */
export function buildSolderPath(kit: SceneKit, path: ViewerSolderPath): Mesh {
  const material = kit.standard("solder", {color: "#d7dbe0", metalness: 1, roughness: 0.22});
  const geometry = tubeGeometry([path.points.map(p => kit.frame.point(p.x, p.y, 0))], SOLDER_PATH_RADIUS, 12);
  geometry.scale(1, SOLDER_PATH_FLATTEN, 1);
  const trail = new Mesh(geometry, material);
  trail.position.y = BOARD_BOTTOM_Y - SURFACE_LIFT;
  trail.castShadow = true;
  for (const hole of path.holes) kit.solder(hole.x, hole.y);
  return trail;
}

/** Every solder path, on the bottom face. */
export function buildSolderPaths(kit: SceneKit, paths: ViewerSolderPath[]): Group {
  const group = new Group();
  for (const path of paths) group.add(buildSolderPath(kit, path));
  return group;
}

/** A solder fillet on the exposed lead and a filled pad on the other face. Built
 *  last, once every part has registered its holes with the kit. */
export function buildSolderJoints(kit: SceneKit, holes: SolderedHole[] = Array.from(kit.solderedHoles.values())): Group | null {
  if (holes.length === 0) return null;
  const profile = [
    new Vector2(PAD_RADIUS, 0),
    new Vector2(0.86, 0.18),
    new Vector2(0.66, 0.42),
    new Vector2(0.46, 0.68),
    new Vector2(0.34, 0.92),
    new Vector2(0, 1.0),
  ];
  // Lathe builds upward from the pad; flip it to hang down from the bottom face.
  const geometry = new LatheGeometry(profile, 20).rotateX(Math.PI);
  const material = new MeshStandardMaterial({color: "#d7dbe0", metalness: 1, roughness: 0.22});
  const group = new Group();
  // Just over the hole's black disc (which sits 0.002 above its pad), and a little wider than the
  // hole, so a rim shows round a wire's end or a lead, inside the copper ring.
  const fill = new CircleGeometry(HOLE_RADIUS + 0.25, 24).rotateX(-Math.PI / 2);
  for (const top of [false, true]) {
    const face = holes.filter(hole => !!hole.top === top);
    if (!face.length) continue;
    const joints = new Group();
    joints.add(instanced(geometry as unknown as CircleGeometry, material, face.map(h => new Vector3(h.x, BOARD_BOTTOM_Y - SURFACE_LIFT, h.z))));
    joints.add(instanced(fill, material, face.map(h => new Vector3(h.x, SURFACE_LIFT + 0.004, h.z))));
    if (top) {
      joints.scale.y = -1;
      joints.position.y = BOARD_BOTTOM_Y;
    }
    group.add(joints);
  }
  return group;
}

// A wire's insulation stops this far (mm) short of each end hole, as a stripped jumper's does,
// though never more than this share of the wire, so a short one keeps some insulation.
const STRIP_LENGTH = 0.8;
const MAX_STRIP_SHARE = 0.3;
// The bare tinned copper inside.
const CONDUCTOR_RADIUS = 0.26;
// How far (mm) a lead's bare end goes into a screw terminal's clamp.
const SCREW_BARE_END = 2.6;

/** `line` with `cut` mm taken off its start, following it round any bend. */
function trimStart(line: Vector3[], cut: number): Vector3[] {
  let left = cut;
  for (let i = 1; i < line.length; i++) {
    const run = line[i].distanceTo(line[i - 1]);
    if (run >= left) return [line[i - 1].clone().lerp(line[i], run ? left / run : 0), ...line.slice(i)];
    left -= run;
  }
  return line.slice(-1);
}

function lineLength(line: Vector3[]): number {
  return line.reduce((sum, p, i) => i ? sum + p.distanceTo(line[i - 1]) : 0, 0);
}

/** A jumper wire, laid out by stackWires() (wire-stack.ts): one continuous insulated tube along
 *  its centreline, so its bends and its rises over what it clears are just insulation; its free ends
 *  are stripped, the bare tinned copper bending down into the hole to its joint underneath, so it
 *  reads as soldered there (a wire on the solder side goes up into the hole from below). An end
 *  that's a plain bend (`joined`, two wires making one bend in a hole) runs on to the hole's middle
 *  and rounds off there, meeting the other wire's as one bent wire. A lead's end fastened to a
 *  connector (`fitted`) isn't soldered: it comes out of the top of a plug's housing standing on the
 *  pin, or goes into a screw terminal's opening, its bare end in the clamp. Thickness follows the
 *  editor's thin/normal/thick gauges. Meshes: the insulation, the bare ends, and any plugs. */
export function buildWire(kit: SceneKit, wire: StackedWire): Group {
  const {frame} = kit;
  const group = new Group();
  const conductor = kit.standard("wire-conductor", {color: "#d0d4d8", metalness: 1, roughness: 0.3});
  const insulation = kit.standard(`wire:${wire.color}`, {color: wire.color, roughness: 0.45});
  const {line: points, radius, joined, fitted, onPin} = wire;
  const tube = (lines: Vector3[][], r: number, material: MeshStandardMaterial, segments: number) => {
    const mesh = new Mesh(tubeGeometry(lines, r, segments), material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };
  // The insulation, cut square where it's stripped back from each free end.
  const strip = Math.min(STRIP_LENGTH, lineLength(points) * MAX_STRIP_SHARE);
  let insulated = points;
  if (!joined.from && !fitted.from) insulated = trimStart(insulated, strip);
  if (!joined.to && !fitted.to) insulated = trimStart([...insulated].reverse(), strip).reverse();
  group.add(tube([insulated], radius, insulation, 12));
  // A joined end's round corner.
  for (const [isJoined, at] of [[joined.from, points[0]], [joined.to, points[points.length - 1]]] as const) {
    if (isJoined) group.add(kit.ball(at, radius, insulation));
  }

  // From where the insulation stops, over the hole and down through it.
  const through = wire.bottom ? 0.4 : BOARD_BOTTOM_Y - 1.1;
  const ends = [
    ...(joined.from || fitted.from ? [] : [{hole: points[0], stripped: insulated[0]}]),
    ...(joined.to || fitted.to ? [] : [{hole: points[points.length - 1], stripped: insulated[insulated.length - 1]}]),
  ];
  const isOnPin = (i: number) => ends[i].hole === points[0] ? onPin.from : onPin.to;
  const bare = ends.map(({hole, stripped}, i) => isOnPin(i)
    ? [stripped, new Vector3(hole.x, wire.bottom ? BOARD_BOTTOM_Y - CONDUCTOR_RADIUS : stripped.y, hole.z)]
    : [stripped, new Vector3(hole.x, stripped.y, hole.z), new Vector3(hole.x, through, hole.z)]);
  // Into a screw terminal: the bare end on into the clamp.
  for (const end of [fitted.from, fitted.to]) {
    if (end?.kind === "screw") bare.push([end.opening, end.opening.clone().addScaledVector(end.inward, SCREW_BARE_END)]);
  }
  if (bare.length) group.add(tube(bare, CONDUCTOR_RADIUS, conductor, 8));
  // A plug on a header's pin, the wire coming out of its top.
  for (const end of [fitted.from, fitted.to]) {
    if (end?.kind !== "plug") continue;
    const material = end.pale ? kit.standard("jst-nylon", {color: "#efe6cc", roughness: 0.6}) : kit.blackPlasticMaterial;
    group.add(kit.box(end.across, Math.abs(end.top - end.base), end.deep, material, new Vector3(end.at.x, (end.base + end.top) / 2, end.at.z)));
  }
  ends.forEach(({hole}, i) => {
    // Soldered to a lifted part's pin in the air: a bead of solder round the pin there.
    if (isOnPin(i)) group.add(kit.ball(new Vector3(hole.x, hole.y, hole.z), radius * 1.15, kit.standard("solder", {color: "#d7dbe0", metalness: 1, roughness: 0.22})));
    else {
      const at = frame.toPx(hole.x, hole.z);
      kit.solder(Math.round(at.x), Math.round(at.y));
    }
  });
  return group;
}
