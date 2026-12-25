import {Group} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {ink, PITCH, SceneKit} from "../scene-kit";
import {drum, lathe, rounded} from "../shapes";
import {bodyBounds, pin} from "./part-geometry";

// The felt over the sound holes: short black fibres lying every way.
const felt = (kit: SceneKit) => kit.printed("mic-felt", 256, 256, (ctx, w, h) => {
  ctx.fillStyle = ink("#1b1d21");
  ctx.fillRect(0, 0, w, h);
  // Scattered, but the same on every microphone.
  let seed = 7;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 3600; i++) {
    const [x, y, angle] = [random() * w, random() * h, random() * Math.PI];
    ctx.strokeStyle = ink(["#0f1012", "#2b2e34", "#3a3e46", "#16181b"][i % 4]);
    ctx.lineWidth = 0.8 + random();
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * 9, y + Math.sin(angle) * 9);
    ctx.stroke();
  }
}, {roughness: 1, envMapIntensity: 0.4});

// Capsule standing on its two PC pins, sound port facing up: an aluminium can drawn over the works and
// rolled in over the little board that closes it, felt stuck on its front.
export function buildElectretMic(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const {centerX, centerZ} = bodyBounds(definition);
  const radius = 4.85, bottom = 2, height = 4.5;
  const can = lathe([
    [3.8, 0.45], [3.85, 0.12], ...rounded([4.05, 0], [radius, 0.6], false, 6), [radius, 0.95], [radius - 0.09, 1.08], [radius - 0.09, 1.2], [radius, 1.33],
    [radius, height - 0.5], ...rounded([radius, height - 0.5], [radius - 0.5, height], true, 6), [3.6, height],
  ], {segments: 48, crease: 50});
  group.add(kit.solid(can, kit.metal("aluminium", 0.3), centerX, bottom, centerZ));
  const cover = lathe([[4.12, height - 0.05], [4.2, height + 0.12], [4.05, height + 0.27], [3.4, height + 0.33], [0, height + 0.36]], {segments: 48, crease: 60});
  const [position, uv] = [cover.getAttribute("position"), cover.getAttribute("uv")];
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + position.getX(i) / 8.6, 0.5 - position.getZ(i) / 8.6);
  group.add(kit.solid(cover, felt(kit), centerX, bottom, centerZ));
  group.add(kit.solid(drum(3.95, 0.4, {chamfer: 0}), kit.paint("#1c7a50", 0.4), centerX, bottom + 0.3, centerZ));
  for (const {dx, dy} of definition.pinOffsets) {
    const [x, z] = [dx * PITCH, dy * PITCH];
    group.add(pin(kit, x, z, bottom + 0.5, 0.6, 0.35));
    // Soldered to its pad.
    group.add(kit.solid(lathe([[0, -0.34], [0.36, -0.3], [0.55, -0.1], [0.95, 0.02], [0, 0.02]], {segments: 16, crease: 60}), kit.metal("solder"), x, bottom + 0.3, z));
  }
  return group;
}
