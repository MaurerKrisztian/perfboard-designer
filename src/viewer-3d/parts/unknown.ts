import {Group, Vector3} from "three";
import {PinOffset} from "../../parts/advanced-component-definitions";
import {LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {loft, rectangle} from "../shapes";

// A part this version doesn't know: a plain grey block over its pins.
export function buildUnknown(kit: SceneKit, offsets: PinOffset[]): Group {
  const group = new Group();
  const xs = offsets.map(({dx}) => dx * PITCH), zs = offsets.map(({dy}) => dy * PITCH);
  const [left, right] = [Math.min(...xs), Math.max(...xs)], [back, front] = [Math.min(...zs), Math.max(...zs)];
  const bottom = 1, height = 3;
  // Moulded: a little narrower at the top, its edges rounded.
  const body = loft(rectangle(right - left + 2.2, front - back + 2.2, 0.35), [[0, 0.15], [0.15, 0], [height - 0.4, 0.08], [height - 0.12, 0.2], [height, 0.45]]);
  group.add(kit.solid(body, kit.paint("#5a6068", 0.6), (left + right) / 2, bottom, (back + front) / 2));
  offsets.forEach((_, i) => group.add(kit.lead([new Vector3(xs[i], LEAD_TIP_Y, zs[i]), new Vector3(xs[i], bottom + 0.2, zs[i])])));
  return group;
}
