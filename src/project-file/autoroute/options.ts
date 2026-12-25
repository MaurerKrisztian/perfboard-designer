import type {BoardType} from "../project-file";
import {DEFAULT_WIRE_WIDTH, NEW_WIRE_WIDTH} from "../wire-gauge";

// What the autorouter may lay and what it prefers: the Autoroute dialog's settings, or a program's.
// Pure data, read by readAutorouteOptions(), which fills in whatever is missing or not understood,
// and turned into the router's costs by routeCosts().

// Each choice's values are listed once here, for the reader below and for anything that offers
// them (the MCP server's autoroute tool).

// Perfboard: jumpers on the component side, solder paths on the copper side, or both (solder paths
// where they fit, jumpers to get across them). Jumpers can include short bridges at pins.
// A stripboard is wired with links (jumpers) between
// its strips whatever this says.
export const ROUTE_WIRE_KINDS = ["jumpers", "solder", "both"] as const;
export type RouteWireKind = typeof ROUTE_WIRE_KINDS[number];

// What a route prefers: as few bends as it can ("straight"), the shortest wires ("short"), or in
// between.
export const ROUTE_LOOKS = ["straight", "balanced", "short"] as const;
export type RouteLook = typeof ROUTE_LOOKS[number];

// "avoid": a wire may cross another where there's no other way, at a cost; "never": not at all.
export const ROUTE_CROSSINGS = ["avoid", "never"] as const;
export type RouteCrossings = typeof ROUTE_CROSSINGS[number];

// How long it may look for a better layout: a quick pass, or several tries kept to the best.
export const ROUTE_EFFORTS = ["fast", "thorough"] as const;
export type RouteEffort = typeof ROUTE_EFFORTS[number];

// "by-net": supply rails red, ground black, each other net a colour of its own; "single": every
// jumper in `color`.
export const ROUTE_COLORS = ["by-net", "single"] as const;
export type RouteColors = typeof ROUTE_COLORS[number];

// A jumper's colour: a plain one only (#rgb or #rrggbb), since options may come from anywhere.
export const ROUTE_COLOR = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

// A jumper's thickness, in drawing px.
export const MIN_ROUTE_WIDTH = 1;
export const MAX_ROUTE_WIDTH = 12;

export interface AutorouteOptions {
  wires: RouteWireKind;
  // Perfboard: jumpers may also go on the solder side, where they never meet the top ones.
  bottomJumpers: boolean;
  // Reserve occupied holes for their pins. Off allows sharing with a thin exposed lead.
  separateHoles: boolean;
  look: RouteLook;
  crossings: RouteCrossings;
  // Wires may run at 45° between holes.
  diagonals: boolean;
  // Top jumpers may run under other parts, e.g. between a resistor's leads. Off: only under
  // parts on their own net. Neither setting allows them under a DIP or socket on a soldered board.
  underParts: boolean;
  // Stripboard: strips may be cut to keep nets apart (under a chip, between parts). Off: only the
  // cuts the board has.
  cuts: boolean;
  colors: RouteColors;
  // A jumper's colour (with "single") and thickness, in drawing px as SavedWire has them.
  color: string;
  width: number;
  effort: RouteEffort;
}

export const DEFAULT_AUTOROUTE_OPTIONS: AutorouteOptions = {
  wires: "both",
  bottomJumpers: false,
  separateHoles: true,
  look: "balanced",
  crossings: "avoid",
  diagonals: false,
  underParts: false,
  cuts: true,
  colors: "by-net",
  color: "#3b82f6",
  width: DEFAULT_WIRE_WIDTH,
  effort: "thorough",
};

const oneOf = <T extends string>(value: unknown, options: readonly T[], fallback: T): T =>
  options.includes(value as T) ? value as T : fallback;
const flag = (value: unknown, fallback: boolean) => typeof value === "boolean" ? value : fallback;

// Options from anything (stored settings, a program's request): what's missing or not understood
// is the default.
export function readAutorouteOptions(value: unknown, boardType: BoardType = "perfboard"): AutorouteOptions {
  const raw = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const d = DEFAULT_AUTOROUTE_OPTIONS;
  const width = typeof raw.width === "number" && Number.isFinite(raw.width)
    ? Math.min(MAX_ROUTE_WIDTH, Math.max(MIN_ROUTE_WIDTH, raw.width))
    : NEW_WIRE_WIDTH[boardType];
  return {
    wires: oneOf(raw.wires, ROUTE_WIRE_KINDS, d.wires),
    separateHoles: flag(raw.separateHoles, d.separateHoles),
    bottomJumpers: flag(raw.bottomJumpers, d.bottomJumpers),
    look: oneOf(raw.look, ROUTE_LOOKS, d.look),
    crossings: oneOf(raw.crossings, ROUTE_CROSSINGS, d.crossings),
    diagonals: flag(raw.diagonals, d.diagonals),
    underParts: flag(raw.underParts, d.underParts),
    cuts: flag(raw.cuts, d.cuts),
    colors: oneOf(raw.colors, ROUTE_COLORS, d.colors),
    color: typeof raw.color === "string" && ROUTE_COLOR.test(raw.color) ? raw.color : d.color,
    width,
    effort: oneOf(raw.effort, ROUTE_EFFORTS, d.effort),
  };
}

// The router's costs, in holes of wire: moving one hole along costs 1, so a bend that costs 2 is
// worth a detour of two holes to avoid. Every route is the cheapest it can find by these.
export interface RouteCosts {
  // A turn of 90°; 45° costs half that and 135° three times it.
  bend: number;
  // Crossing another wire (Infinity: never).
  crossing: number;
  // Breadboard: going over a hole with a lead or another wire's end in it (Infinity: never).
  arch: number;
  // Starting a wire: cutting, stripping and soldering one more piece. Per kind of wire.
  jumperStart: number;
  solderStart: number;
  // Each hole a solder path covers, and a jumper on the solder side, against 1 for one on top.
  solderStep: number;
  bottomStep: number;
  // A 45° step, against √2 for its length.
  diagonal: number;
  // Joining two wires in a hole of no part (a junction), or splitting a wire there for a branch.
  joint: number;
  // The joint at the free end of a bridge next to a pin.
  bridgeJoint: number;
  // Each step a top jumper runs under a part's body (Infinity: never; on a breadboard, whose jumpers
  // are loose, only where there's no other way), and under the body of a part it goes to a pin of (a
  // standing capacitor's, a screw terminal's). DIP_BODY overrides both.
  underPart: number;
  underOwn: number;
  // Breadboard: ending a jumper in a hole a part stands over, to be plugged in before it: only where
  // there's no other.
  hiddenEnd: number;
  // Stripboard: each hole of strip a net takes, and each cut made.
  copperStep: number;
  cut: number;
  // How much more a link (a stripboard's jumper) pays for a bend: they're best straight.
  linkBend: number;
}

export function routeCosts(options: AutorouteOptions, boardType: BoardType = "perfboard"): RouteCosts {
  const look = {
    straight: {bend: 5, crossing: 30, arch: 24, start: 3},
    balanced: {bend: 2, crossing: 16, arch: 12, start: 2},
    short: {bend: 0.6, crossing: 8, arch: 6, start: 1.5},
  }[options.look];
  return {
    bend: look.bend,
    crossing: options.crossings === "never" ? Infinity : look.crossing,
    arch: options.crossings === "never" ? Infinity : look.arch,
    jumperStart: look.start,
    solderStart: 0.5,
    solderStep: options.wires === "both" ? 1.85 : 1,
    bottomStep: 1.1,
    diagonal: Math.SQRT2 * 1.1,
    joint: 3,
    bridgeJoint: 0.25,
    underPart: options.underParts ? 4 : boardType === "breadboard" ? 9 : Infinity,
    underOwn: 2,
    hiddenEnd: 40,
    copperStep: 0.2,
    cut: 2,
    linkBend: 2.5,
  };
}
