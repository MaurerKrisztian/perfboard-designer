import {BufferGeometry, Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {ink, LABEL_FONT, LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {loft, pipe, prism, rectangle, strip} from "../shapes";
import {bodyBounds} from "./part-geometry";

const KEYS: Record<number, string[][]> = {
  4: [["1", "2", "3", "A"], ["4", "5", "6", "B"], ["7", "8", "9", "C"], ["*", "0", "#", "D"]],
  3: [["1", "2", "3"], ["4", "5", "6"], ["7", "8", "9"], ["*", "0", "#"]],
};

const WIDTH = 70, HEIGHT = 77, CORNER = 1.1;
const FACE = "#1d2026";
const MARGIN = 6.5, GAP = 3, KEY_CORNER = 0.9;

interface Key {label: string; x: number; z: number; width: number; depth: number}

/** The keys, each by its middle, from the face's top left corner. */
function keysOf(columns: number): Key[] {
  const width = (WIDTH - 2 * MARGIN - (columns - 1) * GAP) / columns, depth = (HEIGHT - 2 * MARGIN - 3 * GAP) / 4;
  return (KEYS[columns] ?? KEYS[4]).flatMap((row, r) => row.map((label, k) => ({
    label, width, depth, x: MARGIN + k * (width + GAP) + width / 2, z: MARGIN + r * (depth + GAP) + depth / 2,
  })));
}

/** The printed overlay, `mm` pixels to the millimetre. */
function paintFace(ctx: CanvasRenderingContext2D, mm: number, keys: Key[]) {
  const box = (x: number, z: number, width: number, depth: number, corner: number) => {
    ctx.beginPath();
    ctx.roundRect(x * mm, z * mm, width * mm, depth * mm, corner * mm);
  };
  ctx.fillStyle = ink(FACE);
  ctx.fillRect(0, 0, WIDTH * mm, HEIGHT * mm);
  ctx.strokeStyle = ink("#6b7684");
  ctx.lineWidth = 0.35 * mm;
  box(1.7, 1.7, WIDTH - 3.4, HEIGHT - 3.4, 1.6);
  ctx.stroke();
  ctx.textAlign = "center";
  for (const {label, x, z, width, depth} of keys) {
    const letter = /[A-D]/.test(label), symbol = label === "*" || label === "#";
    ctx.fillStyle = ink(letter ? "#d6453d" : symbol ? "#2f6fdb" : "#e9ecef");
    box(x - width / 2, z - depth / 2, width, depth, KEY_CORNER);
    ctx.fill();
    ctx.fillStyle = ink(letter || symbol ? "#ffffff" : "#1c1f23");
    ctx.font = `700 ${(label === "*" ? 9 : 6.4) * mm}px ${LABEL_FONT}`;
    // Centred by its own ink: an asterisk sits high on its line.
    const {actualBoundingBoxAscent: up, actualBoundingBoxDescent: down} = ctx.measureText(label);
    ctx.fillText(label, x * mm, z * mm + (up - down) / 2);
  }
}

// A membrane keypad lying face up, as the 2D artwork has it: the printed overlay with its keys pressed up
// a little, on its backing, the ribbon tail out from under its bottom edge and the socket at its end,
// over the pins.
export function buildKeypad(kit: SceneKit, definition: AdvancedComponentDefinition): Group {
  const group = new Group();
  const bounds = bodyBounds(definition);
  const pins = definition.pinOffsets.map(({dx, dy}) => new Vector3(dx * PITCH, 0, dy * PITCH));
  const columns = pins.length - 4, middle = (pins[0].x + pins[pins.length - 1].x) / 2;
  const left = middle - WIDTH / 2, {back} = bounds;
  const backing = 0.3, top = 1.3;

  const keys = keysOf(columns);
  const overlay = kit.printed(`keypad:${columns}`, WIDTH * 16, HEIGHT * 16, (ctx, w) => paintFace(ctx, w / WIDTH, keys), {roughness: 0.62});
  // Everything on the face takes its colour from what's printed at its place on it.
  const printed = (geometry: BufferGeometry, x: number, y: number, z: number) => {
    const position = geometry.getAttribute("position"), uv = geometry.getAttribute("uv");
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (position.getX(i) + x) / WIDTH, 1 - (position.getZ(i) + z) / HEIGHT);
    group.add(kit.solid(geometry, overlay, left + x, y, back + z));
  };
  printed(prism(rectangle(WIDTH, HEIGHT, CORNER), top - backing - 0.3, {chamfer: 0.12}), WIDTH / 2, backing + 0.3, HEIGHT / 2);
  group.add(kit.solid(prism(rectangle(WIDTH - 0.3, HEIGHT - 0.3, CORNER), 0.32, {chamfer: 0}), kit.paint("#d9d6cd", 0.7), middle, backing, back + HEIGHT / 2));
  for (const {x, z, width, depth} of keys) {
    printed(loft(rectangle(width, depth, KEY_CORNER), [[0, 0], [0.12, 0.08], [0.28, 0.35], [0.36, 0.85]]), x, top - 0.02, z);
  }

  // The tail, arching over from under the overlay into the socket, a silver trace to each pin.
  const from = back + HEIGHT - 1, socketBack = -3 * PITCH, socketFront = 0.5 * PITCH, socketHeight = 2.55;
  const arch = (lift: number, width: number) => Array.from({length: 11}, (_, i): [Vector3, number] => {
    const t = i / 10, ease = t * t * (3 - 2 * t);
    return [new Vector3(0, 0.45 + ease * 1.05 + Math.sin(t * Math.PI) ** 2 * 0.8 + lift, from + (socketBack + 0.6 - from) * t), width];
  });
  const across = new Vector3(1, 0, 0);
  group.add(kit.solid(strip(arch(0, (pins.length - 0.4) * PITCH), 0.16, across, 0), kit.paint("#56606c", 0.4), middle, 0, 0));
  const trace = strip(arch(0.1, 0.6), 0.05, across, 0);
  for (const {x} of pins) group.add(kit.solid(trace, kit.metal("tin"), x, 0, 0));

  // The socket: a housing to each pin, side by side, with the window its contact's sprung into.
  const housing = prism(rectangle(PITCH - 0.03, socketFront - socketBack, 0.2, {steps: 2}), socketHeight, {chamfer: 0.14, holes: [rectangle(1.15, 1.5, 0, {z: -(socketBack + socketFront) / 2})]});
  const contact = pipe(0.62, 0.36, 1.5, {segments: 12});
  for (const {x, z} of pins) {
    group.add(kit.solid(housing, kit.blackPlasticMaterial, x, backing, (socketBack + socketFront) / 2));
    group.add(kit.solid(contact, kit.metal("gold"), x, backing + 0.1, z));
    group.add(kit.lead([new Vector3(x, backing + socketHeight - 0.8, z), new Vector3(x, LEAD_TIP_Y, z)]));
  }
  return group;
}
