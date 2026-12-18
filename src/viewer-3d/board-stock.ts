import {
  BackSide, CircleGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, Path, PlaneGeometry, RingGeometry, ShapeGeometry, Vector3,
} from "three";
import {boardLetters, CORNER_MM, edgePadLayout, FINISHES, MOUNT_MM, mountingHoles, PAD_MM, silkColor, squarePad} from "../board-render";
import type {SavedPerfboard, SavedStripboard} from "../project-file/project-file";
import {boardSizeMm} from "../project-file/board-size";
import {toGridPos} from "../project-file/grid";
import type {ViewerDot} from "./project-data";
import {BOARD_BOTTOM_Y, BOARD_THICKNESS, BoardFrame, LABEL_FONT, paintedTexture, PITCH} from "./scene-kit";
import {HOLE_RADIUS, instanced, PAD_RADIUS, roundedRect, SURFACE_LIFT} from "./board-geometry";

type Stock = SavedPerfboard | SavedStripboard;

// Original file colours.
export const COPPER_COLOR = "#c98a4f";
const PERFBOARD_COLOR = "#0e5a27";
const STRIPBOARD_COLOR = "#7a5230";

function bore(x = 0, y = 0, radius = HOLE_RADIUS) {
  return new Path().absarc(x, y, radius, 0, Math.PI * 2, true);
}

function substrate(frame: BoardFrame, board: Stock, drilled: boolean) {
  const appearance = board.appearance;
  const radius = appearance?.rounded === false ? 0 : CORNER_MM;
  const shape = roundedRect(frame.width, frame.depth, radius);
  if (appearance?.mounting) {
    for (const {x, y} of mountingHoles(board)) shape.holes.push(bore(x, y, MOUNT_MM / 2));
  }
  if (drilled) shape.holes.push(roundedRect(frame.gridWidth, frame.gridDepth, 0));
  const geometry = new ExtrudeGeometry(shape, {depth: BOARD_THICKNESS, bevelEnabled: false, curveSegments: 10});
  geometry.rotateX(Math.PI / 2);
  const color = appearance?.color ?? (board.type === "perfboard" ? PERFBOARD_COLOR : STRIPBOARD_COLOR);
  const mask = new MeshStandardMaterial({color, roughness: 0.78});
  // The broad face picks up both the room reflections and the key light.
  // Keep the darker solder masks distinct under that combined illumination.
  if (appearance) {
    mask.envMapIntensity = 0.45;
    mask.color.multiplyScalar(0.72);
  }
  const materials = appearance ? [mask, new MeshStandardMaterial({
    color: appearance.sides === "double" ? "#817658" : "#734d2c", roughness: 0.9,
  })] : mask;
  const slab = new Mesh(geometry, materials);
  slab.receiveShadow = true;
  return {slab, mask};
}

function perforatedSquare(width: number, radius: number) {
  const shape = roundedRect(width, width, radius);
  shape.holes.push(bore());
  return new ShapeGeometry(shape, 10).rotateX(-Math.PI / 2);
}

// The border surrounds a tiled grid. Triangulate one perforated cell and instance it
// over the grid, instead of asking the polygon triangulator to cut thousands of holes.
function drilledGrid(frame: BoardFrame, dots: ViewerDot[], mask: MeshStandardMaterial, plated: boolean) {
  const grid = new Group();
  const tile = perforatedSquare(PITCH, 0);
  const positions = dots.map(dot => frame.point(dot.x, dot.y, 0));
  grid.add(instanced(tile, mask, positions));
  grid.add(instanced(tile.clone().rotateX(Math.PI), mask, positions).translateY(BOARD_BOTTOM_Y));
  const sleeve = new CylinderGeometry(HOLE_RADIUS, HOLE_RADIUS, BOARD_THICKNESS, 20, 1, true);
  const inside = new MeshStandardMaterial({
    color: plated ? "#25251e" : "#1d170f", metalness: plated ? 0.3 : 0, roughness: 0.9, side: BackSide,
  });
  grid.add(instanced(sleeve, inside, positions).translateY(BOARD_BOTTOM_Y / 2));
  return grid;
}

function padsAndHoles(frame: BoardFrame, board: Stock, dots: ViewerDot[], drilled: boolean) {
  const group = new Group();
  const a = board.appearance;
  const metal = new MeshStandardMaterial({
    color: a ? FINISHES[a.finish].metal : COPPER_COLOR, metalness: a ? 0.83 : 1, roughness: 0.38, side: DoubleSide,
  });
  const round: Vector3[] = [], square: Vector3[] = [], holes: Vector3[] = [];
  for (const dot of dots) {
    const pads = a && squarePad(a.pads, ...toGridPos(dot)) ? square : round;
    for (const y of [SURFACE_LIFT, BOARD_BOTTOM_Y - SURFACE_LIFT]) {
      if (board.type === "perfboard" && (y < 0 || a?.sides !== "single")) pads.push(frame.point(dot.x, dot.y, y));
      if (!drilled) holes.push(frame.point(dot.x, dot.y, y + Math.sign(y) * 0.002));
    }
  }
  const edges = a && edgePadLayout(board, a);
  if (edges) {
    const shape = roundedRect(edges.width, edges.height, PAD_MM / 2);
    const positions = edges.centers.map(({x, y}) => new Vector3(x, BOARD_BOTTOM_Y - SURFACE_LIFT, y));
    if (a.sides === "double") {
      for (const {x, y} of edges.centers) positions.push(new Vector3(x, SURFACE_LIFT, y));
    }
    group.add(instanced(new ShapeGeometry(shape).rotateX(-Math.PI / 2), metal, positions));
  }
  const padRadius = a ? PAD_MM / 2 : PAD_RADIUS;
  if (round.length) group.add(instanced(new RingGeometry(HOLE_RADIUS, padRadius, 24).rotateX(-Math.PI / 2), metal, round));
  if (square.length) group.add(instanced(perforatedSquare(PAD_MM, 0.08), metal, square));
  if (holes.length) {
    const dark = new MeshBasicMaterial({color: "#040604", side: DoubleSide});
    group.add(instanced(new CircleGeometry(HOLE_RADIUS, 16).rotateX(-Math.PI / 2), dark, holes));
  }
  return group;
}

// One transparent print per face. Its letters use the same positions and names as
// the SVG. The underside is flipped around z, so both faces read left to right.
function silkscreen(frame: BoardFrame, board: Stock, color: string, below: boolean) {
  const {width, depth} = frame;
  const ppm = Math.min(20, 2048 / Math.max(width, depth));
  const texture = paintedTexture(width * ppm, depth * ppm, (ctx, w, h) => {
    ctx.translate(w / 2, h / 2);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    for (const label of boardLetters(board, below)) {
      ctx.font = `600 ${label.size * ppm}px ${LABEL_FONT}`;
      ctx.fillText(label.text, label.x * ppm, label.y * ppm, label.maxWidth * ppm);
    }
  });
  const geometry = new PlaneGeometry(width, depth).rotateX(-Math.PI / 2);
  if (below) geometry.rotateZ(Math.PI);
  const ink = new MeshStandardMaterial({map: texture, transparent: true, depthWrite: false, roughness: 0.8});
  const mesh = new Mesh(geometry, ink);
  mesh.position.y = below ? BOARD_BOTTOM_Y - SURFACE_LIFT : SURFACE_LIFT;
  return mesh;
}

export function buildStock(frame: BoardFrame, board: Stock, dots: ViewerDot[]) {
  const group = new Group();
  const a = board.appearance;
  const border = a && boardSizeMm(board).bordered;
  // Crops without margins have no surrounding frame. Keep the lightweight disc holes
  // on those, stripboards and original boards.
  const drilled = !!border && board.type === "perfboard";
  const {slab, mask} = substrate(frame, board, drilled);
  group.add(slab);
  if (drilled) group.add(drilledGrid(frame, dots, mask, a?.sides === "double"));
  group.add(padsAndHoles(frame, board, dots, drilled));
  if (border && a.silk !== "none") {
    const color = silkColor(a);
    group.add(silkscreen(frame, board, color, false), silkscreen(frame, board, color, true));
  }
  return group;
}
