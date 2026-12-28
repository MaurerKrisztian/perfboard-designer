import {Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {SceneKit, textPlane} from "../scene-kit";
import {arc, Outline, outline, prism, roundCorners} from "../shapes";
import {addLeads, bodyBounds} from "./part-geometry";

// The grille of a DHT's housing (Aosong's drawings): five rows of openings, square ones in the middle
// columns and long ones either side that run round onto its sides, and notches in its top edge.
interface Housing {
  body: number;
  // The lowest row's middle over the housing's foot, the rows' pitch and how tall an opening is.
  rise: number;
  pitch: number;
  opening: number;
  // The middle columns: how far apart, and how wide a square opening (or a notch) is.
  columns: number;
  square: number;
  // Where a long opening starts, from the middle.
  slot: number;
  notch: number;
  // How far back from the front face the openings go.
  reach: number;
}

const ROWS = 5;
const DHT22: Housing = {body: 20, rise: 5.4, pitch: 2.5, opening: 1.5, columns: 2.32, square: 1.55, slot: 3.87, notch: 2.4, reach: 4.4};
const DHT11: Housing = {body: 15.5, rise: 5.2, pitch: 1.8, opening: 1.0, columns: 2.03, square: 1.1, slot: 3.4, notch: 1.6, reach: 3};
const WALL = 1;

// A rectangle from z = back to front, its corners rounded differently at each end.
function footprint(width: number, back: number, front: number, backRadius: number, frontRadius: number): Outline {
  const [w, r, f] = [width / 2, backRadius, frontRadius];
  return [...arc(w - f, front - f, f, 0, 90, 4), ...arc(f - w, front - f, f, 90, 180, 4), ...arc(r - w, back + r, r, 180, 270, 3), ...arc(w - r, back + r, r, 270, 360, 3)];
}

// DHT11/DHT22: an upright plastic housing, closed at the back, its front (+z) a grille the sensor
// breathes through; the bigger one has a tab with a screw hole on top.
export function buildDhtSensor(kit: SceneKit, definition: AdvancedComponentDefinition, color: string, height: number, name: string): Group {
  const group = new Group();
  const {width, centerX, front, back} = bodyBounds(definition);
  const bottom = 1;
  const h = height > 20 ? DHT22 : DHT11;
  const plastic = kit.paint(color, 0.45);
  const add = (points: Outline, from: number, to: number, options: Parameters<typeof prism>[2] = {}) =>
    group.add(kit.solid(prism(points, to - from, options), plastic, centerX, bottom + from, 0));

  // The back half, closed; the front one stands against it, a parting line between them.
  const middle = front - h.reach;
  add(footprint(width, back, middle, 0.5, 0.12), 0, h.body, {chamfer: 0.3});
  const shell = footprint(width, middle, front, 0.12, 0.7);
  const gridFrom = h.rise - h.opening / 2, gridTo = h.rise + (ROWS - 1) * h.pitch + h.opening / 2;
  add(shell, 0, gridFrom, {chamfer: 0.2, base: 0.3});
  // Ribs between the rows, round the front and both sides.
  const [side, inner] = [width / 2, width / 2 - WALL];
  const rib = roundCorners(outline([side, middle], [side, front], [-side, front], [-side, middle], [-inner, middle], [-inner, front - WALL], [inner, front - WALL], [inner, middle]), 0.5, 3);
  for (let row = 1; row < ROWS; row++) {
    const y = gridFrom + row * h.pitch;
    add(rib, y - (h.pitch - h.opening), y, {chamfer: 0.2});
  }
  // The upright bars, just behind the ribs' faces.
  const edges = [h.square / 2, h.columns - h.square / 2, h.columns + h.square / 2, h.slot];
  for (const [from, to] of [[edges[0], edges[1]], [edges[2], edges[3]]]) for (const way of [-1, 1]) {
    group.add(kit.box(to - from, gridTo - gridFrom + 0.4, WALL - 0.1, plastic, new Vector3(centerX + way * (from + to) / 2, bottom + (gridFrom + gridTo) / 2, front - WALL / 2 - 0.1), 0.18));
  }
  // Above the grille, notched along its top edge, each notch open down into the housing.
  const cavity = outline([inner, middle + 0.4], [inner, front - WALL], [-inner, front - WALL], [-inner, middle + 0.4]);
  add(shell, gridTo, h.body - h.notch, {chamfer: 0, base: 0.2, holes: [cavity]});
  const comb: Outline = [];
  for (const column of [1, 0, -1]) {
    const [right, left] = [column * h.columns + h.square / 2, column * h.columns - h.square / 2];
    comb.push(...outline([right, front], [right, middle + 0.4], [left, middle + 0.4], [left, front]));
  }
  add([...arc(side - 0.7, front - 0.7, 0.7, 0, 90, 4), ...comb, ...arc(0.7 - side, front - 0.7, 0.7, 90, 180, 4), ...outline([-side, middle], [side, middle])], h.body - h.notch, h.body, {chamfer: 0.2, base: 0});

  // What shows through the openings: the sensor's board with its humidity element, thermistor and chip.
  const board = (x: number, y: number, w: number, tall: number, thick: number, seen: string, roughness = 0.5) =>
    group.add(kit.box(w, tall, thick, kit.paint(seen, roughness), new Vector3(centerX + x * width, bottom + y * h.body, middle + thick / 2 - 0.02)));
  board(0, 0.49, inner * 2, h.body * 0.68, 0.25, "#0d4450");
  board(-0.2, 0.55, width * 0.34, h.body * 0.3, 0.9, "#b9a78a");
  board(0.22, 0.62, width * 0.2, h.body * 0.2, 1, "#17191c");

  if (h === DHT22) {
    // The tab it's screwed down by, standing up from its back edge.
    const tab = roundCorners(outline([7.5, 0.3], [7.5, -0.1], [5.1, -4.5], [4.4, -5], [-4.4, -5], [-5.1, -4.5], [-7.5, -0.1], [-7.5, 0.3]), 1, 5);
    const plate = kit.solid(prism(tab, 1.4, {chamfer: 0.18, holes: [arc(0, -2.1, 1.5, 0, 345, 23)]}), plastic, centerX, bottom + h.body, back);
    plate.rotation.x = Math.PI / 2;
    group.add(plate);
  }
  const label = textPlane(name, width * 0.6, h.rise * 0.42, h === DHT22 ? "#7b8794" : "#164a78");
  label.position.set(centerX, bottom + gridFrom * 0.48, front + 0.012);
  group.add(label);
  addLeads(group, kit, definition.pinOffsets, bottom + 0.3, 0.5, 0.25);
  return group;
}
