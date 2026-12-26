import {Group, Vector3} from "three";
import {AdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {MODULE_BOARD_THICKNESS, MODULE_STANDOFF_MM, UPRIGHT_FACE_MM, UPRIGHT_PIN_TIP_MM, UprightProfile} from "../../parts/part-geometry";
import {LEAD_TIP_Y, PITCH, SceneKit} from "../scene-kit";
import {lathe, rectangle, strip} from "../shapes";
import {HEADER_PIN, headerPin, headerPlastic, PinSpot} from "./header-pins";
import {bodyBounds} from "./part-geometry";
import {BoardPrint, buildPcb, Drill} from "./pcb";
import {BoardParts} from "./pcb-parts";

// A module: its own circuit board on header pins, soldered to them on top. What's on that board is its
// look: a catalog module's (breakout-module.ts), a dev board's (dev-board.ts), or just its name, for one
// the user made.

const DEFAULT_BOARD_COLOR = "#1f2937";
const PIN_PROUD = 1.1;
// How far from its pin a name starts, clear of the solder.
const NAME_GAP = 1.2, NAME_HEIGHT = 1.05;
export const MODULE_BOARD_TOP = MODULE_STANDOFF_MM + MODULE_BOARD_THICKNESS;

// A place on a board, in mm from its middle.
interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** What makes a module's board its own, placed in mm from the middle of its outline. */
export interface ModuleLook {
  // The board stops this short of the outline's top edge, which a socket reaches past it to.
  overhang?: number;
  // How wide what reaches past it is, for the picture's edge.
  socketWidth?: number;
  // How far its corners are rounded.
  corner?: number;
  drills?: readonly Drill[];
  print?: (print: BoardPrint) => void;
  parts?: (parts: BoardParts) => void;
  // Its pins' names aren't printed on it: what stands on it would hide them.
  unnamed?: boolean;
  // What something standing on it hides: its pins' names keep clear of that, smaller or left out.
  covers?: Box;
}

/** The pins under a module, up through its board to `top`: header pins in their plastic, or plain wire
 *  legs. With a `bend` they turn that far toward ±z at `top`, for a module standing upright. */
export function modulePosts(kit: SceneKit, spots: readonly PinSpot[], wireLegs: boolean, {top = MODULE_BOARD_TOP + PIN_PROUD, bend = 0} = {}): Group {
  const group = wireLegs ? new Group() : headerPlastic(kit, spots, {height: MODULE_STANDOFF_MM});
  for (const spot of spots) {
    const at = (y: number, out = 0) => new Vector3(spot.x, y, spot.z + out);
    if (wireLegs) group.add(kit.lead([at(LEAD_TIP_Y), at(top), ...(bend ? [at(top, bend)] : [])]));
    else if (!bend) group.add(headerPin(kit, spot, top));
    else {
      group.add(kit.solid(strip([
        [at(LEAD_TIP_Y), HEADER_PIN * 0.5], [at(LEAD_TIP_Y + 0.5), HEADER_PIN], [at(top), HEADER_PIN],
        [at(top, bend - Math.sign(bend) * 0.5), HEADER_PIN], [at(top, bend), HEADER_PIN * 0.5],
      ], HEADER_PIN, new Vector3(1, 0, 0), 0.6), kit.goldPinMaterial));
    }
  }
  return group;
}

/** The solder round each pin where it comes through the top of a board, whose face is y = 0. */
export function moduleJoints(kit: SceneKit, spots: readonly PinSpot[]): Group {
  const group = new Group();
  const cone = lathe([[0.88, 0], [0.64, 0.16], [0.47, 0.5], [0.34, 0.68], [0, 0.68]], {segments: 12, crease: 60});
  for (const {x, z} of spots) group.add(kit.solid(cone, kit.metal("solder"), x, 0, z));
  return group;
}

/** The pads a module's pins come through. */
export function printPads(print: BoardPrint, spots: readonly PinSpot[]) {
  for (const {x, z} of spots) print.disc(x, z, 1, "#b98f3c");
}

// A pin's name beside it: where it's printed, and what that takes up at most.
interface PinName extends Box {
  text: string;
  at: readonly [x: number, z: number];
  align: CanvasTextAlign;
}

const boxAt = (x: number, z: number, width: number, depth: number): Box =>
  ({left: x - width / 2, right: x + width / 2, top: z - depth / 2, bottom: z + depth / 2});

const overlaps = (a: Box, b: Box) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

// What a pin's solder takes up.
const padBox = ({x, z}: PinSpot) => boxAt(x, z, 2.1, 2.1);

// A pin's name on one side of it, `sx` and `sz` pointing there, if there's room: as far as the board's
// edge, or halfway to the next pin that way, which has a name of its own.
function nameBeside(text: string, {x, z}: PinSpot, [sx, sz]: readonly [number, number], spots: readonly PinSpot[], width: number, depth: number, covers?: Box): PinName[] {
  const ahead = spots.map(pin => sx ? [(pin.x - x) * sx, pin.z - z] : [(pin.z - z) * sz, pin.x - x])
    .filter(([on, aside]) => on > 0.1 && Math.abs(aside) < 1.5).map(([on]) => on / 2);
  if (sx && covers && z > covers.top - NAME_HEIGHT / 2 && z < covers.bottom + NAME_HEIGHT / 2) {
    const near = sx > 0 ? covers.left - x : x - covers.right;
    if (near > 0) ahead.push(near);
  }
  const room = Math.min(sx ? width / 2 - x * sx : depth / 2 - z * sz, ...ahead) - NAME_GAP;
  if (sx) {
    const start = x + sx * NAME_GAP, wide = Math.min(2.7, room - 0.1);
    return wide < 1.2 ? [] : [{text, at: [start, z], align: sx > 0 ? "left" : "right", ...boxAt(start + sx * wide / 2, z, wide, NAME_HEIGHT)}];
  }
  const middle = z + sz * (NAME_GAP + NAME_HEIGHT / 2);
  return room < NAME_HEIGHT - 0.05 ? [] : [{text, at: [x, middle], align: "center", ...boxAt(x, middle, 2.3, NAME_HEIGHT)}];
}

// The pins' names there's room for on the board, clear of its pins and of each other: each on the side the
// 2D board has it, else in from whichever of the board's edges it's nearest, else in from the other.
function pinNames(def: AdvancedComponentDefinition, spots: readonly PinSpot[], covers?: Box): PinName[] {
  const {width, depth} = bodyBounds(def);
  const pads = [...spots.map(padBox), ...(covers ? [covers] : [])], names: PinName[] = [];
  spots.forEach((pin, i) => {
    const text = def.pinLabels?.[i];
    if (!text) return;
    const {dx, dy} = def.pinLabelOffsets?.[i] ?? def.pinLabelOffset ?? {dx: 0, dy: 0};
    const sides: [number, number][] = [[-Math.sign(pin.x) || 1, 0], [0, -Math.sign(pin.z) || 1]];
    if (width / 2 - Math.abs(pin.x) > depth / 2 - Math.abs(pin.z)) sides.reverse();
    if (dx || dy) sides.unshift(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
    const name = sides.flatMap(side => nameBeside(text, pin, side, spots, width, depth, covers))
      .find(place => ![...pads, ...names].some(box => overlaps(box, place)));
    if (name) names.push(name);
  });
  return names;
}

const boardSpots = (def: AdvancedComponentDefinition): PinSpot[] => {
  const {centerX, centerZ} = bodyBounds(def);
  return def.pinOffsets.map(({dx, dy}) => ({x: dx * PITCH - centerX, z: dy * PITCH - centerZ}));
};

/** A module on its pins. `key` names its look, for modules that share one picture of it. */
export function buildModuleBoard(kit: SceneKit, def: AdvancedComponentDefinition, look: ModuleLook, {key, wireLegs, upright}: {key?: string; wireLegs: boolean; upright?: UprightProfile}): Group {
  const {centerX, centerZ, width, depth} = bodyBounds(def);
  const {overhang = 0, corner = 0.5} = look;
  const pins = def.pinOffsets.map(({dx, dy}) => ({x: dx * PITCH, z: dy * PITCH}));
  const group = modulePosts(kit, pins, wireLegs, upright ? {top: upright.bendHeightMm, bend: upright.direction * UPRIGHT_PIN_TIP_MM} : {});
  const spots = boardSpots(def);
  const board = new Group();
  board.position.set(centerX, MODULE_BOARD_TOP, centerZ);
  board.add(moduleJoints(kit, spots), buildPcb(kit, {
    key: key && [key, ...(def.pinLabels ?? [])].join("|"), mask: def.bodyColor ?? DEFAULT_BOARD_COLOR, drills: look.drills,
    outline: rectangle(width, depth - overhang, corner, {z: overhang / 2, steps: corner > 1 ? 6 : 2}),
    print: print => {
      printPads(print, spots);
      look.print?.(print);
      if (look.unnamed) return;
      for (const {text, at: [x, z], left, right, align} of pinNames(def, spots, look.covers)) print.text(text, x, z, right - left, NAME_HEIGHT, {align});
    },
  }));
  const parts = new BoardParts(kit, board);
  look.parts?.(parts);
  parts.finish(key ?? "module");
  if (!upright) return group.add(board);
  // Swung up about its row of pins, its face out in front of them.
  const standing = new Group().add(board);
  standing.rotation.x = upright.direction * Math.PI / 2;
  standing.position.set(0, upright.bendHeightMm, upright.direction * (UPRIGHT_FACE_MM - MODULE_BOARD_TOP));
  return group.add(standing);
}

// Where on a board `text` prints biggest, clear of what's `taken`, and how high its letters are there. It
// runs bottom to top (`turned`) only where that makes it a good deal bigger.
function clearPlace(taken: readonly Box[], width: number, depth: number, text: string) {
  const fits = (along: number, across: number) => Math.min(2.4, across * 0.5, along * 0.85 / (text.length * 0.6));
  let best = {x: 0, z: 0, width: 0, depth: 0, size: 0, turned: false}, most = 0;
  for (const top of new Set([-depth / 2, ...taken.map(box => box.bottom)])) {
    for (const bottom of new Set([depth / 2, ...taken.map(box => box.top)])) {
      // What's free from left to right between the two.
      const between = taken.filter(box => box.top < bottom && box.bottom > top).sort((a, b) => a.left - b.left);
      let left = -width / 2;
      for (const box of [...between, {left: width / 2, right: width / 2}]) {
        const [wide, high] = [box.left - left, bottom - top];
        for (const turned of [false, true]) {
          const size = turned ? fits(high, wide) : fits(wide, high);
          // Of places as good for it, the biggest.
          const worth = size * (turned ? 0.75 : 1) + wide * high * 1e-5;
          if (size > 0 && worth > most) {
            most = worth;
            best = {x: (left + box.left) / 2, z: (top + bottom) / 2, width: wide, depth: high, size, turned};
          }
        }
        left = Math.max(left, box.right);
      }
    }
  }
  return best;
}

/** A module the user made: a board of its colour with its name on it in a frame, clear of its pins and,
 *  where there's room for them too, their names. */
export function buildCustomModule(kit: SceneKit, def: AdvancedComponentDefinition, wireLegs: boolean): Group {
  const {width, depth} = bodyBounds(def);
  const spots = boardSpots(def), pads = spots.map(padBox);
  const beside = clearPlace([...pads, ...pinNames(def, spots)], width, depth, def.name);
  const alone = clearPlace(pads, width, depth, def.name);
  const crowded = beside.size < Math.min(1, alone.size * 0.75);
  const place = crowded ? alone : beside;
  return buildModuleBoard(kit, def, {
    unnamed: crowded,
    print: print => {
      const {x, z, width: wide, depth: high, size, turned} = place;
      // Between pins that fill it there's no room for one anybody could read.
      if (size < 0.6) return;
      if (Math.min(wide, high) > 4) print.frame(x, z, wide - 1.2, high - 1.2, 0, 0.12);
      print.text(def.name, x, z, (turned ? high : wide) * 0.85, size, {turn: turned ? -90 : 0, weight: "700"});
    },
  }, {wireLegs});
}
