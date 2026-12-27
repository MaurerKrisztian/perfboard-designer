import {
  advancedPinCount, boardLayoutParts, plannedCatalogDefinitionFor, componentId, CUSTOM_PART_ID, isValidRef, keptPinNames,
  labelKey, layoutSchematic, type LayoutNet, type LayoutOptions, type LayoutPart, MAX_PIN_NAME_LENGTH, type NetPin,
  type PinNames, placedPartPlan, type ProjectFile,
  type RequiredPart, type RequiredPin, requiredPartName, requiredPartPins, type SavedSchematic, schematicConnections, schematicFromBoard,
  schematicFromRequirements, symbolShape, type SymbolVariant,
} from "./editor";
import {findPart, icEntry, noSuchPart} from "./parts";
import {findPin, pinsByRef} from "./expected-nets";
import {OpError} from "./edit-error";
import type {Op} from "./edit-ops";

// edit_project's set_schematic: a schematic laid out from the circuit an agent gives (its parts not
// on the board yet, the nets between all of them, the pins left unused), or from the board as it's
// wired, by the editor's own layout (schematic-layout.ts). The agent says what connects; the layout
// says where things go, so a schematic needs no coordinates.

type Spec = Op<"set_schematic">;
export type SpecPart = NonNullable<Spec["parts"]>[number];

export interface DrawnSchematic {
  schematic: SavedSchematic;
  // The parts it has that aren't on the board, by ref.
  toPlace: string[];
  nets: number;
}

const VARIANTS: Record<string, SymbolVariant[]> = {transistor: ["npn", "pnp"], mosfet: ["nmos", "pmos"]};

// Which variants a part's symbol has, if any.
const variantsOf = (part: RequiredPart) => part.kind === "advanced-component" && !part.custom ? VARIANTS[part.definitionId] : undefined;

// Allow concise catalog IDs with values while keeping the full parts syntax for unusual packages.
const LED_COLORS: Record<string, string> = {
  red: "#ef4444", green: "#22c55e", blue: "#3b82f6", yellow: "#facc15", orange: "#f97316", white: "#ffffff",
};

function shorthand(ref: string, value: string): SpecPart {
  const given = value.trim();
  if (findPart(given)) return {ref, part: given};
  const [first, ...more] = given.split(/\s+/);
  const rest = more.join(" ");
  // A pin block and its size: "header-pins 1x4", or "header-pins 4" for a row of 4.
  const size = /^(\d+)(?: ?[x×] ?(\d+))?$/i.exec(rest), block = findPart(first);
  if (size && block?.kind === "advanced-component" && block.sizable) {
    const [rows, cols] = size[2] ? [Number(size[1]), Number(size[2])] : [1, Number(size[1])];
    if (!rows || !cols || rows > 100 || cols > 100) throw new OpError(`${ref}: a pin block has 1 to 100 rows and columns.`);
    return {ref, part: first, rows, cols};
  }
  if (rest.toLowerCase() === "led" && Object.hasOwn(LED_COLORS, first.toLowerCase())) {
    return {ref, part: "led", color: LED_COLORS[first.toLowerCase()]};
  }
  return rest && findPart(first) ? {ref, part: first, value: rest} : {ref, part: given};
}

// A ref that's already planned keeps its identity on re-submission. Board parts take precedence.
export function layoutPartOf(project: ProjectFile, item: SpecPart, boardPart?: LayoutPart, preservePositions = false): LayoutPart {
  const ref = item.ref.trim();
  if (!isValidRef(ref)) throw new OpError(`"${ref}" isn't a valid ref: a letter, then up to 15 letters, digits, _ or -.`);
  const key = ref.toUpperCase();
  const prior = project.schematic?.symbols.find(symbol => symbol.ref.toUpperCase() === key);
  const planned = project.requirements?.components.find(component => component.ref.toUpperCase() === key);
  const part = boardPart?.part ?? (item.part ? planOf(project, item) : prior?.part ?? planned?.part);
  if (!part) throw new OpError(`${ref}: give its part ID from list_parts.`);
  if (typeof part === "string") throw new OpError(`${ref}: ${part}`);
  if (boardPart || !item.part) {
    const why = existingPartSpec(ref, part, item);
    if (why) throw new OpError(why);
  }
  const priorVariant = prior?.variant && variantsOf(part)?.includes(prior.variant) ? prior.variant : undefined;
  const variant = checkedVariant(ref, part, item.variant ?? priorVariant);
  if (variant?.startsWith("!")) throw new OpError(variant.slice(1));
  const locked = item.locked ?? prior?.locked;
  const keep = locked || preservePositions;
  const at = item.at ?? (keep ? prior?.at : undefined);
  const rotation = item.rotation ?? (keep ? prior?.rotation : undefined);
  const mirror = item.mirror ?? (keep ? prior?.mirror : undefined);
  return {
    id: boardPart?.id ?? prior?.id ?? planned?.id ?? componentId(), ref: boardPart?.ref ?? ref, part,
    ...(variant ? {variant: variant as SymbolVariant} : {}),
    ...(at ? {at} : {}), ...(rotation !== undefined ? {rotation} : {}), ...(mirror !== undefined ? {mirror} : {}), ...(locked ? {locked} : {}),
  };
}

// Read the pin numbers and aliases accepted by board tools, including the names shown on a symbol.
export function pinReader(parts: LayoutPart[]) {
  const idOf = new Map(parts.map(part => [part.ref, part.id]));
  const pins: NetPin[] = parts.flatMap(part => schematicPinNames(part).map(({pin, label}) =>
    ({ref: part.ref, kind: part.part.kind, pin, ...(label ? {label} : {}), at: [0, 0] as [number, number]})));
  const lookup = pinsByRef(pins);
  const used = new Map<string, string>();
  return (name: string, where: string): RequiredPin => {
    const pin = findPin(name, lookup);
    if (typeof pin === "string") {
      const part = parts.find(({ref}) => name.trim().toUpperCase().startsWith(`${ref.toUpperCase()}.`))?.part;
      const size = part?.kind === "advanced-component" && part.rows ? ` Its size is ${part.rows}x${part.cols}: give a pin block's with it, like "${part.definitionId} 1x4", or as rows and cols.` : "";
      throw new OpError(`${where}: ${pin}.${size}`);
    }
    const key = `${pin.ref}.${pin.pin}`;
    const before = used.get(key);
    if (before) throw new OpError(`${where}: ${key} is in ${before} already. A pin is on one net only: list each net once with all its pins.`);
    used.set(key, where);
    return {componentId: idOf.get(pin.ref) as string, pin: pin.pin};
  };
}

export function checkedLayout(parts: {ref: string}[], options?: LayoutOptions): LayoutOptions {
  if (!options?.groups) return options ?? {};
  const refs = new Map(parts.map(part => [part.ref.toUpperCase(), part.ref]));
  const seen = new Set<string>();
  const groups = Object.fromEntries(Object.entries(options.groups).map(([group, list]) => [group, list.map(item => {
    const ref = refs.get(item.trim().toUpperCase());
    if (!ref) throw new OpError(`Unknown symbol "${item}" in group "${group}".`);
    if (seen.has(ref)) throw new OpError(`${ref} appears more than once in layout groups.`);
    seen.add(ref);
    return ref;
  })]));
  return {...options, groups};
}

export function schematicFromSpec(project: ProjectFile, spec: Spec): DrawnSchematic {
  if (spec.components && spec.parts) throw new OpError("Give parts or components, not both.");
  const items = spec.parts ?? Object.entries(spec.components ?? {}).map(([ref, value]) => shorthand(ref, value));
  const inputs = !spec.nets || Array.isArray(spec.nets) ? spec.nets ?? [] :
    Object.entries(spec.nets).map(([name, pins]) => ({name, pins}));
  const parts = boardLayoutParts(project);
  const byRef = new Map(parts.map(part => [part.ref.toUpperCase(), part]));
  const finish = (schematic: SavedSchematic) => ({
    schematic, toPlace: schematic.symbols.filter(symbol => !byRef.has(symbol.ref.toUpperCase())).map(symbol => symbol.ref),
    nets: schematicConnections(schematic).nets.filter(net => net.pins.length >= 2).length,
  });
  // The drawing engine makes labels unique. Reject ambiguous user names before it
  // can silently turn a repeated rail into a separate connection such as GND_2.
  const names = new Set<string>();
  const readName = (given: string | undefined, where: string) => {
    if (given === undefined) return;
    const name = given.trim().replace(/\s+/g, " ");
    if (!name || name.length > 40) throw new OpError(`${where}: net names must be 1 to 40 characters.`);
    if (names.has(labelKey(name))) throw new OpError(`${where}: duplicate net name "${name}". List all its pins in one net, or give separate nets distinct names.`);
    names.add(labelKey(name));
    return name;
  };
  const given = items.length + inputs.length + (spec.unused?.length ?? 0);
  if (spec.fromBoard || spec.fromRequirements) {
    if (given || spec.fromBoard && spec.fromRequirements) throw new OpError("Give only one source: fromBoard, fromRequirements, or the circuit's parts and nets.");
    if (spec.fromBoard) return finish(schematicFromBoard(project, checkedLayout(parts, spec.layout)));
    if (!project.requirements) throw new OpError("This project has no required connections to draw.");
    project.requirements.nets.forEach((net, i) => readName(net.name, `requirements.nets[${i}]`));
    const layout = checkedLayout(project.requirements.components, spec.layout);
    const drawing = schematicFromRequirements(project.requirements, project, layout);
    if (drawing.symbols.length !== project.requirements.components.length) {
      throw new OpError("Some required parts have no footprint or part plan. Place those parts before drawing the requirements.");
    }
    return finish(drawing);
  }
  if (!given && !parts.length) throw new OpError("Give the circuit's parts and nets, or fromBoard: true for a wired board.");
  const seen = new Set<string>();
  for (const item of items) {
    const key = item.ref.trim().toUpperCase();
    if (seen.has(key)) throw new OpError(`${item.ref} is listed twice in parts.`);
    seen.add(key);
    const onBoard = byRef.get(key);
    const part = layoutPartOf(project, item, onBoard, spec.layout?.preservePositions);
    if (onBoard) Object.assign(onBoard, part);
    else parts.push(part);
  }
  for (const [key, boardPart] of byRef) {
    if (seen.has(key)) continue;
    Object.assign(boardPart, layoutPartOf(project, {ref: boardPart.ref}, boardPart, spec.layout?.preservePositions));
  }

  const read = pinReader(parts);
  const nets: LayoutNet[] = inputs.map((net, i) => {
    const pins = Array.isArray(net) ? net : net.pins;
    const where = `nets[${i}]`;
    const name = Array.isArray(net) ? undefined : readName(net.name, where);
    if (pins.length < (name ? 1 : 2)) throw new OpError(`${where}: a net joins at least two pins. A label needs a name and a pin. List intentionally unconnected pins in unused.`);
    return {...(name ? {name} : {}), pins: pins.map(item => read(item, where))};
  });
  const unused = (spec.unused ?? []).map(name => read(name, "unused"));
  return finish(layoutSchematic(parts, nets, unused, checkedLayout(parts, spec.layout)));
}

// A part's pins as its symbol shows them: by the part's own names, else the symbol's (a
// transistor's B, C and E), else by number.
export function schematicPinNames(symbol: Pick<LayoutPart, "part" | "variant">): {pin: number; label?: string}[] {
  const shown = new Map(symbolShape(symbol).pins.map(pin => [pin.pin, pin.name]));
  return requiredPartPins(symbol.part).map(({pin, label}) => {
    const name = label || shown.get(pin);
    return {pin, ...(name ? {label: name} : {})};
  });
}

// The part as an agent names it in set_schematic and add_part: a catalog id ("resistor",
// "ne555"), else a custom chip's or part's name.
export function partIdOf(part: RequiredPart): string {
  if (part.kind === "ic") return findPart(part.name)?.id ?? part.name;
  return requiredPartName(part);
}

// What the part is, in words: "Resistor", "NE555 Timer", a custom part's name.
export function partTitleOf(part: RequiredPart): string {
  if (part.kind === "advanced-component" && part.custom) return part.custom.name;
  return findPart(partIdOf(part))?.name ?? requiredPartName(part);
}

// Fields that must survive a get_schematic -> create_circuit round trip, including connector pin aliases.
export function partFields(part: RequiredPart): Omit<SpecPart, "ref"> {
  return {
    part: partIdOf(part),
    ...("value" in part && part.value ? {value: part.value} : {}),
    ...(part.kind === "standard-component" && part.color ? {color: part.color} : {}),
    ...(part.kind === "advanced-component" && part.rows ? {rows: part.rows, cols: part.cols} : {}),
    ...(part.kind === "advanced-component" && part.pinDescription ? {pinNames: part.pinDescription} : {}),
  };
}

function existingPartSpec(ref: string, part: RequiredPart, item: SpecPart): string | undefined {
  if (item.part && !samePart(part, item.part)) return `${ref} is already a ${requiredPartName(part)}. Give the new part another ref.`;
  const current = partFields(part);
  const fields = (["value", "color", "rows", "cols", "pinNames"] as const)
    .filter(field => item[field] !== undefined && JSON.stringify(item[field]) !== JSON.stringify(current[field]));
  if (fields.length) return `Use update_part to change ${ref}'s ${fields.join(", ")}.`;
}

// A variant given for a part, checked: the variant, nothing, or "!" and why it's wrong.
function checkedVariant(ref: string, part: RequiredPart, variant: string | undefined): string | undefined {
  if (!variant) return undefined;
  const allowed = variantsOf(part);
  if (!allowed) return `!${ref}: \`variant\` is only for a "transistor" (npn or pnp) or a "mosfet" (nmos or pmos).`;
  if (!allowed.includes(variant as SymbolVariant)) return `!${ref}: a ${requiredPartName(part)}'s variant is ${allowed.join(" or ")}.`;
  // The default one isn't stored.
  return variant === allowed[0] ? undefined : variant;
}

// Whether a plan is the part named `name` (a catalog id, a chip's name or a custom part's).
function samePart(plan: RequiredPart, name: string): boolean {
  const wanted = name.trim().toLowerCase();
  if (plan.kind === "ic") return plan.name.toLowerCase() === wanted || findPart(name)?.name.toLowerCase() === plan.name.toLowerCase();
  if (plan.kind === "advanced-component" && plan.custom) return plan.custom.name.toLowerCase() === wanted;
  return plan.definitionId.toLowerCase() === wanted;
}

// What to place for a part listed in `parts`, as the editor plans one, or why not.
export function planOf(project: ProjectFile, item: SpecPart): RequiredPart | string {
  const name = item.part as string;
  const part = findPart(name);
  const notFor = (what: string, fields: (keyof SpecPart)[]) => {
    const given = fields.filter(field => item[field] !== undefined);
    return given.length ? `${given.map(f => `\`${f}\``).join(", ")} ${given.length === 1 ? "doesn't" : "don't"} apply to ${what}.` : undefined;
  };
  if (part?.kind === "standard-component") {
    const why = notFor(`a two-lead part (${part.id})`, ["rows", "cols", "pinNames"]);
    if (why) return why;
    return placedPartPlan({
      kind: "standard-component",
      entry: {ref: "X1", definitionId: part.id, from: [0, 0], to: [1, 0], ...(item.value ? {value: item.value} : {}), ...(item.color ? {color: item.color} : {})},
    });
  }
  if (part?.kind === "advanced-component") {
    if (!part.pins.length) return "Place mounting hardware directly on the board with add_part.";
    const why = notFor(part.id, part.sizable ? ["color"] : ["rows", "cols", "color"]);
    if (why) return why;
    const [rows, cols] = [item.rows ?? 1, item.cols ?? 1];
    const names = item.pinNames ? namedPins(part.id, rows, cols, item.pinNames) : undefined;
    if (typeof names === "string") return names;
    return placedPartPlan({
      kind: "advanced-component",
      entry: {
        ref: "X1", definitionId: part.id, at: [0, 0], rotation: 0, rows, cols,
        ...(item.value ? {value: item.value} : {}), ...(names ? {pinDescription: names} : {}),
      },
    });
  }
  if (part?.kind === "ic") {
    const why = notFor("a chip", ["rows", "cols", "value", "color", "pinNames"]);
    if (why) return why;
    return placedPartPlan({kind: "ic", entry: icEntry(part, [0, 0], 0, "U1")});
  }
  const wanted = name.trim().toLowerCase();
  const chip = project.customIcs.find(ic => ic.name.toLowerCase() === wanted);
  if (chip) {
    const why = notFor("a chip", ["rows", "cols", "value", "color", "pinNames"]);
    if (why) return why;
    return {kind: "ic", name: chip.name, widthPin: chip.widthPin, heightPin: chip.heightPin, pinDescription: {...chip.pinDescription}, ...(chip.category ? {category: chip.category} : {}), ...(chip.datasheet ? {datasheet: chip.datasheet} : {})};
  }
  // A custom part of this name on the board, or in the schematic (not placed yet).
  const custom = project.placedAdvancedComponents.find(entry => entry.custom?.name.toLowerCase() === wanted)?.custom
    ?? project.schematic?.symbols.flatMap(({part: plan}) =>
      plan.kind === "advanced-component" && plan.custom?.name.toLowerCase() === wanted ? [plan.custom] : [])[0];
  if (custom) {
    const why = notFor("a custom part (its pins are named in it)", ["rows", "cols", "color", "pinNames"]);
    if (why) return why;
    return {kind: "advanced-component", definitionId: CUSTOM_PART_ID, custom: structuredClone(custom), ...(item.value ? {value: item.value} : {})};
  }
  return `${noSuchPart(name)} Use list_parts to find one, or make a part of your own with add_part's \`custom\` or \`chip\` first.`;
}

// A catalog part's own pin names as set_schematic's `pinNames` gives them, kept as the editor keeps
// them (keptPinNames: a name the catalog already gives a pin isn't stored), or why they can't be.
function namedPins(id: string, rows: number, cols: number, given: Record<string, string>): PinNames | undefined | string {
  const def = plannedCatalogDefinitionFor({definitionId: id});
  if (!def) return `"${id}"'s pins can't be named.`;
  const count = advancedPinCount(def, rows, cols);
  for (const [pin, name] of Object.entries(given)) {
    const number = Number(pin);
    if (!Number.isInteger(number) || number < 1 || number > count) return `\`pinNames\` keys are pin numbers, 1 to ${count}: "${pin}" isn't one.`;
    if (name.trim().length > MAX_PIN_NAME_LENGTH) return `\`pinNames\`: pin ${number}'s name is longer than ${MAX_PIN_NAME_LENGTH} characters.`;
  }
  return keptPinNames(given, def, count);
}
