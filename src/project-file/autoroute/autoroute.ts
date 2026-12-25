import {singleContact} from "../breadboard";
import {partPins} from "../pin-positions";
import {GridPos} from "../grid";
import {fileVersionFor, ProjectFile, SavedWire} from "../project-file";
import {computeNets, Net, Netlist} from "../nets";
import {checkBoard, problemPlaces, ProblemKind} from "../board-checks";
import {supplyRails} from "../rails";
import {wireLegs} from "../wire-path";
import {AutorouteOptions, readAutorouteOptions, routeCosts} from "./options";
import {prepareRoute, RouteModel, RouteNet, TOP} from "./route-model";
import {TOP_END, PASS_TOP, Router} from "./router";
import {chainCost, chainsOf, leadsFor, planCuts, posOf, wireOf, WireStyle} from "./assemble";

// The autorouter: wires a board's required connections (its requirements' nets, requirements.ts)
// for it, as the jumpers, solder paths, strip cuts and leads it takes, laid out as neatly as it can
// by the options asked for (options.ts). Pure, from a project file alone: the editor runs it in a
// worker and adds what it returns as one undoable step; any other program can call it too.
//
// It never changes what's on the board: it only adds wires (and, on a stripboard, cuts), never joins
// a net to anything the requirements don't put on it (another net, a pin no net names, a pin
// required unused), never passes a wire over a hole holding a pin or a wire's end, nor ends one
// where another passes over. What it lays is checked again by the board's own nets and checks
// (computeNets(), checkBoard()) before it's returned, and a net whose wires would fail them is left
// unrouted rather than wired wrong.

export interface AutorouteRequest {
  // The required nets to route, by id; absent: all of them.
  nets?: readonly string[];
  // The clock, in ms (Date.now when absent).
  now?: () => number;
  // How far it's got, from 0 to 1, after each try.
  onProgress?: (done: number) => void;
  // For the tries after the first, which take the nets in a shuffled order.
  seed?: number;
}

export type NetRouteStatus =
  // Wired by the wires added, or already wired before.
  | "routed" | "already"
  // Some of its connections made, or none.
  | "partial" | "failed"
  // Not tried.
  | "skipped";

export type NetRouteReason =
  // The board's wiring already joins it to another net, or its strips do (and can't be cut apart).
  | "shorted" | "strip"
  // Fewer than two of its pins are on the board.
  | "pins"
  // A pin of it is in a cut hole.
  | "cut"
  // No way through with the options asked for.
  | "no-room"
  // The wires found failed the board's own checks, so they were left out.
  | "checks";

export interface NetRouteReport {
  id: string;
  name?: string;
  status: NetRouteStatus;
  // Connections it still lacks: one less than the groups its pins are in.
  missing: number;
  // Wires added for it (leads included).
  wires: number;
  reason?: NetRouteReason;
}

export interface AutorouteStats {
  wires: number;
  jumpers: number;
  solderPaths: number;
  leads: number;
  cuts: number;
  bends: number;
  crossings: number;
  // Breadboard: wires with an end in a hole a part stands over, so they go in before it.
  hidden: number;
  // Total length of the wires added, in holes.
  length: number;
  // Connections asked for, and how many it made.
  connections: number;
  made: number;
  ms: number;
  tries: number;
}

export interface AutorouteResult {
  wires: SavedWire[];
  cuts: GridPos[];
  nets: NetRouteReport[];
  // The parts standing over its `hidden` wires' ends, by ref.
  over: string[];
  stats: AutorouteStats;
}

// Colours by net: the supply red, ground black, a negative supply blue, the rest in turn.
const RAIL_COLORS = {positive: "#ef4444", ground: "#1e293b", negative: "#3b82f6"};
const SIGNAL_COLORS = ["#10b981", "#eab308", "#3b82f6", "#f97316", "#a855f7", "#ffffff"];

// Problems the router's own wires must never have: a wire would be wrong or untidy where it is.
const ROUTING_FAULTS = new Set<ProblemKind>([
  "zero-length-wire", "duplicate-wire", "wire-end-loose", "wire-end-in-cut", "socket-taken", "pin-plugged-twice",
  "wire-over-pin", "wire-under-ic", "wire-over-wire-end", "stray-wires", "wire-end-no-hole", "hole-crowded",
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

export function autoroute(project: ProjectFile, options: Partial<AutorouteOptions> = {}, request: AutorouteRequest = {}): AutorouteResult {
  const settings = readAutorouteOptions(options, project.board.type);
  const now = request.now ?? (() => Date.now());
  const started = now();
  const model = prepareRoute(project, settings, request.nets);
  const costs = routeCosts(settings, project.board.type);
  const router = new Router(model, costs, {diagonals: settings.diagonals});
  const routable = model.nets.filter(net => !net.blocked && net.islands.filter(island => island.holes.length).length > 1);

  const thorough = settings.effort === "thorough";
  const budget = thorough ? 3000 : 600;
  const deadline = started + budget;
  const tries = thorough ? 10 : 1;
  const rounds = thorough ? 16 : 10;
  const random = seededRandom(request.seed ?? 1);

  // Short nets first: they have the fewest ways to go.
  const span = (net: RouteNet) => {
    const holes = net.islands.flatMap(island => island.holes);
    const xs = holes.map(h => h % model.cols), ys = holes.map(h => Math.floor(h / model.cols));
    return Math.max(...xs) - Math.min(...xs) + Math.max(...ys) - Math.min(...ys);
  };
  const order = [...routable].sort((a, b) => span(a) - span(b) || a.pins.length - b.pins.length);

  // One try, in this order. False when it ran out of time before it finished (only a later try may).
  const attempt = (nets: RouteNet[], mustFinish: boolean): boolean => {
    const late = () => now() > (mustFinish ? started + budget * 4 : deadline);
    router.routes.forEach((_, net) => router.ripUp(net));
    router.holeHistory.fill(0);
    router.edgeHistory.fill(0);
    router.hard = false;
    router.present = 0.5;
    for (let round = 0; round < rounds; round++) {
      for (const net of nets) {
        router.ripUp(net.owner);
        router.routeNet(net);
      }
      if (!router.conflicts(true).size) break;
      router.present *= 1.7;
      if (late()) {
        if (!mustFinish) return false;
        break;
      }
    }
    // Whatever still fights is rerouted strictly around the rest.
    router.hard = true;
    let fights = router.conflicts(false);
    for (const net of [...nets].sort((a, b) => (fights.get(b.owner) ?? 0) - (fights.get(a.owner) ?? 0))) {
      if (!fights.has(net.owner)) continue;
      router.ripUp(net.owner);
      router.routeNet(net);
      fights = router.conflicts(false);
    }
    if (!mustFinish && late()) return false;
    // Each net again, around the others as they ended up: kept when it's no worse.
    for (let pass = 0; pass < (thorough ? 2 : 1); pass++) {
      for (const net of nets) {
        if (late()) break;
        const before = router.saveNet(net.owner);
        router.ripUp(net.owner);
        router.routeNet(net);
        const after = router.routes[net.owner];
        if (after.failed > before.failed || (after.failed === before.failed && after.cost > before.cost + 1e-6)) router.restoreNet(net.owner, before);
      }
    }
    // A net that didn't fit may take the way it wants from the nets in it, if they still fit.
    for (const net of nets) {
      if (late()) break;
      if (!router.routes[net.owner].failed) continue;
      const saved = router.snapshot();
      const failedBefore = router.failed(), ownBefore = router.routes[net.owner].failed;
      router.hard = false;
      router.present = 50;
      router.ripUp(net.owner);
      router.routeNet(net);
      const fighting = router.conflicts(false);
      const blockers = nets.filter(other => other !== net && fighting.has(other.owner));
      router.hard = true;
      if (router.routes[net.owner].failed >= ownBefore || !blockers.length) {
        router.restore(saved);
        continue;
      }
      for (const other of blockers) router.ripUp(other.owner);
      for (const other of blockers) router.routeNet(other);
      if (router.failed() >= failedBefore || router.conflicts(false).size) router.restore(saved);
    }
    return true;
  };

  // How good a layout is: what its wires cost by the router's own measure, its crossings and cuts.
  const quality = (): number => {
    let total = 0;
    for (const net of routable) {
      const route = router.routes[net.owner];
      for (const chain of chainsOf(model, route, net.owner)) total += chainCost(model, costs, chain);
      for (const h of route.ends) if (model.owner[h] !== net.owner) total += router.jointCost(h, net.owner);
      for (const e of route.edges[TOP]) total += router.underCost(model.under[e], net.owner);
      for (const h of route.holes) {
        const uses = router.uses[h].filter(use => use.net === net.owner);
        if (uses.some(use => use.kind & (PASS_TOP | TOP_END))) total += router.underCost(model.covered[h], net.owner);
        if (model.hidden[h] && uses.some(use => use.kind & TOP_END)) total += costs.hiddenEnd;
      }
    }
    total += router.crossings() * (Number.isFinite(costs.crossing) ? costs.crossing : 1000);
    const arches = router.arches();
    if (arches) total += arches * costs.arch;
    return total + planCuts(model, router).length * costs.cut;
  };

  let best: {snapshot: ReturnType<Router["snapshot"]>; failed: number; quality: number} | undefined;
  let made = 0;
  if (order.length) {
    for (let i = 0; i < tries; i++) {
      if (i > 0 && now() > deadline) break;
      let nets = order;
      if (i === 1) nets = [...order].reverse();
      else if (i > 1) {
        // Shuffled, but the nets that didn't fit last time first.
        const failing = new Set(order.filter(net => best?.snapshot.routes[net.owner].failed));
        nets = [...order].map(net => ({net, key: random() + (failing.has(net) ? -1 : 0)})).sort((a, b) => a.key - b.key).map(item => item.net);
      }
      const finished = attempt(nets, i === 0);
      made++;
      request.onProgress?.(Math.min(1, Math.max((i + 1) / tries, (now() - started) / budget)));
      if (!finished) continue;
      const failed = router.failed(), score = quality();
      if (!best || failed < best.failed || (failed === best.failed && score < best.quality - 1e-6)) best = {snapshot: router.snapshot(), failed, quality: score};
      if (!thorough || (best.failed === 0 && i >= 3 && now() > started + budget / 2)) break;
    }
    if (best) router.restore(best.snapshot);
  }

  // The wires, each net's in a colour of its own.
  const colorOf = netColors(project, model, settings);
  const dropped = new Set<number>();
  const build = () => {
    const wires: SavedWire[] = [];
    const wireNet: number[] = [];
    for (const net of model.nets) {
      if (net.blocked || dropped.has(net.owner)) continue;
      const style: WireStyle = {color: colorOf[net.owner], width: settings.width};
      for (const chain of chainsOf(model, router.routes[net.owner], net.owner)) {
        wires.push(wireOf(model, chain, style));
        wireNet.push(net.owner);
      }
    }
    const room = new Map(model.plugRoom);
    const cutHoles = new Set(planCuts(model, router));
    for (const net of model.nets) {
      if (net.blocked || dropped.has(net.owner)) continue;
      for (const lead of leadsFor(model, router, net, {color: colorOf[net.owner], width: settings.width}, room, cutHoles)) {
        wires.push(lead);
        wireNet.push(net.owner);
      }
    }
    const cuts = [...cutHoles].map(h => posOf(model, h));
    // A suggested supply rail may have only one jumper when the route reached all
    // pins another way. Trim those dead ends without disturbing existing wiring.
    if (project.board.type === "breadboard") {
      const fixed = [...partPins(project).flatMap(part => part.pins.map(pin => pin.at)),
        ...project.wires.flatMap(wire => [wire.from, wire.to])];
      let trimmed;
      do {
        const alone = singleContact(project.board, [...fixed, ...wires.flatMap(wire => [wire.from, wire.to])]);
        trimmed = false;
        for (let i = wires.length - 1; i >= 0; i--) {
          if (!alone(wires[i].from) && !alone(wires[i].to)) continue;
          wires.splice(i, 1);
          wireNet.splice(i, 1);
          trimmed = true;
        }
      } while (trimmed);
    }
    return {wires, wireNet, cuts};
  };

  // Checked as the board's own nets and checks see it: a net whose wires would join it to anything
  // else, or be faulty, is left unrouted.
  let built = build();
  let routed = withAdditions(project, built.wires, built.cuts);
  for (let check = 0; check < 4; check++) {
    const bad = badNets(project, routed, model, built.wireNet, settings);
    if (!bad.size) break;
    for (const owner of bad) {
      dropped.add(owner);
      router.ripUp(owner);
    }
    built = build();
    routed = withAdditions(project, built.wires, built.cuts);
  }

  const after = computeNets(routed);
  const nets = model.nets.map((net): NetRouteReport => report(net, after, built.wireNet, dropped));
  const legs = built.wires.flatMap(wireLegs);
  const leads = built.wires.filter(wire => [wire.from, wire.to].some(at => at[0] < 0 || at[1] < 0 || at[0] >= model.cols || at[1] >= model.rows)).length;
  const tried = model.nets.filter((_, i) => nets[i].status !== "skipped");
  const connections = tried.reduce((sum, net) => sum + Math.max(0, net.islands.length - 1), 0);
  const missing = tried.reduce((sum, net) => sum + nets[net.owner].missing, 0);
  const over = new Set<number>();
  const hidden = built.wires.filter(({from, to}) => {
    const holes = [from, to].map(([c, r]) => r * model.cols + c).filter(h => model.hidden[h]);
    for (const h of holes) over.add(model.covered[h]);
    return holes.length > 0;
  });
  return {
    wires: built.wires,
    cuts: built.cuts,
    nets,
    over: over.size ? partPins(project).filter((_, i) => over.has(i)).map(part => part.ref) : [],
    stats: {
      wires: built.wires.length,
      jumpers: built.wires.filter(wire => wire.kind !== "solder").length - leads,
      solderPaths: built.wires.filter(wire => wire.kind === "solder").length,
      leads,
      cuts: built.cuts.length,
      bends: built.wires.reduce((sum, wire) => sum + (wire.via?.length ?? 0), 0),
      crossings: router.crossings(),
      hidden: hidden.length,
      length: Math.round(legs.reduce((sum, leg) => sum + Math.hypot(leg.to[0] - leg.from[0], leg.to[1] - leg.from[1]), 0) * 10) / 10,
      connections,
      made: Math.max(0, connections - missing),
      ms: Math.round(now() - started),
      tries: made,
    },
  };
}

// The project with the wires and cuts added, saying the version that holds them (a solder path or
// a bend needs a newer one than the board had without them), so it reads back as it is.
export function withAdditions(project: ProjectFile, wires: SavedWire[], cuts: GridPos[]): ProjectFile {
  const board = project.board.type === "stripboard" && cuts.length ? {...project.board, cuts: [...project.board.cuts, ...cuts]} : project.board;
  const added = {...project, board, wires: [...project.wires, ...wires]};
  return {...added, version: fileVersionFor(added)};
}

function netColors(project: ProjectFile, model: RouteModel, settings: AutorouteOptions): string[] {
  if (settings.colors === "single") return model.nets.map(() => settings.color);
  const nets: Net[] = model.nets.map(net => ({pins: net.pins, wires: [], holes: [], ...(net.name ? {name: net.name} : {})}));
  const netlist: Netlist = {nets, netAt: () => undefined};
  const rails = supplyRails(project, netlist);
  let next = 0;
  return nets.map(net => {
    const rail = rails.get(net);
    return rail ? RAIL_COLORS[rail.level] : SIGNAL_COLORS[next++ % SIGNAL_COLORS.length];
  });
}

const pinKey = (pin: {ref: string; pin: number}) => `${pin.ref}.${pin.pin}`;

// The nets whose added wires join them to something they shouldn't be joined to, or are faulty.
function badNets(project: ProjectFile, routed: ProjectFile, model: RouteModel, wireNet: number[], settings: AutorouteOptions): Set<number> {
  const bad = new Set<number>();
  const added = project.wires.length;
  const nets = computeNets(routed);
  // Who each pin may be joined to: its own net's pins, and whatever its islands held already.
  const before = computeNets(project);
  const netOf = new Map(before.nets.flatMap(net => net.pins.map(pin => [pinKey(pin), net] as const)));
  const allowed = model.nets.map(net => {
    const keys = new Set(net.pins.map(pinKey));
    for (const pin of net.pins) for (const other of netOf.get(pinKey(pin))?.pins ?? []) keys.add(pinKey(other));
    return keys;
  });
  for (const net of nets.nets) {
    const owners = new Set(net.wires.filter(i => i >= added).map(i => wireNet[i - added]));
    for (const owner of owners) if (net.pins.some(pin => !allowed[owner].has(pinKey(pin)))) bad.add(owner);
  }
  const known = new Set(checkBoard(project, before).map(problem => JSON.stringify(problem)));
  for (const problem of checkBoard(routed, nets)) {
    const pinConflict = problem.kind === "wire-end-on-pin" && (settings.separateHoles || problem.level === "warning");
    const fault = pinConflict || ROUTING_FAULTS.has(problem.kind) || (problem.kind === "wires-cross" && settings.crossings === "never");
    if (!fault || known.has(JSON.stringify(problem))) continue;
    for (const i of problemPlaces(problem, routed).wires) if (i >= added) bad.add(wireNet[i - added]);
  }
  return bad;
}

function report(net: RouteNet, after: Netlist, wireNet: number[], dropped: Set<number>): NetRouteReport {
  const wires = wireNet.filter(owner => owner === net.owner).length;
  const base = {id: net.id, ...(net.name ? {name: net.name} : {}), wires};
  const groups = new Set(net.pins.map(pin => after.nets.find(n => n.pins.some(p => p.ref === pin.ref && p.pin === pin.pin))));
  const missing = Math.max(0, groups.size - 1);
  if (net.blocked) return {...base, status: "skipped", missing, reason: net.blocked};
  if (net.pins.length < 2) return {...base, status: "skipped", missing: 0, reason: "pins"};
  if (!missing) return {...base, status: wires ? "routed" : "already", missing};
  const unreachable = net.islands.some(island => !island.holes.length && !island.offBoard.length);
  const reason: NetRouteReason = dropped.has(net.owner) ? "checks" : unreachable ? "cut" : "no-room";
  return {...base, status: wires ? "partial" : "failed", missing, reason};
}
