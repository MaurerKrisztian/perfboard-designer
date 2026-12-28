import {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js";
import * as z from "zod";
import {
  autoroute, type AutorouteOptions, type AutorouteResult, boardPins, type CircuitRequirements, clearsCuts, connectionsLost,
  couldGoAcross, createRequirements, DEFAULT_AUTOROUTE_OPTIONS, MAX_ROUTE_WIDTH, MIN_ROUTE_WIDTH, type NetPin, type NetRouteReport, pinName,
  type ProjectFile, readAutorouteOptions, requiredPinKey, requirementPinName, ROUTE_COLOR, ROUTE_COLORS, ROUTE_CROSSINGS, ROUTE_EFFORTS,
  ROUTE_LOOKS, ROUTE_WIRE_KINDS, withAdditions, withoutWiring,
} from "../editor";
import {expectedRequirements, findPin, pinsByRef} from "../expected-nets";
import {previewLink, replaceHeldProject, saveHeldProject} from "../project-handles";
import {expectNetsFor, expectNetsInput, keptProject, projectIdInput, projectInput, projectSource, readBack} from "../project-source";
import {checkedProject} from "../checked-project";
import {layoutFor, layoutInput, layoutToBuild, withLayoutView} from "../layout-source";
import {failure, reply} from "../reply";
import {joinList, plural} from "../text";

// autoroute: the editor's own autorouter (src/project-file/autoroute/, behind its Autoroute button)
// wiring a project kept here, from scratch if asked (from-scratch.ts, as the editor's All does).
// Only the words are this server's: which nets to route (expectNets, which it saves as the project's
// required connections as every tool does, else the saved ones) and how the router's report reads
// to an agent.

const d = DEFAULT_AUTOROUTE_OPTIONS;
const byDefault = (value: unknown) => ` Default ${JSON.stringify(value)}.`;

const settingsInput = z.object({
  wires: z.enum(ROUTE_WIRE_KINDS).optional().describe(`Perfboard: "jumpers" (insulated wires with short endpoint bridges to pins), "solder" (solder paths on the copper side: bare, joining every hole they cover) or "both" (solder paths where they fit, jumpers to get across them). A stripboard is wired along its strips with links between them, whatever this says.${byDefault(d.wires)}`),
  separateHoles: z.boolean().optional().describe(`Give top jumpers their own holes. False permits sharing with exposed thin leads. Never share with headers or sockets.${byDefault(d.separateHoles)}`),
  bottomJumpers: z.boolean().optional().describe(`Perfboard: jumpers may also run on the solder side (side "bottom"), where they never cross the top ones.${byDefault(d.bottomJumpers)}`),
  look: z.enum(ROUTE_LOOKS).optional().describe(`What it prefers: "straight" (few bends and square corners, even where a wire gets longer), "balanced" (short wires with few bends and crossings) or "short" (the shortest wires, bending wherever that saves length).${byDefault(d.look)}`),
  crossings: z.enum(ROUTE_CROSSINGS).optional().describe(`"avoid": a jumper crosses another only where there's no other way; "never": not at all, even if a net then can't be wired.${byDefault(d.crossings)}`),
  diagonals: z.boolean().optional().describe(`Wires may also run at 45° from hole to hole.${byDefault(d.diagonals)}`),
  underParts: z.boolean().optional().describe(`Top jumpers may pass under other parts, such as resistors. On perfboard and stripboard they never run under DIP chips or sockets, even on their own net. On breadboards false still lets one where there's no other way.${byDefault(d.underParts)}`),
  cuts: z.boolean().optional().describe(`Stripboard: strips may be cut to keep nets apart. false: only the board's own cuts, which fromScratch then keeps.${byDefault(d.cuts)}`),
  colors: z.enum(ROUTE_COLORS).optional().describe(`"by-net": supplies red, ground black, every other net a colour of its own; "single": every jumper in \`color\`.${byDefault(d.colors)}`),
  color: z.string().regex(ROUTE_COLOR).optional().describe(`With colors "single", the jumpers' colour, "#rrggbb".${byDefault(d.color)}`),
  width: z.number().min(MIN_ROUTE_WIDTH).max(MAX_ROUTE_WIDTH).optional().describe("Drawing width in px, as for add_wire. Defaults to 5 (22 AWG) on breadboards and 4 (24 AWG) elsewhere."),
  effort: z.enum(ROUTE_EFFORTS).optional().describe(`"thorough": tries the nets in several orders and keeps the neatest layout; "fast": one try, for a quick look.${byDefault(d.effort)}`),
}).optional().describe("How it wires: the editor's Autoroute settings. Each one left out is its default; the reply gives them all as used.");

export function registerAutorouteTool(server: McpServer) {
  server.registerTool("autoroute", {
    title: "Autoroute",
    description: "Wires the board for you with the editor's own autorouter (its Autoroute button). It wires the nets in expectNets (given here, or remembered for the projectId), which it saves in the project as its required connections, so the editor shows the user them, ticks each off once it's wired and can autoroute them again; else the project's saved required connections. It adds the jumpers, solder paths, leads to parts off the board and, on a stripboard, the strip cuts they take; on breadboards, jumpers from strip to strip (and from one breadboard to another), each in an empty hole, and the supply along the rails. Place every part first: it never moves one. It keeps the wires already there and wires only the connections still missing, never joins a net to another or to a pin no net lists, never runs a wire over a pin or another wire's end, and checks what it lays with the board's own checks, leaving a net unwired rather than wiring it wrong. The reply says what it added, each net it couldn't wire and why, and checks the board as edit_project does. To try other settings: fromScratch takes every wire off first (on a stripboard, its cuts too) and wires every net again; dryRun only reports what it would do, so you can compare settings first; `only` wires just the nets holding some pins, to retry one. Then look at it (render_board with format \"png\") and tidy with edit_project what you'd lay differently.",
    inputSchema: {
      projectId: projectIdInput,
      project: projectInput.describe("A whole project file to start from instead of a projectId: it's kept here and the reply gives its new projectId."),
      expectNets: expectNetsInput,
      settings: settingsInput,
      fromScratch: z.boolean().optional().describe("Take every wire off the board first, yours too (and on a stripboard every cut, unless settings.cuts is false), then wire every net: to start over, or to try other settings on the whole board."),
      only: z.array(z.string()).min(1).optional().describe('Wire only the nets holding these pins, e.g. ["U1.2", "D1.K"]: to retry a net with other settings after making room for it. Left out: every net. Not with fromScratch.'),
      dryRun: z.boolean().optional().describe("Change nothing: only report what it would add and which nets it couldn't wire, to compare settings before choosing one."),
      layout: layoutInput,
    },
    annotations: {readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false},
  }, async ({projectId, project, expectNets, settings, fromScratch, only, dryRun, layout: given}) => {
    if (fromScratch && only) return failure("fromScratch wires every net again: leave out `only`, or retry those nets without fromScratch.");
    const from = await projectSource({project, projectId});
    if ("error" in from) return failure(from.error);
    const kept = await keptProject(from);
    if ("error" in kept) return failure(kept.error, kept.details);
    const {held} = kept;
    // The build to wire: the board, or the breadboard (jumpers from strip to strip, the supply along
    // its rails), as a project file of its own.
    const layout = layoutFor(held.project, given);
    const {view: current, circuit} = layoutToBuild(held.project, layout);

    // The expectNets given ([] forgets them), else those remembered; only remembered once they've
    // been read and the call goes through.
    const taken = expectNetsFor(expectNets, held);
    const wanted = netsToRoute(current, taken);
    if ("error" in wanted) return failure(wanted.error, wanted.details);
    const chosen = only ? onlyNets(current, wanted.requirements, only) : undefined;
    if (chosen && "error" in chosen) return failure(chosen.error, chosen.details);

    const options = readAutorouteOptions(settings ?? {}, current.board.type);
    // The board as the router sees it, and as it's kept: with the nets to route as its required
    // connections (expectNets saved in it, as withExpectedNets saves them for every tool).
    const routing: ProjectFile = {...current, requirements: wanted.requirements};
    const start = fromScratch ? withoutWiring(routing, options) : routing;
    const result = autoroute(start, options, chosen ? {nets: chosen.nets} : {});
    const removed = fromScratch ? {wires: current.wires.length, cuts: removedCuts(current, options)} : undefined;
    const report = {
      layout,
      ...(circuit && wanted.from !== "expectNets" ? {circuit} : {}),
      routed: wanted.from,
      ...routeReport(result, routing, options, wanted.labels, removed),
      ...(fromScratch ? lostConnections(connectionsLost(routing, start)) : {}),
      settings: options,
    };

    const preview = !from.held ? await previewLink(held) : {};
    if (dryRun) {
      // Only the expectNets given here are kept, for later checks (and saved in the project by
      // the next tool that goes by them).
      if (expectNets) {
        held.expectNets = taken.expectNets;
        await saveHeldProject(held);
      }
      return reply({projectId: held.id, ...preview, dryRun: "Nothing was changed: call autoroute again without dryRun to wire it so.", ...report});
    }
    const wired = result.wires.length > 0 || result.cuts.length > 0 || (removed && (removed.wires > 0 || removed.cuts > 0));
    // A project with a schematic keeps the schematic's connections as its required ones: expectNets
    // only say what this run wires.
    const saves = !current.schematic && JSON.stringify(routing.requirements) !== JSON.stringify(current.requirements);
    if (wired || saves) {
      const base = fromScratch ? withoutWiring(routing, options) : routing;
      const added = withAdditions(base, result.wires, result.cuts);
      const kept = current.schematic ? {...added, requirements: current.requirements} : added;
      const read = readBack(withLayoutView(held.project, layout, kept), "The autorouter's wires would leave entries the editor can't read, so no change was made:");
      if ("error" in read) return failure(read.error, read.details);
      replaceHeldProject(held, read.project);
    }
    held.expectNets = taken.expectNets;
    if (wired || saves || expectNets) await saveHeldProject(held);
    return reply({...preview, ...report, ...checkedProject(held, layout)});
  });
}

type Refusal = {error: string; details?: unknown};

// What to route, as required connections the router reads: expectNets made into them
// (expectedRequirements: every other pin required unused, as expectNets says a pin in no net
// connects to nothing, so on a stripboard its strip is cut away from the nets), else the project's
// own saved ones. `labels` names each net for the agent ("expectNets[2]").
function netsToRoute(project: ProjectFile, {expectNets, forgets}: {expectNets?: string[][]; forgets: boolean}):
  {requirements: CircuitRequirements; from: string; labels: Map<string, string>} | Refusal {
  if (expectNets) {
    const made = expectedRequirements(project, expectNets);
    if ("errors" in made) return {error: "expectNets couldn't be read, so nothing was wired:", details: made.errors};
    if (!made.requirements.nets.length) return {error: "expectNets has no net of two or more pins, so there's nothing to wire."};
    return {from: "expectNets", ...made};
  }
  // Forgotten expectNets take the required connections saved from them along.
  const saved = forgets ? undefined : project.requirements;
  if (saved?.nets.length) {
    const labels = new Map(saved.nets.map((net, i) => [net.id, `requirements.nets[${i}]`]));
    return {from: "the project's required connections (requirements.nets)", requirements: saved, labels};
  }
  return {
    error: 'Nothing to wire: give expectNets, the nets the board should make (e.g. [["U1.8", "R1.1", "J1.1"], ["U1.1", "C1.-", "J1.2"]]), or open a project with required connections saved in it.',
  };
}

// A pin of the board as required connections name it: by its part's identity (requirements.ts's
// inventory) and its number.
function requiredPin(requirements: CircuitRequirements): (pin: NetPin) => {componentId: string; pin: number} {
  const idOf = new Map(requirements.components.map(part => [part.ref, part.id]));
  return pin => ({componentId: idOf.get(pin.ref) ?? pin.ref, pin: pin.pin});
}

// The nets holding the pins named in `only`, by id.
function onlyNets(project: ProjectFile, requirements: CircuitRequirements, only: string[]): {nets: string[]} | Refusal {
  const byRef = pinsByRef(boardPins(project));
  const required = requiredPin(createRequirements(project));
  const errors: string[] = [];
  const nets = new Set<string>();
  only.forEach((name, i) => {
    const pin = findPin(name, byRef);
    if (typeof pin === "string") {
      errors.push(`only[${i}] ${pin}.`);
      return;
    }
    const key = requiredPinKey(required(pin));
    const net = requirements.nets.find(net => net.pins.some(other => requiredPinKey(other) === key));
    if (net) nets.add(net.id);
    else errors.push(`only[${i}]: ${pinName(pin)} is in none of the nets to wire.`);
  });
  return errors.length ? {error: "`only` names pins that aren't on a net to wire, so nothing was wired:", details: errors} : {nets: [...nets]};
}

// The cuts routing from scratch takes off.
const removedCuts = (project: ProjectFile, options: AutorouteOptions) =>
  project.board.type === "stripboard" && clearsCuts(project, options) ? project.board.cuts.length : 0;

// What the router did, worded for an agent.
function routeReport(
  result: AutorouteResult, routing: ProjectFile, options: AutorouteOptions, labels: Map<string, string>, removed?: {wires: number; cuts: number},
) {
  const {stats, nets, over} = result;
  const stripboard = routing.board.type === "stripboard";
  const isWired = (net: NetRouteReport) => net.status === "routed" || net.status === "already";
  const notWired = nets.filter(net => !isWired(net));
  const added = [
    stats.solderPaths && plural(stats.solderPaths, "solder path"),
    stats.jumpers && plural(stats.jumpers, stripboard ? "link" : "jumper"),
    stats.leads && plural(stats.leads, "lead to a part off the board", "leads to parts off the board"),
    stats.cuts && plural(stats.cuts, "strip cut"),
  ].filter((item): item is string => !!item);
  const taken = removed ? [removed.wires && plural(removed.wires, "wire"), removed.cuts && plural(removed.cuts, "strip cut")].filter((item): item is string => !!item) : [];
  return {
    result: `${nets.length - notWired.length} of ${plural(nets.length, "net")} wired${notWired.length ? ` (${notWired.length} not: see notWired)` : ""}.`,
    ...(taken.length ? {removed: joinList(taken)} : {}),
    added: added.length ? joinList(added) : "nothing",
    ...(stats.wires ? {routeStats: {bends: stats.bends, crossings: stats.crossings, wireLength: `${stats.length} holes`}} : {}),
    ...(over.length ? {underParts: goesUnder(stats.hidden, over, couldGoAcross(routing, over))} : {}),
    ...(notWired.length ? {notWired: notWired.map(net => notWiredNet(net, routing, options, labels))} : {}),
  };
}

// The jumpers with an end in a breadboard's hole that a part covers, and which dev boards would leave
// free holes by their pins across two breadboards.
function goesUnder(count: number, over: string[], across: string[]): string {
  const [ends, those] = count === 1 ? ["ends in a hole", "that jumper"] : ["end in holes", "those jumpers"];
  return `${plural(count, "jumper")} ${ends} under ${joinList(over)}, where the strips have no other free: plug ${those} in first.${
    across.length ? ` Across two breadboards, one below the other (set_breadboard's arrangement), ${joinList(across)} would leave free holes by every pin.` : ""}`;
}

function notWiredNet(net: NetRouteReport, routing: ProjectFile, options: AutorouteOptions, labels: Map<string, string>) {
  const pins = routing.requirements?.nets.find(required => required.id === net.id)?.pins ?? [];
  const why = whyNot(net, routing, options);
  return {
    net: labels.get(net.id) ?? net.id,
    pins: pins.map(pin => requirementPinName(routing, pin)),
    why: net.status === "partial" ? `${plural(net.missing, "connection")} still missing: ${why}` : why,
  };
}

// Why the router left a net unwired, and what may help.
function whyNot(net: NetRouteReport, routing: ProjectFile, options: AutorouteOptions): string {
  const stripboard = routing.board.type === "stripboard";
  const breadboard = routing.board.type === "breadboard";
  switch (net.reason) {
    case "shorted": return "the board already joins it to another net, or to a pin in no net: find that extra connection (validate_project) and take it out first";
    case "strip": return options.cuts
      ? "its strips join it to another net where they can't be cut apart: move a part so the two nets don't share a strip there"
      : "its strips join it to another net: allow cuts (settings.cuts), or move a part";
    case "pins": return "fewer than two of its pins are on the board";
    case "cut": return "one of its pins is in a cut hole: remove_cuts there";
    case "checks": return "the wires found for it would fail the board's checks, so they were left out: give it more room";
    default: {
      // No way through: whatever the settings don't allow yet may help (only where it applies, as
      // in the editor's Autoroute settings), and room always does.
      const topJumpers = stripboard || options.wires !== "solder";
      const more = [
        !stripboard && !breadboard && options.wires !== "both" && 'wires "both"',
        options.crossings === "never" && (topJumpers || options.bottomJumpers) && 'crossings "avoid"',
        !options.diagonals && "diagonals",
        !options.underParts && topJumpers && "underParts",
        !breadboard && topJumpers && options.separateHoles && "separateHoles false for thin leads",
        !stripboard && !breadboard && !options.bottomJumpers && "bottomJumpers",
        stripboard && !options.cuts && "cuts",
      ].filter((item): item is string => !!item);
      return `no way through with these settings: move parts to give it room (edit_project)${breadboard ? ", onto another breadboard where they're crowded (set_breadboard's arrangement)" : ""}${more.length ? `, or allow more in settings: ${joinList(more)}` : ""}`;
    }
  }
}

// Pins the wires taken off joined to others, which no net to route lists, so nothing wired again.
function lostConnections(pins: string[]) {
  if (!pins.length) return {};
  return {
    unlisted: {
      pins,
      note: "The wires taken off also connected these pins, which no net lists, so they aren't connected now. If they should be, add them to expectNets and autoroute again.",
    },
  };
}
