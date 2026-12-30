import {Group, Object3D} from "three";
import {asPluggedIn, FEMALE_HEADER_HEIGHT, PITCH, SceneKit} from "./scene-kit";
import {ViewerIc} from "./project-data";
import {isModulePart} from "../parts/ic-package";
import {icPins} from "../parts/part-geometry";
import {gridToPx, toGridPos} from "../project-file/grid";
import {buildDevBoard} from "./parts/dev-board";
import {buildDip, buildDipSocket, SOCKET_HEIGHT, UprightIc} from "./parts/dip-chip";
import {buildFemaleHeader} from "./parts/female-header";

// Chips and dev boards: two rows of pins with a body between them. Each is built as it stands unturned,
// round the middle of its pins, then turned and put over the holes it's in.

// How it stands before it's turned, round its middle: its pins numbered by the shared icPins, so each
// one's name and joint land on the hole the editor and the nets connect it to.
function uprightIc(ic: ViewerIc): UprightIc {
  const sideways = ic.rotationAngle % 180 !== 0;
  const [across, along] = sideways ? [ic.heightPin, ic.widthPin] : [ic.widthPin, ic.heightPin];
  const span = (across - 1) * PITCH, length = (along - 1) * PITCH;
  return {
    name: ic.name, span, length, rotation: ic.rotationAngle,
    pins: icPins({at: [0, 0], widthPin: across, heightPin: along, rotation: 0}).map(({pin, at: [col, row]}) => ({
      pin, x: col * PITCH - span / 2, z: row * PITCH - length / 2, label: ic.pinDescription[pin],
    })),
  };
}

export function buildIc(kit: SceneKit, ic: ViewerIc): Object3D | null {
  const pins = icPins({at: toGridPos({x: ic.left, y: ic.top}), widthPin: ic.widthPin, heightPin: ic.heightPin, rotation: ic.rotationAngle});
  if (pins.length === 0) return null;
  for (const {at: [col, row]} of pins) kit.solder(gridToPx(col), gridToPx(row));
  const upright = uprightIc(ic);
  const isModule = isModulePart(ic.category, ic.name);
  const body = isModule ? buildDevBoard(kit, upright, ic.mounting === "wire-legs") : buildDip(kit, upright);
  const turned = new Group().add(body);
  if (ic.mounting === "socket" || ic.mounting === "removable") {
    asPluggedIn(body).position.y = isModule ? FEMALE_HEADER_HEIGHT : SOCKET_HEIGHT;
    turned.add(isModule ? buildFemaleHeader(kit, upright.pins.map(({x, z}) => ({dx: x / PITCH, dy: z / PITCH}))) : buildDipSocket(kit, upright));
  }
  const cols = pins.map(({at}) => at[0]), rows = pins.map(({at}) => at[1]);
  turned.position.copy(kit.frame.point(
    gridToPx((Math.min(...cols) + Math.max(...cols)) / 2), gridToPx((Math.min(...rows) + Math.max(...rows)) / 2),
  ));
  turned.rotation.y = -ic.rotationAngle * Math.PI / 180;
  return new Group().add(turned);
}
