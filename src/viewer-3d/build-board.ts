import {
  CircleGeometry, DoubleSide, ExtrudeGeometry, Group, LatheGeometry,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, Path, PlaneGeometry, Vector2, Vector3,
} from "three";
import {BOARD_BOTTOM_Y, BoardFrame, LABEL_FONT, paintedTexture, PITCH, SceneKit, SolderedHole, tubeGeometry} from "./scene-kit";
import type {StackedWire} from "./wire-stack";
import {CUT_GAP_PITCH, STRIP_WIDTH_PITCH} from "../project-file/stripboard-geometry";
import {BREADBOARD_INK, BreadboardLetter, breadboardLetters, channelBox, CORNER_MM, FINISHES, railLines} from "../board-render";
import {SavedBreadboard, SavedStripboard} from "../project-file/project-file";
import {boardAppearance} from "../project-file/board-appearance";
import {boardHoles} from "../project-file/board-holes";
import {buildStock} from "./board-stock";
import {HOLE_RADIUS, instanced, PAD_RADIUS, roundedRect, SURFACE_LIFT} from "./board-geometry";
import {ViewerBoardLayout, ViewerDot, ViewerSolderPath} from "./project-data";
import {breadboardBlocks, breadboardHoles, breadboardShape, BreadboardSize} from "../project-file/breadboard";
import {GRID_PITCH_PX, gridToPx} from "../project-file/grid";
import {wireGauge} from "../project-file/wire-gauge";

// A stripboard's strips and the gap at each cut, the same sizes the editor draws (in mm here).
// Strips stop just short of the grid edges, leaving the board margins bare.
const STRIP_WIDTH = STRIP_WIDTH_PITCH * PITCH;
const CUT_GAP = CUT_GAP_PITCH * PITCH;
const STRIP_END_INSET = 0.4;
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
function buildStrips(frame: BoardFrame, board: SavedStripboard, dots: ViewerDot[]): Group {
  const group = new Group();
  const color = FINISHES[boardAppearance(board).finish].metal;
  const material = new MeshStandardMaterial({color, metalness: 1, roughness: 0.38, side: DoubleSide});
  const y = BOARD_BOTTOM_Y - SURFACE_LIFT;
  const horizontal = board.strips === "horizontal";
  // Each strip runs through one line of holes: a row's y, or a column's x (in canvas pixels).
  const lines = Array.from(new Set(dots.map(dot => horizontal ? dot.y : dot.x)));
  const halfLength = (horizontal ? frame.gridWidth : frame.gridDepth) / 2 - STRIP_END_INSET;

  const breaks = board.cuts.map(([col, row]) => ({x: gridToPx(col), y: gridToPx(row)}));
  for (const line of lines) {
    const cuts = breaks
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

/** The substrate, printed markings and metal on a soldered board, or the plastic block. */
export function buildBoard(kit: SceneKit, {board, dots}: ViewerBoardLayout): Group {
  const {frame} = kit;
  if (board.type === "breadboard") return buildBreadboards(frame, board);
  if (board.panels) {
    const assembly = new Group();
    for (const p of board.panels) {
      const local = new BoardFrame(p);
      const holes = boardHoles(p).map(([x, y]) => ({x: gridToPx(x), y: gridToPx(y)}));
      const slab = buildStock(local, p, holes);
      if (p.type === "stripboard") slab.add(buildStrips(local, p, holes));
      slab.name = p.name ?? "Board " + p.id;
      slab.position.set(frame.x(p.x * GRID_PITCH_PX) + local.gridWidth / 2, 0, frame.z(p.y * GRID_PITCH_PX) + local.gridDepth / 2);
      assembly.add(slab);
    }
    return assembly;
  }
  const group = buildStock(frame, board, dots);
  if (board.type === "stripboard") group.add(buildStrips(frame, board, dots));
  return group;
}

// A solderless breadboard: a thick off-white block, its top at the board's top face so the parts
// stand on it as on any board, with a square opening at each hole, the channel sunk down its middle,
// a red line beside each + rail and a blue one beside each − rail, and the letters and numbers it's
// printed with (breadboard-look.ts, as the flat board's). Nothing on it is soldered.
const BREADBOARD_THICKNESS = 8.5;
const CHANNEL_DEPTH = 1.8;
const HOLE_SIDE = 1.05;

// Several each stand in their place, named at the ends of their channel.
function buildBreadboards(frame: BoardFrame, board: SavedBreadboard): Group {
  const shape = breadboardShape(board.size);
  const local = new BoardFrame({...board, cols: shape.cols, rows: shape.rows});
  const blocks = breadboardBlocks(board);
  const block = buildBreadboard(local, board.size, blocks.length > 1);
  const group = new Group();
  blocks.forEach(({left, top, label}, i) => {
    // They're the same but for their names, so they share what they're made of.
    const one = i ? block.clone() : block;
    one.position.set(frame.x(left * GRID_PITCH_PX) + local.width / 2, 0, frame.z(top * GRID_PITCH_PX) + local.depth / 2);
    group.add(one);
    if (label) group.add(breadboardName(local, breadboardLetters(shape, label).filter(letter => letter.text === label), one.position));
  });
  return group;
}

// A letter's place and size on a breadboard, in mm.
const letterMm = (px: number) => px * PITCH / GRID_PITCH_PX;

function breadboardName(frame: BoardFrame, letters: BreadboardLetter[], at: Vector3): Group {
  const name = new Group();
  const side = letterMm(letters[0].size) * 1.4;
  const texture = paintedTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = BREADBOARD_INK;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `${letters[0].weight} ${w / 1.4}px ${LABEL_FONT}`;
    ctx.fillText(letters[0].text, w / 2, h / 2);
  });
  const ink = new MeshBasicMaterial({map: texture, transparent: true, depthWrite: false});
  name.add(instanced(new PlaneGeometry(side, side).rotateX(-Math.PI / 2), ink, letters.map(({x, y}) => frame.point(x, y, SURFACE_LIFT))));
  name.position.copy(at);
  return name;
}

function buildBreadboard(frame: BoardFrame, size: BreadboardSize, named: boolean): Group {
  const group = new Group();
  const shape = breadboardShape(size);
  // White plastic under these lights is all glare: toned down until it's the flat board's off-white.
  const plastic = new MeshStandardMaterial({color: "#d8d0ba", roughness: 0.75, envMapIntensity: 0.5});
  const box = channelBox(shape, named);
  const slab = (depth: number, channel: boolean) => {
    const outline = roundedRect(frame.width, frame.depth, CORNER_MM);
    if (channel) {
      const [left, right] = [frame.x(box.x), frame.x(box.x + box.width)];
      // The outline's y runs the other way from z once it's laid flat; the channel is in the middle.
      const [near, far] = [frame.z(box.y), frame.z(box.y + box.height)];
      outline.holes.push(new Path([[left, near], [left, far], [right, far], [right, near]].map(([x, z]) => new Vector2(x, z))));
    }
    const geometry = new ExtrudeGeometry(outline, {depth, bevelEnabled: false, curveSegments: 6});
    geometry.rotateX(Math.PI / 2);
    const mesh = new Mesh(geometry, plastic);
    mesh.receiveShadow = true;
    return mesh;
  };
  const base = slab(BREADBOARD_THICKNESS - CHANNEL_DEPTH, false);
  base.position.y = -CHANNEL_DEPTH;
  group.add(slab(CHANNEL_DEPTH, true), base);
  // The holes: dark squares on the top face.
  const holes = breadboardHoles({size}).map(([col, row]) => frame.point(gridToPx(col), gridToPx(row), SURFACE_LIFT + 0.004));
  group.add(instanced(new PlaneGeometry(HOLE_SIDE, HOLE_SIDE).rotateX(-Math.PI / 2), new MeshBasicMaterial({color: "#2a2926"}), holes));
  // Printed on it: the rails' lines, the letters and the numbers.
  const ppm = Math.min(20, 4096 / Math.max(frame.width, frame.depth));
  const scale = PITCH / GRID_PITCH_PX * ppm;
  const texture = paintedTexture(frame.width * ppm, frame.depth * ppm, ctx => {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineCap = "round";
    ctx.lineWidth = 3.5 * scale;
    for (const {from, to, color} of railLines(shape)) {
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(from.x * scale, from.y * scale);
      ctx.lineTo(to.x * scale, to.y * scale);
      ctx.stroke();
    }
    for (const {text, x, y, size, weight, color} of breadboardLetters(shape)) {
      ctx.fillStyle = color ?? BREADBOARD_INK;
      ctx.font = `${weight} ${size * scale}px ${LABEL_FONT}`;
      ctx.fillText(text, x * scale, y * scale);
    }
  });
  const print = new Mesh(new PlaneGeometry(frame.width, frame.depth).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({map: texture, transparent: true, depthWrite: false}));
  print.position.y = SURFACE_LIFT;
  group.add(print);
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
    joints.add(instanced(geometry, material, face.map(h => new Vector3(h.x, BOARD_BOTTOM_Y - SURFACE_LIFT, h.z))));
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
// Keep the original conductor size for custom drawing widths without a known gauge.
const CUSTOM_CONDUCTOR_RADIUS = 0.26;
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
 *  pin, or goes into a screw terminal's opening, its bare end in the clamp.
 *  Meshes: the insulation, the bare ends, and any plugs. */
export function buildWire(kit: SceneKit, wire: StackedWire): Group {
  const {frame} = kit;
  const group = new Group();
  const conductor = kit.standard("wire-conductor", {color: "#d0d4d8", metalness: 1, roughness: 0.3});
  const insulation = kit.standard(`wire:${wire.color}`, {color: wire.color, roughness: 0.45});
  const {line: points, radius, joined, fitted, onPin} = wire;
  const gauge = wireGauge(wire.width);
  const conductorRadius = gauge ? gauge.diameterMm / 2 : CUSTOM_CONDUCTOR_RADIUS;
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
    ? [stripped, new Vector3(hole.x, wire.bottom ? BOARD_BOTTOM_Y - conductorRadius : stripped.y, hole.z)]
    : [stripped, new Vector3(hole.x, stripped.y, hole.z), new Vector3(hole.x, through, hole.z)]);
  // Into a screw terminal: the bare end on into the clamp.
  for (const end of [fitted.from, fitted.to]) {
    if (end?.kind === "screw") bare.push([end.opening, end.opening.clone().addScaledVector(end.inward, SCREW_BARE_END)]);
  }
  if (bare.length) group.add(tube(bare, conductorRadius, conductor, 8));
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
