import {panelCuts, stripsAt, withPanelCuts} from "./panels";
import {boardMountings, topPinAccess} from "./mounting";
import {GridPos} from "./grid";
import {holeName, NamedBoard} from "./hole-names";
import {Mounting, ProjectFile, SavedBuildItem, SavedBuildPlan, SavedBuildStep, SavedWire} from "./project-file";
import {partPins, PartPins, PlacedPin} from "./pin-positions";
import {boardPins, computeNets, Netlist, NetPin, pinName} from "./nets";
import {supplyRails} from "./rails";
import {holesAlong, isBottomWire, isSolderPath, legsMeet, solderPathHoles, WireLeg, wireLegs} from "./wire-path";
import {partList, PartListRow} from "./part-list";
import {getComponentDefinition} from "../parts/component-definitions";
import {advancedDefinitionFor} from "../parts/custom-parts";
import {CATALOG_CATEGORIES} from "../parts/catalog-categories";
import {BUILD_STAGES, BuildStage, buildStageFor, buildStageInfo, buildStageRank} from "../parts/build-stages";
import {isOnBoard, offBoardRefs} from "./off-board";
import {betweenBoards, isLead, fittingText, wireFittings} from "./wire-fittings";
import {pluggedParts} from "./plugged-parts";
import {WireLength, wireLengths, wireLengthText} from "./wire-lengths";

// A board's build guide: the steps to build it in, each a few things to put on the board, worked out
// from a project file alone (like the nets), so the editor's build mode, the view page, the project
// PDF and the MCP server all give the same steps. Without an order of its own (the file's `build`)
// the board is built in the automatic order: stage by stage (src/parts/build-stages.ts), the parts
// first, lowest first, the same parts with the same value together; then the wires, the links on the
// component side and then the copper side's wiring, soldered onto the parts' joints; and last a test
// before the chips go into their sockets, and the parts plugged into female headers (plugged-parts.ts)
// into those, which went in with the sockets. Two kinds of link go in with a part instead: one that
// shares a hole with a part's pin goes in with that part, as the two go through the hole together and
// are soldered as one joint (a hole already full of solder takes no second lead), and one that a part
// sits over goes in just before that part. With an order of its own, its steps come first, and
// anything they don't name goes where the automatic order would put it.

// One thing to do. `key` tells it from everything else on the board, the same from one change of the
// board to the next as long as it's the same thing: a part's identity, a wire's ends.
export type BuildItem =
  // A placed part put in: for a chip, its socket.
  | {kind: "part"; key: string; ref: string; id: string; stage: BuildStage; mounting?: Mounting}
  // A part plugged in: a chip into its socket, or (`into`) a part into the female headers it stands
  // on, which are soldered in instead of it.
  | {kind: "chip"; key: string; ref: string; id: string; stage: "finish"; into?: string[]; removable?: boolean}
  // A wire or solder path, by its index in the project's wires. `with`: a link on the component side
  // that goes in with this part, as it shares a hole with one of its pins, or, `under`, as the part
  // sits over it, so it goes in just before the part.
  | {kind: "wire"; key: string; index: number; stage: BuildStage; with?: string; under?: boolean}
  // A stripboard's strip cut at a hole.
  | {kind: "cut"; key: string; at: GridPos; stage: "cuts"}
  // The board looked over and tested before the chips (and the parts on female headers) go in.
  | {kind: "test"; key: string; stage: "finish"};

export interface BuildStep {
  title: string;
  // What to mind while doing it: the maker's note, else its stage's.
  note?: string;
  // The maker's own title and note, as the file has them (an automatic step has neither).
  ownTitle?: string;
  ownNote?: string;
  // The stage every item in it belongs to, when they all do (an automatic step's).
  stage?: BuildStage;
  items: BuildItem[];
  // Done with the board copper side up: everything in it is (cuts, solder paths, links there).
  copperSide: boolean;
}

// What's marked on the board for a step, as the board renderer names things (a BoardItem).
export type BuildMark =
  | {kind: "part"; ref: string}
  | {kind: "wire"; index: number}
  | {kind: "hole"; at: GridPos};

const sameHole = (a: readonly number[], b: readonly number[]) => a[0] === b[0] && a[1] === b[1];
const byPosition = (a: GridPos, b: GridPos) => a[1] - b[1] || a[0] - b[0];
const byRef = (a: string, b: string) => a.localeCompare(b, undefined, {numeric: true, sensitivity: "base"});
const holeKey = ([col, row]: GridPos) => `${col},${row}`;

type PartEntry = ProjectFile["placedIcs"][number] | ProjectFile["placedStandardComponents"][number] | ProjectFile["placedAdvancedComponents"][number];

function partEntries(project: ProjectFile): PartEntry[] {
  return [...project.placedIcs, ...project.placedStandardComponents, ...project.placedAdvancedComponents];
}

function partEntry(project: ProjectFile, ref: string): PartEntry | undefined {
  return partEntries(project).find(entry => entry.ref === ref);
}

// A wire's ends, either way round: how a build order names it.
function wireEnds(wire: SavedWire): string {
  const [a, b] = [holeKey(wire.from), holeKey(wire.to)].sort();
  return `${a}-${b}`;
}

function wireStage(wire: SavedWire, project: Pick<ProjectFile, "board">): BuildStage {
  if (runsOffBoard(wire, project)) return betweenBoards(wire, project.board) ? "boards" : "offboard";
  if (isSolderPath(wire)) return solderPathHoles(wire).length <= 2 ? "bridges" : "wiring";
  return isBottomWire(wire) ? "wiring" : "links";
}

// Whether it's done copper side up: a surface-mount part goes on that side too.
function isCopperSide(item: BuildItem, project: ProjectFile): boolean {
  if (item.kind === "cut") return true;
  if (item.kind === "part") {
    const entry = partEntry(project, item.ref);
    return item.mounting === "bottom" || (!!entry && "definitionId" in entry && !!getComponentDefinition(entry.definitionId)?.smd);
  }
  if (item.kind !== "wire") return false;
  const wire = project.wires[item.index];
  return isSolderPath(wire) || isBottomWire(wire);
}

// A dev board is placed as a chip, but it's soldered in, not plugged into a socket.
const isModuleRow = (row: PartListRow | undefined) => !!row?.category?.startsWith("modules");

// A wire running off its board: to a part on the case (off-board.ts), wired once that part's there, or
// to another board (panels.ts), wired once both are done.
const runsOffBoard = (wire: SavedWire, project: Pick<ProjectFile, "board">) =>
  isLead(wire, project.board);

// Everything to do to build the board, each in its automatic stage, in the automatic order. The
// wires between boards, then the parts off the board and the wires to them, go last, before the
// test: the board is done by then. A part
// plugged into female headers goes in after the test, as a chip does, and isn't soldered.
export function boardBuildItems(project: ProjectFile): BuildItem[] {
  const rows = new Map(partList(project).map(row => [row.ref, row]));
  const items: BuildItem[] = [];
  const offBoard = offBoardRefs(project);
  const plugged = pluggedParts(project);
  const mounts = boardMountings(project, plugged);

  if (project.board.type === "stripboard" || project.board.panels) {
    for (const at of panelCuts(project.board).sort(byPosition)) items.push({kind: "cut", key: `cut:${holeKey(at)}`, at, stage: "cuts"});
  }

  const seenEnds = new Map<string, number>();
  project.wires.forEach((wire, index) => {
    const ends = wireEnds(wire);
    const repeat = seenEnds.get(ends) ?? 0;
    seenEnds.set(ends, repeat + 1);
    items.push({kind: "wire", key: `wire:${ends}${repeat ? `#${repeat}` : ""}`, index, stage: wireStage(wire, project)});
  });

  const id = (entry: PartEntry) => entry.instanceId ?? entry.ref;
  const chips: BuildItem[] = [];
  // Whether it's plugged into female headers, which put it in: then it's plugged in with the chips.
  const plugsIn = (entry: PartEntry) => {
    const into = plugged.get(entry.ref);
    if (into) chips.push({kind: "chip", key: `chip:${id(entry)}`, ref: entry.ref, id: id(entry), stage: "finish", into});
    return !!into;
  };
  const mounted = (entry: PartEntry) => {
    const mounting = mounts.get(entry.ref);
    if (!mounting) return false;
    const socket = mounting === "socket" || mounting === "removable";
    items.push({kind: "part", key: `part:${id(entry)}`, ref: entry.ref, id: id(entry), mounting,
      stage: mounting === "bottom" ? "bottom-headers" : socket ? "sockets" : mounting === "direct" ? "chips" : "modules"});
    if (socket) chips.push({kind: "chip", key: `chip:${id(entry)}`, ref: entry.ref, id: id(entry), stage: "finish",
      ...(mounting === "removable" ? {removable: true} : {})});
    return true;
  };
  for (const entry of project.placedIcs) {
    if (plugsIn(entry) || mounted(entry)) continue;
    items.push({kind: "part", key: `part:${id(entry)}`, ref: entry.ref, id: id(entry), stage: offBoard.has(entry.ref) ? "offboard" : "modules"});
  }
  const partStage = (ref: string, def: Parameters<typeof buildStageFor>[0] | undefined): BuildStage =>
    offBoard.has(ref) ? "offboard" : def ? buildStageFor(def) : "tall";
  for (const entry of project.placedStandardComponents) {
    if (plugsIn(entry)) continue;
    items.push({kind: "part", key: `part:${id(entry)}`, ref: entry.ref, id: id(entry), stage: partStage(entry.ref, getComponentDefinition(entry.definitionId))});
  }
  for (const entry of project.placedAdvancedComponents) {
    if (plugsIn(entry) || mounted(entry)) continue;
    items.push({kind: "part", key: `part:${id(entry)}`, ref: entry.ref, id: id(entry), stage: partStage(entry.ref, advancedDefinitionFor(entry))});
  }
  // The test comes before the chips go in, once there's anything on the board to test.
  if (project.placedIcs.length || project.placedStandardComponents.length || project.placedAdvancedComponents.length) {
    items.push({kind: "test", key: "test", stage: "finish"});
  }
  items.push(...chips);
  tieLinksToParts(items, project);
  const tied = items.filter((item): item is WireItem => item.kind === "wire" && !!item.with);
  const sorted = sortItems(items.filter(item => !tied.includes(item as WireItem)), project, rows);
  for (const link of sortItems(tied, project, rows)) placeWithPart(sorted, link as WireItem);
  return sorted;
}

type WireItem = Extract<BuildItem, {kind: "wire"}>;

// The parts plugged into female headers among the things to do.
function pluggedRefs(items: BuildItem[]): Set<string> {
  return new Set(items.flatMap(item => item.kind === "chip" && item.into ? [item.ref] : []));
}

// Puts a link that goes in with a part beside it in a list of things to do: just before it when the
// part sits over it, else right after it (and after the links already there).
function placeWithPart(list: BuildItem[], link: WireItem) {
  const part = list.findIndex(item => item.kind === "part" && item.ref === link.with);
  if (part < 0) {
    list.push(link);
    return;
  }
  let at = link.under ? part : part + 1;
  const tiedAfter = (item: BuildItem) => item.kind === "wire" && item.with === link.with && !item.under;
  if (!link.under) while (at < list.length && tiedAfter(list[at])) at++;
  list.splice(at, 0, link);
}

// "R1", "R1 and R2", "R1, R2 and C3".
function andList(names: string[]): string {
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0] ?? "";
}

// The parts that sit over a link on the component side, which has to be on the board before they go
// in: a chip or fixed-pin part over the holes its body covers (a chip's middle), a two-lead part over
// the line between its leads. A link passing over one of a part's pins, or bending there, goes over
// that part instead, unless it ends under it; one ending at a pin goes in with it (tieLinksToParts()).
// A surface-mount part is on the other side, the copper side.
function partsOver(wire: SavedWire, allParts: PartPins[]): string[] {
  const parts = allParts.filter(part => part.side !== "bottom");
  const route = new Set(solderPathHoles(wire).map(holeKey));
  const ends = [holeKey(wire.from), holeKey(wire.to)];
  const passed = new Set([...route].filter(key => !ends.includes(key)));
  const legs = wireLegs(wire);
  const crossesLeads = (lead: WireLeg) => holesAlong(lead).some(hole => route.has(holeKey(hole.at)))
    || legs.some(leg => {
      const meet = legsMeet(leg, lead);
      return !!meet && meet.u > 0 && meet.u < 1;
    });
  return parts.filter(part => {
    if (part.coveredHoles.some(at => ends.includes(holeKey(at)))) return true;
    if (part.pins.some(pin => passed.has(holeKey(pin.at)))) return false;
    if (part.coveredHoles.some(at => route.has(holeKey(at)))) return true;
    return part.kind === "standard-component" && part.pins.length === 2 && crossesLeads({from: part.pins[0].at, to: part.pins[1].at});
  }).map(part => part.ref);
}

// Links on the component side go in once the parts are in, but some have to go in with a part. A link
// goes through a hole at each end, as a part's leads do: where one shares a hole with a part's pin,
// the two go through together and are soldered as one joint, so the link goes in with that part. A
// link a part sits over (partsOver()) has to be on the board first, so it goes in just before that
// part. Links that meet in a hole go in together, so they go with the same part: whichever of all
// those goes in first. A hole a part is plugged into is its female header's. A surface-mount part's
// pad isn't through the hole: the link is soldered first, and the part onto that joint later.
function tieLinksToParts(items: BuildItem[], project: ProjectFile) {
  const parts = partPins(project);
  const plugged = pluggedRefs(items);
  const pinOf = new Map<string, string>();
  for (const part of parts) {
    if (!plugged.has(part.ref) && part.side !== "bottom" && !part.bottomHeader) for (const pin of part.pins) pinOf.set(holeKey(pin.at), part.ref);
  }
  const stageOf = new Map(items.flatMap(item => item.kind === "part" ? [[item.ref, item.stage] as const] : []));
  const links = items.filter((item): item is WireItem => item.kind === "wire" && item.stage === "links");
  const ends = (link: WireItem) => [project.wires[link.index].from, project.wires[link.index].to];
  // Links meeting in a hole, grouped (union-find by shared ends).
  const group = links.map((_, i) => i);
  const find = (i: number): number => group[i] === i ? i : (group[i] = find(group[i]));
  const firstAt = new Map<string, number>();
  links.forEach((link, i) => {
    for (const end of ends(link)) {
      const other = firstAt.get(holeKey(end));
      if (other === undefined) firstAt.set(holeKey(end), i);
      else group[find(i)] = find(other);
    }
  });
  // Each group goes with the part that goes in first of those it shares a hole with or lies under
  // (of two in one stage, the one over it: it has to be first), just before it when it lies under it.
  const rank = (ref: string) => buildStageRank(stageOf.get(ref) ?? "tall");
  const partsOf = new Map<number, {ref: string; under: boolean}[]>();
  const tie = (i: number, ref: string | undefined, under: boolean) => {
    if (ref && stageOf.has(ref)) partsOf.set(find(i), [...(partsOf.get(find(i)) ?? []), {ref, under}]);
  };
  links.forEach((link, i) => {
    for (const end of ends(link)) tie(i, pinOf.get(holeKey(end)), false);
    for (const ref of partsOver(project.wires[link.index], parts)) tie(i, ref, true);
  });
  links.forEach((link, i) => {
    const tied = partsOf.get(find(i));
    if (!tied) return;
    const first = [...tied].sort((a, b) => rank(a.ref) - rank(b.ref) || Number(b.under) - Number(a.under))[0];
    link.stage = stageOf.get(first.ref) as BuildStage;
    link.with = first.ref;
    if (tied.some(other => other.ref === first.ref && other.under)) link.under = true;
  });
}

// Within a stage: parts by kind as the catalog lists them, the same part with the same value
// together (one bag at a time), in ref order; wires from the top-left; on the copper side the
// supply rails first, then the other runs, then the insulated links; the test before the chips.
function sortItems(items: BuildItem[], project: ProjectFile, rows: Map<string, PartListRow>): BuildItem[] {
  const catalogIndex = (row: PartListRow | undefined) => {
    const index = CATALOG_CATEGORIES.findIndex(category => category.id === row?.category);
    return index < 0 ? CATALOG_CATEGORIES.length : index;
  };
  // The first ref among the parts that are the same thing with the same value.
  const bagOf = (row: PartListRow) => `${row.part}\n${row.amount ?? (row.value ?? "").toLowerCase()}`;
  const firstInBag = new Map<string, string>();
  for (const row of [...rows.values()].sort((a, b) => byRef(a.ref, b.ref))) {
    if (!firstInBag.has(bagOf(row))) firstInBag.set(bagOf(row), row.ref);
  }
  let netlist: Netlist | undefined;
  let railWires: Set<number> | undefined;
  const onRail = (index: number) => {
    if (!railWires) {
      netlist ??= computeNets(project);
      railWires = new Set([...supplyRails(project, netlist).keys()].flatMap(net => net.wires));
    }
    return railWires.has(index);
  };
  const wireRank = (index: number) => {
    const wire = project.wires[index];
    if (isBottomWire(wire)) return 2;
    return isSolderPath(wire) && onRail(index) ? 0 : 1;
  };
  const kindRank: Record<BuildItem["kind"], number> = {cut: 0, wire: 1, test: 2, chip: 3, part: 4};
  // Off the board, a part goes on the case before the wires to it.
  const rankIn = (item: BuildItem) => item.stage === "offboard" && item.kind === "part" ? -1 : kindRank[item.kind];

  const compare = (a: BuildItem, b: BuildItem): number => {
    const stages = buildStageRank(a.stage) - buildStageRank(b.stage);
    if (stages) return stages;
    if (a.kind !== b.kind) return rankIn(a) - rankIn(b);
    if (a.kind === "cut" && b.kind === "cut") return byPosition(a.at, b.at);
    if (a.kind === "wire" && b.kind === "wire") {
      const [wa, wb] = [project.wires[a.index], project.wires[b.index]];
      return (a.stage === "wiring" ? wireRank(a.index) - wireRank(b.index) : 0) || byPosition(wa.from, wb.from) || byPosition(wa.to, wb.to);
    }
    if ((a.kind === "part" || a.kind === "chip") && (b.kind === "part" || b.kind === "chip")) {
      const [ra, rb] = [rows.get(a.ref), rows.get(b.ref)];
      if (!ra || !rb) return byRef(a.ref, b.ref);
      return catalogIndex(ra) - catalogIndex(rb) || byRef(ra.part, rb.part)
        || byRef(firstInBag.get(bagOf(ra)) ?? ra.ref, firstInBag.get(bagOf(rb)) ?? rb.ref) || byRef(a.ref, b.ref);
    }
    return 0;
  };
  return [...items].sort(compare);
}

// What a step's note says for the last stage, which depends on what there is to plug in: chips into
// their sockets, parts into their female headers.
function stageNote(stage: BuildStage, items: BuildItem[]): string {
  const chips = stage === "finish" && items.some(item => item.kind === "chip" && !item.into && !item.removable);
  const headers = stage === "finish" && items.some(item => item.kind === "chip" && (item.into || item.removable));
  if (chips && headers) {
    return "Look over every joint and test the board with the socketed chips out and nothing in its female headers. Then switch off and plug each chip in, its notch to the socket's, and each part into its headers, pin 1 where it's marked.";
  }
  if (headers) {
    return "Look over every joint and test the board with nothing in its female headers. Then switch off and plug each part into its headers, pin 1 where it's marked.";
  }
  if (chips) {
    return "Look over every joint and test the board with the socketed chips out. Then switch off and plug each chip in, its notch to the socket's.";
  }
  if (stage === "finish") return "Look over every joint and check the wiring before testing the board.";
  return buildStageInfo(stage).note;
}

// A step's name, note, stage and side, from what's in it and what its maker wrote.
function stepOf(items: BuildItem[], project: ProjectFile, own: {title?: string; note?: string} = {}): BuildStep {
  const stages = new Set(items.map(item => item.stage));
  const stage = stages.size === 1 ? items[0].stage : undefined;
  // A step of several stages is named after the stage most of it is from.
  const counts = new Map<BuildStage, number>();
  for (const item of items) counts.set(item.stage, (counts.get(item.stage) ?? 0) + 1);
  const main = [...counts.entries()].sort((a, b) => b[1] - a[1] || buildStageRank(a[0]) - buildStageRank(b[0]))[0]?.[0];
  const note = own.note ?? (stage ? stageNote(stage, items) : undefined);
  return {
    title: own.title ?? (stage === "finish" && !items.some(item => item.kind === "chip") ? "Test the board"
      : main ? buildStageInfo(main).title : "New step"),
    ...(note ? {note} : {}),
    ...(own.title ? {ownTitle: own.title} : {}),
    ...(own.note ? {ownNote: own.note} : {}),
    ...(stage ? {stage} : {}),
    items,
    copperSide: items.length > 0 && items.every(item => isCopperSide(item, project)),
  };
}

// The automatic order: a step for each stage with anything in it.
function automaticSteps(items: BuildItem[], project: ProjectFile): BuildStep[] {
  return BUILD_STAGES.flatMap(info => {
    const inStage = items.filter(item => item.stage === info.id);
    return inStage.length ? [stepOf(inStage, project)] : [];
  });
}

// The item a build order's entry names, if it's on the board and not named before.
function findItem(saved: SavedBuildItem, items: BuildItem[], taken: Set<BuildItem>, project: ProjectFile): BuildItem | undefined {
  const free = (item: BuildItem) => !taken.has(item);
  const sameRef = (ref: string | undefined, name: string | undefined) => !!ref && !!name && ref.toLowerCase() === name.toLowerCase();
  if ("part" in saved || "chip" in saved) {
    const kind = "part" in saved ? "part" : "chip";
    const name = "part" in saved ? saved.part : saved.chip;
    const ofKind = items.filter((item): item is Extract<BuildItem, {kind: "part" | "chip"}> => item.kind === kind && free(item));
    return ofKind.find(item => item.id === name) ?? ofKind.find(item => sameRef(item.ref, name) || sameRef(item.ref, saved.ref));
  }
  if ("wire" in saved) {
    const [a, b] = saved.wire;
    return items.find(item => item.kind === "wire" && free(item) && (() => {
      const wire = project.wires[item.index];
      return (sameHole(wire.from, a) && sameHole(wire.to, b)) || (sameHole(wire.from, b) && sameHole(wire.to, a));
    })());
  }
  if ("cut" in saved) return items.find(item => item.kind === "cut" && free(item) && sameHole(item.at, saved.cut));
  return items.find(item => item.kind === "test" && free(item));
}

// The board's build guide: its own order when it has one, else the automatic one. Steps its own
// order leaves empty (everything in them gone from the board) are left out, unless `keepEmpty`
// (editing the order, where a new step starts empty).
export function buildSteps(project: ProjectFile, {keepEmpty = false}: {keepEmpty?: boolean} = {}): BuildStep[] {
  const items = boardBuildItems(project);
  const plan = project.build;
  if (!plan?.steps.length) return automaticSteps(items, project);

  const taken = new Set<BuildItem>();
  const planned = plan.steps.map(saved => {
    const named = saved.items.flatMap(entry => {
      const item = findItem(entry, items, taken, project);
      if (item) taken.add(item);
      return item ? [item] : [];
    });
    return {items: named, own: {title: saved.title, note: saved.note}};
  });

  // What the order doesn't name (a part added since, say): a link that goes in with a part joins
  // that part's step, beside it; anything else the biggest step that's all of its stage, else a step
  // of its own after the last step with anything of its stage or an earlier one.
  for (const item of items) {
    if (taken.has(item) || item.kind !== "wire" || !item.with) continue;
    const step = planned.find(candidate => candidate.items.some(other => other.kind === "part" && other.ref === item.with));
    if (!step) continue;
    placeWithPart(step.items, item);
    taken.add(item);
  }
  for (const info of BUILD_STAGES) {
    const left = items.filter(item => item.stage === info.id && !taken.has(item));
    if (!left.length) continue;
    let best = -1;
    let bestCount = 0;
    planned.forEach((step, i) => {
      const count = step.items.length;
      if (count > bestCount && step.items.every(item => item.stage === info.id)) [best, bestCount] = [i, count];
    });
    if (best >= 0) {
      planned[best].items.push(...left);
      continue;
    }
    const rank = buildStageRank(info.id);
    let at = 0;
    planned.forEach((step, i) => {
      if (step.items.some(item => buildStageRank(item.stage) <= rank)) at = i + 1;
    });
    planned.splice(at, 0, {items: left, own: {title: undefined, note: undefined}});
  }

  return planned
    .filter(step => keepEmpty || step.items.length)
    .map(step => stepOf(step.items, project, {
      ...(step.own.title?.trim() ? {title: step.own.title.trim()} : {}),
      ...(step.own.note?.trim() ? {note: step.own.note.trim()} : {}),
    }));
}

// How a build order names an item in the file.
export function savedBuildItem(item: BuildItem, project: ProjectFile): SavedBuildItem {
  switch (item.kind) {
    case "part": return {part: item.id, ref: item.ref};
    case "chip": return {chip: item.id, ref: item.ref};
    case "wire": {
      const wire = project.wires[item.index];
      return {wire: [wire.from, wire.to]};
    }
    case "cut": return {cut: item.at};
    case "test": return {test: true};
  }
}

// The steps as the file's build order: what the editor saves after the order is changed.
export function buildPlanFrom(steps: {items: BuildItem[]; ownTitle?: string; ownNote?: string}[], project: ProjectFile): SavedBuildPlan {
  return {
    steps: steps.map((step): SavedBuildStep => ({
      ...(step.ownTitle ? {title: step.ownTitle} : {}),
      ...(step.ownNote ? {note: step.ownNote} : {}),
      items: step.items.map(item => savedBuildItem(item, project)),
    })),
  };
}

// --- The board at each step ---

// A short, steady fingerprint of some text (FNV-1a).
export function fingerprint(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

// What a tick is kept by: the item, as it's placed. A part moved, turned or given another value
// after it was ticked off is a part to put in again, so its tick no longer counts.
export function buildTickKey(item: BuildItem, project: ProjectFile): string {
  if (item.kind === "part" || item.kind === "chip") {
    const entry = partEntry(project, item.ref);
    return `${item.key}:${fingerprint(JSON.stringify({...entry, ref: undefined, instanceId: undefined}))}`;
  }
  if (item.kind === "wire") return `${item.key}:${fingerprint(JSON.stringify(project.wires[item.index]))}`;
  return item.key;
}

// Every tick's key before and after the boards were moved, turned or resized (edit-panels.ts), in the
// same order: what's on a board goes with it, so what's been built stays built.
export function movedBuildTicks(before: ProjectFile, after: ProjectFile): {from: string[]; to: string[]} {
  // That edit keeps parts' identities and the order of wires and cuts, but not where they are.
  const ticksOf = (project: ProjectFile) => {
    const cuts = panelCuts(project.board).map(holeKey);
    return new Map(boardBuildItems(project).map(item => [
      item.kind === "wire" ? `wire:${item.index}` : item.kind === "cut" ? `cut:${cuts.indexOf(holeKey(item.at))}` : item.key,
      buildTickKey(item, project),
    ]));
  };
  const now = ticksOf(after);
  const moved = [...ticksOf(before)].flatMap(([thing, from]) => {
    const to = now.get(thing);
    return to === undefined || to === from ? [] : [{from, to}];
  });
  return {from: moved.map(tick => tick.from), to: moved.map(tick => tick.to)};
}

// The holes an item is soldered into: a part's pins, a jumper's ends, every hole of a solder path,
// a cut's hole. A chip plugged in and the test solder nothing.
export function buildItemHoles(item: BuildItem, project: ProjectFile): GridPos[] {
  switch (item.kind) {
    case "part": return partPins(project).find(part => part.ref === item.ref)?.pins.map(pin => pin.at) ?? [];
    case "wire": {
      const wire = project.wires[item.index];
      return isSolderPath(wire) ? solderPathHoles(wire) : [wire.from, wire.to];
    }
    case "cut": return [item.at];
    default: return [];
  }
}

export interface BuildStepView {
  // The board as it stands during the step: what the steps before put on it, and this step's things.
  project: ProjectFile;
  // This step's things still to do, as the board renderer names them in `project`.
  todo: BuildMark[];
  // Chips not plugged in yet: drawn as their empty sockets.
  sockets: string[];
}

// The board during step `index`: everything the steps before it put on the board and everything
// this step puts on, those not `done` yet marked. Notes stay, and so does the board itself, but a
// stripboard's strips are cut only once their step comes.
export function buildStepView(project: ProjectFile, steps: BuildStep[], index: number, done: (item: BuildItem) => boolean = () => false): BuildStepView {
  const shown = new Set(steps.slice(0, index + 1).flatMap(step => step.items));
  const current = steps[index]?.items ?? [];
  const partRefs = new Set<string>();
  const plugged = new Set<string>();
  const wireIndexes: number[] = [];
  const cuts: GridPos[] = [];
  for (const item of shown) {
    if (item.kind === "part") partRefs.add(item.ref);
    else if (item.kind === "chip") {
      // Plugged into female headers, it's on the board from its own step.
      partRefs.add(item.ref);
      plugged.add(item.ref);
    } else if (item.kind === "wire") wireIndexes.push(item.index);
    else if (item.kind === "cut") cuts.push(item.at);
  }
  wireIndexes.sort((a, b) => a - b);
  const newIndex = new Map(wireIndexes.map((index, i) => [index, i]));
  const keep = <T extends {ref: string}>(entries: T[]) => entries.filter(entry => partRefs.has(entry.ref));
  const board = project.board.panels ? {...project.board, panels: withPanelCuts(project.board.panels, cuts)}
    : project.board.type === "stripboard" ? {...project.board, cuts} : project.board;
  const built: ProjectFile = {
    version: project.version,
    board,
    pads: project.pads,
    wires: wireIndexes.map(index => project.wires[index]),
    placedIcs: keep(project.placedIcs),
    placedStandardComponents: keep(project.placedStandardComponents),
    placedAdvancedComponents: keep(project.placedAdvancedComponents),
    customIcs: project.customIcs,
  };

  const todo: BuildMark[] = [];
  for (const item of current) {
    if (done(item)) continue;
    if (item.kind === "part" || item.kind === "chip") todo.push({kind: "part", ref: item.ref});
    else if (item.kind === "wire") todo.push({kind: "wire", index: newIndex.get(item.index) as number});
    else if (item.kind === "cut") todo.push({kind: "hole", at: item.at});
  }
  // Show the empty sockets or headers until the chip or module goes in.
  const sockets = steps.flatMap(step => step.items.flatMap(item =>
    item.kind === "chip" && !item.into && partRefs.has(item.ref) && !plugged.has(item.ref) ? [item.ref] : []));
  return {project: built, todo, sockets};
}

// --- In words ---

export interface BuildItemText {
  // "R1", "E10 to C10", "Cut at H7", "Test the board".
  name: string;
  // "Resistor 10 kΩ", "Wire link", "Solder bridge".
  what: string;
  // Where it goes or which way round: "band (K) at E8", "pin 1 at F11", "joins U1.4 and R1.1".
  where?: string;
  // A wire's piece to cut (wire-lengths.ts): "cut 33 mm, strip 4 mm at each end".
  length?: string;
  // How to manage a hole it shares with something put in at another step, or the same one: "fit
  // both through J11, then solder them as one joint".
  tip?: string;
}

// The lead or pin a part is oriented by, as a part's art shows it. A part off the board is wired to
// it, so where it goes on the case is all there is to say.
function orientation(
  board: NamedBoard, row: PartListRow | undefined, pins: PlacedPin[], definitionId: string | undefined, offBoard = false,
): string | undefined {
  if (!pins.length) return row?.position;
  if (offBoard) return "off the board, on the case";
  const def = definitionId ? getComponentDefinition(definitionId) : undefined;
  if (def?.leadLabels) {
    const cathode = pins.find(pin => pin.label === "K");
    // A surface-mount LED marks its cathode's end (a green line or a T), a through-hole one has a flat.
    const mark = def.led ? (def.smd ? "cathode mark" : "flat side") : "band";
    if (cathode) return `${mark} (K) at ${holeName(board, cathode.at)}`;
    const negative = pins.find(pin => pin.label === "-" || pin.label === "−");
    if (negative) return `stripe (−) at ${holeName(board, negative.at)}`;
  }
  if (pins.length === 2) return `${holeName(board, pins[0].at)} to ${holeName(board, pins[1].at)}`;
  const first = pins.find(pin => pin.pin === 1) ?? pins[0];
  // A DIP chip's notch is at pin 1's end; a dev board, placed as a chip, has none.
  return row?.kind === "ic" && !isModuleRow(row) ? `pin 1 at ${holeName(board, first.at)}, by the notch` : `pin 1 at ${holeName(board, first.at)}`;
}

// What the board is tested without: the chips, which go into their sockets after the test, and the
// parts plugged into female headers, which go into those.
function testedWithout(project: ProjectFile): string {
  const plugged = pluggedParts(project);
  const mounts = [...boardMountings(project, plugged).values()];
  const chips = mounts.includes("socket");
  const headers = plugged.size > 0 || mounts.includes("removable");
  if (headers && chips) return " with socketed chips out and nothing in the female headers";
  if (headers) return " with nothing in the female headers";
  return chips ? " with socketed chips out" : "";
}

// What a wire is, as its line in the build guide and the wire lengths call it.
export function wireWhat(wire: SavedWire, project: Pick<ProjectFile, "board">): string {
  if (betweenBoards(wire, project.board)) return "Jumper between boards";
  if (runsOffBoard(wire, project)) return "Wire off the board";
  if (isBottomWire(wire)) return "Wire link on the copper side";
  return !isSolderPath(wire) ? "Wire link" : solderPathHoles(wire).length <= 2 ? "Solder bridge" : "Bare wire";
}

// A wire in words, as its line in the build guide says it, with its two ends' names (its `from` end
// first): the name is the one to the other.
export interface WireText extends BuildItemText {
  ends: [string, string];
}

// A wire in words, by its index in the project's wires, as describeBuildItem() says it: its ends by
// hole name, what it is, the pins it joins and how long a piece to cut (`length`, from wireLengths():
// none for a solder bridge).
export function describeWire(
  project: ProjectFile, index: number, netlist?: Netlist, plugged: Set<string> = new Set(), length?: WireLength,
): WireText {
  const wire = project.wires[index];
  // The pins in the holes it's soldered to: a jumper's ends, every hole of a solder path. Where a
  // part is plugged into a female header, it's that part's pin the wire is for.
  const pins = netlist ? (isSolderPath(wire) ? solderPathHoles(wire) : [wire.from, wire.to]).flatMap(at => {
    const there = netlist.netAt(at)?.pins.filter(p => sameHole(p.at, at)) ?? [];
    const pin = there.find(p => plugged.has(p.ref)) ?? there[0];
    return pin ? [pinName(pin)] : [];
  }) : [];
  const shown = pins.length > 4 ? [...pins.slice(0, 3), `${pins.length - 3} more`] : pins;
  const joins = andList(shown);
  // An end off the board is on a part's pin there (or in the air), and a lead's end fastened to a
  // connector is on its pin: named by the pin.
  const lead = runsOffBoard(wire, project);
  const fittings = lead ? wireFittings(project)[index] ?? {} : {};
  const pinAt = (at: GridPos) => netlist?.netAt(at)?.pins.find(p => sameHole(p.at, at));
  const endName = (at: GridPos, fitted: boolean) => {
    if (isOnBoard(project.board, at) && !fitted) return holeName(project.board, at);
    const pin = pinAt(at);
    return pin ? pinName(pin) : isOnBoard(project.board, at) ? holeName(project.board, at) : "off the board";
  };
  // How its ends are fastened, where it isn't soldered: "screwed into J1's terminal 2".
  const fastened = [fittings.from, fittings.to].flatMap(fitting => fitting ? [fittingText(fitting)] : []);
  const where = [...fastened, ...(joins ? [`${shown.length > 1 ? "joins" : "to"} ${joins}`] : [])].join("; ");
  const ends: [string, string] = [endName(wire.from, !!fittings.from), endName(wire.to, !!fittings.to)];
  return {
    name: `${ends[0]} to ${ends[1]}`, what: wireWhat(wire, project),
    ...(where ? {where} : {}),
    ...(length ? {length: wireLengthText(length, ends)} : {}),
    ends,
  };
}

// An item in words, for the step lists of the editor, the view page and the PDF. `netlist` names the
// pins a wire joins (in a hole a part is plugged into, one of `plugged`, that part's pin rather than
// its header's), and `lengths` says how long to cut each wire; all worked out once by the caller for
// a whole list.
export function describeBuildItem(
  item: BuildItem, project: ProjectFile, rows: Map<string, PartListRow>, netlist?: Netlist, plugged: Set<string> = new Set(),
  lengths: (WireLength | undefined)[] = item.kind === "wire" ? wireLengths(project) : [],
): BuildItemText {
  if (item.kind === "test") {
    return {name: "Test the board", what: `Look over every joint, then power it up for the first time${testedWithout(project)}`};
  }
  if (item.kind === "cut") return {name: `Cut at ${holeName(project.board, item.at)}`, what: "Strip cut"};
  if (item.kind === "wire") return describeWire(project, item.index, netlist, plugged, lengths[item.index]);
  const row = rows.get(item.ref);
  const what = [row?.part ?? "Part", row?.value].filter(Boolean).join(" ");
  const pins = partPins(project).find(part => part.ref === item.ref)?.pins ?? [];
  const entry = partEntry(project, item.ref);
  const definitionId = entry && "definitionId" in entry ? entry.definitionId : undefined;
  const upright = entry && "upright" in entry && entry.upright;
  if (item.kind === "chip" && item.into) {
    const where = orientation(project.board, row, pins, definitionId);
    return {name: item.ref, what: `${what}${upright ? " upright on right-angle male headers" : ""}, into ${andList(item.into)}`, ...(where ? {where} : {})};
  }
  if (item.kind === "chip" && item.removable) {
    return {name: item.ref, what: `Plug ${what}${upright ? " upright" : ""} into its female headers`, where: orientation(project.board, row, pins, definitionId)};
  }
  if (item.kind === "chip") return {name: item.ref, what: `${row?.part ?? "Chip"}, into its socket`, where: "its notch to the socket's notch"};
  const where = orientation(project.board, row, pins, definitionId, item.stage === "offboard");
  const description = item.mounting === "bottom" ? `${what}, mounted on the solder side`
    : upright && item.mounting === "removable" ? `Female headers for ${what}. Fit right-angle male headers to the module`
    : upright && item.mounting === "headers" ? `${what}, upright on right-angle male headers`
    : upright && item.mounting === "wire-legs" ? `${what}, upright on wire legs bent at right angles`
    : item.mounting === "removable" ? `Female headers for ${what}. Fit male pins to the module`
    : item.mounting === "socket" ? `Socket for ${what} (${pins.length} pins)`
    : item.mounting === "direct" ? `${what}, solder directly`
    : item.mounting === "wire-legs" ? `${what}, on wire legs`
    : item.mounting === "headers" ? `${what}, on male headers` : what;
  return {name: item.ref, what: description, ...(where ? {where} : {})};
}

// Every item's words at once, keyed by item key, with a tip on each wire that goes in with a part.
export function describeBuildSteps(steps: BuildStep[], project: ProjectFile): Map<string, BuildItemText> {
  const rows = new Map(partList(project).map(row => [row.ref, row]));
  const netlist = steps.some(step => step.items.some(item => item.kind === "wire")) ? computeNets(project) : undefined;
  const items = steps.flatMap(step => step.items);
  const plugged = pluggedRefs(items);
  const lengths = netlist ? wireLengths(project) : [];
  const texts = new Map(items.map(item => [item.key, describeBuildItem(item, project, rows, netlist, plugged, lengths)]));
  for (const [key, tip] of wireTips(steps, project)) {
    const text = texts.get(key);
    if (text) text.tip = tip;
  }
  return texts;
}

// What to mind with a wire that meets a part, said on the wire, and on the part when the wire's end
// is in its hole first. A link on the component side sharing a hole with a pin goes through the hole
// with it, both soldered at once: in the same step, fitted together; in an earlier one, its end waits
// there unsoldered for the pin; in a later one, it's too late, as the hole is full of solder. A link a
// part sits over is laid before the part goes in, and too late after. A wire on the copper side (a
// solder path, a link there) is soldered onto the pin's joint, so after it.
function wireTips(steps: BuildStep[], project: ProjectFile): Map<string, string> {
  const stepOf = new Map<string, number>();
  const partStep = new Map<string, number>();
  steps.forEach((step, index) => {
    for (const item of step.items) {
      stepOf.set(item.key, index);
      if (item.kind === "part") partStep.set(item.ref, index);
    }
  });
  // A hole a part is plugged into is its female header's: the header's pin is soldered there. A
  // surface-mount part's pad is soldered onto the joint, whatever went through the hole first.
  const plugged = pluggedRefs(steps.flatMap(step => step.items));
  const parts = partPins(project);
  const access = topPinAccess(project, parts);
  const onCopper = new Set(parts.flatMap(part => part.side === "bottom" ? [part.ref] : []));
  const pinAt = new Map<string, NetPin>(boardPins(project).filter(pin => !plugged.has(pin.ref) && !onCopper.has(pin.ref)).map(pin => [holeKey(pin.at), pin]));
  const tips = new Map<string, string[]>();
  const add = (key: string, tip: string) => tips.set(key, [...(tips.get(key) ?? []), tip]);
  for (const step of steps) {
    for (const item of step.items) {
      if (item.kind !== "wire") continue;
      const wire = project.wires[item.index];
      const here = stepOf.get(item.key) as number;
      // A wire off the board is soldered onto the joint its end meets, once the board is done.
      const topLink = !isSolderPath(wire) && !isBottomWire(wire) && !runsOffBoard(wire, project);
      if (topLink) {
        const over = partsOver(wire, parts).filter(ref => partStep.has(ref));
        const now = over.filter(ref => partStep.get(ref) === here);
        const before = over.filter(ref => (partStep.get(ref) as number) < here);
        if (now.length) add(item.key, `lay it flat before ${andList(now)} ${now.length > 1 ? "go" : "goes"} in over it`);
        if (before.length) {
          const named = andList(before.map(ref => `${ref} (step ${(partStep.get(ref) as number) + 1})`));
          add(item.key, `it runs under ${named}: lay it before ${before.length > 1 ? "them" : before[0]} instead`);
        }
      }
      for (const at of topLink ? [wire.from, wire.to] : isSolderPath(wire) ? solderPathHoles(wire) : [wire.from, wire.to]) {
        const pin = pinAt.get(holeKey(at));
        const there = pin && partStep.get(pin.ref);
        if (!pin || there === undefined) continue;
        const hole = holeName(project.board, at);
        if (access.get(holeKey(at))?.bottomHeader && (topLink || isBottomWire(wire))) {
          const fix = stripsAt(project.board, at) ? "use a free hole on the same strip" : "bridge from a free adjacent hole";
          add(item.key, `${pinName(pin)} blocks ${hole} on both sides. Before building, ${fix}`);
          continue;
        }
        if (!topLink) {
          if (there > here) add(item.key, `solder it after ${pin.ref} (step ${there + 1}): ${pinName(pin)} goes in ${hole}`);
          continue;
        }
        if (!access.get(holeKey(at))?.thin) {
          const fix = stripsAt(project.board, at) ? "use a free hole on the same uncut strip"
            : "bridge from a free adjacent hole or run the jumper underneath";
          add(item.key, `${pinName(pin)} blocks ${hole}. Before building, ${fix}`);
          continue;
        }
        if (there === here) add(item.key, `check that its end fits through ${hole} with ${pinName(pin)} before soldering them together`);
        else if (there > here) {
          add(item.key, `leave its end in ${hole} unsoldered: ${pinName(pin)} goes in beside it in step ${there + 1}`);
          const part = steps[there].items.find(other => other.kind === "part" && other.ref === pin.ref);
          if (part) add(part.key, `${hole} already holds a link's end: push ${pinName(pin)} in beside it, then solder both`);
        } else add(item.key, `${hole} is ${pinName(pin)}'s, soldered in step ${there + 1}: fit this link with ${pin.ref} instead`);
      }
    }
  }
  return new Map([...tips].map(([key, list]) => [key, list.join("; ")]));
}

// --- Reading a build order from a file ---

const MAX_STEPS = 500;
const MAX_ITEMS = 5000;
const MAX_TITLE = 120;
const MAX_NOTE = 2000;
const MAX_ID = 100;

function shortText(value: unknown, max: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const text = value.trim();
  return text ? text.slice(0, max) : undefined;
}

// A file's build order, checked: steps without a list are dropped and entries that name nothing
// skipped, and positions must be on the board (`hole` gives them back, or undefined). Undefined when
// nothing usable is left.
export function readBuildPlan(raw: unknown, hole: (value: unknown) => GridPos | undefined): SavedBuildPlan | undefined {
  if (!raw || typeof raw !== "object" || !Array.isArray((raw as {steps?: unknown}).steps)) return undefined;
  let total = 0;
  const steps: SavedBuildStep[] = [];
  for (const value of (raw as {steps: unknown[]}).steps.slice(0, MAX_STEPS)) {
    if (!value || typeof value !== "object" || !Array.isArray((value as {items?: unknown}).items)) continue;
    const step = value as {title?: unknown; note?: unknown; items: unknown[]};
    const items: SavedBuildItem[] = [];
    for (const entry of step.items) {
      if (total >= MAX_ITEMS) break;
      const item = readBuildItem(entry, hole);
      if (item) {
        items.push(item);
        total++;
      }
    }
    const title = shortText(step.title, MAX_TITLE);
    const note = shortText(step.note, MAX_NOTE);
    steps.push({...(title ? {title} : {}), ...(note ? {note} : {}), items});
  }
  return steps.length ? {steps} : undefined;
}

function readBuildItem(value: unknown, hole: (value: unknown) => GridPos | undefined): SavedBuildItem | undefined {
  if (!value || typeof value !== "object") return undefined;
  const entry = value as Record<string, unknown>;
  const ref = shortText(entry.ref, MAX_ID);
  if (typeof entry.part === "string" || typeof entry.chip === "string") {
    const name = shortText(entry.part ?? entry.chip, MAX_ID);
    if (!name) return undefined;
    return typeof entry.part === "string" ? {part: name, ...(ref ? {ref} : {})} : {chip: name, ...(ref ? {ref} : {})};
  }
  if (Array.isArray(entry.wire) && entry.wire.length === 2) {
    const [from, to] = [hole(entry.wire[0]), hole(entry.wire[1])];
    return from && to ? {wire: [from, to]} : undefined;
  }
  if (entry.cut !== undefined) {
    const at = hole(entry.cut);
    return at ? {cut: at} : undefined;
  }
  return entry.test === true ? {test: true} : undefined;
}
