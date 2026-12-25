import {Group} from "three";
import {BOARD_BOTTOM_Y, SceneKit} from "../scene-kit";
import {drum, hexNut, lathe, thread} from "../shapes";

const M3 = 1.5;
const STUD_LENGTH = 6;
const NUT_HEIGHT = 2.4;
// How deep its top end is tapped, and the countersink the thread starts in.
const TAPPED = 3.7;
const COUNTERSINK = {radius: 1.85, depth: 0.4};

// The female end faces up. The nominal height runs from the board to the rim of the
// hex body. The stud and its retaining nut sit below the board.
export function buildBrassSpacer(kit: SceneKit, height: number, radius: number): Group {
  const group = new Group();
  const flats = radius * Math.sqrt(3);
  const brass = kit.metal("brass");
  // Corners at -x and +x, as in the 2D artwork.
  const turn = Math.PI / 6;
  const body = kit.solid(hexNut(flats, height, COUNTERSINK.radius), brass);
  const nut = kit.solid(hexNut(flats, NUT_HEIGHT, M3), kit.metal("nickel"), 0, BOARD_BOTTOM_Y - NUT_HEIGHT, 0);
  for (const hex of [body, nut]) {
    hex.rotation.y = turn;
    group.add(hex);
  }
  group.add(kit.solid(thread(M3, STUD_LENGTH + 0.3, {pitch: 0.5}), brass, 0, -STUD_LENGTH, 0));
  // Down the tapped hole: the countersink, then the thread, which the light barely reaches.
  const rim = height - COUNTERSINK.depth, crest = M3 - 0.26;
  group.add(kit.solid(lathe([[M3, rim], [COUNTERSINK.radius, height]].map(([r, y]) => [r, y] as const).reverse(), {segments: 32}), brass));
  const turns = Array.from({length: 15}, (_, i) => [i % 2 ? crest : M3 - 0.1, rim - i * (TAPPED - COUNTERSINK.depth) / 14] as const);
  const shade = kit.paint("#5a3a16", 0.6);
  group.add(kit.solid(lathe([[M3 + 0.05, rim], ...turns], {segments: 24, crease: 10}), shade));
  group.add(kit.solid(drum(M3, 0.2, {chamfer: 0}), shade, 0, height - TAPPED - 0.1, 0));
  return group;
}
