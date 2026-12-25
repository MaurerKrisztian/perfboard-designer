import {Group, MeshStandardMaterial, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {Gap, tray} from "../moulding";
import {fitFont, ink, PITCH, SceneKit, tubeGeometry, wrappedTexture} from "../scene-kit";
import {lathe, strip} from "../shapes";
import {bodyBounds, pin} from "./part-geometry";

export interface CellLayout {
  // Cell size in mm (AA: 14.5 × 50.5, 18650: 18.6 × 65).
  diameter: number;
  length: number;
  wrap: string;
  // One entry per cell, from the back of the holder to its front: whether its + end points to +x.
  plusTowardRight: boolean[];
}

const FLOOR = 1.2, WALL = 1.6;
// How far a cell's + stands out of its can.
const NUB = 1.4;
const ACROSS = new Vector3(0, 0, 1);

// Open holder for cylindrical cells laid along x: a moulded tray, its long sides cut low to lift a cell
// out by, with a contact at each end of each cell: a sprung leaf against its +, a coil against its -.
export function buildCellHolder(kit: SceneKit, definition: AdvancedComponentDefinition, layout: CellLayout): Group {
  const group = new Group();
  const bounds = bodyBounds(definition);
  const {left, right, back, width, depth, centerX, centerZ} = bounds;
  const {diameter, length, plusTowardRight} = layout;
  const plastic = kit.blackPlasticMaterial;
  const high = FLOOR + diameter * 0.75, low = FLOOR + diameter * 0.36, shoulder = 7;
  const gaps = (["front", "back"] as const).map((side): Gap => ({side, from: left + shoulder, to: right - shoulder, top: low}));
  group.add(kit.solid(tray(bounds, high, FLOOR, WALL, {gaps, radius: 1, edge: 0.2}), plastic));

  const across = depth / plusTowardRight.length, axis = FLOOR + diameter / 2 + 0.3;
  const text = definition.id === "battery-18650" ? "18650" : "1.5V";
  plusTowardRight.forEach((plusRight, index) => {
    const z = back + (index + 0.5) * across;
    // A rib keeps two cells apart.
    if (index) group.add(kit.box(width - 2 * WALL, 4, 1.2, plastic, new Vector3(centerX, FLOOR + 1.9, z - across / 2)));
    const cell = buildCell(kit, layout, text, plusRight);
    cell.position.set(centerX, axis, z);
    group.add(cell);
    for (const side of [-1, 1]) {
      const contact = buildContact(kit, diameter, (width - 2 * WALL - length) / 2, (side > 0) === plusRight);
      contact.rotation.y = side > 0 ? Math.PI : 0;
      contact.position.set(centerX + side * (width / 2 - WALL), axis, z);
      group.add(contact);
    }
  });
  // Two cells are in series: one strip joins their contacts at the end away from the pins.
  if (plusTowardRight.length > 1) group.add(kit.box(0.25, 3, across, kit.metal("nickel"), new Vector3(left + WALL + 0.12, axis - 1.5, centerZ)));
  for (const {dx, dy} of definition.pinOffsets) group.add(pin(kit, dx * PITCH, dy * PITCH, FLOOR + 0.3, 0.8, 0.4));
  return group;
}

// A cell lying along x round the origin, `text` printed along it between its + and its -.
function buildCell(kit: SceneKit, {diameter, length, wrap}: CellLayout, text: string, plusRight: boolean): Group {
  const radius = diameter / 2, can = length - NUB, turn = plusRight ? -1 : 1;
  const map = wrappedTexture(radius, can, (ctx, round) => {
    ctx.fillStyle = ink(wrap);
    ctx.fillRect(-round / 2, 0, round, can);
    ctx.fillStyle = ink("#dfe5ea");
    ctx.fillRect(-round / 2, 3, round, 1.6);
    // Along it, between its top and its front, to be read from either.
    ctx.translate(turn * round * 0.16, can / 2);
    ctx.rotate(turn * Math.PI / 2);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const line = plusRight ? `−  ${text}  +` : `+  ${text}  −`;
    fitFont(ctx, line, can * 0.7, radius * 0.75, "800");
    ctx.fillText(line, 0, 0);
  });
  // Made standing on its -: the wrap, shrunk in over its ends, and the bare metal it leaves.
  const cell = new Group();
  const film = kit.paint(wrap, 0.32), nickel = kit.metal("nickel", 0.3);
  // The metal runs on a little way under the wrap's lip.
  const lip = radius * 0.8, bare = lip + 0.3, post = radius * 0.38;
  cell.add(kit.solid(lathe([[radius, 0.2], [radius, can - 0.2]], {segments: 40, from: 180}), new MeshStandardMaterial({map, roughness: 0.32, envMapIntensity: 0.75})));
  cell.add(kit.solid(lathe([[lip, 0.15], [lip, 0], [radius - 0.2, 0], [radius, 0.2]], {segments: 40}), film));
  cell.add(kit.solid(lathe([[radius, can - 0.2], [radius - 0.2, can], [lip, can], [lip, can - 0.15]], {segments: 40}), film));
  cell.add(kit.solid(lathe([[0, 0.15], [bare, 0.15]], {segments: 40}), nickel));
  cell.add(kit.solid(lathe([[bare, can - 0.15], [post + 0.4, can - 0.15], [post, can + 0.1], [post, length - 0.3], [post - 0.3, length], [0, length]], {segments: 40}), nickel));
  cell.rotation.z = turn * Math.PI / 2;
  cell.children.forEach(piece => piece.position.y = -length / 2);
  return cell;
}

// The contact on an end wall at x = 0, looking to +x, where its cell is `gap` mm off.
function buildContact(kit: SceneKit, diameter: number, gap: number, plus: boolean): Group {
  const group = new Group();
  const metal = kit.metal("nickel");
  // Its plate, from below the cell's middle to just under the top of the wall.
  const foot = -0.3 * diameter, top = 0.25 * diameter - 0.7;
  group.add(kit.box(0.4, top - foot, diameter * 0.6, metal, new Vector3(0.2, (top + foot) / 2, 0)));
  if (plus) {
    const at = (x: number, y: number) => new Vector3(x, y, 0);
    group.add(kit.solid(strip([[at(0.5, foot + 0.4), 5], [at(gap - 0.2, -1), 4], [at(gap - 0.2, 1), 4], [at(0.6, top - 0.4), 5]], 0.35, ACROSS, 0.8), metal));
  } else {
    const turns = 3, steps = 24 * turns;
    const line = Array.from({length: steps + 1}, (_, i) => {
      const along = i / steps, angle = along * turns * 2 * Math.PI, radius = diameter * (0.21 - 0.08 * along);
      return new Vector3(0.6 + (gap - 0.8) * along, Math.cos(angle) * radius, Math.sin(angle) * radius);
    });
    const coil = tubeGeometry([line], 0.4, 7);
    coil.userData.outline = false;
    group.add(kit.solid(coil, metal));
  }
  return group;
}
