import {CategoryId, getCategoryPath} from "./catalog-categories";

// The order a board is built in, as learn/how-to-solder/ and the bench card teach it: the parts
// first, the lowest first and the tallest last, so that when the board is turned over to solder it
// rests on the parts being soldered, which holds them flat; then the wires, once every part is in.
// Every placed part goes in at one of these stages: its definition's `buildStage` where it says, else
// its catalog category's (buildStageFor()). The stages with nothing but wires, cuts or the test are
// the build guide's own (src/project-file/build-order.ts lays a board's build out from them).

export type BuildStage =
  // A stripboard's strips cut at the marked holes, from the copper side.
  | "cuts"
  // Resistors and diodes, lying flat.
  | "low"
  // IC sockets and pin headers.
  | "sockets"
  // ICs soldered directly to the board.
  | "chips"
  // Small ceramic and film capacitors, TO-92 transistors, crystals.
  | "small"
  // LEDs, electrolytic capacitors, TO-220 regulators and transistors, trimmers.
  | "medium"
  // Connectors, switches, pots, relays, displays: anything tall or heavy.
  | "tall"
  // Modules and dev boards.
  | "modules"
  // Jumper wires on the component side, once the parts are in. One sharing a hole with a part's pin
  // goes in with that part, and one a part sits over just before it (build-order.ts).
  | "links"
  // Surface-mount parts on the copper side (smd-packages.ts), once every lead through the board is in
  // and trimmed, so a chip can sit on a joint it shares.
  | "smd"
  // Through-hole headers inserted from below, with the solder side facing up.
  | "bottom-headers"
  // The copper side: solder bridging neighboring pads...
  | "bridges"
  // ...then its longer runs, rails first, and the jumpers on that side.
  | "wiring"
  // The jumpers from one soldered board to another (src/project-file/panels.ts), once both are done.
  | "boards"
  // Parts off the board (src/project-file/off-board.ts), on the case, and the wires to them.
  | "offboard"
  // Spacers go on once the wiring is complete.
  | "hardware"
  // A look and a test with the chips out, then the chips into their sockets.
  | "finish";

export interface BuildStageInfo {
  id: BuildStage;
  title: string;
  // What to mind while doing it.
  note: string;
  // Done with the board copper side up.
  copperSide?: boolean;
}

// In the order they're done.
export const BUILD_STAGES: readonly BuildStageInfo[] = [
  {id: "cuts", title: "Cut the strips", copperSide: true,
    note: "From the copper side, twist a 3 to 4 mm drill bit in each marked hole until the copper is cut right through."},
  {id: "low", title: "Resistors and diodes",
    note: "Lowest parts first, lying flat. A diode's band is its cathode."},
  {id: "sockets", title: "Sockets and headers",
    note: "Tack two opposite corner pins, check it sits flat, then solder the rest. Leave sockets and female headers empty."},
  {id: "chips", title: "Directly soldered ICs",
    note: "Check pin 1 against the drawing before soldering the chip directly to the board."},
  {id: "small", title: "Small capacitors and transistors",
    note: "Ceramic capacitors go either way round. Line up each transistor's flat face as drawn."},
  {id: "medium", title: "LEDs, electrolytics and regulators",
    note: "Mind which way round: an LED's flat side and a capacitor's stripe go where they're marked."},
  {id: "tall", title: "Connectors, switches and tall parts",
    note: "Hold each one square to the board while you tack its first pin."},
  {id: "modules", title: "Modules",
    note: "Line up every pin before soldering any of them."},
  {id: "links", title: "Wire links",
    note: "Cut each link to the length on its line. Pull it straight along the board, and bend its ends out underneath so it stays put when you turn the board over."},
  {id: "smd", title: "Surface-mount parts", copperSide: true,
    note: "On the copper side, with the leads there trimmed flush: tin one pad, hold the part on it with tweezers and melt the solder again, then solder its other end. Mind which way round the LEDs and diodes go."},
  {id: "bottom-headers", title: "Solder-side headers", copperSide: true,
    note: "Insert the short leads from the solder side. Check that the pins or sockets face down and the copper pads are accessible before soldering."},
  {id: "bridges", title: "Solder bridges", copperSide: true,
    note: "On the copper side, join each pair of neighboring pads with a blob of solder."},
  {id: "wiring", title: "Copper-side wiring", copperSide: true,
    note: "Bare wire along the pads, the supply rails first, then the insulated links, each cut to the length on its line."},
  {id: "boards", title: "Connect the boards",
    note: "With each board finished, run these from one to the other with a little slack. Solder each end into its hole, screw it into its terminal or push its plug onto its header."},
  {id: "offboard", title: "Parts off the board",
    note: "Mount each part where it goes on the case and solder its wires to its pins. Run them to the board with a little slack, and solder each into its hole, screw it into its terminal or push its plug onto its header."},
  {id: "hardware", title: "Mounting hardware",
    note: "Fit the spacers through the mounting holes and secure them with nuts underneath. Keep the metal clear of wiring and exposed copper."},
  {id: "finish", title: "Test, then plug in",
    note: "Look over every joint and test the board before the chips go in."},
];

export function buildStageInfo(stage: BuildStage): BuildStageInfo {
  return BUILD_STAGES.find(info => info.id === stage) as BuildStageInfo;
}

// Earlier stages come first: its place in BUILD_STAGES.
export function buildStageRank(stage: BuildStage): number {
  return BUILD_STAGES.findIndex(info => info.id === stage);
}

export function isBuildStage(value: unknown): value is BuildStage {
  return BUILD_STAGES.some(info => info.id === value);
}

// The stage for a part of each category, nearest category first: a definition says otherwise
// where its part stands taller or lower than its category's (an LED among the diodes).
const CATEGORY_STAGES: Partial<Record<CategoryId, BuildStage>> = {
  "passives": "low",
  "passives.capacitors": "small",
  "passives.timing": "small",
  "passives.protection": "tall",
  "semiconductors": "low",
  "semiconductors.transistors": "small",
  // Fixed-pin parts listed with the chips: TO-220 regulators and power amplifiers.
  "ics": "medium",
  "modules": "modules",
  "connectors": "tall",
  "switches": "tall",
  "displays": "tall",
  "sensors": "small",
  "batteries": "tall",
  "outputs": "tall",
  "motors": "tall",
  "hardware": "hardware",
  "smd": "smd",
};

// When a part goes in: its definition's own stage, else its category's (or the nearest category
// above it that has one), else with the tall parts.
export function buildStageFor(def: {category: CategoryId; buildStage?: BuildStage}): BuildStage {
  if (def.buildStage) return def.buildStage;
  for (const category of getCategoryPath(def.category).reverse()) {
    const stage = CATEGORY_STAGES[category.id];
    if (stage) return stage;
  }
  return "tall";
}
