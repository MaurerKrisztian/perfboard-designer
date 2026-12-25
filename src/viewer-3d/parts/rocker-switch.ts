import {Group, Mesh, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {PITCH, SceneKit} from "../scene-kit";
import {circle, loft, Outline, outline, prism, rectangle} from "../shapes";
import {solderLug} from "./hardware";
import {bodyBounds} from "./part-geometry";

const HALF_LENGTH = 8.5;
// How far each half of the rocker slopes up from its middle, which is how far it tips either way, so the
// half that's pressed lies level.
const SLOPE = 11.5 * Math.PI / 180;
// The rocker's top, `x` from its middle: a soft valley, each half a little hollow for a fingertip.
const rise = (x: number) => 0.2 + Math.hypot(x, 1.5) * Math.tan(SLOPE) - 0.14 * Math.sin(x / HALF_LENGTH * Math.PI) ** 2;

/** A solid with an outline drawn in x and y, `depth` deep from front to back round z = 0. */
function upright(points: Outline, depth: number, chamfer: number) {
  return prism(points, depth, {chamfer}).rotateX(-Math.PI / 2).translate(0, 0, depth / 2);
}

// A snap-in rocker switch standing on its two solder tabs, as the 2D artwork has it from above: the
// body with the wings that hold it in a panel, the bezel, and the rocker in its opening, its I end
// pressed down (on) and its O end up.
export function buildRockerSwitch(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {width, depth, centerX, centerZ} = bodyBounds(definition);
  const bottom = 1.5, bezelBottom = 12.5, bezelTop = 14.5;
  const black = kit.blackPlasticMaterial, white = kit.paint("#eef2f5", 0.5);
  const at = (mesh: Mesh | Group, y: number, x = 0, z = 0) => {
    mesh.position.set(centerX + x, y, centerZ + z);
    group.add(mesh);
    return mesh;
  };

  const opening = rectangle(17.7, 11.9, 0.5);
  at(kit.solid(loft(rectangle(18.6, 12.6, 0.5), [[0, 0.35], [0.35, 0], [6.6, 0]]), black), bottom);
  // A wall between its tabs, underneath.
  at(kit.solid(prism(rectangle(1, 10, 0.3), 1, {chamfer: 0, base: 0.15}), black), bottom - 0.8);
  at(kit.solid(prism(rectangle(19, 13, 0.4), bezelBottom - 8, {chamfer: 0.15, holes: [opening]}), black), 8.05);
  at(kit.solid(loft(rectangle(width, depth, 1.2), [[0, 0.15], [0.15, 0], [1.1, 0], [1.5, 0.12], [1.8, 0.4], [2, 0.8]], {holes: [opening]}), black), bezelBottom);
  // The wings spring out under the bezel, in the panel's cut-out; ribs centre it the other way.
  const wing = outline([9.2, 12.4], [10.1, 12.4], [10.1, 11.5], [10.35, 11.3], [10.35, 10.9], [9.7, 9.4], [9.2, 9.2]);
  for (const side of [-1, 1]) {
    at(kit.solid(upright(wing.map(p => p.clone().setX(p.x * side)), 6.4, 0.12), black), 0);
    for (const x of [-6, 6]) at(kit.box(1, 6, 0.5, black, new Vector3()), 9, x, side * 6.6);
  }

  const rocker = new Group();
  const top = Array.from({length: 23}, (_, i) => (i - 11) / 11 * (HALF_LENGTH - 0.45)).map(x => [x, rise(x)] as const);
  const end = (side: number) => [[side * (HALF_LENGTH - 0.12), rise(HALF_LENGTH) - 0.12], [side * HALF_LENGTH, rise(HALF_LENGTH) - 0.42], [side * (HALF_LENGTH - 0.35), -3.4]] as const;
  rocker.add(kit.solid(upright(outline(...top, ...end(1), [0, -4], ...[...end(-1)].reverse()), 11.4, 0.28), kit.paint("#26292e", 0.42)));
  // Its marks, in the middle of each half.
  const bar = kit.solid(prism(rectangle(0.65, 3.9, 0.3), 0.14, {chamfer: 0}), white, -4.6, rise(4.6) - 0.03, 0);
  bar.rotation.z = -SLOPE;
  const ring = kit.solid(prism(circle(1.8, 32), 0.14, {chamfer: 0, holes: [circle(1.25, 32)]}), white, 4.6, rise(4.6) - 0.03, 0);
  ring.rotation.z = SLOPE;
  rocker.add(bar, ring);
  rocker.rotation.z = SLOPE;
  at(rocker, bezelTop - 0.1);

  for (const {dx, dy} of definition.pinOffsets) {
    const tab = solderLug(kit, bottom + 0.1, 2.8, 0.8);
    tab.rotation.y = Math.PI / 2;
    tab.position.set(dx * PITCH, 0, dy * PITCH);
    group.add(tab);
  }
  return group;
}
