import {Group, Vector3} from "three";
import type {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {LEAD_TIP_Y, SceneKit, textPlane, tubeGeometry} from "../scene-kit";
import {drum, lathe, pipe} from "../shapes";
import {buildLed} from "./led";
import {addLeads, addTopLabel, bodyBounds} from "./part-geometry";
import {buildElectrolyticCapacitor, radialLeads} from "./radial";

const tau = 2 * Math.PI;
// How far across a wound ring is, with its wire.
const RING_DIAMETER_MM = 15.8;

// A continuous winding, sampled in turns so a long solenoid and a small ring have the same finish.
function winding(kit: SceneKit, turns: number, radius: number, point: (turn: number) => Vector3) {
  const path = Array.from({length: turns * 32 + 1}, (_, i) => point(i / 32));
  const enamel = kit.standard("enamelled-copper", {color: "#da762f", metalness: 0.62, roughness: 0.23});
  return kit.solid(tubeGeometry([path], radius), enamel);
}

// A wound ring, standing on its rim or lying down, its middle at `cx`, and where each turn of its wire goes.
function woundRing(kit: SceneKit, cx: number, upright: boolean) {
  const g = new Group();
  const core = pipe(7.25, 3.45, 4.8, {chamfer: 0.75, segments: 64});
  const centerY = upright ? 8.9 : 3.85;
  if (upright) core.rotateX(Math.PI / 2);
  g.add(kit.solid(core, kit.paint("#d9af32"), cx, upright ? centerY : centerY - 2.4, upright ? -2.4 : 0));
  // Leave the gap between turns at the bottom of the standing ring. Both ends
  // emerge at the outer rim, halfway through its thickness.
  const shoulder = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 0.48);
  const start = upright ? -Math.PI / 2 + Math.PI / 32 : Math.PI;
  const point = (t: number) => {
    const a = start + tau * t / 32, b = tau * t + (upright ? Math.PI / 2 : 0);
    const r = 5.35 + 2.24 * shoulder(Math.sin(b));
    const x = cx + r * Math.cos(a), radial = r * Math.sin(a), axial = -2.73 * shoulder(Math.cos(b));
    return upright ? new Vector3(x, centerY + radial, axial) : new Vector3(x, centerY + axial, radial);
  };
  g.add(winding(kit, 31, 0.3, point));
  return {g, point};
}

/** A module coil without leads, scaled to its outside diameter. */
export function buildModuleRing(kit: SceneKit, diameter: number, upright: boolean): Group {
  const {g} = woundRing(kit, 0, upright);
  g.scale.setScalar(diameter / RING_DIAMETER_MM);
  return g;
}

function toroid(kit: SceneKit, cx: number, upright = false) {
  const {g, point} = woundRing(kit, cx, upright);
  if (upright) {
    for (const [turn, x] of [[31, 0], [0, 2 * cx]]) {
      const end = point(turn);
      g.add(kit.bentWire([end, new Vector3(end.x, 0.76, 0), new Vector3(x, 0.76, 0),
        new Vector3(x, 0.14, 0)], 0.3, kit.metal("copper"), 0.4));
      g.add(kit.lead([new Vector3(x, 0.14, 0), new Vector3(x, LEAD_TIP_Y, 0)], 0.3));
    }
    return g;
  }
  g.add(kit.lead([new Vector3(0, LEAD_TIP_Y, 0), new Vector3(0, 0.7, 0), point(0)], 0.3));
  // Bring the far end around under the ring, leaving the bore clear.
  const tail = Array.from({length: 24}, (_, i) => {
    const angle = (1 - i / 23) * Math.PI * 0.9;
    return new Vector3(cx + cx * Math.cos(angle), 0.42, cx * Math.sin(angle));
  });
  g.add(kit.bentWire([point(31), ...tail, new Vector3(2 * cx, LEAD_TIP_Y, 0)], 0.3, kit.metal("copper"), 0.36));
  return g;
}

function axial(kit: SceneKit, def: AdvancedComponentDefinition, value?: string) {
  const g = new Group();
  const {centerX: cx, depth} = bodyBounds(def);
  const air = def.id === "air-core-inductor", tvs = def.id === "tvs-diode", bead = def.id === "ferrite-bead";
  const length = air ? 9.45 : tvs ? 7.5 : bead ? 6 : def.id === "cement-resistor-5w" ? 22 : 35;
  const y = depth / 2 + (depth > 6 ? 1 : 0.5);
  for (const side of [-1, 1]) {
    const x = cx + side * cx, end = cx + side * length / 2;
    g.add(kit.lead([new Vector3(x, LEAD_TIP_Y, 0), new Vector3(x, y, 0), new Vector3(end, y, 0)], air ? 0.43 : 0.36));
  }
  if (air) {
    g.add(winding(kit, 9, 0.43, t => new Vector3(cx + (t - 4.5) * 1.05, y + 2.55 * Math.cos(t * tau), 2.55 * Math.sin(t * tau))));
    for (const x of [cx - length / 2, cx + length / 2]) {
      g.add(kit.bentWire([new Vector3(x, y, 0), new Vector3(x, y + 2.55, 0)], 0.43, kit.metal("copper")));
    }
  } else if (tvs || bead) {
    const body = tvs ? drum(1.8, length) : pipe(1.75, 0.49, length);
    g.add(kit.solid(body.rotateZ(-Math.PI / 2), kit.paint(tvs ? "#202126" : "#404145"), cx - length / 2, y));
    if (tvs) {
      g.add(kit.solid(drum(1.81, 0.92, {chamfer: 0.01}).rotateZ(-Math.PI / 2), kit.paint("#dedddd"), cx + 2.02, y));
      addTopLabel(g, "TVS", 3.2, 1, new Vector3(cx - 0.65, y + 1.82, 0));
    } else {
      g.add(kit.solid(drum(0.36, length).rotateZ(-Math.PI / 2), kit.leadMaterial, cx - length / 2, y));
    }
  } else {
    g.add(kit.box(length, depth, depth, kit.paint("#eeeade", 0.88), new Vector3(cx, y, 0), 0.45));
    for (const side of [-1, 1]) {
      g.add(kit.box(0.1, depth - 1.8, depth - 1.8, kit.paint("#d2cbbc"), new Vector3(cx + side * length / 2, y, 0), 0.04));
    }
    const label = [def.fallbackLabel, value].filter(Boolean).join("  ");
    addTopLabel(g, label, length - 4, 3.9, new Vector3(cx, y + depth / 2 + 0.02, 0), "#454442");
  }
  return g;
}

export function buildDiscrete(kit: SceneKit, def: AdvancedComponentDefinition, value?: string): Group | null {
  const g = new Group();
  const {centerX: cx, width, depth} = bodyBounds(def);
  const span = 2 * cx;
  switch (def.id) {
    case "ir-led": return buildLed(kit, span, "#283b86");
    case "supercapacitor": return buildElectrolyticCapacitor(kit, span, {diameter: width, height: 20, leadPitch: 5}, value);
    case "toroidal-inductor-upright": return toroid(kit, cx, true);
    case "toroidal-inductor": return toroid(kit, cx);
    case "cement-resistor-5w":
    case "cement-resistor-10w":
    case "ferrite-bead":
    case "tvs-diode":
    case "air-core-inductor": return axial(kit, def, value);
    case "photodiode": {
      addLeads(g, kit, def.pinOffsets, 1.8);
      g.add(kit.box(width, 1.6, depth, kit.paint("#abbfc8", 0.18), new Vector3(cx, 1.9, 0), 0.24));
      g.add(kit.box(5.2, 0.1, 3.9, kit.metal("nickel"), new Vector3(cx, 2.71, 0)));
      g.add(kit.box(3.2, 0.16, 3.2, kit.paint("#482939", 0.09), new Vector3(cx - 0.25, 2.82, 0)));
      for (let i = -3; i <= 3; i++) g.add(kit.box(3, 0.02, 0.034, kit.metal("gold"), new Vector3(cx - 0.25, 2.91, i * 0.38)));
      g.add(kit.bentWire([new Vector3(cx + 1, 2.9, 0), new Vector3(cx + 1.6, 3.1, 0), new Vector3(cx + 2.25, 2.75, 0)], 0.05, kit.metal("gold")));
      g.add(kit.box(0.36, 0.12, 3.65, kit.paint("#292730"), new Vector3(cx - 2.61, 2.72, 0)));
      g.add(kit.box(5.6, 0.52, 4.4, kit.standard("photodiode-window", {transparent: true, opacity: 0.16, roughness: 0.08}), new Vector3(cx, 2.93, 0), 0.18));
      break;
    }
    case "drum-inductor": {
      g.add(radialLeads(kit, span, cx, 1.6));
      const core = kit.paint("#353539", 0.75);
      g.add(kit.solid(drum(2.4, 8), core, cx, 1.45));
      for (const bottom of [0.8, 8.5]) g.add(kit.solid(drum(4, 1.5, {chamfer: 0.22}), core, cx, bottom));
      g.add(winding(kit, 14, 0.21, t => new Vector3(cx + 3.56 * Math.cos(t * tau), 2.5 + t * 0.415, 3.56 * Math.sin(t * tau))));
      g.add(kit.solid(drum(0.35, 0.02), kit.paint("#c7b9a3"), cx - 2.08, 10, -1.77));
      if (value) addTopLabel(g, value, 5, 1.65, new Vector3(cx, 10.02, 0));
      break;
    }
    case "sip-network": {
      addLeads(g, kit, def.pinOffsets, 1.6);
      g.add(kit.box(width, 4.6, depth, kit.paint("#8b3126", 0.32), new Vector3(cx, 3.3, 0), 0.42));
      g.add(kit.solid(drum(0.48, 0.02), kit.paint("#fff1bd"), 0, 5.6));
      addTopLabel(g, "7×R", 4, 1.35, new Vector3(cx, 5.63, 0));
      const label = textPlane(value || "7×R", 13, 2.3, "#fff1bd");
      label.position.set(cx, 3.3, depth / 2 + 0.02);
      g.add(label);
      break;
    }
    case "tantalum-capacitor":
    case "ptc-thermistor":
    case "pptc": {
      const cap = def.id === "tantalum-capacitor", fuse = def.id === "pptc";
      const color = cap ? "#de6b19" : fuse ? "#eaa921" : "#3396ae";
      g.add(radialLeads(kit, span, cx, 3.5));
      const body = cap
        ? lathe([[0, 0], [1.8, 0], [2.4, 0.8], [2.5, 2.4], [2.3, 4.1], [1.8, 5.4], [1.1, 6.1], [0, 6.4]]).scale(1, 1, depth / width)
        : drum(width / 2, depth, {chamfer: 0.8}).translate(0, -depth / 2, 0).rotateX(Math.PI / 2).scale(1, fuse ? 1.12 : 1, 1);
      const y = cap ? 1.6 : fuse ? 6.4 : 6;
      g.add(kit.solid(body, kit.paint(color, 0.33), cx, y));
      const label = textPlane(cap ? "+" : def.fallbackLabel, cap ? 1.3 : 5, 1.6, cap || fuse ? "#472108" : "#efffff");
      label.position.set(cap ? cx - 1.1 : cx, cap ? 4 : y, cap ? 1.66 : depth / 2 + 0.02);
      g.add(label);
      break;
    }
    default: return null;
  }
  return g;
}
