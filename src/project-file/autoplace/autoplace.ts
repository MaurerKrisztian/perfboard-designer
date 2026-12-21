import {fileVersionFor, type ProjectFile} from "../project-file";
import type {GridPos} from "../grid";
import type {PlacedEntry} from "../part-plans";
import {computeNets} from "../nets";
import {partPins} from "../pin-positions";
import {readMounting} from "../mounting";
import {checkBoard, type BoardProblem, type ProblemKind} from "../board-checks";
import {validateRequirements} from "../requirements";
import {ratsnest} from "../ratsnest";
import {autoroute, withAdditions} from "../autoroute/autoroute";
import {readAutorouteOptions, type AutorouteOptions} from "../autoroute/options";
import {readAutoplaceOptions, SPACING_GAPS, type AutoplaceOptions, type PlaceSpacing} from "./options";
import {preparePlacement, type PlaceModel} from "./place-model";
import {entryAt} from "./part-shapes";
import {Placer} from "./placer";
import {anneal, construct, placeLeftovers, polish, recentre, repairRoute} from "./search";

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

export interface AutoplaceRequest {
  // The required parts to place, by identity; absent: every part still to place.
  ids?: readonly string[];
  // The autorouter's settings, which it judges layouts by (and, on a stripboard, whether strips may
  // be cut).
  route?: Partial<AutorouteOptions>;
  // The clock, in ms (Date.now when absent).
  now?: () => number;
  // How far it's got, from 0 to 1.
  onProgress?: (done: number) => void;
  // For its random choices: the same seed lays the same board out the same way.
  seed?: number;
}

export type UnplacedReason =
  // No room for it on the board.
  | "no-room"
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
  routed?: AutoplaceStats["routed"];
  failedNets: Set<string>;
  missing: number;
  rank: number[];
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
  const model = preparePlacement(project, {cuts: routeOptions.cuts}, request.ids);
  const judge = settings.spacing === "auto" && model.parts.length > 0 && !!project.requirements?.nets.length;
  const known = new Set(checkBoard(project).map(problem => JSON.stringify(problem)));
  const thorough = settings.effort === "thorough";
  const run = (long: boolean, start: number, share: number) => search(
    project, model, settings, known, judge ? routeOptions : undefined, request.seed ?? 1, long,
    fraction => request.onProgress?.(start + share * fraction),
  );
  let {best, tries} = run(thorough, 0, thorough ? 0.8 : 0.99);
  // A longer cooling schedule can settle in a different layout. If it left parts or
  // connections out, give the shorter schedule the same seed and keep the better result.
  if (thorough && (best.unplaced.length || best.failedNets.size || (judge && !best.routed))) {
    const quick = run(false, 0.8, 0.19);
    tries += quick.tries;
    if (better(quick.best, best)) best = quick.best;
  }

  const {parts, cuts, unplaced, routed} = best;
  for (const {id, ref} of model.unknown) unplaced.push({id, ref, reason: "unknown"});
  const lines = ratsnest(withParts(project, parts, cuts));
  request.onProgress?.(1);
  return {
    parts,
    cuts,
    unplaced,
    stats: {
      placed: parts.length,
      toPlace: model.parts.length + model.unknown.length,
      ratsnest: Math.round(lines.reduce((sum, line) => sum + Math.hypot(line.to.at[0] - line.from.at[0], line.to.at[1] - line.from.at[1]), 0)),
      cuts: cuts.length,
      spacing: best.spacing,
      ...(routed ? {routed} : {}),
      ms: Math.round(now() - started),
      tries,
    },
  };
}

function search(
  project: ProjectFile, model: PlaceModel, settings: AutoplaceOptions, known: Set<string>,
  route: AutorouteOptions | undefined, seed: number, thorough: boolean, progress: (fraction: number) => void,
): {best: Layout; tries: number} {
  const spacings: Layout["spacing"][] = settings.spacing === "auto" ? ["roomy", "normal", "compact"] : [settings.spacing];
  const seeds = thorough && spacings.length === 1 ? 3 : 1;
  const attempts = seeds * spacings.length;
  const random = seededRandom(seed);
  // Large supply nets are expensive to evaluate (quadratic tree construction).
  const fanout = Math.max(1, ...model.nets.map(net => net.fixed.length + net.pins.length));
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
      const layout = checkLayout(project, placer, spacing, settings.icMounting, known, route);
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
      const candidate = checkLayout(project, current.placer, current.spacing, settings.icMounting, known, route);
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
function checkLayout(project: ProjectFile, placer: Placer, spacing: Layout["spacing"], icMounting: AutoplaceOptions["icMounting"],
  known: Set<string>, route?: AutorouteOptions): Layout {
  const model = placer.model;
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
  const layout: Layout = {spacing, placer, parts: [...entries.values()], cuts, unplaced, rank, failedNets: new Set(), missing: 0};
  if (route && entries.size) {
    // A single fast pass has bounded rounds. Give every candidate the same work regardless of CPU speed.
    const result = autoroute(placed, {...route, effort: "fast"}, {now: () => 0});
    const {connections, made, length, bends, crossings, wires} = result.stats;
    const wired = withAdditions(placed, result.wires, result.cuts);
    const faults = faultyParts(known, wired, model, entries);
    for (const net of result.nets) {
      layout.missing += net.missing;
      if (net.missing) layout.failedNets.add(net.id);
    }
    if (!faults.size && layout.missing === connections - made) layout.routed = {connections, made};
    rank.push(faults.size, layout.missing, crossings, cuts.length + result.cuts.length, bends, length, wires, areaOf(placed));
  } else {
    // With no routing comparison, prefer room where possible, then the cheaper seed.
    rank.push(["roomy", "normal", "compact"].indexOf(spacing), placer.total);
  }
  return layout;
}

// The project with the parts and cuts added, saying the version that holds them.
export function withParts(project: ProjectFile, parts: PlacedEntry[], cuts: GridPos[] = []): ProjectFile {
  const next: ProjectFile = {
    ...project,
    board: project.board.type === "stripboard" && cuts.length ? {...project.board, cuts: [...project.board.cuts, ...cuts]} : project.board,
    placedIcs: [...project.placedIcs, ...parts.flatMap(part => part.kind === "ic" ? [part.entry] : [])],
    placedStandardComponents: [...project.placedStandardComponents, ...parts.flatMap(part => part.kind === "standard-component" ? [part.entry] : [])],
    placedAdvancedComponents: [...project.placedAdvancedComponents, ...parts.flatMap(part => part.kind === "advanced-component" ? [part.entry] : [])],
  };
  return {...next, version: fileVersionFor(next)};
}

// The project with an auto-placer's result on it.
export function withPlacement(project: ProjectFile, result: Pick<AutoplaceResult, "parts" | "cuts">): ProjectFile {
  return withParts(project, result.parts, result.cuts);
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
