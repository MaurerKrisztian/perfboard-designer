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
import {bodyBounds} from "../parts/part-geometry";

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
    const add = (direction: "right" | "front" | "lid", heightAbove: number, width: number, height = width) => {
      const centre = rotateOffset(id === "potentiometer" ? 2 * PITCH : body.centerX, body.centerZ, part.rotation);
      const sides: Face[] = ["right", "front", "left", "back"];
      const face = direction === "lid" ? "lid" : sides[(part.rotation / 90 + Number(direction === "front")) % 4];
      ports.push({
        id: part.instanceId ?? part.ref, ref: part.ref, name: def.name, face, width, height,
        x: model.frame.x(gridToPx(part.at[0])) + centre.x, z: model.frame.z(gridToPx(part.at[1])) + centre.y,
        y: model.partLift(part.ref) + heightAbove,
      });
    };
    if (id === "dc-barrel-jack") add("right", 6.5, 10);
    else if (id === "audio-jack-3-5mm") add("right", 2.5, 8);
    else if (id.startsWith("rca-jack-")) add("right", 6.9, 11);
    else if (id.startsWith("phone-jack-")) add("right", 7.9, 12);
    else if (id === "potentiometer") add("front", 6.6, 8);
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

// A lens or shaft can stick out of a linked hole. Measure each mesh once, along its port axis
// and radially around that axis. Keep the flange, nut and any other mesh that does not fully fit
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
    let reach = -Infinity, radius = 0;
    for (let i = 0; i < positions.count; i++) {
      point.fromBufferAttribute(positions, i).applyMatrix4(child.matrixWorld);
      const u = isEnd(face) ? point.z - port.z : point.x - port.x;
      const v = face === "lid" ? point.z - port.z : point.y - port.y;
      radius = Math.max(radius, Math.hypot(u, v));
      reach = Math.max(reach, sign * point[axis]);
    }
    meshSizes.push({reach, radius});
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
  const fixed = bounds.clone();
  const ports = portsFor(project, model).map(port => portProfile(port, model));
  const linked = new Set(ports.map(port => port.ref));
  for (const {bounds: box, item} of targets) {
    if (box.max.y > bounds.max.y) tallest = item.kind === "part" ? item.ref : "Jumper";
    bounds.union(box);
    if (item.kind === "wire" || !linked.has(item.ref)) fixed.union(box);
  }
  const holes = board.type !== "breadboard" && boardAppearance(board).mounting ? mountingHoles(board) : [];
  const free = holes.filter(({x, y}) => !targets.some(({item, bounds: box, bottom}) => {
    if (item.kind === "wire" ? project.wires[item.index].side !== "bottom" && project.wires[item.index].kind !== "solder"
      : !bottom && box.min.y >= LEAD_TIP_Y - 0.5) return false;
    return Math.hypot(Math.max(box.min.x - x, 0, x - box.max.x), Math.max(box.min.z - y, 0, y - box.max.z)) < 2.6;
  }));
  return {
    width, depth, fixed, tallest, holes: holes.length, free, ports,
    offBoard: offBoardRefs(project).size, above: Math.ceil(bounds.max.y * 10) / 10,
    minLift: Math.ceil((-bounds.min.y - BOARD_THICKNESS + 0.8) * 10) / 10,
  };
}

export type BoardMeasurements = ReturnType<typeof measureBoard>;

export const isEnd = (face: Face) => face === "left" || face === "right";
export const openingHeight = (hole: Opening) => hole.shape === "round" ? hole.width : hole.height;
export const POST_RADIUS = 3.4;
export const RIM_DEPTH = 2;
export const RIM_WIDTH = 1.4;

export function planCase(board: BoardMeasurements, settings: Enclosure) {
  const {wall, gap, closure, tolerance} = settings;
  const screws = closure === "screws";
  const bounds = board.fixed.clone();
  for (const port of board.ports) {
    const box = port.bounds.clone();
    const hole = settings.openings.find(item => item.follow === port.id);
    if (hole?.shape === "round") {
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
  const lift = Math.max(board.minLift, settings.lift);
  const boardY = wall + lift + BOARD_THICKNESS;
  // Leave two channels for lid posts outside the assembly. An inset rim instead needs room
  // above the components. Round upwards, keeping nominal stock sizes exact.
  const up = (n: number) => Math.ceil(n * 100 - 1e-6) / 100;
  const width = up(Math.max(16, bounds.max.x - bounds.min.x + 2 * (gap + (screws ? 6.6 : 0))) + 2 * wall);
  const depth = up(Math.max(16, bounds.max.z - bounds.min.z + 2 * gap) + 2 * wall);
  const seam = up(boardY + Math.max(5, Math.ceil(bounds.max.y * 10) / 10) + Math.max(screws ? 0 : RIM_DEPTH + 0.5, settings.headroom));
  const height = up(seam + wall);
  // A rounded inner corner cuts into the available rectangle on the 45 degree diagonal.
  const radius = Math.min(settings.radius, wall + (screws ? 5 : gap * 3), Math.min(width, depth) / 2 - 0.1);
  const posts: Point[] = [];
  if (screws) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      posts.push({x: sx * (width / 2 - wall - 3.1), z: sz * (depth / 2 - wall - 3.1)});
    }
  }
  const mounts = settings.supports ? board.free.map(hole => ({x: x + hole.x, z: z + hole.y})) : [];
  const rim = screws ? 0 : RIM_WIDTH + tolerance;
  const slots: Opening[] = [];
  const count = Math.max(0, Math.min(settings.vents, Math.floor((width - 2 * (wall + (screws ? 8 : rim + 2))) / 4)));
  for (let i = 0; i < count; i++) {
    slots.push({face: "lid", shape: "slot", u: (i - (count - 1) / 2) * 4, v: 0,
      width: 2, height: Math.min(42, (depth - 2 * wall) * 0.48)});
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
      if (v - h < wall + 0.8 || v + h > seam - (screws ? 0 : RIM_DEPTH) - 0.8) return "Leave space above the floor and below the lid.";
    }
    if (openings.some((other, i) => index !== i && face === other.face &&
      Math.abs(u - other.u) < w + other.width / 2 + 0.6 && Math.abs(v - other.v) < h + openingHeight(other) / 2 + 0.6)) {
      return "Too close to another cutout.";
    }
    return "";
  });
  // Suppress individual slots around panel openings, preserving a printable web between them.
  const vents = slots.filter(slot => !openings.some((hole, index) => !errors[index] && hole.face === "lid"
    && Math.abs(slot.u - hole.u) < hole.width / 2 + 1.8 && Math.abs(hole.v) < (openingHeight(hole) + slot.height) / 2 + 0.8));
  return {settings, width, depth, height, radius, seam, boardY, lift, x, z, posts, mounts, openings, vents, errors, reach};
}

export type CasePlan = ReturnType<typeof planCase>;
