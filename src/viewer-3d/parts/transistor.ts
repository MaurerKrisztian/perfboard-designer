import {BufferGeometry, Group, Vector3} from "three";
import {LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {arc, loft, Outline, outline, reshaped, strip} from "../shapes";
import {epoxy, print} from "./packages";

// TO-92: a small D of epoxy on three flat legs.

const RADIUS = 2.4, HEIGHT = 4.7, BOTTOM = 2.75;
// The flat's place, in front of the legs.
const FLAT = 1.4;
// The mould opens front and back from where the legs lie, so its top and bottom fall away from there.
const DRAFT = 0.07;

// One half of the body: `side` is 1 in front of where the halves meet and -1 behind it. Its outline runs a
// little straight past there and is cut off flat, so the halves match all the way up.
const PAST = 0.4;

function bodyHalf(points: Outline, side: 1 | -1): BufferGeometry {
  const half = loft(points, [[0, 0.16], [0.16, 0], [HEIGHT - 0.3, 0.05], [HEIGHT - 0.12, 0.14], [HEIGHT, 0.32]]);
  return reshaped(half, p => {
    if (p.z * side < 0) p.z = 0;
    p.y += Math.abs(p.z) * (p.y > HEIGHT / 2 ? -DRAFT : DRAFT);
  });
}

/** What's marked on a part this small, a letters-and-number code on two lines so it's big enough to read:
 *  "2N3904" as 2N over 3904, as they're really printed. */
function markingLines(value: string): string[] {
  const words = value.trim().split(/\s+/);
  if (words.length > 1) return words.length > 3 ? [words[0], words.slice(1).join(" ")] : words;
  const code = value.length > 5 ? /^(\d?[a-z]+)(\d.*)$/i.exec(value.trim()) : null;
  return code ? [code[1], code[2]] : words;
}

export function buildTransistor(kit: SceneKit, value?: string): Group {
  const group = new Group();
  const black = epoxy(kit);
  // Round behind the legs; in front its sides run straight to the flat, whose edges are cut off.
  const back = [...arc(0, 0, RADIUS, 180, 360, 30), ...outline([RADIUS, PAST], [-RADIUS, PAST])];
  const front = outline(
    [RADIUS, -PAST], [RADIUS, 0], [2.14, FLAT - 0.42], [1.74, FLAT], [-1.74, FLAT], [-2.14, FLAT - 0.42], [-RADIUS, 0], [-RADIUS, -PAST],
  );
  group.add(kit.solid(bodyHalf(back, -1), black, PITCH, BOTTOM, 0), kit.solid(bodyHalf(front, 1), black, PITCH, BOTTOM, 0));
  for (const side of [-1, 0, 1]) {
    // Stamped from sheet and spread to the holes, their pitch in the body being half of it.
    const foot = PITCH + side * 1.27, hole = PITCH + side * PITCH;
    group.add(kit.solid(strip([
      [new Vector3(foot, BOTTOM + 0.5, 0), 0.4], [new Vector3(foot, BOTTOM - 0.35, 0), 0.4], [new Vector3(hole, 1.15, 0), 0.4],
      [new Vector3(hole, LEAD_TIP_Y + 0.3, 0), 0.4], [new Vector3(hole, LEAD_TIP_Y, 0), 0.26],
    ], 0.5, new Vector3(0, 0, 1), 0.45), kit.leadMaterial));
  }
  if (value) {
    const label = print(markingLines(value), 3.1, 3.2);
    label.position.set(PITCH, BOTTOM + HEIGHT * 0.52, FLAT + 0.012);
    group.add(label);
  }
  return group;
}
