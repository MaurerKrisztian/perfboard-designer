import type {ProjectFile, SavedBreadboard} from "../project-file";
import type {GridPos} from "../grid";
import type {PlacedEntry} from "../part-plans";
import {computeNets} from "../nets";
import {partPins} from "../pin-positions";
import {readMounting} from "../mounting";
import {checkBoard, type BoardProblem, type ProblemKind} from "../board-checks";
import {partsToPlace, placedIds, validateRequirements, type RequiredComponent} from "../requirements";
import {ratsnest} from "../ratsnest";
import {boardsIn, breadboardCount, sameBreadboards} from "../breadboard";
import {breadboardsToTry} from "../breadboard-modules";
import {onBreadboards} from "../breadboard-size";
import {autoroute, withAdditions} from "../autoroute/autoroute";
import {readAutorouteOptions, type AutorouteOptions} from "../autoroute/options";
import {readAutoplaceOptions, SPACING_GAPS, type AutoplaceOptions, type PlaceSpacing} from "./options";
import {preparePlacement, type PlaceModel} from "./place-model";
import {entryAt} from "./part-shapes";
import {withParts} from "./placement";
import {Placer} from "./placer";
import {anneal, construct, placeLeftovers, polish, recentre, repairRoute} from "./search";

export {withParts, withPlacement} from "./placement";

// The auto-placer: puts a board's parts still to place (the required parts with something to place,
// requirements.ts's partsToPlace(): an imported netlist's, a schematic's symbols') on it for you, each
// near what it's to be wired to, connectors at the edges facing out, decoupling capacitors beside
// their chips, laid out so the autorouter can wire it. Pure, from a project file alone, like the
// autorouter: the editor runs it in a worker and adds what it returns as one undoable step, and the
// MCP server's autoplace tool calls the same code.
//
// It never moves or changes what's on the board: it only adds parts (and, on a stripboard, the cuts
// that keep their nets apart where they share a strip), each where it fits as the board's own checks
// see it. With spacing "auto" it lays the board out several ways, from roomy to compact, has the
// autorouter (autoroute/) try each, and keeps the one it wires best. What it places is checked again
// by the board's own nets and checks (computeNets(), checkBoard()) and the required connections
// (validateRequirements()) before it's returned: a part that would bring a problem is left to place
// by hand rather than placed wrong.
//
// On breadboards it may ask for more of them (addBreadboards): it finds the fewest with room for
// every part, by quick looks, and takes another only where that places or wires more, or saves
// plugging wires in under parts (a wide dev board covers the holes beside its pins on one breadboard,
// and none across two).

export interface AutoplaceRequest {
  // The required parts to place, by identity; absent: every part still to place.
  ids?: readonly string[];
  // Soldered panels or breadboards: which one some of them are to go on, by identity, as its letter (a dev board across two
  // is on either). One there isn't yet is added with the others (addBreadboards), or else they find no
  // room.
  boards?: Readonly<Record<string, string>>;
  // The autorouter's settings, which it judges layouts by (and, on a stripboard, whether strips may
  // be cut).
  route?: Partial<AutorouteOptions>;
  // The clock, in ms (Date.now when absent).
  now?: () => number;
  // How far it's got, from 0 to 1, and how many breadboards it's trying when that's more than there are.
  onProgress?: (done: number, breadboards?: number) => void;
  // For its random choices: the same seed lays the same board out the same way.
  seed?: number;
}

export type UnplacedReason =
  // No room for it on the board.
  | "no-room"
  // No breadboard takes it, even a bare one: whichever way it lies, two of its pins that aren't one net
  // share a strip, or one has no hole.
  | "wont-plug-in"
  // Nothing to place for it, or a part this catalog doesn't know.
  | "unknown"
  // Where it fitted, it would have brought a problem the board's checks find.
  | "checks";

export interface AutoplaceStats {
  placed: number;
  // Parts there were to place.
  toPlace: number;
  // The ratsnest's length once they're placed, in holes: the straight lines still to wire.
  ratsnest: number;
  // Strip cuts added.
  cuts: number;
  // The room it left between parts.
  spacing: Exclude<PlaceSpacing, "auto">;
  // How the autorouter did on it, where it was asked to judge: connections it would make of those
  // asked for.
  routed?: {connections: number; made: number};
  ms: number;
  // Layouts it tried.
  tries: number;
}

export interface AutoplaceResult {
  // The parts to add, each with its ref and identity (its required part's).
  parts: PlacedEntry[];
  // On a stripboard, the cuts that keep their nets apart.
  cuts: GridPos[];
  // The breadboards they go on, where that's more than there are, or as many further apart
  // (withPlacement() puts them there first).
  board?: SavedBreadboard;
  unplaced: {id: string; ref: string; reason: UnplacedReason}[];
  stats: AutoplaceStats;
}

// Problems a placed part must never bring: it would be wrong, or untidy, where it is.
const PLACING_FAULTS = new Set<ProblemKind>([
  "custom-without-spec", "unknown-part", "across-edge", "pin-off-board", "leads-in-one-hole", "smd-span", "smd-no-pads",
  "hole-shared", "parts-overlap", "smd-pad-shared", "wire-end-on-pin", "pin-in-cut", "pin-no-hole", "hole-crowded",
  "wire-over-pin", "wire-under-ic", "part-shorted", "rails-shorted", "strip-joins-pins",
]);

function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Layout {
  spacing: Exclude<PlaceSpacing, "auto">;
  placer: Placer;
  parts: PlacedEntry[];
  cuts: GridPos[];
  unplaced: AutoplaceResult["unplaced"];
  // Parts placed off the board, for want of room on it.
  offBoard: number;
  routed?: AutoplaceStats["routed"];
  failedNets: Set<string>;
  missing: number;
  // Wires the autorouter could only plug in under a part.
  hidden: number;
  rank: number[];
}

// A board to lay the parts out on, as the placer sees it: the project's, or one with more breadboards.
interface Bench {
  project: ProjectFile;
  model: PlaceModel;
  // The problems it has already.
  known: Set<string>;
  // The settings of the autorouter that judges its layouts; absent: none does.
  route?: AutorouteOptions;
}

// Priorities are strict: no amount of shorter wiring pays for a missing part or connection.
function better(layout: Layout, best: Layout): boolean {
  for (let i = 0; i < layout.rank.length; i++) {
    if (layout.rank[i] !== best.rank[i]) return layout.rank[i] < best.rank[i];
  }
  return false;
}

export function autoplace(project: ProjectFile, options: Partial<AutoplaceOptions> = {}, request: AutoplaceRequest = {}): AutoplaceResult {
  const settings = readAutoplaceOptions(options);
  const routeOptions = readAutorouteOptions(request.route ?? {}, project.board.type);
  const now = request.now ?? (() => Date.now());
  const started = now();
  const thorough = settings.effort === "thorough";
  // Parts no breadboard takes are left out from the start, not to add more for them in vain.
  const asked = partsToPlace(project.requirements, placedIds(project)).filter(({id}) => !request.ids || request.ids.includes(id));
  const wontPlugIn = project.board.type === "breadboard" ? asked.filter(part => part.part?.kind === "advanced-component" && !plugsIn(project, part, settings)) : [];
  const ids = wontPlugIn.length ? asked.filter(part => !wontPlugIn.includes(part)).map(({id}) => id) : request.ids;
  // The breadboards parts are to go on must all be there.
  const letters = [...new Set(Object.values(request.boards ?? {}))];
  const breadboards = settings.addBreadboards
    ? breadboardsToTry(project).filter(({arrangement}) => letters.every(letter => boardsIn(arrangement).some(board => board.letter === letter)))
      .map(setup => onBreadboards(project, setup))
    : [];
  let tries = 0;
  const layOut = (on: Bench, long: boolean, start: number, share: number): Layout => {
    const more = countOf(on.project) > countOf(project) ? countOf(on.project) : undefined;
    const found = search(on, settings, request.seed ?? 1, long, fraction => request.onProgress?.(start + share * fraction, more));
    tries += found.tries;
    return found.best;
  };
  const prepare = (on: ProjectFile): Bench => {
    const model = preparePlacement(on, {cuts: routeOptions.cuts}, ids, request.boards);
    // On breadboards whatever the spacing, to see whether they're enough.
    const judge = (settings.spacing === "auto" || breadboards.length > 0) && model.parts.length > 0 && !!on.requirements?.nets.length;
    return {project: on, model, known: new Set(checkBoard(on).map(problem => JSON.stringify(problem))), ...(judge ? {route: routeOptions} : {})};
  };

  let bench: Bench;
  let best: Layout;
  if (breadboards.length > 1) {
    ({bench, best} = onEnoughBreadboards(breadboards, prepare, layOut, settings, now));
  } else {
    bench = prepare(breadboards[0] ?? project);
    best = layOut(bench, thorough, 0, thorough ? 0.8 : 0.99);
    // A longer cooling schedule can settle in a different layout. If it left parts or
    // connections out, give the shorter schedule the same seed and keep the better result.
    if (thorough && (best.unplaced.length || best.failedNets.size || (bench.route && !best.routed))) {
      const quick = layOut(bench, false, 0.8, 0.19);
      if (better(quick, best)) best = quick;
    }
  }

  const {parts, cuts, unplaced, routed} = best;
  const {model} = bench;
  const {board} = bench.project;
  for (const {id, ref} of model.unknown) unplaced.push({id, ref, reason: "unknown"});
  for (const {id, ref} of wontPlugIn) unplaced.push({id, ref, reason: "wont-plug-in"});
  const lines = ratsnest(withParts(bench.project, parts, cuts));
  request.onProgress?.(1);
  return {
    parts,
    cuts,
    ...(parts.length && board.type === "breadboard" && project.board.type === "breadboard" && !sameBreadboards(board, project.board) ? {board} : {}),
    unplaced,
    stats: {
      placed: parts.length,
      toPlace: model.parts.length + model.unknown.length + wontPlugIn.length,
      ratsnest: Math.round(lines.reduce((sum, line) => sum + Math.hypot(line.to.at[0] - line.from.at[0], line.to.at[1] - line.from.at[1]), 0)),
      cuts: cuts.length,
      spacing: best.spacing,
      ...(routed ? {routed} : {}),
      ms: Math.round(now() - started),
      tries,
    },
  };
}

const countOf = ({board}: ProjectFile) => board.type === "breadboard" ? breadboardCount(board) : 1;

// What a layout leaves to want another breadboard for: parts with no place on the board, connections
// the autorouter doesn't make, and wires it can only plug in under a part. For those alone, another
// one has to do away with most of them.
const partsOut = (layout: Layout) => layout.unplaced.length + layout.offBoard;
const isComplete = (layout: Layout) => !partsOut(layout) && !layout.missing && !layout.hidden;
function leavesLess(layout: Layout, than: Layout): boolean {
  const parts = partsOut(layout) - partsOut(than), wires = layout.missing - than.missing;
  return parts < 0 || (!parts && (wires < 0 || (!wires && layout.hidden * 3 <= than.hidden && than.hidden > 0)));
}

// A layout this close to complete by the quick look may be made so by the longer one, on the same
// breadboards.
const NEARLY = 2;

// The parts laid out on the first of the `boards` (breadboardsToTry(): more and more breadboards) that
// hold them all, wired, or that leave the least out: quick looks to find which, then, if there's time to
// be thorough, a longer one there.
function onEnoughBreadboards(
  boards: ProjectFile[], prepare: (on: ProjectFile) => Bench, layOut: (on: Bench, long: boolean, start: number, share: number) => Layout,
  settings: AutoplaceOptions, now: () => number,
): {bench: Bench; best: Layout} {
  const thorough = settings.effort === "thorough";
  // How far it's got: each look takes its share of what's left.
  let done = 0;
  const look = (on: Bench, long: boolean): Layout => {
    const share = (0.99 - done) * (long ? 0.95 : thorough ? 0.25 : 0.7);
    const layout = layOut(on, long, done, share);
    done += share;
    if (thorough && layout.missing) rewire(on, layout, now);
    return layout;
  };

  let bench = prepare(boards[0]);
  let left = partsLeft(bench.model, settings);
  let at = 0;
  for (let i = 1; left > 0 && i < boards.length; i++) {
    const next = prepare(boards[i]);
    const count = partsLeft(next.model, settings);
    if (count >= left) continue;
    left = count;
    at = i;
    bench = next;
  }
  let best = look(bench, false);
  let fewer: Bench | undefined;
  for (let i = at + 1; i < boards.length && !isComplete(best); i++) {
    const next = prepare(boards[i]);
    const layout = look(next, false);
    if (!leavesLess(layout, best)) {
      // Another breadboard didn't help, so neither would more; moving one says nothing of that.
      if (countOf(boards[i]) > countOf(bench.project)) break;
      continue;
    }
    fewer = !partsOut(best) && best.missing + best.hidden <= NEARLY ? bench : undefined;
    bench = next;
    best = layout;
  }
  if (!thorough) return {bench, best};
  if (fewer) {
    const layout = look(fewer, true);
    if (isComplete(layout)) return {bench: fewer, best: layout};
  }
  const longer = look(bench, true);
  return {bench, best: better(longer, best) ? longer : best};
}

// Whether breadboards can take the required part `part` at all: whether it finds a place alone on bare ones
// of the biggest size.
function plugsIn(project: ProjectFile, part: RequiredComponent, settings: AutoplaceOptions): boolean {
  const bare = onBreadboards({
    ...project, wires: [], placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: [],
    ...(project.requirements ? {requirements: {...project.requirements, components: [part]}} : {}),
  }, {size: "full"});
  return breadboardsToTry(bare).some(setup => {
    const model = preparePlacement(onBreadboards(bare, setup), {cuts: false});
    // One the catalog doesn't know is reported as that.
    return !model.parts.length || partsLeft(model, settings) === 0;
  });
}

// How many of the parts to place find no room on the board, placed as close together as the spacing
// asked for allows, in the first places found.
function partsLeft(model: PlaceModel, settings: AutoplaceOptions): number {
  const gaps = SPACING_GAPS[settings.spacing === "auto" ? "compact" : settings.spacing];
  const placer = new Placer(model, {
    chipGap: gaps.chips, otherGap: gaps.others, connectorsAtEdges: settings.connectorsAtEdges,
    decouplingNearChips: settings.decouplingNearChips, preferDipClearance: false,
  });
  const unplaced = construct(placer);
  if (unplaced.length) placeLeftovers(placer, unplaced);
  return model.parts.filter((_, p) => placer.shape[p] < 0 || placer.isOffBoard(p)).length;
}

// Layouts are judged by the autorouter at its quickest: what it leaves out, a longer look may make.
function rewire({project, route}: Bench, layout: Layout, now: () => number) {
  if (!route || !layout.routed) return;
  const {connections, made, hidden} = autoroute(withParts(project, layout.parts, layout.cuts), {...route, effort: "thorough"}, {now}).stats;
  if (connections - made >= layout.missing) return;
  layout.missing = connections - made;
  layout.hidden = hidden;
  layout.routed = {connections, made};
}

function search(
  bench: Bench, settings: AutoplaceOptions, seed: number, thorough: boolean, progress: (fraction: number) => void,
): {best: Layout; tries: number} {
  const {model, route} = bench;
  const spacings: Layout["spacing"][] = settings.spacing === "auto" ? ["roomy", "normal", "compact"] : [settings.spacing];
  const seeds = thorough && spacings.length === 1 ? 3 : 1;
  const attempts = seeds * spacings.length;
  const random = seededRandom(seed);
  // Large nets are expensive to evaluate (quadratic tree construction), but for the supply along a
  // breadboard's rails.
  const railed = (net: PlaceModel["nets"][number]) => model.rails.length > 0 && !!net.supply && net.supply !== "negative";
  const fanout = Math.max(1, ...model.nets.filter(net => !railed(net)).map(net => net.fixed.length + net.pins.length));
  const work = Math.max(1, (fanout / 12) ** 2, model.parts.length / 50);
  const steps = Math.ceil((thorough ? 900_000 : 262_500) * Math.min(1, model.parts.length / 10) / attempts / work);
  let tries = 0;
  let best: Layout | undefined;
  for (const spacing of spacings) {
    const gaps = SPACING_GAPS[spacing];
    for (let attempt = 0; attempt < seeds; attempt++) {
      const placer = new Placer(model, {
        chipGap: gaps.chips, otherGap: gaps.others, connectorsAtEdges: settings.connectorsAtEdges,
        decouplingNearChips: settings.decouplingNearChips,
        preferDipClearance: model.type === "perfboard" && !!route && route.wires !== "solder" && !route.bottomJumpers,
      });
      const unplaced = construct(placer);
      anneal(placer, steps, random, fraction => progress((tries + fraction * 0.8) / attempts * 0.95));
      polish(placer);
      recentre(placer);
      if (unplaced.length) placeLeftovers(placer, unplaced);
      const layout = checkLayout(bench, placer, spacing, settings.icMounting);
      if (!best || better(layout, best)) best = layout;
      tries++;
      progress(tries / attempts * 0.95);
    }
  }

  // Bounded retries around unrouted pins. The checked entries of the original layout
  // stay intact if the new placement or its wiring is worse.
  if (!best) throw new Error("No spacing tried");
  const limit = Math.max(1, Math.floor((thorough ? 16 : 8) / Math.max(1, model.n / 400, model.nets.length / 10)));
  let retries = limit;
  while (retries > 0 && best.failedNets.size && !best.unplaced.length) {
    const current: Layout = best;
    if (model.parts.some((_, p) => current.placer.isOffBoard(p))) break;
    repairRoute(current.placer, current.failedNets, retries, () => {
      retries--;
      tries++;
      progress(0.95 + 0.05 * (limit - retries) / limit);
      const candidate = checkLayout(bench, current.placer, current.spacing, settings.icMounting);
      // A retry must make a new connection. Cosmetic improvements can exhaust the retries
      // before reaching another pin of the failed net.
      if (candidate.missing >= current.missing || !better(candidate, current)) return false;
      best = candidate;
      return true;
    });
    if (best === current) break;
  }
  return {best, tries};
}

// Validate each candidate before ranking it. Every failed round removes at least one part.
// Rebuild cuts after each removal, so the router judges exactly what the caller will receive.
function checkLayout({project, model, known, route}: Bench, placer: Placer, spacing: Layout["spacing"], icMounting: AutoplaceOptions["icMounting"]): Layout {
  const entries = new Map<number, PlacedEntry>();
  const unplaced: AutoplaceResult["unplaced"] = [];
  model.parts.forEach((part, p) => {
    if (placer.shape[p] < 0) {
      unplaced.push({id: part.id, ref: part.ref, reason: "no-room"});
      return;
    }
    const placed = entryAt(part.info.shapes[placer.shape[p]], [placer.col[p], placer.row[p]]);
    placed.entry.ref = part.ref;
    placed.entry.instanceId = part.id;
    // Trial routes need the same pin access as the final board. Omit the default socket.
    if (placed.kind === "ic" && model.type !== "breadboard" && !placer.isOffBoard(p)) {
      const mounting = readMounting(placed.entry, icMounting);
      if (mounting === "direct") placed.entry.mounting = mounting;
    }
    entries.set(p, placed);
  });
  let cuts = cutsFor(placer);
  let placed = withParts(project, [...entries.values()], cuts);
  while (entries.size) {
    const bad = faultyParts(known, placed, model, entries);
    if (!bad.size) break;
    for (const p of bad) {
      entries.delete(p);
      placer.lift(p);
      const {id, ref} = model.parts[p];
      unplaced.push({id, ref, reason: "checks"});
    }
    cuts = cutsFor(placer);
    placed = withParts(project, [...entries.values()], cuts);
  }
  const offBoard = [...entries.keys()].filter(p => placer.isOffBoard(p)).length;
  const rank = [unplaced.length, offBoard];
  const layout: Layout = {spacing, placer, parts: [...entries.values()], cuts, unplaced, offBoard, rank, failedNets: new Set(), missing: 0, hidden: 0};
  if (route && entries.size) {
    // A single fast pass has bounded rounds. Give every candidate the same work regardless of CPU speed.
    const result = autoroute(placed, {...route, effort: "fast"}, {now: () => 0});
    const {connections, made, hidden, length, bends, crossings, wires} = result.stats;
    layout.hidden = hidden;
    const wired = withAdditions(placed, result.wires, result.cuts);
    const faults = faultyParts(known, wired, model, entries);
    for (const net of result.nets) {
      layout.missing += net.missing;
      if (net.missing) layout.failedNets.add(net.id);
    }
    if (!faults.size && layout.missing === connections - made) layout.routed = {connections, made};
    rank.push(faults.size, layout.missing, hidden, crossings, cuts.length + result.cuts.length, bends, length, wires, areaOf(placed));
  } else {
    // With no routing comparison, prefer room where possible, then the cheaper seed.
    rank.push(["roomy", "normal", "compact"].indexOf(spacing), placer.total);
  }
  return layout;
}

// On a stripboard, a cut between each two things of different owners on one run of strip, where at
// least one is a part placed now: in a hole under a body if there's one (a chip's middle), else the
// middle of the free holes between them, as the autorouter cuts.
function cutsFor(placer: Placer): GridPos[] {
  const model = placer.model;
  if (!model.cuttable) return [];
  const cols = model.cols;
  const cuts: GridPos[] = [];
  for (const run of model.groupHoles) {
    let last = -1;
    run.forEach((h, i) => {
      const owner = placer.occupant(h);
      if (owner < 0) return;
      if (last >= 0 && i > last + 1 && placer.occupant(run[last]) !== owner
        && (placer.ownerAt[h] >= 0 || placer.ownerAt[run[last]] >= 0)) {
        const free = run.slice(last + 1, i);
        const under = free.filter(f => placer.topUse[f] || placer.bottomUse[f] || model.blockedTop[f]);
        const pick = under.length ? under : free;
        const hole = pick[Math.floor((pick.length - 1) / 2)];
        cuts.push([hole % cols, Math.floor(hole / cols)]);
      }
      last = i;
    });
  }
  return cuts;
}

// The parts placed (by their index in the model) that bring a problem the board didn't have: a fault
// the board's checks find, or a connection the requirements don't make.
function faultyParts(known: Set<string>, after: ProjectFile, model: PlaceModel, entries: Map<number, PlacedEntry>): Set<number> {
  const byRef = new Map([...entries].map(([p, placed]) => [placed.entry.ref, p]));
  const bad = new Set<number>();
  // What the requirements ask for, however it looks: a strip joining a chip's own pins of one net
  // (a note on a stripboard, often meant), or a two-lead part whose leads are both on one net.
  const asked = (problem: BoardProblem) => {
    if (problem.kind === "strip-joins-pins") return problem.level === "note";
    if (problem.kind !== "part-shorted") return false;
    const p = byRef.get(problem.ref);
    return p !== undefined && new Set(model.parts[p].owner.values()).size === 1;
  };
  const nets = computeNets(after);
  for (const problem of checkBoard(after, nets)) {
    if (!PLACING_FAULTS.has(problem.kind) || known.has(JSON.stringify(problem)) || asked(problem)) continue;
    for (const ref of problemRefs(problem)) {
      const p = byRef.get(ref);
      if (p !== undefined) bad.add(p);
    }
  }
  if (after.requirements) {
    const byId = new Map([...entries].map(([p, placed]) => [placed.entry.instanceId as string, p]));
    const checked = validateRequirements({...after, requirements: {...after.requirements, validate: true}}, nets.nets);
    for (const issue of checked.issues) {
      if (issue.kind !== "unexpected-connection") continue;
      for (const pin of issue.pins) {
        const p = byId.get(pin.componentId);
        if (p !== undefined) bad.add(p);
      }
    }
  }
  return bad;
}

// The parts a problem is about, by ref.
function problemRefs(problem: BoardProblem): string[] {
  switch (problem.kind) {
    case "parts-overlap":
    case "smd-pad-shared":
    case "hole-crowded":
      return problem.refs;
    case "hole-shared":
      return problem.users.map(user => user.ref);
    case "wire-over-pin":
      return problem.pins.map(pin => pin.ref);
    case "rails-shorted":
      return problem.net.pins.map(pin => pin.ref);
    case "backwards":
      return [problem.warning.ref];
    case "custom-without-spec":
    case "unknown-part":
    case "across-edge":
    case "pin-off-board":
    case "leads-in-one-hole":
    case "smd-span":
    case "smd-no-pads":
    case "wire-end-on-pin":
    case "wire-under-ic":
    case "pin-in-cut":
    case "pin-no-hole":
    case "strip-joins-pins":
    case "part-shorted":
    case "loose-pins":
      return [problem.ref];
    default:
      return [];
  }
}

// The area the board's parts take, in holes: the box round all their pins.
function areaOf(project: ProjectFile): number {
  const pins = partPins(project).flatMap(part => part.pins.map(pin => pin.at));
  if (!pins.length) return 0;
  const xs = pins.map(p => p[0]), ys = pins.map(p => p[1]);
  return (Math.max(...xs) - Math.min(...xs) + 1) * (Math.max(...ys) - Math.min(...ys) + 1);
}
