import {CylinderGeometry, Group, Mesh, Vector3} from "three";
import {LEAD_TIP_Y, SceneKit} from "../scene-kit";
import {cylinder} from "./part-geometry";

// A 5-way binding post standing on its solder lug, as the 2D artwork has it from above: the lug and
// the stud through the case, the nut holding it there, the shoulder above it and the knurled cap with
// the 4 mm banana socket in its top, in `color`.
export function buildBindingPost(kit: SceneKit, color: string): Group {
  const group = new Group();
  const at = (y: number) => new Vector3(0, y, 0);
  const metal = kit.standard("post-metal", {color: "#c4cad2", metalness: 0.95, roughness: 0.3});
  const plastic = kit.standard(`post-plastic:${color}`, {color, roughness: 0.45});
  const knurled = kit.standard(`post-knurl:${color}`, {color, roughness: 0.5, flatShading: true});
  const hole = kit.standard("post-hole", {color: "#0c0e11", roughness: 0.9});

  // The solder lug, the pin, round the foot of the stud.
  const lugTop = 1.2;
  group.add(kit.box(2.4, lugTop - LEAD_TIP_Y, 0.5, kit.leadMaterial, at((lugTop + LEAD_TIP_Y) / 2)));
  group.add(cylinder(3.2, 0.5, metal, at(lugTop + 0.25)));
  group.add(cylinder(2, 3.2, metal, at(lugTop + 0.5 + 1.6)));
  // The nut, corners to the sides as drawn, on the case's inside.
  const nut = new Mesh(new CylinderGeometry(6.3, 6.3, 2.6, 6), metal);
  nut.rotation.y = Math.PI / 6;
  nut.position.copy(at(lugTop + 0.5 + 1.3));
  nut.castShadow = true;
  group.add(nut);
  // The shoulder, then the cap, knurled round its side, its top a little inset round the socket.
  const shoulderBase = lugTop + 3.1, shoulderHeight = 5, capHeight = 11;
  group.add(cylinder(4.5, shoulderHeight, plastic, at(shoulderBase + shoulderHeight / 2)));
  const capBase = shoulderBase + shoulderHeight;
  const cap = new Mesh(new CylinderGeometry(5.5, 5.5, capHeight, 24), knurled);
  cap.position.copy(at(capBase + capHeight / 2));
  cap.castShadow = true;
  group.add(cap);
  const capTop = capBase + capHeight;
  group.add(cylinder(4.4, 0.4, plastic, at(capTop + 0.2)));
  group.add(cylinder(2.45, 0.2, metal, at(capTop + 0.5)));
  group.add(cylinder(1.9, 0.3, hole, at(capTop + 0.55)));
  return group;
}
