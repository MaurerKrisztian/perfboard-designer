import {Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {cut, tray} from "../moulding";
import {PITCH, SceneKit} from "../scene-kit";
import {prism, rectangle, strip} from "../shapes";
import {headerPin, headerPlastic} from "./header-pins";
import {bodyBounds} from "./part-geometry";

// The shell's foot, on the header, its top inside the rim, the rim's top and the tips of the pins.
const FOOT = 2.6, TOP = 8.3, RIM = 8.63, PIN_TOP = 8.4;
const WALL = 0.42;

// A jumper on its two header pins: a small moulded shell with a rim to pull it off by, open at the top,
// where the pins' tips and the contact sprung against them show, as it does in a window in each side.
export function buildJumperCap(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const bounds = bodyBounds(definition);
  const {centerX: x, centerZ: z} = bounds;
  const pins = definition.pinOffsets.map(({dx, dy}) => ({x: dx * PITCH, z: dy * PITCH}));
  group.add(headerPlastic(kit, pins));
  for (const pin of pins) group.add(headerPin(kit, pin, PIN_TOP));

  const plastic = kit.paint("#2560c4", 0.42), gold = kit.metal("gold");
  const w = bounds.width / 2 - 0.05, d = bounds.depth / 2 - 0.05;
  let shell = tray({left: -w, right: w, back: -d, front: d}, TOP - FOOT, 0.4, WALL, {radius: 0.4});
  for (const side of [-1, 1]) {
    const window = (width: number, height: number, deep: number) => rectangle(width, height, 0.25).map(p => new Vector3(p.x, 2.5 + p.y, side * (d - deep)));
    shell = cut(shell, [window(1.5, 2.3, 0), window(1.3, 2.1, 0.1), window(1.3, 2.1, WALL)]);
    // Along each side, in against one pin and then the other.
    const wall = side * (d - WALL - 0.12), touch = side * 0.42;
    const route = ([[-1.95, wall], [-1.27, touch], [-0.55, wall], [0.55, wall], [1.27, touch], [1.95, wall]] as const).map(([along, off]) => [new Vector3(along, 0, off), 4.4] as const);
    group.add(kit.solid(strip(route, 0.15, new Vector3(0, 1, 0), 0.4), gold, x, 5.4, z));
  }
  group.add(kit.solid(shell, plastic, x, FOOT, z));
  const rim = prism(rectangle(bounds.width + 0.05, bounds.depth + 0.25, 0.45), 0.9, {chamfer: 0.12, holes: [rectangle((w - WALL) * 2 + 0.2, (d - WALL) * 2 + 0.2, 0.1)]});
  group.add(kit.solid(rim, plastic, x, RIM - 0.9, z));
  return group;
}
