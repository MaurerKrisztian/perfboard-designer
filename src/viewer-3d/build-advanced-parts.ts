import {buildFemaleHeader} from "./parts/female-header";
import {Group, Object3D} from "three";
import {asPluggedIn, BOARD_BOTTOM_Y, FEMALE_HEADER_HEIGHT, SceneKit} from "./scene-kit";
import {ViewerAdvancedPart} from "./project-data";
import {advancedDefinitionFor, CUSTOM_PART_ID, modelIdFor} from "../parts/custom-parts";
import {advancedPartShape, advancedPinOffsets} from "../parts/part-geometry";
import {gridToPx, toGridPos} from "../project-file/grid";
import {buildCatalogPart} from "./build-catalog-parts";
import {buildHeaderPins} from "./parts/header-pins";
import {buildPotentiometer} from "./parts/potentiometer";
import {buildTo126, buildTo220} from "./parts/to220";
import {buildTransistor} from "./parts/transistor";
import {buildUnknown} from "./parts/unknown";
import {buildCustomModule} from "./parts/custom-module";

// Parts are modelled in a local frame where the anchor pin is the origin and the definition's
// pin offsets (dx, dy) sit at (dx * PITCH, 0, dy * PITCH), then swung by the part's rotation -
// the same anchor + rotated-offset scheme the editor places them with.

export function buildAdvancedPart(kit: SceneKit, part: ViewerAdvancedPart): Object3D | null {
  const def = advancedDefinitionFor(part);
  const bottom = part.mounting === "bottom";
  // In the part's own frame, for modelling it; the board places the solder joints.
  const offsets = def ? advancedPinOffsets(def, part.rows, part.cols) : [{dx: 0, dy: 0}];

  if (def) {
    const at = toGridPos({x: part.anchorX, y: part.anchorY});
    const shape = advancedPartShape(def, {at, rotation: part.rotationAngle, rows: part.rows, cols: part.cols});
    for (const pin of shape.pins) kit.solder(gridToPx(pin.x), gridToPx(pin.y), bottom);
  } else {
    kit.solder(part.anchorX, part.anchorY);
  }

  // A custom part with a built-in part's package is modelled as that package.
  const modelId = modelIdFor(part);
  let group: Group;
  switch (modelId) {
    case "transistor": group = buildTransistor(kit, part.value); break;
    case "mosfet": group = buildTo220(kit, part.value, def); break;
    case "power-transistor": group = buildTo220(kit, part.value, def); break;
    case "regulator-7805": group = buildTo220(kit, part.value || "7805", def); break;
    case "regulator-lm317": group = buildTo220(kit, part.value || "LM317", def); break;
    case "regulator-ld1117": group = buildTo220(kit, part.value || "1117", def); break;
    case "regulator-7809":
    case "regulator-7812":
    case "regulator-7815":
    case "regulator-7905":
    case "regulator-7912":
    case "regulator-7915": group = buildTo220(kit, part.value || def?.fallbackLabel, def); break;
    case "transistor-to126": group = buildTo126(kit, part.value); break;
    case "regulator-78l05": group = buildTransistor(kit, part.value || "78L05"); break;
    case "ds18b20": group = buildTransistor(kit, part.value || "DS18B20"); break;
    case "lm35": group = buildTransistor(kit, part.value || "LM35"); break;
    case "potentiometer": group = buildPotentiometer(kit, part.value, def); break;
    case "header-pins": group = buildHeaderPins(kit, part.rows, part.cols); break;
    default: group = modelId === CUSTOM_PART_ID && def
      ? buildCustomModule(kit, def, part.mounting === "wire-legs")
      : buildCatalogPart(kit, {...part, definitionId: modelId}, def, offsets) ?? buildUnknown(kit, offsets);
  }
  if (part.mounting === "removable") {
    const headers = buildFemaleHeader(kit, offsets);
    asPluggedIn(group).position.y = FEMALE_HEADER_HEIGHT;
    headers.add(group);
    group = headers;
  }
  group.position.copy(kit.frame.point(part.anchorX, part.anchorY));
  // Mirror the height only. The block stays anchored to the same numbered holes.
  if (bottom) {
    group.scale.y = -1;
    group.position.y = BOARD_BOTTOM_Y;
  }
  // A rotation turns (1, 0) into (0, 1) at 90° (see rotateOffset) - clockwise on the y-down
  // canvas, which is a negative turn about the scene's y axis.
  group.rotation.y = -part.rotationAngle * Math.PI / 180;
  return group;
}
