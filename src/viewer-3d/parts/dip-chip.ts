import {Group, MeshStandardMaterial, Vector2, Vector3} from "three";
import {Rotation} from "../../project-file/project-file";
import {fitFont, ink, LABEL_FONT, LEAD_TIP_Y, paintedTexture, PITCH, SceneKit} from "../scene-kit";
import {arc, block, loft, Outline, outline, prism, rectangle, sheet, strip} from "../shapes";
import {pin} from "./part-geometry";
import {socketContacts, wells} from "./female-header";
import {groovedSide, PinSpot} from "./header-pins";

// A DIP chip: two halves of black epoxy moulded round the frame its legs are part of, so its sides slope
// away from the line between them, where the legs come out. Built upright round its middle (pin 1 back
// left, its notch at the back) for build-ics.ts to turn and put in place.

/** A chip or a dev board as it stands unturned: its pins round its middle, pin 1 back left. */
export interface UprightIc {
  name: string;
  pins: (PinSpot & {pin: number; label?: string})[];
  // From one row of pins to the other, and from the first pin of a row to its last.
  span: number;
  length: number;
  // How far it's then turned: what's printed on it stays the right way up for the reader.
  rotation: Rotation;
}

const EPOXY = "#1d1f22";
const BODY_BOTTOM = 0.55, BODY_HEIGHT = 3.2;
// Up the body: the line between the halves, where the notch starts, and where pin 1's dimple does.
const PARTING = 1.55, NOTCH_FLOOR = 2.2, DIMPLE_FLOOR = 3.02;
const DRAFT = 0.12, TOP_CHAMFER = 0.12;
// The body stands this far inside the rows of legs, and runs this far past the end ones.
const INSET = 0.68, MIN_BODY = 1.6, OVERHANG = 1.15;
const NOTCH = 0.95;
const LEG = {thickness: 0.25, shoulder: 1.5, tip: 0.5, seat: 0.45};

// The body's outline seen from above, with the notch in its back edge.
function notchedBody(width: number, length: number): Outline {
  const [w, d] = [width / 2, length / 2];
  return [...outline([w, d], [-w, d], [-w, -d]), ...arc(0, -d, NOTCH, 180, 0, 12), ...outline([w, -d])];
}

/** What's printed on it: each pin's name beside its leg, as the 2D board has them, and the chip's name
 *  down the middle, all the right way up however it's turned. */
function paintTop({name, pins, rotation}: UprightIc, width: number, length: number): MeshStandardMaterial {
  const ppm = Math.min(64, 1600 / Math.max(width, length));
  const sideways = rotation % 180 !== 0;
  // The row of pins that's on the reader's right, or at the bottom.
  const last = rotation < 180 ? 1 : -1;
  const texture = paintedTexture(width * ppm, length * ppm, (ctx, w, h) => {
    ctx.fillStyle = ink(EPOXY);
    ctx.fillRect(0, 0, w, h);
    ctx.scale(w / width, h / length);
    ctx.translate(width / 2, length / 2);
    ctx.textBaseline = "middle";
    // The name has a band of its own down the middle, and the pins' names what's left either side.
    const band = Math.min(2.2, width * (sideways ? 0.24 : 0.2));
    const room = sideways ? PITCH * 0.88 : (width - band) / 2 - 0.5;
    const names = pins.map(({pin: number, x, label}) => !label ? `${number}` : x * last > 0 ? `${label}:${number}` : `${number}:${label}`);
    ctx.fillStyle = ink("#8b939b");
    const size = Math.max(0.42, Math.min(...names.map(text => fitFont(ctx, text, room, 0.6))));
    ctx.font = `600 ${size}px ${LABEL_FONT}`;
    pins.forEach(({x, z}, i) => {
      const edge = Math.sign(x) * (width / 2 - 0.4);
      ctx.save();
      if (sideways) {
        // Beside its leg, but no further than the end of the body.
        const reach = length / 2 - 0.2 - Math.min(room, ctx.measureText(names[i]).width) / 2;
        ctx.translate(edge - Math.sign(x) * size / 2, Math.max(-reach, Math.min(reach, z)));
      } else ctx.translate(edge, z);
      ctx.rotate(-rotation * Math.PI / 180);
      ctx.textAlign = sideways ? "center" : x * last > 0 ? "right" : "left";
      ctx.fillText(names[i], 0, 0, room);
      ctx.restore();
    });
    ctx.rotate(-last * Math.PI / 2);
    ctx.fillStyle = ink("#bcc3c9");
    ctx.textAlign = "center";
    // Where the whole name would be tiny, only the part number it starts with.
    const run = length - NOTCH - 0.7;
    const title = fitFont(ctx, name, run, band, "700") < band * 0.55 ? name.split(" ")[0] : name;
    fitFont(ctx, title, run, band, "700");
    ctx.fillText(title, -last * NOTCH / 2, 0);
  });
  return new MeshStandardMaterial({map: texture, roughness: 0.62, envMapIntensity: 0.75});
}

function chipBody(kit: SceneKit, ic: UprightIc): Group {
  const group = new Group();
  const width = Math.max(MIN_BODY, ic.span - 2 * INSET), length = ic.length + 2 * OVERHANG;
  const epoxy = kit.paint(EPOXY, 0.62);
  const whole = rectangle(width, length), notched = notchedBody(width, length);
  const slope = (y: number) => DRAFT * Math.abs(y - PARTING) / PARTING;
  // By pin 1, clear of its name whichever way round that's printed.
  const dimple = arc(-width / 2 + 1.5, -length / 2 + 0.6, 0.3, 0, 360, 14).slice(1);
  const at = (y: number, inset = slope(y)) => [y, inset] as const;
  const solids = [
    loft(whole, [at(0, DRAFT + 0.1), at(0.1), at(PARTING)], {openTop: true}),
    loft(whole, [at(PARTING), at(NOTCH_FLOOR)], {openBottom: true}),
    loft(notched, [at(NOTCH_FLOOR), at(DIMPLE_FLOOR)], {openBottom: true}),
    loft(notched, [at(DIMPLE_FLOOR), at(BODY_HEIGHT - TOP_CHAMFER), at(BODY_HEIGHT, DRAFT + TOP_CHAMFER)], {holes: [dimple], openTop: true, openBottom: true}),
  ];
  for (const solid of solids) group.add(kit.solid(solid, epoxy, 0, BODY_BOTTOM, 0));
  // The printed face, just inside the chamfer round it.
  const [w, l] = [width - 2 * (DRAFT + TOP_CHAMFER), length - 2 * (DRAFT + TOP_CHAMFER)];
  const face = sheet([...outline([w / 2, l / 2], [-w / 2, l / 2], [-w / 2, -l / 2]), ...arc(0, -length / 2, NOTCH + DRAFT + TOP_CHAMFER, 180, 0, 12).map(p => p.setY(Math.max(p.y, -l / 2))), ...outline([w / 2, -l / 2])], [dimple]);
  group.add(kit.solid(face, paintTop(ic, w, l), 0, BODY_BOTTOM + BODY_HEIGHT, 0));
  return group;
}

/** A chip standing on the board on its legs: out of the body level, round and down past a wide shoulder,
 *  which rests on the board, to the narrow end that goes through it. */
export function buildDip(kit: SceneKit, ic: UprightIc): Group {
  const group = chipBody(kit, ic);
  const inside = Math.max(MIN_BODY, ic.span - 2 * INSET) / 2 - 0.4;
  const y = BODY_BOTTOM + PARTING;
  const legs = [-1, 1].map(side => {
    const down = (at: number) => new Vector3(side * ic.span / 2, at, 0);
    return strip([
      [new Vector3(side * inside, y, 0), LEG.shoulder], [down(y), LEG.shoulder], [down(LEG.seat), LEG.shoulder], [down(LEG.seat - 0.15), LEG.tip],
      [down(LEAD_TIP_Y + 0.4), LEG.tip], [down(LEAD_TIP_Y), LEG.tip * 0.5],
    ], LEG.thickness, new Vector3(0, 0, 1), 0.4);
  });
  for (const {x, z} of ic.pins) group.add(kit.solid(legs[x < 0 ? 0 : 1], kit.leadMaterial, 0, 0, z));
  return group;
}

export const SOCKET_HEIGHT = 4.2;

/** An empty DIP socket: two rows of contacts in a frame, open down the middle, with the notch at pin 1's
 *  end. */
export function buildDipSocket(kit: SceneKit, ic: UprightIc): Group {
  const group = new Group();
  const plastic = kit.blackPlasticMaterial, contact = kit.metal("tin");
  const [w, d] = [(ic.span + PITCH) / 2 - 0.02, (ic.length + PITCH) / 2 - 0.02];
  const corners = [new Vector2(w, d), new Vector2(-w, d), new Vector2(-w, -d), new Vector2(w, -d)];
  const rows = ic.pins.length / 2;
  const frame = [
    ...groovedSide(corners[0], corners[1], 1, 0.12), ...groovedSide(corners[1], corners[2], rows, 0.12), ...arc(0, -d, 0.85, 180, 0, 10),
    ...groovedSide(corners[3], corners[0], rows, 0.12),
  ];
  // Open between the rows, but for a bar at each end and one across the middle of a long one.
  const inner = ic.span - PITCH - 0.4, bar = 1.6;
  const open = 2 * d - 2 * bar, windows = inner < 1 ? [] : ic.length > 16 ? [-1, 1].map(side => rectangle(inner, (open - bar) / 2, 0.3, {z: side * (open + bar) / 4})) : [rectangle(inner, open, 0.3)];
  const middle = {x: 0, z: 0};
  const lip = 0.35, well = 2.6;
  group.add(kit.solid(prism(frame, SOCKET_HEIGHT - well, {chamfer: 0, base: 0.12, holes: windows}), plastic));
  group.add(kit.solid(prism(frame, well - lip, {chamfer: 0, holes: [...windows, ...wells(ic.pins, 1.2, middle)]}), plastic, 0, SOCKET_HEIGHT - well, 0));
  group.add(kit.solid(prism(frame, lip, {chamfer: 0.12, base: 0, holes: [...windows, ...wells(ic.pins, 1.6, middle)]}), plastic, 0, SOCKET_HEIGHT - lip, 0));
  // Standing just off the board on a foot at each corner.
  for (const x of [-1, 1]) for (const z of [-1, 1]) group.add(kit.solid(block(0.8, 0.3, 0.8, 0), plastic, x * (w - 0.5), 0.1, z * (d - 0.5)));
  for (const spot of ic.pins) group.add(socketContacts(kit, spot, SOCKET_HEIGHT - lip, contact), pin(kit, spot.x, spot.z, 0.4, 0.5, 0.25));
  return group;
}
