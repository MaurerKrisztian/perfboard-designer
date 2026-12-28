import {plannedCatalogDefinitionFor, modelIdFor} from "../../parts/custom-parts";
import {getComponentDefinition} from "../../parts/component-definitions";
import {breadboardHole, railName} from "../../project-file/breadboard";
import {layoutProject} from "../../project-file/layouts";
import {computeNets} from "../../project-file/nets";
import {placedEntries, placedPartPlan, requiredPartPins} from "../../project-file/part-plans";
import type {PartKind} from "../../project-file/part-refs";
import type {ProjectFile} from "../../project-file/project-file";
import {MINUS, PLUS, type RailLevel, type RailSide, railSide, railVolts, supplyRails} from "../../project-file/rails";
import type {RequiredPart} from "../../project-file/requirements";
import type {SavedSchematic, SymbolVariant} from "../../project-file/schematic/schematic-file";
import {schematicConnections} from "../../project-file/schematic/schematic-nets";
import {symbolPins} from "../../project-file/schematic/schematic-symbols";

// The circuit a simulation runs: its parts and which net each of their pins is on, taken from one of
// a project's pictures of it: the schematic as it's drawn, or the board or the breadboard as it's
// really wired. A mistake made in wiring is in it, so the simulation makes it too. What's connected
// comes from where the rest of the program has it (computeNets(), schematicConnections()), never
// worked out here.

export type SimulationSource = "schematic" | "board" | "breadboard";

// A hole of the board or the breadboard, or a point of the schematic's sheet.
export type SimPlace = [number, number];

export interface SimPin {
  // Its number, and its name on this project (which a person may have given it).
  pin: number;
  label?: string;
  // What it's marked on the part itself, whatever it's called here.
  mark?: string;
  // The net it's on: an index into the netlist's nets.
  net: number;
  at: SimPlace;
}

export interface SimPart {
  // The part's identity, the same on the schematic, the board and the breadboard.
  id: string;
  ref: string;
  kind: PartKind;
  // Which part it is in the catalog: a surface-mount part's through-hole one, a renamed package's own.
  // None for a chip, which is known by its name.
  definitionId?: string;
  // What it's called: "Resistor", "NE555 Timer".
  name: string;
  value?: string;
  color?: string;
  variant?: SymbolVariant;
  // In order of their numbers.
  pins: SimPin[];
}

export interface SimRail {
  level: RailLevel;
  // The voltage its name or a note says.
  volts?: number;
  name: string;
}

// A place the project says its supply comes in at, other than at a part's own pin: a hole's note
// ("+9V"), a schematic's power port or ground symbol, a breadboard's rail.
export interface SimInlet {
  by: "note" | "label" | "breadboard";
  name: string;
  level: RailLevel;
  volts?: number;
  at: SimPlace;
}

export interface SimNet {
  name?: string;
  rail?: SimRail;
  inlets: SimInlet[];
  // Its pins, as [part, pin]: indexes into the netlist's parts, and into that part's pins.
  pins: [number, number][];
}

export interface SimNetlist {
  source: SimulationSource;
  nets: SimNet[];
  parts: SimPart[];
  // Notes naming a supply on holes nothing is in: "+9V" written beside a connector's pin.
  loose: SimInlet[];
}

/** The project's circuit as `source` has it. A picture the project hasn't got is an empty one. */
export function simulationNetlist(project: ProjectFile, source: SimulationSource): SimNetlist {
  return source === "schematic" ? fromSchematic(project.schematic) : fromLayout(project, source);
}

/** What a project can be simulated from: whichever of its pictures of the circuit have parts. */
export function simulationSources(project: ProjectFile): SimulationSource[] {
  const sources: SimulationSource[] = [];
  if (placedEntries(project).size) sources.push("board");
  if (project.breadboard && placedEntries(layoutProject(project, "breadboard")).size) sources.push("breadboard");
  if (project.schematic?.symbols.length) sources.push("schematic");
  return sources;
}

// The parts as they're found, with what each one's pins are marked on the part itself.
class PartList {
  readonly parts: SimPart[] = [];
  private readonly marks: (string | undefined)[][] = [];

  add(id: string, ref: string, plan: RequiredPart, variant?: SymbolVariant): number {
    const base = {id, ref, kind: plan.kind, pins: [], ...(variant ? {variant} : {})};
    if (plan.kind === "ic") {
      this.marks.push(Array.from({length: plan.heightPin * 2}, (_, i) => plan.pinDescription[i + 1]));
      return this.parts.push({...base, name: plan.name}) - 1;
    }
    const value = plan.value ? {value: plan.value} : {};
    if (plan.kind === "standard-component") {
      const definition = getComponentDefinition(plan.definitionId);
      this.marks.push([...(definition?.leadLabels ?? [])]);
      return this.parts.push({
        ...base, definitionId: definition?.throughHole ?? plan.definitionId, name: definition?.name ?? plan.definitionId,
        ...value, ...(plan.color ? {color: plan.color} : {}),
      }) - 1;
    }
    const definition = plannedCatalogDefinitionFor(plan);
    this.marks.push([...(definition?.pinLabels ?? [])]);
    return this.parts.push({
      ...base, definitionId: modelIdFor(plan), name: plan.custom?.name ?? definition?.name ?? plan.definitionId, ...value,
    }) - 1;
  }

  addPin(part: number, pin: number, label: string | undefined, net: number, at: readonly number[]) {
    const mark = this.marks[part][pin - 1];
    this.parts[part].pins.push({pin, ...(label ? {label} : {}), ...(mark ? {mark} : {}), net, at: [at[0], at[1]]});
  }

  // The circuit, each part's pins in order and each net's with them.
  finish(source: SimulationSource, nets: Omit<SimNet, "pins">[], loose: SimInlet[] = []): SimNetlist {
    const {parts} = this;
    const netlist: SimNetlist = {source, parts, loose, nets: nets.map(net => ({...net, pins: []}))};
    parts.forEach((part, i) => {
      part.pins.sort((a, b) => a.pin - b.pin);
      part.pins.forEach((pin, k) => netlist.nets[pin.net].pins.push([i, k]));
    });
    return netlist;
  }
}

function fromLayout(project: ProjectFile, source: "board" | "breadboard"): SimNetlist {
  const layout = layoutProject(project, source);
  const netlist = computeNets(layout);
  const rails = supplyRails(layout, netlist);
  // A transistor's kind is only on its symbol.
  const variants = new Map(project.schematic?.symbols.map(symbol => [symbol.id, symbol.variant]));
  const list = new PartList();
  const indexOf = new Map<string, number>();
  for (const [id, placed] of placedEntries(layout)) {
    indexOf.set(placed.entry.ref, list.add(id, placed.entry.ref, placedPartPlan(placed), variants.get(id)));
  }
  const nets = netlist.nets.map((net, index): Omit<SimNet, "pins"> => {
    for (const {ref, pin, label, at} of net.pins) {
      const part = indexOf.get(ref);
      if (part !== undefined) list.addPin(part, pin, label, index, at);
    }
    const rail = rails.get(net);
    return {
      ...(net.name ? {name: net.name} : {}),
      ...(rail ? {rail: {level: rail.level, ...(rail.volts !== undefined ? {volts: rail.volts} : {}), name: rail.name}} : {}),
      inlets: [],
    };
  });
  const indexOfNet = new Map(netlist.nets.map((net, index) => [net, index]));
  const loose: SimInlet[] = [];
  const inletAt = (at: SimPlace, inlet: Omit<SimInlet, "at">) => {
    const net = netlist.netAt(at);
    const index = net && indexOfNet.get(net);
    if (index === undefined) {
      loose.push({...inlet, at});
      return;
    }
    if (nets[index].inlets.some(other => other.by === inlet.by && other.name === inlet.name)) return;
    nets[index].inlets.push({...inlet, at});
  };
  for (const pad of layout.pads) {
    const name = pad.note.trim();
    const level = levelOf(railSide(name));
    const volts = railVolts(name);
    if (level) inletAt([pad.at[0], pad.at[1]], {by: "note", name, level, ...(volts !== undefined ? {volts} : {})});
  }
  if (layout.board.type === "breadboard") {
    // A rail is one row of holes: any of its holes in use says which net it is.
    for (const net of netlist.nets) {
      for (const at of net.holes) {
        const hole = breadboardHole(layout.board, at);
        if (hole?.kind !== "rail") continue;
        const {rail} = hole;
        // Where a supply's leads go in: the rail's end.
        const end = rail.cols[0];
        inletAt([end, rail.row], {by: "breadboard", name: railName(rail), level: rail.sign === "+" ? "positive" : "ground"});
      }
    }
  }
  return list.finish(source, nets, loose);
}

function fromSchematic(schematic: SavedSchematic | undefined): SimNetlist {
  const list = new PartList();
  if (!schematic) return list.finish("schematic", []);
  const {nets: drawn} = schematicConnections(schematic);
  const indexOf = new Map<string, number>();
  const places = new Map<string, SimPlace>();
  const labels = new Map<string, string | undefined>();
  for (const symbol of schematic.symbols) {
    indexOf.set(symbol.id, list.add(symbol.id, symbol.ref, symbol.part, symbol.variant));
    for (const {pin, at} of symbolPins(symbol)) places.set(`${symbol.id}:${pin}`, [at[0], at[1]]);
    for (const {pin, label} of requiredPartPins(symbol.part)) labels.set(`${symbol.id}:${pin}`, label);
  }
  const nets = drawn.map((net, index): Omit<SimNet, "pins"> => {
    for (const {symbolId, pin, name} of net.pins) {
      const part = indexOf.get(symbolId);
      const key = `${symbolId}:${pin}`;
      if (part !== undefined) list.addPin(part, pin, labels.get(key) ?? name, index, places.get(key) ?? [0, 0]);
    }
    const inlets = net.labels.flatMap((i): SimInlet[] => {
      const {kind, name, at} = schematic.labels[i];
      // A supply port says so whatever it's called ("VMOT"); a net label only by a rail's name.
      const level = levelOf(railSide(name)) ?? (kind === "ground" ? "ground" : kind === "power" ? "positive" : undefined);
      const volts = railVolts(name);
      return level ? [{by: "label", name, level, ...(volts !== undefined ? {volts} : {}), at: [at[0], at[1]]}] : [];
    });
    return {...(net.name ? {name: net.name} : {}), inlets};
  });
  const netlist = list.finish("schematic", nets);
  for (const net of netlist.nets) {
    const marks: RailMark[] = net.inlets.length ? net.inlets : pinMarks(net, netlist.parts);
    const rail = railOf(marks);
    if (rail) net.rail = rail;
  }
  return netlist;
}

// "Low" is ground on a single supply and the negative one on a split one: a name alone can't say.
const levelOf = (side: RailSide | undefined): RailLevel | undefined => side === "low" ? "ground" : side;

type RailMark = Pick<SimInlet, "level" | "volts" | "name">;

// What a schematic net's pins say it is, as the board's nets are read (rails.ts): a pin named after
// a rail, a battery's terminal.
function pinMarks(net: SimNet, parts: SimPart[]): RailMark[] {
  return net.pins.flatMap(([index, pin]): RailMark[] => {
    const part = parts[index];
    if (part.kind === "standard-component") return [];
    const {label = "", mark = ""} = part.pins[pin];
    if (isPowerSource(part) && (PLUS.test(mark) || MINUS.test(mark))) {
      const plus = PLUS.test(mark);
      return [{level: plus ? "positive" : "ground", name: `${part.ref}'s ${plus ? "+" : "−"} terminal`}];
    }
    const level = levelOf(railSide(label));
    const volts = railVolts(label);
    return level ? [{level, ...(volts !== undefined ? {volts} : {}), name: label}] : [];
  });
}

/** Whether a part is a supply of its own: a battery. */
export function isPowerSource(part: SimPart): boolean {
  return part.kind === "advanced-component" && !!plannedCatalogDefinitionFor({definitionId: part.definitionId ?? ""})?.powerSource;
}

function railOf(marks: RailMark[]): SimRail | undefined {
  if (!marks.length) return undefined;
  const level = (["positive", "ground", "negative"] as const).find(side => marks.some(mark => mark.level === side)) ?? "ground";
  const volts = marks.find(mark => mark.volts !== undefined)?.volts;
  return {level, ...(volts !== undefined ? {volts} : {}), name: marks[0].name};
}
