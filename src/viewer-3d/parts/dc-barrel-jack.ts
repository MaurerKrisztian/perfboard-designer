import {Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {alongX, cut, ringX, turnedX} from "../moulding";
import {PITCH, SceneKit} from "../scene-kit";
import {arc, Outline, outline, rectangle, rounded, strip} from "../shapes";
import {bodyBounds, pin} from "./part-geometry";

const HEIGHT = 10.7, AXIS = 6.5, FLANGE = 3.5;
// The socket, how far in it goes, and its centre pin (2.1 mm), short of its mouth.
const BORE = 3.2, FLOOR = 3, PIN_RADIUS = 1.05, PIN_TIP = 1.8;
const ACROSS = new Vector3(0, 0, 1), ALONG = new Vector3(1, 0, 0);

// The body's section behind its flange, clear of the board: straight sides and a round top. With an
// `opening` that wide either side of its middle it's a hood, open below.
const FOOT = 0.25;
const tunnel = (radius: number, opening = 0): Outline => [
  ...arc(-AXIS, 0, radius, 90, 270, 22), ...outline([-FOOT, -radius]),
  ...opening ? [...outline([-FOOT, -opening]), ...arc(-AXIS, 0, opening, 270, 90, 14), ...outline([-FOOT, opening])] : [],
  ...outline([-FOOT, radius]),
];

// A 2.1 mm DC jack, opening toward +x (the right of the unrotated part), like its 2D artwork: a square
// flange round the socket, the round-topped body behind it, and three stamped terminals.
export function buildDcBarrelJack(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {left, right, depth, centerZ: z} = bodyBounds(definition);
  const plastic = kit.blackPlasticMaterial, tin = kit.metal("tin");
  const [centre, sleeve, contact] = definition.pinOffsets.map(({dx, dy}) => ({x: dx * PITCH, z: dy * PITCH}));

  // The socket runs on from the flange into the body, whose front is left open for it.
  const flange = alongX(rectangle(HEIGHT, depth, 0.8, {x: -HEIGHT / 2}), FLANGE, {chamfer: 0.2, base: 0.12}).translate(right - FLANGE, 0, z);
  group.add(kit.solid(cut(flange, [ringX(BORE + 0.3, right, AXIS, z, 36), ringX(BORE, right - 0.3, AXIS, z, 36), ringX(BORE, FLOOR, AXIS, z, 36)], {floor: true}), plastic));
  const radius = 3.95, back = 0.6;
  group.add(kit.solid(alongX(tunnel(radius), right - FLANGE - back, {base: 0, openTop: true}), plastic, back, 0, z));
  // A hood round the centre terminal.
  group.add(kit.solid(alongX(tunnel(radius - 0.2, 2.3), back - left + 0.5, {chamfer: 0, base: 0.2}), plastic, left, 0, z));

  const pinLength = right - PIN_TIP - FLOOR;
  group.add(kit.solid(turnedX([[PIN_RADIUS, 0], [PIN_RADIUS, pinLength - 0.7], ...rounded([PIN_RADIUS, pinLength - 0.7], [0, pinLength], true)], 24), kit.metal("nickel"), FLOOR, AXIS, z));
  // The sleeve's spring along the bottom of the socket.
  const low = AXIS - BORE + 0.2;
  group.add(kit.solid(strip([[new Vector3(right - 0.7, low, z), 1.6], [new Vector3(right - 4.5, low + 0.75, z), 1.6], [new Vector3(FLOOR + 1, low, z), 1.6]], 0.25, ACROSS, 2), tin));

  // The centre pin's tail, riveted over its terminal, which stands in the hood.
  group.add(kit.solid(strip([[new Vector3(centre.x, AXIS + 1.7, z), 1.6], [new Vector3(centre.x, AXIS + 1, z), 2.6], [new Vector3(centre.x, 1.6, z), 2.6], [new Vector3(centre.x, 0.9, z), 0.8], [new Vector3(centre.x, 0.4, z), 0.8]], 0.35, ACROSS), tin));
  group.add(kit.solid(turnedX([[0, -0.75], ...rounded([0, -0.75], [1.05, -0.45], false, 4), [1.05, 0.6]], 20), tin, centre.x + 0.1, AXIS, z));
  // The switch's, out of the body's side and down.
  const high = 4.2;
  group.add(kit.solid(strip([[new Vector3(contact.x, high, z - radius + 0.6), 2.2], [new Vector3(contact.x, high, contact.z), 2.2], [new Vector3(contact.x, 1.6, contact.z), 2.2], [new Vector3(contact.x, 0.9, contact.z), 0.8], [new Vector3(contact.x, 0.4, contact.z), 0.8]], 0.35, ALONG, 0.5), tin));
  group.add(pin(kit, centre.x, centre.z, 0.5, 0.35, 0.8), pin(kit, sleeve.x, sleeve.z, 0.5, 0.35, 0.8), pin(kit, contact.x, contact.z, 0.5, 0.8, 0.35));
  return group;
}
