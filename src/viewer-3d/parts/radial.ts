import {Group, Mesh, MeshStandardMaterial, Vector3} from "three";
import {CanSize, CERAMIC_DISC} from "../../parts/component-definitions";
import {formatComponentValue, parseComponentValue} from "../../parts/component-value";
import {getCeramicCapacitorCode} from "../../parts/component-value-codes";
import {ink, labelMaterial, LABEL_FONT, LEAD_RADIUS, LEAD_TIP_Y, SceneKit, wrappedTexture} from "../scene-kit";
import {drape, drum, lathe, rounded} from "../shapes";

// Radial two-lead parts: standing up between their two holes, on leads that come out side by side.

/** Leads from both holes up to a body whose legs leave it `halfGap` either side of center. */
export function radialLeads(kit: SceneKit, span: number, halfGap: number, contactY: number, extraRise = 0): Group {
  const group = new Group();
  const center = span / 2;
  const gap = Math.min(center, halfGap);
  // One close to over its hole leans there from the board, with no room to bend across.
  const kneeY = center - gap < 0.4 ? 0 : Math.min(0.8, contactY);
  for (const [hole, contact] of [[0, center - gap], [span, center + gap]]) {
    const points = [new Vector3(hole, LEAD_TIP_Y, 0), new Vector3(hole, kneeY, 0), new Vector3(contact, contactY, 0)];
    if (extraRise > 0) points.push(new Vector3(contact, contactY + extraRise, 0));
    group.add(kit.lead(points));
  }
  return group;
}

// --- Ceramic disc: dipped in epoxy, which runs a little way down its leads ---

export function buildCeramicCapacitor(kit: SceneKit, span: number, value?: string): Group {
  const group = new Group();
  const radius = CERAMIC_DISC.diameter / 2, thickness = CERAMIC_DISC.thickness / 2;
  const squash = 0.94, centerY = 2.2 + radius;
  const epoxy = kit.paint("#cf8a3c", 0.42);
  // The disc's face, `r` from its middle: nearly flat over the plates, round at the rim.
  const face = (r: number) => thickness * (1 - Math.min(1, r / radius) ** 2.6) ** (1 / 2.2);
  const rim = Array.from({length: 13}, (_, i): [number, number] => {
    const r = radius * Math.sin(i / 12 * Math.PI / 2);
    return [r, face(r)];
  });
  const profile = [...rim.map(([r, y]): [number, number] => [r, -y]), ...rim.slice(0, -1).reverse()];
  const disc = kit.solid(lathe(profile, {segments: 40}), epoxy, span / 2, centerY, 0);
  disc.rotation.x = Math.PI / 2;
  disc.scale.set(1, 1, squash);
  group.add(disc);
  const halfGap = Math.min(span / 2, 1.25);
  for (const side of [-1, 1]) {
    const run = lathe([[LEAD_RADIUS, 0], [LEAD_RADIUS + 0.12, 0.12], [0.62, 0.9], [0.85, 1.7]], {segments: 14});
    group.add(kit.solid(run, epoxy, span / 2 + side * halfGap, centerY - radius * squash - 0.35, 0));
  }
  group.add(radialLeads(kit, span, 1.25, centerY - radius * 0.86, 0.5));

  const farads = value ? parseComponentValue(value, "F") : undefined;
  const code = farads !== undefined && farads > 0 ? getCeramicCapacitorCode(farads) ?? value : value;
  if (code) {
    const print = labelMaterial(code, 2.8, 1.5, "#3a2410");
    const patch = drape(2.8, 1.5, (x, y) => face(Math.hypot(x, y / squash)) + 0.012);
    for (const side of [1, -1]) {
      const label = new Mesh(patch, print);
      label.position.set(span / 2, centerY, 0);
      if (side < 0) label.rotation.y = Math.PI;
      group.add(label);
    }
  }
  return group;
}

// --- Electrolytic can: aluminium in a printed sleeve, scored on top to vent, crimped onto its bung ---

const SLEEVE = "#34618f", SLEEVE_PRINT = "#e3eaf2";

export function buildElectrolyticCapacitor(kit: SceneKit, span: number, size: CanSize, value?: string): Group {
  const group = new Group();
  const radius = size.diameter / 2, {height} = size, bottom = 0.5;
  const cx = span / 2;
  const edge = Math.min(0.7, radius * 0.22), lip = Math.min(1, radius * 0.3);

  const farads = value ? parseComponentValue(value, "F") : undefined;
  const text = farads !== undefined ? formatComponentValue(farads, "F") : value;
  const print = wrappedTexture(radius, height, (ctx, round) => {
    ctx.fillStyle = ink(SLEEVE);
    ctx.fillRect(-round / 2, 0, round, height);
    // Negative stripe on the start side (-x), as electrolytic-capacitor.svg draws it.
    const stripe = round * 0.17, center = -round / 4;
    ctx.fillStyle = ink(SLEEVE_PRINT);
    ctx.fillRect(center - stripe / 2, 0, stripe, height);
    ctx.fillStyle = ink(SLEEVE);
    const marks = Math.max(3, Math.round(height / 2.6));
    for (let i = 0; i < marks; i++) ctx.fillRect(center - stripe * 0.27, (i + 0.5) / marks * height - 0.16, stripe * 0.54, 0.32);
    if (!text) return;
    // Printed running up the sleeve, in front and again behind, where the print's two ends meet.
    const letters = Math.min(round * 0.13, height * 0.3);
    for (const x of [0, -round / 2, round / 2]) {
      ctx.save();
      ctx.translate(x, height * 0.47);
      ctx.rotate(-Math.PI / 2);
      ctx.scale(letters / 100, letters / 100);
      ctx.font = `700 100px ${LABEL_FONT}`;
      ctx.fillStyle = ink(SLEEVE_PRINT);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 0, 0, height * 0.72 * 100 / letters);
      ctx.restore();
    }
  });
  // Shrunk on: tucked in under the can, into the groove that crimps it onto its bung, and over its top.
  const groove = Math.min(2.2, height * 0.17);
  const sleeve = lathe([
    [radius - 0.75, 0], ...rounded([radius - 0.5, 0], [radius, 0.5], false, 4),
    [radius, groove - 0.55], [radius - 0.2, groove - 0.18], [radius - 0.2, groove + 0.18], [radius, groove + 0.55],
    [radius, height - edge], ...rounded([radius, height - edge], [radius - edge, height], true, 6), [radius - lip, height], [radius - lip, height - 0.12],
  ], {segments: 44, from: 180, crease: 55});
  group.add(kit.solid(sleeve, new MeshStandardMaterial({map: print, roughness: 0.34, envMapIntensity: 0.75}), cx, bottom, 0));

  // The vent's score lines (the "Y" of electrolytic-capacitor.svg), pressed into the bare top.
  const top = kit.printed("can-top", 256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#c9ced4";
    ctx.fillRect(0, 0, w, h);
    ctx.lineCap = "round";
    for (const [color, width, shift] of [["#eef1f4", 9, 2.5], ["#6d737b", 7, 0]] as const) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      for (const angle of [-90, 30, 150]) {
        const a = angle * Math.PI / 180;
        ctx.moveTo(w / 2 + shift, h / 2 + shift);
        ctx.lineTo(w / 2 + shift + Math.cos(a) * w * 0.4, h / 2 + shift + Math.sin(a) * h * 0.4);
      }
      ctx.stroke();
    }
  }, {metalness: 0.9, roughness: 0.36, envMapIntensity: 1});
  group.add(kit.solid(drum(radius - lip + 0.05, 0.4, {chamfer: 0, segments: 36}), top, cx, bottom + height - 0.46, 0));
  group.add(kit.solid(drum(radius - 0.7, 0.3, {segments: 28}), kit.paint("#16181a", 0.8), cx, bottom + 0.08, 0));
  group.add(radialLeads(kit, span, size.leadPitch / 2, bottom + 0.2));
  return group;
}
