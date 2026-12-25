import {Group, Material, MeshStandardMaterial, Vector3} from "three";
import {parseComponentValue} from "../../parts/component-value";
import {getResistorBandColors} from "../../parts/component-value-codes";
import {fitFont, ink, LABEL_FONT, LEAD_RADIUS, LEAD_TIP_Y, SceneKit, wrappedTexture} from "../scene-kit";
import {lathe, rounded} from "../shapes";

// Axial parts (resistors, diodes, inductors): a turned body on a wire. Each is made standing along
// +y from y = 0, then laid between its holes, or stood on its start hole when they're too close.

type Profile = [radius: number, y: number][];

interface AxialSpec {
  length: number;
  radius: number;
  body: Group;
}

// Leave this much lead showing either side of a lying-down body before it has to stand up.
const AXIAL_MIN_LEAD = 1.0;

function buildAxial(kit: SceneKit, span: number, {length, radius, body}: AxialSpec): Group {
  const group = new Group();
  group.add(body);
  if (span >= length + AXIAL_MIN_LEAD * 2) {
    // Lying flat between its holes, leads bent down at each end.
    const height = radius + 0.35;
    const from = (span - length) / 2;
    body.rotation.z = -Math.PI / 2;
    body.position.set(from, height, 0);
    group.add(kit.lead([new Vector3(0, LEAD_TIP_Y, 0), new Vector3(0, height, 0), new Vector3(from + 0.3, height, 0)]));
    group.add(kit.lead([new Vector3(span, LEAD_TIP_Y, 0), new Vector3(span, height, 0), new Vector3(from + length - 0.3, height, 0)]));
  } else {
    // Too little room to lie down: stand on the start hole with the far lead looped back over.
    const bottom = 1.0, top = bottom + length;
    const loop = top + Math.min(1.4, Math.max(0.9, span / 2));
    body.position.y = bottom;
    group.add(kit.lead([new Vector3(0, LEAD_TIP_Y, 0), new Vector3(0, bottom + 0.3, 0)]));
    group.add(kit.bentWire([new Vector3(0, top - 0.3, 0), new Vector3(0, loop, 0), new Vector3(span, loop, 0), new Vector3(span, LEAD_TIP_Y, 0)],
      LEAD_RADIUS, kit.leadMaterial, Math.min(1.3, span / 2)));
  }
  return group;
}

/** One end's half of a coated body's outline: the lacquer drawn up onto the lead, then the rounded end. */
function dippedEnd(radius: number, reach: number): Profile {
  return [[LEAD_RADIUS, 0], [LEAD_RADIUS + 0.08, 0.14], ...rounded([LEAD_RADIUS + 0.22, 0.26], [radius, 0.26 + reach], false, 7)];
}

const mirrored = (half: Profile, length: number): Profile => [...half, ...half.map(([r, y]): [number, number] => [r, length - y]).reverse()];

function turned(kit: SceneKit, profile: Profile, material: Material, segments = 28) {
  return kit.solid(lathe(profile, {segments, from: 180}), material);
}

// --- Resistor: a carbon film resistor's dog-bone, its value in bands ---

// Band slots taken from resistor.svg (rect x 19.5/34.3/49/71.5, 5.6 wide, body spanning x≈5..95),
// so the 3D bands sit where the 2D ones do, digit 1 nearest the start dot.
const RESISTOR_BAND_AT = [0.192, 0.357, 0.52, 0.77];
const RESISTOR_PLAIN_BAND = "#4a3a2a";
const RESISTOR = {length: 6.2, radius: 1.2, neck: 1.02};

export function buildResistor(kit: SceneKit, span: number, value?: string): Group {
  const {length, radius, neck} = RESISTOR;
  const ohms = value ? parseComponentValue(value, "Ω") : undefined;
  const codes = ohms !== undefined && ohms > 0 ? getResistorBandColors(ohms) : undefined;
  const colors = codes ? [codes.digit1, codes.digit2, codes.multiplier, codes.tolerance] : RESISTOR_BAND_AT.map(() => RESISTOR_PLAIN_BAND);
  const lacquer = kit.printed(`resistor:${colors.join()}`, 4, 512, (ctx, w, h) => {
    ctx.fillStyle = ink("#d9b27c");
    ctx.fillRect(0, 0, w, h);
    RESISTOR_BAND_AT.forEach((at, i) => {
      ctx.fillStyle = ink(colors[i]);
      // Its start end is at the bottom.
      ctx.fillRect(0, (1 - at - 0.045) * h, w, 0.09 * h);
    });
  }, {roughness: 0.38});
  const half: Profile = [...dippedEnd(radius, 0.62), [radius, 1.45], [radius - 0.03, 1.6], [neck + 0.05, 1.98], [neck, 2.15]];
  const body = new Group();
  body.add(turned(kit, mirrored(half, length), lacquer));
  return buildAxial(kit, span, {length, radius, body});
}

// --- Diodes: a moulded DO-41, or the glass DO-35 small signal diodes and zeners come in ---

const GLASS_DIODE = /^\s*(1N(4148|4448|914|60|34|52\d\d)|BZX\d|BA[TV]\d)/i;

export function buildDiode(kit: SceneKit, span: number, value?: string): Group {
  const body = new Group();
  if (value && GLASS_DIODE.test(value)) {
    const length = 4, radius = 0.95;
    // Orange glass round the slugs the leads are welded to, its cathode band toward the end dot.
    const glass = kit.printed("diode-glass", 4, 256, (ctx, w, h) => {
      ctx.fillStyle = ink("#c8622a");
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = ink("#8f3d18");
      ctx.fillRect(0, h * 0.36, w, h * 0.28);
      ctx.fillStyle = ink("#15171a");
      ctx.fillRect(0, h * 0.13, w, h * 0.15);
    }, {roughness: 0.12});
    body.add(turned(kit, mirrored([[LEAD_RADIUS, 0], [LEAD_RADIUS + 0.15, 0.04], ...rounded([0.6, 0.1], [radius, 0.6])], length), glass));
    return buildAxial(kit, span, {length, radius, body});
  }
  const length = 4.4, radius = 1.15;
  const epoxy = new MeshStandardMaterial({roughness: 0.45, envMapIntensity: 0.75, map: wrappedTexture(radius, length, (ctx, round) => {
    ctx.fillStyle = ink("#26292d");
    ctx.fillRect(-round / 2, 0, round, length);
    // Cathode band near the end dot (the top), as in diode.svg.
    ctx.fillStyle = ink("#cdd2d8");
    ctx.fillRect(-round / 2, length * 0.1, round, length * 0.13);
    if (!value) return;
    // Printed along it, on what's its top when it lies down and again underneath.
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * round / 4, length * 0.62);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = ink("#b4bac1");
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      // Set big and drawn small: canvas text has no sizes under a pixel.
      ctx.scale(0.02, 0.02);
      const size = fitFont(ctx, value, length * 0.62 * 50, 45);
      ctx.font = `600 ${size}px ${LABEL_FONT}`;
      ctx.fillText(value, 0, 0);
      ctx.restore();
    }
  })});
  // Moulded, so its ends are flat with a small radius; the leads are bare up to it.
  body.add(turned(kit, mirrored([[0, 0], [radius - 0.28, 0], ...rounded([radius - 0.28, 0], [radius, 0.28]), [radius, 1]], length), epoxy));
  return buildAxial(kit, span, {length, radius, body});
}

// --- Inductor: an axial choke, enamelled wire wound on a ferrite bobbin ---

export function buildInductor(kit: SceneKit, span: number): Group {
  const length = 6.6, radius = 1.45, flange = 1.15, wire = 0.36;
  const body = new Group();
  const ferrite = kit.paint("#3b3733", 0.55);
  const end: Profile = [[0, 0], ...rounded([radius - 0.3, 0], [radius, 0.3]), [radius, flange - 0.12], [radius - 0.12, flange], [0.8, flange]];
  body.add(turned(kit, end, ferrite), turned(kit, end.map(([r, y]): [number, number] => [r, length - y]).reverse(), ferrite));
  // Every turn of the winding, side by side.
  const turns = Math.round((length - 2 * flange) / wire);
  const pitch = (length - 2 * flange) / turns;
  const coil: Profile = Array.from({length: turns * 4 + 1}, (_, i) =>
    [radius - 0.34 + Math.abs(Math.sin(i / 4 * Math.PI)) * pitch / 2, flange + i / 4 * pitch]);
  const winding = turned(kit, coil, kit.standard("enamelled-wire", {color: "#a34e22", metalness: 0.75, roughness: 0.3}));
  winding.geometry.userData.outline = false;
  body.add(winding);
  return buildAxial(kit, span, {length, radius, body});
}
