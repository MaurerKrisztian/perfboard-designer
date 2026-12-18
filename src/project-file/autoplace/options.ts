// What the auto-placer is asked for: the Auto-place settings in the editor, or a program's. Pure
// data, read by readAutoplaceOptions(), which fills in whatever is missing or not understood. Each
// choice's values are listed once here, for the reader below and for anything that offers them (the
// MCP server's autoplace tool).

// How much room it leaves between parts: none ("compact", parts may touch), a free hole round each
// chip and module ("normal"), or a free hole round every part ("roomy"), which is easiest to wire.
// "auto" lays the board out each way and keeps the one the autorouter wires best, the most compact
// of those that wire completely.
export const PLACE_SPACINGS = ["auto", "compact", "normal", "roomy"] as const;
export type PlaceSpacing = typeof PLACE_SPACINGS[number];

// How long it may look: a quick layout, or several tries kept to the best.
export const PLACE_EFFORTS = ["fast", "thorough"] as const;
export type PlaceEffort = typeof PLACE_EFFORTS[number];

export interface AutoplaceOptions {
  spacing: PlaceSpacing;
  // Connectors that face out (screw terminals, jacks, USB sockets: a definition's `front`) go at the
  // board's edge with their opening outwards, and other connectors and battery holders near an edge.
  connectorsAtEdges: boolean;
  // Decoupling capacitors (between a chip's supply pins) close beside the chip's supply pins.
  decouplingNearChips: boolean;
  effort: PlaceEffort;
}

export const DEFAULT_AUTOPLACE_OPTIONS: AutoplaceOptions = {
  spacing: "auto",
  connectorsAtEdges: true,
  decouplingNearChips: true,
  effort: "thorough",
};

const oneOf = <T extends string>(value: unknown, options: readonly T[], fallback: T): T =>
  options.includes(value as T) ? value as T : fallback;
const flag = (value: unknown, fallback: boolean) => typeof value === "boolean" ? value : fallback;

// Options from anything (stored settings, a program's request): what's missing or not understood is
// the default.
export function readAutoplaceOptions(value: unknown): AutoplaceOptions {
  const raw = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const d = DEFAULT_AUTOPLACE_OPTIONS;
  return {
    spacing: oneOf(raw.spacing, PLACE_SPACINGS, d.spacing),
    connectorsAtEdges: flag(raw.connectorsAtEdges, d.connectorsAtEdges),
    decouplingNearChips: flag(raw.decouplingNearChips, d.decouplingNearChips),
    effort: oneOf(raw.effort, PLACE_EFFORTS, d.effort),
  };
}

// The free holes kept round a part's footprint: round chips and modules (parts of six pins or more)
// and round the other parts, for each fixed spacing.
export const SPACING_GAPS: Record<Exclude<PlaceSpacing, "auto">, {chips: number; others: number}> = {
  compact: {chips: 0, others: 0},
  normal: {chips: 1, others: 0},
  roomy: {chips: 1, others: 1},
};
