import {Group, Vector3} from "three";
import type {AdvancedComponentDefinition as Part} from "../../parts/advanced-component-definitions";
import {tray} from "../moulding";
import {LEAD_TIP_Y, PITCH, SceneKit, textPlane} from "../scene-kit";
import {circle, drum, prism, rectangle, strip} from "../shapes";
import {buildFemaleHeader} from "./female-header";
import {headerOutline} from "./header-pins";
import {roundLens} from "./led";
import {addLeads, addTopLabel, bodyBounds} from "./part-geometry";
import {buildTransistor} from "./transistor";

function angledHeader(kit: SceneKit, def: Part) {
  const g = new Group();
  const female = def.connector === "socket";
  const {centerX: cx} = bodyBounds(def);
  const housing = female ? buildFemaleHeader(kit, def.pinOffsets, 8.5, false)
    : kit.solid(prism(headerOutline(def.pinOffsets.length, 1, 0.39), 2.5), kit.blackPlasticMaterial);
  housing.rotation.x = Math.PI / 2;
  housing.position.set(female ? 0 : cx, 1.4, 1.5);
  g.add(housing);
  for (const {dx} of def.pinOffsets) {
    const x = dx * PITCH, end = female ? 2 : 10;
    g.add(kit.solid(strip([
      [new Vector3(x, LEAD_TIP_Y, 0), 0.29], [new Vector3(x, LEAD_TIP_Y + 0.38, 0), 0.64],
      [new Vector3(x, 1.4, 0), 0.64], [new Vector3(x, 1.4, end - 0.4), 0.64],
      [new Vector3(x, 1.4, end), 0.29],
    ], 0.64, new Vector3(1, 0, 0), 0.48), kit.goldPinMaterial));
    if (female) {
      g.add(kit.box(1.16, 0.06, 1.53, kit.blackPlasticMaterial, new Vector3(x, 2.67, 2.88)));
      g.add(kit.box(0.75, 0.06, 0.87, kit.metal("brass"), new Vector3(x, 2.71, 2.75)));
    }
  }
  return g;
}

function optical(kit: SceneKit, def: Part) {
  const g = new Group();
  const {centerX: cx} = bodyBounds(def);
  const photo = def.id === "phototransistor";
  const glass = roundLens(5, photo ? "#211e33" : undefined, {flat: photo});
  glass.position.set(cx, 2.2, 0);
  g.add(glass);
  for (const {dx} of def.pinOffsets) {
    const x = dx * PITCH, foot = cx + (x - cx) * 0.5;
    g.add(kit.lead([new Vector3(x, LEAD_TIP_Y, 0), new Vector3(x, 0.48, 0),
      new Vector3(foot, 2.15, 0), new Vector3(foot, 5.48, 0)], 0.23));
  }
  g.add(kit.box(3.35, 0.45, 1.65, kit.metal("tin"), new Vector3(cx, 5.5, 0)));
  if (photo) g.add(kit.box(1.6, 0.22, 1.52, kit.paint("#221b33"), new Vector3(cx, 5.8, 0)));
  else for (const side of [-1, 1]) {
    const x = cx + side * 0.81;
    const color = side < 0 ? "#da2037" : "#10a449";
    g.add(kit.solid(drum(0.72, 0.46), kit.paint(color), x, 5.85));
    g.add(kit.box(1.42, 0.38, 1.42, kit.paint(color), new Vector3(x, 5.79, 0)));
    g.add(kit.bentWire([new Vector3(x, 6.31, 0), new Vector3(x + side * 0.3, 6.8, 0),
      new Vector3(cx + side * 1.6, 5.68, 0)], 0.035, kit.metal("gold")));
  }
  return g;
}

function relay(kit: SceneKit, def: Part) {
  const g = new Group();
  const {centerX: cx, width, depth} = bodyBounds(def);
  addLeads(g, kit, def.pinOffsets, 2.18);
  g.add(kit.box(width, 1.6, depth, kit.paint("#216956"), new Vector3(cx, 1.24, 0), 0.12));
  for (const {dx, dy} of def.pinOffsets) {
    g.add(kit.solid(drum(0.86, 0.12), kit.metal("solder"), dx * PITCH, 2.04, dy * PITCH));
  }
  g.add(kit.box(18.9, 0.8, 15.3, kit.blackPlasticMaterial, new Vector3(cx, 2.64, 0)));
  g.add(kit.box(19.1, 14.5, 15.5, kit.paint("#146cc7", 0.39), new Vector3(cx, 10.29, 0), 0.48));
  g.add(kit.solid(drum(0.44, 0.05), kit.paint("#163e75"), cx - 8, 17.54, -6.1));
  addTopLabel(g, "SONGLE", 14, 3.45, new Vector3(cx, 17.56, -3.72));
  addTopLabel(g, "5V DC    SPDT", 12, 1.8, new Vector3(cx, 17.56, 0));
  addTopLabel(g, "SRD-05VDC-SL-C", 17, 2.5, new Vector3(cx, 17.56, 3.47));
  return g;
}

export function buildThroughHole(kit: SceneKit, def: Part): Group | null {
  if (def.id.startsWith("angled-")) return angledHeader(kit, def);
  const g = new Group();
  const bounds = bodyBounds(def);
  const {centerX: cx, centerZ: cz} = bounds;
  switch (def.id) {
    case "tl431": {
      const part = buildTransistor(kit, "TL431");
      part.position.x = -2 * PITCH;
      g.add(part);
      break;
    }
    case "songle-srd-05vdc-sl-c": return relay(kit, def);
    case "phototransistor":
    case "bicolor-led-2":
    case "bicolor-led-cc":
    case "bicolor-led-ca": return optical(kit, def);
    case "test-loop": {
      g.add(kit.solid(drum(1.6, 2.4, {chamfer: 0.28}), kit.paint("#ce2332"), 0, 0.25));
      g.add(kit.lead([new Vector3(0, LEAD_TIP_Y, 0), new Vector3(0, 1.7, 0)], 0.35));
      g.add(kit.bentWire([new Vector3(-1, 2.1, 0), new Vector3(-1, 6, 0),
        new Vector3(1, 6, 0), new Vector3(1, 2.1, 0)], 0.31, kit.metal("nickel"), 1));
      break;
    }
    case "reed-switch": {
      const glass = kit.standard("reed-glass", {color: "#91e2c7", opacity: 0.36, roughness: 0.12, transparent: true, depthWrite: false});
      g.add(kit.solid(drum(1.1, 14, {chamfer: 0.62, base: 0.62}).rotateZ(-Math.PI / 2), glass, cx - 7, 1.5));
      for (const side of [-1, 1]) {
        const x = cx + side * cx;
        g.add(kit.lead([new Vector3(x, LEAD_TIP_Y, 0), new Vector3(x, 1.5, 0), new Vector3(cx + side * 4.7, 1.5, 0)], 0.3));
        g.add(kit.box(5.96, 0.17, 0.48, kit.metal("steel"), new Vector3(cx + side * 2.32, 1.5 + side * 0.15, 0)));
        g.add(kit.solid(drum(0.76, 1.3).rotateZ(-Math.PI / 2), kit.paint("#586c60"), cx + side * 5.7 - 0.65, 1.5));
      }
      break;
    }
    case "a3144": {
      for (const side of [-1, 0, 1]) {
        const x = cx + side * PITCH, foot = cx + side * 1.27;
        g.add(kit.lead([new Vector3(x, LEAD_TIP_Y, 0), new Vector3(x, 0.85, 0),
          new Vector3(foot, 2.46, 0), new Vector3(foot, 3.6, 0)], 0.22));
      }
      g.add(kit.box(4.1, 3.1, 1.57, kit.blackPlasticMaterial, new Vector3(cx, 4.75, 0), 0.29));
      const mark = textPlane("3144", 3.1, 1.28, "#dcdad4");
      mark.position.set(cx, 4.75, 0.8);
      g.add(mark);
      break;
    }
    case "limit-switch": {
      addLeads(g, kit, def.pinOffsets, 2.1, 1.1, 0.38);
      g.add(kit.box(12.8, 6.5, 5.8, kit.blackPlasticMaterial, new Vector3(cx - 0.9, 4.4, 0), 0.28));
      g.add(kit.box(1.48, 1.5, 3.6, kit.paint("#d73527"), new Vector3(cx + 3, 8.28, 0), 0.24));
      g.add(kit.solid(strip([
        [new Vector3(cx - 5.8, 7.3, 0), 3.15], [new Vector3(cx - 5.8, 8, 0), 3.15],
        [new Vector3(cx + 7.78, 9.84, 0), 3.15], [new Vector3(cx + 7.78, 9.22, 0), 3.15],
      ], 0.22, new Vector3(0, 0, 1), 0.3), kit.metal("steel")));
      for (const side of [-1, 1]) {
        const x = cx - 0.9 + side * 3.62;
        g.add(kit.solid(drum(1.04, 0.08).rotateX(Math.PI / 2), kit.metal("brass"), x, 4.12, 2.88));
        g.add(kit.solid(drum(0.73, 0.08).rotateX(Math.PI / 2), kit.paint("#111214"), x, 4.12, 2.94));
      }
      break;
    }
    case "horizontal-trimmer": {
      const adjustZ = bounds.back + 5.33;
      const blue = kit.paint("#195397");
      for (const {dx} of def.pinOffsets) {
        g.add(kit.solid(drum(0.255, 1 - LEAD_TIP_Y), kit.leadMaterial, dx * PITCH, LEAD_TIP_Y, 0));
      }
      // The four feet stand off the base by 0.38 mm. The adjuster is flush with the 4.83 mm housing.
      for (const x of [-1, 1]) for (const z of [-1, 1]) {
        g.add(kit.box(0.85, 0.6, 0.85, blue, new Vector3(cx + x * 4.23, 0.3, cz + z * 4.23), 0.08));
      }
      const housing = prism(rectangle(bounds.width, bounds.depth, 0.24), 4.83 - 0.38, {
        holes: [circle(2.12).map(point => point.setY(point.y + adjustZ - cz))],
      });
      g.add(kit.solid(housing, blue, cx, 0.38, cz));
      g.add(kit.solid(drum(2.12, 3.69), kit.paint("#113066"), cx, 0.38, adjustZ));
      const rotor = prism(circle(1.98), 0.76, {holes: [rectangle(3.15, 0.76, 0.06)], chamfer: 0.05});
      rotor.rotateY(-28 * Math.PI / 180);
      g.add(kit.solid(rotor, kit.paint("#fff7e2"), cx, 4.07, adjustZ));
      break;
    }
    case "jst-ph-2": {
      const gaps = [-1, 1].map(s => ({side: "back" as const, from: cx + s - 0.44, to: cx + s + 0.44, top: 2}));
      g.add(kit.solid(tray(bounds, 6, 1.1, 0.48, {gaps}), kit.paint("#ede7d4"), 0, 0.8));
      for (const s of [-1, 1]) {
        const x = cx + s * PITCH / 2;
        g.add(kit.solid(strip([
          [new Vector3(x, LEAD_TIP_Y, 0), 0.3], [new Vector3(x, LEAD_TIP_Y + 0.3, 0), 0.5],
          [new Vector3(x, 0, 0), 0.5], [new Vector3(cx + s, 0.77, 0), 0.5],
          [new Vector3(cx + s, 5.6, 0), 0.5], [new Vector3(cx + s, 5.95, 0), 0.26],
        ], 0.5, new Vector3(0, 0, 1), 0.2), kit.leadMaterial));
      }
      break;
    }
    default: return null;
  }
  return g;
}
