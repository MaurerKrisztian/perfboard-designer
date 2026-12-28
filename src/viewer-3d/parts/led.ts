import {BackSide, BufferGeometry, Color, Group, Material, Mesh, MeshPhysicalMaterial, Object3D, Texture, Vector3} from "three";
import {ledFlangeDiameter, ledPaint} from "../../parts/component-definitions";
import {ink, LEAD_RADIUS, paintedTexture, SceneKit, tubeGeometry} from "../scene-kit";
import {dShape, lathe, outline, prism, rounded} from "../shapes";
import {radialLeads} from "./radial";

// Round LEDs: a lens of tinted epoxy cast round the lead frame, which shows through it.

/** Tinted epoxy: its far side is drawn first and then its near one, so it has depth, with the room
 *  reflected in its polish. `tint` undefined is water clear. */
export function lens(geometry: BufferGeometry, tint?: string, {map, haze = 0.6}: {map?: Texture; haze?: number} = {}): Object3D {
  const group = new Group();
  if (!tint && !map) {
    // Nothing of its own but a little milk and the light on it, as strong as if it weren't see-through.
    const inside = new MeshPhysicalMaterial({color: "#c9d6e2", roughness: 0.4, transparent: true, opacity: 0.14, side: BackSide, depthWrite: false});
    const outside = new MeshPhysicalMaterial({color: "#1a2229", roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 5, transparent: true, opacity: 0.22, depthWrite: false});
    group.add(new Mesh(geometry, inside), new Mesh(geometry, outside));
    return group;
  }
  const color = new Color(tint && !map ? ink(tint) : "#ffffff");
  // Light gathers in the epoxy: it's a little brighter than paint, but no lamp.
  const look = {color, emissive: color, ...(map ? {map, emissiveMap: map} : {}), transparent: true, depthWrite: false};
  const inside = new MeshPhysicalMaterial({...look, emissiveIntensity: 0.22, roughness: 0.55, envMapIntensity: 0.6, opacity: 0.9, side: BackSide});
  const outside = new MeshPhysicalMaterial({...look, emissiveIntensity: 0.12, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04, opacity: haze});
  group.add(new Mesh(geometry, inside), new Mesh(geometry, outside));
  return group;
}

/** A round lens standing on y = 0: a flange `flange` mm high with a flat at -x, then the body and dome. */
export function roundLens(diameter: number, tint?: string, options: {map?: Texture; haze?: number; flat?: boolean} = {}): Object3D {
  const scale = diameter / 5, radius = diameter / 2;
  const flange = 1.0 * scale, straight = 5.1 * scale, rim = ledFlangeDiameter(diameter) / 2;
  const group = new Group();
  const body = lathe([
    [radius, 0.02], [radius, flange + straight], ...rounded([radius, flange + straight], [0, flange + straight + radius], true, 12),
  ], {segments: 40, from: 180});
  group.add(lens(body, tint, options));
  // The cathode's side is cut flat, level with the body.
  const base = prism(options.flat === false ? dShape(rim, rim * 0.9999, 40) : dShape(rim, radius, 40), flange, {chamfer: 0.12 * scale, base: 0.05});
  base.rotateY(-Math.PI / 2);
  group.add(lens(base, tint, options));
  return group;
}

// The stamped frame inside: the cathode's anvil with its cup for the die, and the anode's post, joined
// by a hair of gold.
function leadFrame(kit: SceneKit, scale: number, gap: number, metal: Material): Group {
  const group = new Group();
  const thick = 0.42 * scale;
  const plate = (...points: [number, number][]) => {
    const shape = prism(outline(...points.map(([x, y]): [number, number] => [x * scale, -y * scale])), thick, {chamfer: 0.04});
    const mesh = kit.solid(shape, metal);
    // Drawn in x and y, standing up.
    mesh.rotation.x = Math.PI / 2;
    mesh.position.z = -thick / 2;
    return mesh;
  };
  const post = gap / scale;
  group.add(plate([-post - 0.35, 0], [-post + 0.35, 0], [-post + 0.45, 1.9], [0.35, 3.1], [0.35, 3.75], [-post - 0.1, 3.75], [-post - 0.55, 3.1]));
  group.add(plate([post - 0.3, 0], [post + 0.35, 0], [post + 0.45, 3.0], [post + 0.1, 3.55], [post - 0.45, 3.55], [post - 0.45, 3.0]));
  const cup = kit.solid(lathe([[0.32, 0], [0.62, 0.55], [0.7, 0.55], [0.7, 0], [0.32, 0]], {segments: 20}), metal, -0.25 * scale, 3.6 * scale, 0);
  cup.scale.setScalar(scale);
  group.add(cup);
  const wire = [new Vector3(-0.25, 3.85, 0), new Vector3(0.15, 4.65, 0), new Vector3(post, 4.3, 0), new Vector3(post, 3.5, 0)];
  group.add(kit.solid(tubeGeometry([wire.map(p => p.multiplyScalar(scale))], 0.035, 5), metal));
  return group;
}

const RGB = ["#ef4444", "#22c55e", "#3b82f6"];

// diameter: 5 for a standard T-1¾ LED, 3 for a T-1. The body scales with it.
export function buildLed(kit: SceneKit, span: number, color?: string, diameter = 5): Group {
  const group = new Group();
  const cx = span / 2, scale = diameter / 5, base = 2.2;
  const gap = Math.min(cx, 1.27);
  // Leads continue up inside the epoxy to the frame.
  group.add(radialLeads(kit, span, 1.27, base, 0.9 * scale));
  const frame = leadFrame(kit, scale, gap, kit.metal("tin", 0.3));
  frame.position.set(cx, base + 0.7 * scale, 0);
  group.add(frame);
  for (const side of [-1, 1]) {
    // Where the lead was cut from the strip it was stamped in.
    group.add(kit.box(LEAD_RADIUS * 2.9, 0.3, LEAD_RADIUS * 1.6, kit.metal("tin", 0.3), new Vector3(cx + side * gap, base - 0.65, 0)));
  }
  const map = color === "rgb" ? paintedTexture(96, 4, (ctx, w, h) => RGB.forEach((stripe, i) => {
    ctx.fillStyle = ink(stripe);
    ctx.fillRect(i * w / 3, 0, w / 3, h);
  })) : undefined;
  const body = roundLens(diameter, color && !map ? ledPaint(color) ?? color : undefined, map ? {map, haze: 0.9} : {});
  body.position.set(cx, base, 0);
  group.add(body);
  return group;
}
