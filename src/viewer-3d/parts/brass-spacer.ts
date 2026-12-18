import {CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, Mesh, Path, Shape, Vector2, Vector3} from "three";
import {BOARD_BOTTOM_Y, SceneKit} from "../scene-kit";
import {cylinder} from "./part-geometry";

// The female end faces up. The nominal height runs from the board to the rim of the
// hex body. The stud and its retaining nut sit below the board.
export function buildBrassSpacer(kit: SceneKit, height: number, radius: number): Group {
  const group = new Group();
  const at = (y: number) => new Vector3(0, y, 0);
  const brass = kit.standard("spacer-brass", {color: "#efb64d", metalness: 0.72, roughness: 0.32});
  const steel = kit.standard("spacer-nut", {color: "#c5ccd3", metalness: 0.8, roughness: 0.36});
  const shadow = kit.standard("spacer-bore", {color: "#36200e", roughness: 0.9});

  const hex = new Shape();
  for (let i = 0; i < 6; i++) {
    const angle = i * Math.PI / 3;
    const x = (radius - 0.14) * Math.cos(angle), y = (radius - 0.14) * Math.sin(angle);
    if (i === 0) hex.moveTo(x, y);
    else hex.lineTo(x, y);
  }
  hex.closePath();
  const bore = new Path();
  bore.absarc(0, 0, 1.5, 0, Math.PI * 2, true);
  hex.holes.push(bore);
  const body = new Mesh(new ExtrudeGeometry(hex, {
    depth: height - 0.24, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 1,
  }), brass);
  body.rotation.x = -Math.PI / 2;
  body.position.y = 0.12;
  body.castShadow = true;
  group.add(body);
  // A darker thread profile inside the tapped end, visible from above.
  const thread: Vector2[] = [];
  for (let i = 0; i <= 14; i++) {
    thread.push(new Vector2(i % 2 ? 1.24 : 1.39, height - 0.15 - i * 0.25));
  }
  group.add(new Mesh(new LatheGeometry(thread, 24), shadow));
  group.add(cylinder(1.4, 0.2, shadow, at(height - 3.7)));

  const nut = new Mesh(new CylinderGeometry(radius, radius, 2.4, 6), steel);
  nut.rotation.y = Math.PI / 6;
  nut.position.y = BOARD_BOTTOM_Y - 1.2;
  nut.castShadow = true;
  group.add(nut);
  group.add(cylinder(1.25, 6, brass, at(-3)));
  for (let y = -5.8; y < BOARD_BOTTOM_Y - 2.4; y += 0.5) {
    group.add(cylinder(1.5, 0.24, brass, at(y)));
  }
  return group;
}
