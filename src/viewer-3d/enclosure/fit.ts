import {Box3, Mesh, Vector3} from "three";
import {advancedDefinitionFor, modelIdFor} from "../../parts/custom-parts";
import {rotateOffset} from "../../parts/rotate-offset";
import {boardAppearance} from "../../project-file/board-appearance";
import {Enclosure, Face, Opening} from "../../project-file/enclosure";
import {gridToPx} from "../../project-file/grid";
import {mountingHoles} from "../../project-file/mounting-holes";
import {offBoardRefs} from "../../project-file/off-board";
import type {ProjectFile} from "../../project-file/project-file";
import {BoardModel} from "../board-model";
import {BOARD_THICKNESS, LEAD_TIP_Y, PITCH} from "../scene-kit";
import {solidsOf} from "../merge-meshes";
import {bodyBounds} from "../parts/part-geometry";
import {potShaftHeight} from "../parts/potentiometer";
import {planStandoffs} from "./standoffs";
import {placeSnaps, SNAP, snapWindow} from "./snap-fit";
import {edgeSupports, measureObstacles, Obstacles, overlaps, PEG_RADIUS, Rect} from "./edge-supports";

export type Point = {x: number; z: number};
export type Port = Point & {id: string; ref: string; name: string; y: number; face: Face; width: number; height: number};

// Project the model's button, lens or connector axis onto its panel. These are editable starting
// sizes for access holes. A plug, switch cap or light pipe can need a different diameter.
function portsFor(project: ProjectFile, model: BoardModel): Port[] {
  const ports: Port[] = [];
  for (const part of project.placedStandardComponents) {
    if (part.definitionId !== "led" && part.definitionId !== "led-3mm") continue;
    const [x, z] = part.from.map((v, i) => gridToPx((v + part.to[i]) / 2));
    const size = part.definitionId === "led" ? 5.5 : 3.5;
    ports.push({id: part.instanceId ?? part.ref, ref: part.ref, name: "LED", face: "lid", width: size, height: size,
      ...model.frame.point(x, z, model.partLift(part.ref))});
  }
  for (const part of project.placedAdvancedComponents) {
    const def = advancedDefinitionFor(part);
    if (!def || model.partIsUnder(part.ref)) continue;
    const id = modelIdFor(part);
    const body = bodyBounds(def);
    const add = (direction: "right" | "front" | "left" | "lid", heightAbove: number, width: number, height = width) => {
      const centre = rotateOffset(id === "potentiometer" ? 2 * PITCH : body.centerX, body.centerZ, part.rotation);
      const sides: Face[] = ["right", "front", "left", "back"];
      const face = direction === "lid" ? "lid" : sides[(part.rotation / 90 + ["right", "front", "left"].indexOf(direction)) % 4];
      ports.push({
        id: part.instanceId ?? part.ref, ref: part.ref, name: def.name, face, width, height,
        x: model.frame.x(gridToPx(part.at[0])) + centre.x, z: model.frame.z(gridToPx(part.at[1])) + centre.y,
        y: model.partLift(part.ref) + heightAbove,
      });
    };
    if (id === "dc-barrel-jack") add("right", 6.5, 10);
    else if (id === "audio-jack-3-5mm") add("right", 2.5, 8);
    else if (id.startsWith("rca-jack-")) add("right", 6.9, 11);
    // A corrected one opens the other way from one on an older board (footprint-corrections.ts).
    else if (id.startsWith("phone-jack-")) add(def.front?.side === "left" ? "left" : "right", 7.9, 12);
    else if (id === "potentiometer") add("front", potShaftHeight(def), 8);
    else if (id === "potentiometer-dual") add("right", 6, 8);
    else if (id.startsWith("screw-terminal-")) add("front", id.includes("254") ? 3.1 : 3.8, Math.ceil(body.width + 1), 6);
    else if (id.startsWith("toggle-")) add("lid", 0, 7);
    else if (id === "rotary-encoder" || id.startsWith("panel-button-")) add("lid", 0, 8);
    else if (id.startsWith("rotary-switch-")) add("lid", 0, 10.2);
    else if (id.startsWith("binding-post-")) add("lid", 0, 11.6);
    else if (id === "footswitch-3pdt") add("lid", 0, 12.6);
    else if (id === "push-button") add("lid", 0, 5);
    else if (id.startsWith("tactile-")) add("lid", 0, 4.5);
    else if (id.startsWith("rgb-led-") || id === "ws2812d-f5") add("lid", 0, 5.5);
    else if (id.startsWith("seven-segment-") || id.startsWith("keypad-") || id === "rocker-switch") {
      const turn = part.rotation % 180;
      add("lid", 0, Math.ceil(turn ? body.depth : body.width), Math.ceil(turn ? body.width : body.depth));
    }
  }
  return ports;
}

// A lens or shaft can stick out of a linked hole. Measure each solid once, along its port axis
// and radially around that axis. Keep the flange, nut and any other solid that does not fully fit
// through the hole inside the case, even if the opening is subsequently shrunk or moved.
function portProfile(port: Port, model: BoardModel) {
  const meshSizes: {reach: number; radius: number}[] = [];
  const {face} = port;
  const axis = face === "lid" ? "y" : isEnd(face) ? "x" : "z";
  const sign = face === "back" || face === "left" ? -1 : 1;
  const point = new Vector3();
  const part = model.partObject(port.ref);
  part?.updateWorldMatrix(true, true);
  part?.traverse(child => {
    if (!(child instanceof Mesh)) return;
    const positions = child.geometry.getAttribute("position");
    // A part's solids of one material are one mesh: a shaft may be, with the body it stands in.
    for (const [first, count] of solidsOf(child)) {
      let reach = -Infinity, radius = 0;
      for (let i = first; i < first + count; i++) {
        point.fromBufferAttribute(positions, i).applyMatrix4(child.matrixWorld);
        const u = isEnd(face) ? point.z - port.z : point.x - port.x;
        const v = face === "lid" ? point.z - port.z : point.y - port.y;
        radius = Math.max(radius, Math.hypot(u, v));
        reach = Math.max(reach, sign * point[axis]);
      }
      meshSizes.push({reach, radius});
    }
  });
  return {...port, axis, sign, meshSizes, bounds: model.partBounds(port.ref) ?? new Box3()} as const;
}

// Read once, before the preview moves the board. The actual assembled model includes bottom
// parts, overhanging bodies, bent wires, raised modules and off-board hardware.
export function measureBoard(project: ProjectFile, model: BoardModel) {
  const {board} = project;
  const {width, depth} = model.frame;
  const bounds = new Box3(new Vector3(-width / 2, LEAD_TIP_Y, -depth / 2), new Vector3(width / 2, 0, depth / 2));
  let tallest = "";
  const targets = model.pickTargets();
  const fixed = new Box3();
  const ports = portsFor(project, model).map(port => portProfile(port, model));
  const linked = new Set(ports.map(port => port.ref));
  for (const {bounds: box, item} of targets) {
    if (box.max.y > bounds.max.y) tallest = item.kind === "part" ? item.ref : "Jumper";
    bounds.union(box);
    if (item.kind === "wire" || !linked.has(item.ref)) fixed.union(box);
  }
  const holes = board.type !== "breadboard" && boardAppearance(board).mounting ? mountingHoles(board) : [];
  // What a standoff would run into under the board.
  const underneath = targets.filter(({item, bounds: box, bottom}) => item.kind === "wire"
    ? project.wires[item.index].side === "bottom" || project.wires[item.index].kind === "solder"
    : bottom || box.min.y < LEAD_TIP_Y - 0.5).map(({bounds: box}) => box);
  return {
    width, depth, fixed, tallest, holes: holes.length, ports, underneath,
    holeWidth: holes.length ? 2 * Math.abs(holes[0].x) : 0, holeDepth: holes.length ? 2 * Math.abs(holes[0].y) : 0,
    obstacles: measureObstacles(project, model),
    offBoard: offBoardRefs(project).size, above: Math.ceil(bounds.max.y * 10) / 10,
    minLift: Math.ceil((-bounds.min.y - BOARD_THICKNESS + 0.8) * 10) / 10,
  };
}

export type BoardMeasurements = ReturnType<typeof measureBoard>;

export const isEnd = (face: Face) => face === "left" || face === "right";
export const openingHeight = (hole: Opening) => hole.shape === "round" ? hole.width : hole.height;
export const POST_RADIUS = 3.4;
// Side rails project into the box. The retaining frame drops through the
// narrowest opening and sits just below the floor of the sliding channel.
export const SLIDE = {rail: 2, frameGap: 0.2, band: 3, frameThickness: 2, fit: 0.35, frameClearance: 6, railClearance: 3};
export const RIM_DEPTH = 2;
export const RIM_WIDTH = 1.4;

// The board as the user measured it. Its grid, and so its parts, stay in the middle.
function realBoard(layout: BoardMeasurements, settings: Enclosure) {
  const size = (mm: number, offset: number, least: number) => Math.max(least, Math.round((mm + offset) * 100) / 100);
  const board = {
    ...layout,
    width: size(layout.width, settings.widthOffset, 5), depth: size(layout.depth, settings.depthOffset, 5),
    holeWidth: size(layout.holeWidth, settings.holeWidthOffset, 0), holeDepth: size(layout.holeDepth, settings.holeDepthOffset, 0),
  };
  const {width, depth} = board;
  board.fixed = layout.fixed.clone().union(new Box3(new Vector3(-width / 2, LEAD_TIP_Y, -depth / 2), new Vector3(width / 2, 0, depth / 2)));
  return board;
}

// Connect each foot to the nearest side of the removable ring. Work in
// case coordinates so the same rectangles can reserve space under lid cuts.
function frameArm(width: number, depth: number, {x, z}: Point): Rect {
  const half = SLIDE.band / 2;
  const arm = {x0: x - half, x1: x + half, z0: z - half, z1: z + half};
  if (width / 2 - Math.abs(x) < depth / 2 - Math.abs(z)) {
    if (x < 0) arm.x0 = -width / 2;
    else arm.x1 = width / 2;
  } else if (z < 0) arm.z0 = -depth / 2;
  else arm.z1 = depth / 2;
  return arm;
}

function lidArea(hole: Opening): Rect {
  const w = hole.width / 2 + 0.6, d = openingHeight(hole) / 2 + 0.6;
  return {x0: hole.u - w, x1: hole.u + w, z0: hole.v - d, z1: hole.v + d};
}

export function planCase(layout: BoardMeasurements, settings: Enclosure) {
  const board = realBoard(layout, settings);
  const {wall, closure, tolerance} = settings;
  const window = closure === "snap" ? snapWindow(wall, tolerance) : undefined;
  const sliding = closure === "slide";
  const byEdges = settings.supports && (settings.edges || !board.holes);
  const needsFrame = sliding && byEdges;
  const gap = sliding ? Math.max(needsFrame ? SLIDE.frameClearance : SLIDE.railClearance, settings.gap) : window ? Math.max(SNAP.gap, settings.gap) : settings.gap;
  const screws = closure === "screws";
  const bounds = board.fixed;
  for (const port of board.ports) {
    const box = port.bounds.clone();
    const hole = settings.openings.find(item => item.follow === port.id);
    if (hole?.shape === "round" && !(sliding && port.face === "lid")) {
      const clearance = hole.width / 2 - Math.hypot(hole.u, hole.v) - 0.15;
      const {axis} = port;
      let inside = port[axis] * port.sign;
      for (const mesh of port.meshSizes) if (mesh.radius > clearance) inside = Math.max(inside, mesh.reach);
      if (port.sign > 0) box.max[axis] = Math.min(box.max[axis], inside);
      else box.min[axis] = Math.max(box.min[axis], -inside);
    }
    bounds.union(box);
  }
  const x = -(bounds.min.x + bounds.max.x) / 2, z = -(bounds.min.z + bounds.max.z) / 2;
  // Pins of a fixed length reach further out below a board thinner than the 3D model's.
  const thinner = Math.max(0, BOARD_THICKNESS - settings.boardThickness);
  const lift = Math.max(Math.round((board.minLift + thinner) * 100) / 100, settings.lift);
  const boardY = wall + lift + settings.boardThickness;
  // Keep the entire stroke of both clips outside the assembly. Their tips
  // clear the board supports, and even a flared window stays above the floor.
  const up = (n: number) => Math.ceil(n * 100 - 1e-6) / 100;
  const minimum = sliding ? 24 : window ? Math.max(20, 2 * window.margin + 1) : 16;
  const width = up(Math.max(minimum, bounds.max.x - bounds.min.x + 2 * (gap + (screws ? 6.6 : 0))) + 2 * wall);
  const depth = up(Math.max(minimum, bounds.max.z - bounds.min.z + 2 * gap) + 2 * wall);
  const top = boardY + Math.max(5, Math.ceil(bounds.max.y * 10) / 10) + Math.max(sliding ? 3 : screws ? 0 : RIM_DEPTH + 0.5, settings.headroom);
  const seam = up(window ? Math.max(top, boardY + SNAP.drop + 0.8, wall + window.bottom + window.flare + 1.5) : top);
  const height = up(seam + (sliding ? Math.max(3, wall) : wall));
  // A rounded inner corner cuts into the available rectangle on the 45 degree diagonal.
  // Leave a flat at the rail entrance. A tangent cut can collapse to zero width in an STL.
  const radius = Math.min(settings.radius, sliding ? wall - 0.4 : wall + (screws ? 5 : gap * 3), Math.min(width, depth) / 2 - 0.1,
    window ? Math.max(width, depth) / 2 - window.margin - 0.1 : Infinity);
  const posts: Point[] = [];
  if (screws) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      posts.push({x: sx * (width / 2 - wall - 3.1), z: sz * (depth / 2 - wall - 3.1)});
    }
  }
  const mounting = planStandoffs(board, settings, {width, depth, radius, x, z, posts, postRadius: POST_RADIUS});
  const frameWidth = width - 2 * (wall + SLIDE.rail + SLIDE.fit);
  const frameDepth = depth - 2 * (wall + SLIDE.fit);
  const rim = sliding ? SLIDE.rail + SLIDE.fit + SLIDE.band : screws ? 0 : (window ? SNAP.stopDepth : RIM_WIDTH) + tolerance;
  const slots: Opening[] = [];
  const count = Math.max(0, Math.min(settings.vents, Math.floor((width - 2 * (wall + (screws ? 8 : rim + 2))) / 4)));
  for (let i = 0; i < count; i++) {
    slots.push({face: "lid", shape: "slot", u: (i - (count - 1) / 2) * 4, v: 0,
      width: 2, height: Math.min(42, (depth - 2 * wall) * 0.48, depth - 2 * (wall + rim + 0.8))});
  }
  const reach = board.ports.map(port => {
    const wallPosition = port.face === "lid" ? height - boardY
      : isEnd(port.face) ? width / 2 - port.sign * x : depth / 2 - port.sign * z;
    return {id: port.id, distance: Math.max(...port.meshSizes.map(m => m.reach)) - wallPosition};
  });
  const openings = settings.openings.map(hole => {
    const port = board.ports.find(p => p.id === hole.follow);
    if (!port) return hole;
    return {...hole, face: port.face, u: hole.u + (isEnd(port.face) ? port.z + z : port.x + x),
      v: hole.v + (port.face === "lid" ? port.z + z : boardY + port.y)};
  });

  // Preserve the structural edges, screw bores and lid seat. Invalid edits remain selectable
  // and repairable, but never silently yield a partial STL.
  const lidSeat = sliding ? SLIDE.frameThickness + SLIDE.frameGap : screws ? 0 : RIM_DEPTH;
  const errors = openings.map((hole, index) => {
    const {face, u, v} = hole;
    const w = hole.width / 2, h = openingHeight(hole) / 2;
    const end = isEnd(face);
    if (hole.follow && !board.ports.some(p => p.id === hole.follow)) return "Linked part is missing. Unlink or remove this cutout.";
    if (face === "lid") {
      const margin = wall + rim + 0.8;
      const corner = Math.max(0, radius - margin);
      const dx = Math.max(0, Math.abs(u) + w + margin + corner - width / 2);
      const dz = Math.max(0, Math.abs(v) + h + margin + corner - depth / 2);
      if (Math.hypot(dx, dz) > corner) return "Move inside the lid rim.";
      if (posts.some(p => Math.hypot(Math.max(0, Math.abs(p.x - u) - w), Math.max(0, Math.abs(p.z - v) - h)) < 3.4)) {
        return "Too close to a lid screw.";
      }
    } else {
      const edge = Math.max(radius, wall + (screws ? 6.6 : 0)) + 0.8;
      if (Math.abs(u) + w > (end ? depth : width) / 2 - edge) return "Move away from the corner or screw post.";
      if (v - h < wall + 0.8 || v + h > seam - lidSeat - 0.8) return "Leave space above the floor and below the lid.";
    }
    if (openings.some((other, i) => index !== i && face === other.face &&
      Math.abs(u - other.u) < w + other.width / 2 + 0.6 && Math.abs(v - other.v) < h + openingHeight(other) / 2 + 0.6)) {
      return "Too close to another cutout.";
    }
    return "";
  });
  const valid = openings.filter((_, i) => !errors[i]);
  const snaps = window ? placeSnaps(width, depth, radius, wall, seam, window, valid) : [];
  const snapError = window && !snaps.length ? "No room for opposing tabs. Move wall cutouts, increase side clearance or choose another lid." : "";
  // The ledges support the board. The feet come down from the lid or from
  // a stationary frame whose arms must also clear the lid openings.
  const lidCuts = valid.filter(hole => hole.face === "lid").map(lidArea);
  const armFits = (peg: Point) => {
    const arm = frameArm(frameWidth, frameDepth, {x: peg.x + x, z: peg.z + z});
    return !lidCuts.some(cut => overlaps(arm, cut));
  };
  const edges = byEdges
    ? edgeSupports(board.width, board.depth, settings.clearance, {
      left: width / 2 - wall - (screws ? 6.5 : 0) - board.width / 2 + x,
      right: width / 2 - wall - (screws ? 6.5 : 0) - board.width / 2 - x,
      back: depth / 2 - wall - board.depth / 2 + z, front: depth / 2 - wall - board.depth / 2 - z,
    }, withOpenings(board, valid, {x, z, width, depth, boardY}), needsFrame ? armFits : undefined) : undefined;
  const supports = (edges?.supports ?? []).map(r => ({x0: r.x0 + x, x1: r.x1 + x, z0: r.z0 + z, z1: r.z1 + z}));
  const pegs = (edges?.pegs ?? []).map(p => ({x: p.x + x, z: p.z + z}));

  const frame = needsFrame ? {width: frameWidth, depth: frameDepth,
    arms: pegs.map(peg => frameArm(frameWidth, frameDepth, peg))} : undefined;
  const slideError = frame && ((edges?.corners ?? 0) < 3 || pegs.length < 3)
    ? "The frame needs three clear support corners and three feet. Move parts or cutouts, or change board mounting." : "";

  // Suppress individual slots around panel openings, preserving a printable web between them.
  const vents = slots.filter(slot => !openings.some((hole, index) => !errors[index] && hole.face === "lid"
    && Math.abs(slot.u - hole.u) < hole.width / 2 + 1.8 && Math.abs(hole.v) < (openingHeight(hole) + slot.height) / 2 + 0.8)
    && !frame?.arms.some(arm => overlaps(arm, lidArea(slot)))
    && !pegs.some(p => Math.abs(slot.u - p.x) < PEG_RADIUS + 1.8 && Math.abs(p.z) < PEG_RADIUS + slot.height / 2 + 0.8));
  return {settings, width, depth, height, boardWidth: board.width, boardDepth: board.depth, holeWidth: board.holeWidth, holeDepth: board.holeDepth, radius, seam, boardY, lift, x, z, posts, ...mounting, supports, pegs, corners: edges?.corners ?? 0,
    openings, vents, errors, reach, snaps, snapError, frame, slideError};
}

// The cutouts as things in the way, in from the board's centre like the rest: a wall's from the wall
// to a little inside the board's edge, room for a plug.
function withOpenings(board: Pick<BoardMeasurements, "width" | "depth" | "obstacles">, openings: Opening[],
  at: {x: number; z: number; width: number; depth: number; boardY: number}): Obstacles {
  const below = [...board.obstacles.below], above = [...board.obstacles.above];
  for (const hole of openings) {
    const w = hole.width / 2 + 0.6, h = openingHeight(hole) / 2 + 0.6;
    if (hole.face === "lid") {
      above.push({x0: hole.u - w - at.x, x1: hole.u + w - at.x, z0: hole.v - h - at.z, z1: hole.v + h - at.z});
      continue;
    }
    const inset = 5;
    const rect = isEnd(hole.face)
      ? {x0: hole.face === "left" ? -at.width : board.width / 2 - inset, x1: hole.face === "left" ? inset - board.width / 2 : at.width,
        z0: hole.u - w - at.z, z1: hole.u + w - at.z}
      : {x0: hole.u - w - at.x, x1: hole.u + w - at.x,
        z0: hole.face === "back" ? -at.depth : board.depth / 2 - inset, z1: hole.face === "back" ? inset - board.depth / 2 : at.depth};
    if (hole.v - h < at.boardY) below.push(rect);
    if (hole.v + h > at.boardY) above.push(rect);
  }
  return {below, above};
}

export type CasePlan = ReturnType<typeof planCase>;

// A short pair of opposing walls with the same clips, rim and print orientation
// as the selected enclosure. No board, posts or cutouts to change the fit.
export function snapTestPlan(settings: Enclosure): CasePlan {
  const {wall, tolerance} = settings;
  const window = snapWindow(wall, tolerance);
  const radius = Math.min(settings.radius, wall + 1.5);
  const width = Math.max(20 + 2 * wall, 2 * (Math.max(radius, wall) + window.margin + 1));
  const depth = 14 + 2 * wall;
  const seam = wall + window.bottom + window.flare + 1.5;
  return {
    settings: {...settings, closure: "snap", openings: [], vents: 0, supports: false},
    width, depth, radius, seam, height: seam + wall,
    snaps: placeSnaps(width, depth, radius, wall, seam, window, []), snapError: "", frame: undefined, slideError: "",
    boardWidth: 0, boardDepth: 0, holeWidth: 0, holeDepth: 0, boardY: 0, x: 0, z: 0, lift: 0,
    corners: 0, posts: [], mounts: [], sites: [], mountError: "", supports: [], pegs: [], openings: [], vents: [], errors: [], reach: [],
  };
}
