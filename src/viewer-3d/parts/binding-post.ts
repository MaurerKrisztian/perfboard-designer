import {BufferGeometry, Group, Vector3} from "three";
import {LEAD_TIP_Y, SceneKit} from "../scene-kit";
import {circle, hexNut, lathe, pipe, prism, toothed, weighNormals} from "../shapes";

const STEM = 2.4, SOCKET = 2;
// Heights, from the board: the washer, the nut on it, the collar, the stem's bare part, the cap.
const WASHER = 1.2, NUT = 1.7, COLLAR = 4.3, BARE = 7.9, CAP = 11.3, TOP = 20.9;

// A 5-way binding post, as the 2D artwork has it from above, standing on the pin at the end of its stud:
// the nut that holds it to a case, a collar, and a fluted cap in `color`, unscrewed enough to show the
// wire hole through the stem, with the 4 mm banana socket in its top.
export function buildBindingPost(kit: SceneKit, color: string): Group {
  const group = new Group();
  const metal = kit.metal("nickel"), plastic = kit.paint(color, 0.4);
  const turned = (y: number, material: typeof metal, ...profile: [number, number][]) => group.add(kit.solid(lathe(profile, {segments: 36}), material, 0, y, 0));
  group.add(kit.lead([new Vector3(0, LEAD_TIP_Y, 0), new Vector3(0, 0.6, 0)], 0.5));
  turned(0, metal, [0, 0.3], [1.2, 0.3], [1.7, 0.7], [1.7, WASHER]);
  group.add(kit.solid(pipe(5.6, 1.6, NUT - WASHER), kit.metal("steel", 0.3), 0, WASHER, 0));
  const nut = kit.solid(hexNut(10.9, COLLAR - NUT, 1.6), metal, 0, NUT, 0);
  // Its corners to the sides, as drawn.
  nut.rotation.y = Math.PI / 6;
  group.add(nut);
  turned(COLLAR, plastic, [0, 0], [4.35, 0], [4.5, 0.15], [4.5, 2.7], [4.2, 3.1], [3.4, 3.1], [3.2, BARE - COLLAR], [0, BARE - COLLAR]);
  group.add(kit.solid(drilled(STEM, CAP - BARE, 0.95), metal, 0, BARE, 0));

  // The cap, fluted between a plain foot and a smooth crown.
  const crown = TOP - 1.7;
  turned(CAP, plastic, [0, 0], [4.7, 0], [5, 0.3], [5, 1.4]);
  const flutes = prism(toothed(5.5, 24, 0.45, 0.6), crown - CAP - 0.6, {chamfer: 0.4, holes: [circle(2.8, 32)]});
  flutes.userData.outline = false;
  group.add(kit.solid(flutes, plastic, 0, CAP + 1.1, 0));
  turned(crown, plastic, [5, 0], [5, 0.7], [4.4, 1.4], [3.3, 1.7], [2.95, 1.7], [2.75, 1.5]);
  // The socket's sleeve, and the dark of the hole down it.
  turned(crown, metal, [2.75, 1.4], [2.75, 1.75], [2.6, 1.9], [SOCKET + 0.15, 1.9], [SOCKET, 1.75], [SOCKET, 0.6]);
  turned(crown, kit.paint("#101215", 0.7), [SOCKET, 0.6], [SOCKET, -7], [0, -7]);
  return group;
}

// A round bar standing on y = 0 with a hole `bore` mm in radius through its middle, from front to back.
function drilled(radius: number, height: number, bore: number): BufferGeometry {
  const edge = Math.asin(bore / radius);
  const between = (from: number, to: number, steps: number) => Array.from({length: steps}, (_, i) => from + (to - from) * i / steps);
  // Round its front half, finely where the hole is: the foot, the hole's lower and upper edges, the top.
  const rows = [...between(-Math.PI / 2, -edge, 5), ...between(-edge, edge, 10), ...between(edge, Math.PI / 2, 5), Math.PI / 2].map(angle => {
    const x = radius * Math.sin(angle), half = Math.sqrt(Math.max(0, bore ** 2 - x ** 2));
    return [0, height / 2 - half, height / 2 + half, height].map(y => new Vector3(x, y, radius * Math.cos(angle)));
  });
  const points: Vector3[] = [];
  const quad = (a: Vector3, b: Vector3, c: Vector3, d: Vector3) => points.push(a, b, c, a, c, d);
  const behind = (p: Vector3) => new Vector3(p.x, p.y, -p.z), round = (p: Vector3) => new Vector3(-p.x, p.y, -p.z);
  rows.slice(1).forEach((next, i) => {
    const row = rows[i];
    for (const k of [0, 2]) {
      quad(row[k], next[k], next[k + 1], row[k + 1]);
      quad(round(row[k]), round(next[k]), round(next[k + 1]), round(row[k + 1]));
    }
    quad(row[1], next[1], behind(next[1]), behind(row[1]));
    quad(next[2], row[2], behind(row[2]), behind(next[2]));
  });
  return weighNormals(new BufferGeometry().setFromPoints(points), 40);
}
