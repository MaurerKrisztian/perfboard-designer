import * as z from "zod";
import {appearanceInput} from "./board-appearance";
import {holeInput as hole, type HoleName} from "./project-source";
import {MAX_BREADBOARDS, MAX_BREADBOARD_GAP, WIRE_GAUGES} from "./editor";

// The ops edit_project takes, as the schema agents see. Applied by edit-project.ts.

// So many holes across and down: a move, or a place within a part's body.
const offset = z.array(z.number().int()).length(2);
// A wire end: a hole, or a pin by name, which stands for the hole it's in.
const wireEnd = z.union([z.array(z.number().int()).length(2), z.string()])
  .describe('A hole [column, row], a local hole like "B:A1" on a multi-board layout, or a pin by name: "U1.7", "U1.DISCH", "D1.K", "R2.1" (the hole that pin is in; on a breadboard, the nearest empty hole of its strip). A breadboard\'s hole also by name, "A:e5", or a whole rail, "A:top +", for its empty hole nearest the other end.');
const wireWidth = z.number().positive().optional()
  .describe(`Drawing width in px. Presets: ${WIRE_GAUGES.map(g => `${g.width} for ${g.awg} AWG`).join(", ")}.`);
const wireSide = z.enum(["top", "bottom"]).optional()
  .describe('Which face a jumper lies on: "top" (default) or "bottom", the solder side (format version 9). Use a free hole and a short solder bridge for a top wire at a pin. A bottom wire can solder directly to the pin and is shown faded in the top view. Not for solder paths.');
const rotation = z.union([z.literal(0), z.literal(90), z.literal(180), z.literal(270)]);
const wireSelector = z.union([z.number().int().min(0), z.array(hole).length(2)])
  .describe("A wire by its index in wires, or by its two end holes [hole, hole] (either way round).");

// A part of the agent's own, for one the catalog doesn't have: pins anywhere on a body, or a catalog
// part's package with its own name and pin names. Saved whole in the placed part's `custom`.
const customPart = z.object({
  name: z.string().describe('What it is, e.g. "HC-SR04", "BC337". Later add_part ops can place more of it by this name.'),
  shape: z.string().optional().describe('The id of a fixed-pin part from list_parts whose package this part comes in, e.g. "transistor" (TO-92) for a BC337 or "mosfet" (TO-220) for an IRLZ44N: its pins, outline and look, with this part\'s name and pin names. Any fixed-pin part but header-pins. Leave out for a body of your own with pins anywhere.'),
  pins: z.array(z.object({
    at: offset.optional().describe("Without shape: the pin's hole [column, row] within the body, from its top-left hole. With shape: leave out, the package decides."),
    label: z.string().optional().describe('Its name, e.g. "VCC", "TRIG", "B". Wire to it by name ("M1.VCC").'),
  })).optional().describe("In pin order, pin 1 first; pin 1 is the hole add_part's `at` places it by. Without shape: every pin with its `at`. With shape: just their names, in the package's pin order (get_part gives it), as many as it has pins."),
  cols: z.number().int().min(1).optional().describe("Without shape: the body's width in holes. Default: just wide enough for its pins."),
  rows: z.number().int().min(1).optional().describe("Without shape: the body's height in holes. Default: just tall enough for its pins."),
  refPrefix: z.string().optional().describe('Letters of its refs: "Q" makes Q1, Q2. Default: the package\'s, else "M".'),
  color: z.string().optional().describe('Without shape: the body\'s colour, "#rrggbb", e.g. a blue module board "#1d4ed8".'),
});

// A dual-row chip or dev board of the agent's own, like the editor's custom ICs: saved in the
// project's customIcs and placed as a chip.
const customChip = z.object({
  name: z.string().describe('What it is, e.g. "LM358", "ESP32 DevKit". Later add_part ops can place more of it by this name.'),
  pinsPerSide: z.number().int().min(2).describe("Pins in each of its two rows."),
  width: z.number().int().min(2).describe('Columns from one pin row to the other, both included: 4 for a narrow (0.3") DIP, 7 for a wide (0.6") one; a dev board\'s row spacing in holes plus one.'),
  pins: z.array(z.string()).optional().describe('Pin names in DIP order: pin 1 at the top of the left row (at rotation 0), down the left row, then up the right row, so the last pin is at the top right. "" for a pin without a name.'),
  board: z.boolean().optional().describe("true: a dev board or module (drawn as a board, listed under Modules); else a DIP chip."),
});

// One thing done in a build step: a part by its ref, or the others as the project file names them.
const buildItem = z.union([
  z.string().describe('A part by its ref, e.g. "R1" (for a chip, putting its socket in; for a part plugged into female headers, plugging it in), or "test": looking the board over and testing it before the chips go in.'),
  z.object({chip: z.string().describe('A chip by its ref, e.g. "U1": plugging it into its socket. Or a part plugged into female headers: plugging it in.')}),
  z.object({wire: z.array(hole).length(2).describe("A wire or solder path, by its two end holes (either way round).")}),
  z.object({cut: hole.describe("A stripboard's cut, by its hole.")}),
]);

// A pin in a schematic's net, by its part's ref.
const schematicPin = z.string().describe('A pin written REF.pin: "U1.8", "U1.VCC", "D1.K", "C1.+", "R1.1".');
const netName = z.string().trim().min(1).max(40);
// Keep a single items schema for clients using JSON Schema 2020-12. The SDK
// emits draft-07 array-valued items for z.tuple, even when both axes are identical.
const point = z.array(z.int().min(-100000).max(100000)).length(2)
  .transform(([x, y]): [number, number] => [x, y])
  .describe("Schematic grid [x, y], x right and y down.");
const orientation = {
  at: point.optional(),
  rotation: rotation.optional(),
  mirror: z.boolean().optional(),
  locked: z.boolean().optional().describe("Keep the symbol in place during automatic layout."),
};
const layout = z.object({
  groups: z.record(z.string(), z.array(z.string()).min(1)).optional()
    .describe('Related symbols by ref, e.g. {"Timer":["U1","R1","C1"],"Output":["D1","R2"]}.'),
  direction: z.enum(["left-to-right", "top-to-bottom"]).optional(),
  connections: z.enum(["auto", "prefer-wires", "labels"]).optional(),
  preservePositions: z.boolean().optional().describe("Keep existing symbols in place and redraw connections only."),
});

// A part of the circuit for set_schematic: one not on the board yet, placed later as drawn.
const schematicPart = z.object({
  ...orientation,
  ref: z.string().describe('Its reference designator, e.g. "R1". A part already on the board is in the schematic anyway, by its ref.'),
  part: z.string().optional().describe('The part\'s id from list_parts ("resistor", "led", "ne555"), or the name of a custom part or chip the project has. Leave out for a part on the board.'),
  value: z.string().optional().describe('In get_part\'s valueUnit, e.g. "10k", "100n"; free text for a part without one.'),
  color: z.string().optional().describe('Two-lead parts, e.g. an LED\'s "#ef4444".'),
  rows: z.int().min(1).max(100).optional().describe("Pin blocks (header-pins): rows of pins."),
  cols: z.int().min(1).max(100).optional().describe("Pin blocks (header-pins): pins per row."),
  variant: z.enum(["npn", "pnp", "nmos", "pmos"]).optional()
    .describe('Which symbol a transistor gets: "npn" (default) or "pnp" for a "transistor", "nmos" (default) or "pmos" for a "mosfet". Also for one on the board.'),
  pinNames: z.record(z.string(), z.string()).optional()
    .describe('A fixed-pin part\'s own pin names, by pin number, as update_part takes them: {"1": "C", "2": "B", "3": "E"} for a transistor whose legs are C, B, E (else its symbol takes them as E, B, C). Nets may then name its pins so, and it\'s placed with them. A part on the board is renamed with update_part.'),
});

export const circuitFields = {
  parts: z.array(schematicPart).optional()
    .describe("Parts to draw. Parts already on the board are included automatically. add_part with a ref places it later."),
  components: z.record(z.string(), z.string()).optional()
    .describe('Shorthand instead of parts. Refs map to catalog IDs with optional values, e.g. {"U1":"ne555","R1":"resistor 10k","D1":"red LED","J1":"header-pins 1x4"}.'),
  nets: z.union([
    z.array(z.union([z.array(schematicPin), z.object({name: netName.optional(), pins: z.array(schematicPin)})])),
    z.record(z.string(), z.array(schematicPin)),
  ]).optional().describe('Give {"GND":["U1.GND","D1.K"]} or a list of pin arrays or {name,pins} objects. List each net once. A named single pin gets a label only.'),
  unused: z.array(schematicPin).optional().describe("Pins to mark intentionally unused."),
  layout: layout.optional(),
};

const mounting = z.enum(["socket", "direct", "headers", "removable", "wire-legs", "top", "bottom"]).optional()
  .describe("On the board only. Header pins and female headers take top (component side, default) or bottom (solder side), keeping pin numbers in place. DIP chips take socket (default) or direct. Modules take headers (default), removable (male and female headers) or wire-legs.");

const cornerMount = z.boolean().optional()
  .describe("M3 spacers only. Set true with at identifying a grid corner to use its separate mounting drill, e.g. [17,23] for bottom right on 18×24. On a single row or column use 1 for the far end of that axis.");

const headerSide = z.enum(["top", "bottom"]).optional()
  .describe("Alias for mounting on header-pins and female-header only. If both are given, they must match.");

// Where several breadboards stand, for set_breadboard and new_project.
export const breadboardArrangement = z.array(z.string()).min(1).max(MAX_BREADBOARDS).optional();
export const breadboardGap = z.number().int().min(0).max(MAX_BREADBOARD_GAP).optional();

export const editOp = z.discriminatedUnion("op", [
  z.object({
    op: z.literal("add_part"),
    mounting, cornerMount,
    side: headerSide,
    part: z.string().optional().describe('The part\'s id from list_parts ("resistor", "ne555", "header-pins"), or the name of a custom part or chip the project already has. Give this, `custom` or `chip`, but for a part of the schematic: then `ref` alone.'),
    custom: customPart.optional().describe("Instead of `part`, a new part of your own for one the catalog doesn't have, placed by `at` and `rotation`."),
    chip: customChip.optional().describe("Instead of `part`, a new dual-row chip or dev board of your own, placed by `at` (its top-left pin) and `rotation`."),
    ref: z.string().optional().describe("Its reference designator. The next free one (R1, R2...) when left out. The ref of a part the schematic (or the required connections) has but the board hasn't yet places that part as planned: its part, value and pin names."),
    from: hole.optional().describe("Two-lead parts: the hole of lead 1. On a polarized part get_part's leadLabels say which that is: K for a diode or LED, - for an electrolytic. On a breadboard also a pin to join, \"U1.3\": it goes in the nearest empty hole of that pin's strip."),
    to: hole.optional().describe("Two-lead parts: the hole of lead 2."),
    at: hole.optional().describe("Other parts: pin 1's hole (a chip's or pin block's top-left pin). On a breadboard a chip lies across the channel, by pin 1's hole in row e, \"A:e5\"; a wide dev board across two breadboards, by its top-left pin's in row a of the upper one, \"A:a5\"."),
    rotation: rotation.optional().describe("Other parts: 0 (default), 90, 180 or 270, clockwise. Leave it out on a breadboard: the part is turned to fit."),
    rows: z.number().int().min(1).optional().describe("Pin blocks (header-pins): rows of pins."),
    cols: z.number().int().min(1).optional().describe("Pin blocks (header-pins): pins per row."),
    value: z.string().optional().describe('In get_part\'s valueUnit, e.g. "10k", "100n"; free text for a part without one, e.g. "1N5822".'),
    color: z.string().optional().describe('Two-lead parts, e.g. an LED\'s "#ef4444".'),
  }),
  z.object({
    op: z.literal("update_part"),
    mounting, cornerMount,
    side: headerSide,
    ref: z.string(),
    by: offset.optional().describe("Move it by [columns, rows]."),
    from: hole.optional(),
    to: hole.optional(),
    at: hole.optional(),
    rotation: rotation.optional().describe("Turns about `at`; a chip's widthPin and heightPin are swapped to match."),
    rows: z.number().int().min(1).optional(),
    cols: z.number().int().min(1).optional(),
    value: z.string().optional().describe('"" removes it.'),
    color: z.string().optional().describe('"" removes it.'),
    newRef: z.string().optional(),
    pinNames: z.record(z.string(), z.string()).optional()
      .describe('A fixed-pin part\'s own pin names, by pin number (1 to its pin count), each up to 24 characters: {"1": "+5V", "2": "GND"} on a JST connector or header. They replace the part\'s numbers or names on the board, in the nets ("J6.+5V") and in the list of unconnected pins. This is the whole set: a pin left out goes by the catalog\'s name, "" shows a pin by its number, and {} gives the part back the catalog\'s names. Only this part is renamed, never the catalog entry.'),
  }),
  z.object({
    op: z.literal("update_footprint"),
    ref: z.string().describe("A part validate_project says is on an older footprint this catalog had wrong. Each pin keeps its number and connections: where pins move, the wires that end on them move too, and nothing changes if that can't be done safely. Never do it on a board that may be soldered already without asking the user."),
  }),
  z.object({op: z.literal("remove_parts"), refs: z.array(z.string()).min(1)}),
  z.object({
    op: z.literal("add_wire"),
    from: wireEnd.optional(),
    to: wireEnd.optional(),
    via: z.array(hole).optional()
      .describe("With from/to: the holes the wire bends at on its way, in order, to route it around things as one wire. A bend joins nothing, like a hole the wire passes over, so it's soldered only at its two ends."),
    path: z.array(wireEnd).min(2).optional()
      .describe("Instead of from/to: holes (or pins) to run through in order, made into one wire per leg. Each corner is a wire end, so it joins whatever is in that hole. For corners that only bend, use from/to with via."),
    solder: z.boolean().optional()
      .describe("true: a solder path instead of a jumper wire, a trail of solder on the copper side, made as one path (a `path`'s corners and any `via` are its bends). Bare solder joins every hole it runs over, ends, bends and all, and every solder path it touches: run it only over holes it should connect. No color or width."),
    color: z.string().optional(),
    width: wireWidth,
    side: wireSide,
  }),
  z.object({
    op: z.literal("update_wire"),
    wire: wireSelector,
    from: wireEnd.optional(),
    to: wireEnd.optional(),
    via: z.array(hole).optional().describe("Its bends, replacing the ones it has; [] makes it straight. Left out, its bends stay."),
    color: z.string().optional(),
    width: wireWidth,
    side: wireSide,
  }),
  z.object({
    op: z.literal("remove_wires"),
    wires: z.array(wireSelector).min(1).describe("Indexes are as they stand before this op, so list several in one op."),
  }),
  z.strictObject({
    op: z.literal("set_panel"),
    action: z.enum(["add", "update", "remove"]).describe("Add a soldered board to the right by default, change one, or remove an empty one. The original board becomes A. Address local printed holes as A:A1, B:C5, or use global [column,row]. Use jumpers between boards."),
    id: z.string().regex(/^[A-Z]$/).optional().describe("Stable board letter. Required except when adding (first free letter)."),
    name: z.string().max(32).optional(),
    type: z.enum(["perfboard", "stripboard"]).optional(),
    strips: z.enum(["horizontal", "vertical"]).optional(),
    cols: z.number().int().positive().optional(),
    rows: z.number().int().positive().optional(),
    x: z.number().int().nonnegative().optional().describe("Global column of the top-left hole, from 0. Allow 8 holes between boards."),
    y: z.number().int().nonnegative().optional().describe("Global row of the top-left hole, from 0."),
    holeNames: z.object({
      letters: z.enum(["columns", "rows"]).optional(),
      colsFrom: z.enum(["left", "right"]).optional(),
      rowsFrom: z.enum(["top", "bottom"]).optional(),
      firstCol: z.number().int().min(1).max(9999).optional(),
      firstRow: z.number().int().min(1).max(9999).optional(),
    }).optional().describe("Replace printed labels before any rotation. First labels count from 1, with A = 1. Use {} to reset."),
    rotate: z.boolean().optional().describe("Turn clockwise 90 degrees, carrying parts, copper, printing and wire ends. Resize separately."),
    appearance: appearanceInput,
  }),
  z.object({
    op: z.literal("set_board"),
    appearance: appearanceInput,
    cols: z.number().int().min(1).optional(),
    rows: z.number().int().min(1).optional(),
    type: z.enum(["perfboard", "stripboard"]).optional(),
    strips: z.enum(["horizontal", "vertical"]).optional().describe("A stripboard's strips."),
    offBoardSpace: z.number().int().min(0).optional()
      .describe("Holes of space kept round the board, on every side, for parts that aren't on it (pots, jacks, switches, LEDs on the case, a battery holder), wired to it with jumper wires: places with columns from -offBoardSpace to cols+offBoardSpace-1 (rows likewise) outside the board. A part there goes all off the board; off it there are no holes or copper, so a wire end joins only the pin it's on. 0 for none (the default)."),
  }),
  z.object({
    op: z.literal("set_breadboard"),
    size: z.enum(["half", "full", "mini"]).optional()
      .describe('"half" (400 holes, 30 columns, the default), "full" (830 holes, 63 columns) or "mini" (170 holes, 17 columns, no power rails). Everything keeps the hole of the same name, or the change is refused.'),
    arrangement: breadboardArrangement
      .describe(`Several breadboards of that size, up to ${MAX_BREADBOARDS}, drawn as they stand seen from above: a string for each row of them, a capital letter for each one, a space where there's none. ["AB"] has B to the right of A, ["A","B"] has it below, ["AB","CD"] is two by two. A letter is a board's name: one there now (a breadboard on its own is A) keeps everything on it wherever you put it, a new one adds an empty board, and one left out takes that board away. Each has strips and power rails of its own: only jumper wires join them. ["A"] for one on its own, the default.`),
    gap: breadboardGap
      .describe("Empty grid rows between a breadboard and the one below it. Leave it out: it's set for the project's widest dev board to go across the two, a row of its pins in each, so every pin keeps four free holes (on half and full ones 2 rows for a 0.9\" wide one, 3 for 1.0\", 4 for 1.1\"). The reply says which rows its pins then go in."),
    offBoardSpace: z.number().int().min(0).optional()
      .describe("Holes of space round the breadboard for parts off it (a battery holder, a pot on its leads), wired to it, as set_board's. 0 for none."),
  }),
  z.object({op: z.literal("add_cuts"), at: z.array(hole).min(1).describe("Stripboard holes to cut the strip at.")}),
  z.object({op: z.literal("remove_cuts"), at: z.array(hole).min(1)}),
  z.object({
    op: z.literal("set_pad"),
    at: hole,
    note: z.string().optional().describe('A label on the hole, such as "+9V", "GND" or "to battery". Left out (or "") removes it.'),
  }),
  z.object({
    op: z.literal("set_build_order"),
    steps: z.array(z.object({
      title: z.string().optional().describe('The step\'s name, e.g. "Power supply". Left out, it\'s named after what\'s in it.'),
      note: z.string().optional().describe('What to mind while doing it, for whoever builds the board, e.g. "Bend R3\'s leads first".'),
      items: z.array(buildItem).describe("What goes on the board in this step, in order."),
    })).describe("The board's own build order (format version 12): the steps the editor's build mode, the shared board's page and the project PDF walk the builder through, in order. Anything on the board the steps don't name goes where the automatic order puts it (get_build_steps shows it: the lowest parts first). [] goes back to the automatic order."),
  }),
  z.object({
    op: z.literal("set_schematic"),
    ...circuitFields,
    replace: z.boolean().optional().describe("Explicitly replace an existing drawing or a different set of required connections. Use incremental ops to keep manual edits."),
    fromBoard: z.boolean().optional()
      .describe("true: drawn from the board as it's wired, every part on it with the nets its wiring makes. Give this or parts and nets."),
    fromRequirements: z.boolean().optional().describe("Draw the intended circuit from the project's saved requirements."),
  }),
  schematicPart.extend({op: z.literal("add_symbol")}),
  z.object({op: z.literal("update_symbol"), ref: z.string(), ...orientation}),
  z.object({op: z.literal("remove_symbols"), refs: z.array(z.string()).min(1).describe("Remove from the schematic only. Board parts remain.")}),
  z.object({
    op: z.literal("connect"),
    pins: z.array(schematicPin).min(1).describe("Join pins to a new net, or extend an existing net by including a pin in it or giving its name."),
    name: netName.optional(),
  }),
  z.object({op: z.literal("disconnect"), pins: z.array(schematicPin).min(1).describe("Detach just these pins, redrawing affected nets only.")}),
  z.object({
    op: z.literal("rename_net"),
    name: netName.optional(),
    pin: schematicPin.optional().describe("Identify a net by any pin, or put a new label on a free pin."),
    newName: netName,
  }),
  z.object({op: z.literal("set_unused"), pins: z.array(schematicPin).min(1), unused: z.boolean()}),
  z.object({
    op: z.literal("auto_layout"),
    layout: layout.optional().describe("Arrange the schematic. Locked symbols stay in place."),
  }),
  z.object({
    op: z.literal("set_schematic_text"),
    at: point,
    text: z.string().max(500).describe('Add or update a note at this position. "" removes it.'),
  }),
  z.object({op: z.literal("remove_schematic")}),
  z.object({
    op: z.literal("set_description"),
    text: z.string().describe('What the board is and how it works, for whoever opens it, saved in the project. A small part of Markdown, no raw HTML or images: # headings, - and 1. lists, **bold**, *italic*, `code`, [links](https://...). Write parts by their refs, as "R1" or "U1.8": readers can then find them on the board. "" removes it.'),
  }),
]);

// An op as agents give it.
export type GivenOp = z.infer<typeof editOp>;
export type WireSelector = z.infer<typeof wireSelector>;

// An op as it's applied, once the holes in it given by name are read (op-holes.ts).
export type EditOp = HolesRead<GivenOp>;
type HolesRead<T> = T extends HoleName ? never : T extends object ? {[K in keyof T]: HolesRead<T[K]>} : T;

// One op of the given kind.
export type Op<K extends EditOp["op"]> = Extract<EditOp, {op: K}>;
