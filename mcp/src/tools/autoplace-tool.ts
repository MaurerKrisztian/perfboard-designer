import {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js";
import * as z from "zod";
import {
  autoplace, type AutoplaceResult, boardsIn, breadboardCount, breadboardsToTry, type UnplacedReason, DEFAULT_AUTOPLACE_OPTIONS, DEFAULT_AUTOROUTE_OPTIONS, DIP_MOUNTINGS,
  forWholeLayout, type LayoutKind, MAX_BREADBOARDS, partsAcross, partsToPlace, placedIds, PLACE_EFFORTS, PLACE_SPACINGS, type PlaceEffort, type ProjectFile,
  readAutoplaceOptions, type RequiredComponent, withPlacement,
} from "../editor";
import {applyEdits, isEditError, pinsOf} from "../edit-project";
import type {EditOp} from "../edit-ops";
import {previewLink, replaceHeldProject, saveHeldProject} from "../project-handles";
import {keptProject, projectIdInput, projectInput, projectSource, readBack} from "../project-source";
import {checkedProject} from "../checked-project";
import {buildName, layoutFor, layoutInput, layoutToBuild, layoutView, otherLayout, withLayoutView} from "../layout-source";
import {aBreadboard, breadboardPlacesText, partsByBreadboard} from "../project-summary";
import {failure, reply} from "../reply";
import {joinList, plural} from "../text";

// autoplace: the editor's own auto-placer (src/project-file/autoplace/, behind To place's Auto-place)
// putting the parts a project plans but hasn't placed yet (its schematic's symbols, an imported
// netlist's parts, the other build's) on the board, each near what it's wired to. What it places goes
// on as edit_project's add_part by ref, so every rule of placing a planned part holds; from scratch,
// the whole layout is laid out again as the editor's Redo layout does. Only the words are this server's.

const d = DEFAULT_AUTOPLACE_OPTIONS;
const byDefault = (value: unknown) => ` Default ${JSON.stringify(value)}.`;

// The settings, with `effort` the server's own default.
const settingsInput = (effort: PlaceEffort) => z.object({
  icMounting: z.enum(DIP_MOUNTINGS).optional().describe(`How to mount new DIP chips on a perfboard or stripboard. Modules and existing parts keep their mounting.${byDefault(d.icMounting)}`),
  spacing: z.enum(PLACE_SPACINGS).optional().describe(`Room between parts: "compact" (as close as they fit: the smallest board, hardest to wire), "normal" (a free hole round each chip and module), "roomy" (a free hole round every part: easiest to wire and solder), or "auto" (lays it out all three ways, has the autorouter try each, and keeps the one it wires best, the most compact of equals).${byDefault(d.spacing)}`),
  connectorsAtEdges: z.boolean().optional().describe(`Parts whose front has to face out (screw terminals, jacks, USB sockets: get_part's front) go at the board's edge facing out; other connectors and battery holders near an edge.${byDefault(d.connectorsAtEdges)}`),
  decouplingNearChips: z.boolean().optional().describe(`A capacitor between a chip's supply and ground goes right beside that chip's supply pins.${byDefault(d.decouplingNearChips)}`),
  addBreadboards: z.boolean().optional().describe(`Breadboards: one that's too small for the circuit, or that a wide dev board covers, gets others below it, as few as do (${MAX_BREADBOARDS} at most in all), far enough apart for the dev board to go across two. Several with nothing on them yet may be moved for it instead.${byDefault(d.addBreadboards)}`),
  effort: z.enum(PLACE_EFFORTS).optional().describe(`"thorough": several layouts, the best kept (a few seconds); "fast": a quick one.${byDefault(effort)}`),
}).optional().describe("How it lays the parts out: the editor's Auto-place settings. Each one left out is its default; the reply gives them all as used.");

// Why a part wasn't placed, and what may help; a board keeping space round it for parts off it has
// had that tried too, and breadboards more of them, if they may be added. `told`: the breadboard it was
// to go on.
function why(reason: UnplacedReason, board: ProjectFile["board"], addBreadboards: boolean, told?: string): string {
  switch (reason) {
    case "no-room": {
      if (board.type === "breadboard") {
        if (told) return `no room for it on breadboard ${told}: put fewer parts there with \`boards\`, or leave it out of them`;
        const more = !addBreadboards && breadboardCount(board) < MAX_BREADBOARDS;
        return `no room for it on the breadboard${board.arrangement ? "s" : ""}: ${more ? "allow another (settings.addBreadboards)" : "use a bigger size (set_breadboard)"}, or place it yourself with add_part`;
      }
      if (board.panels) return told
        ? `No room on board ${told}. Use set_panel to enlarge it or assign this part to another board.`
        : "Use set_panel to add or enlarge a board, or place the part manually with add_part.";
      return board.offBoardSpace
        ? "no room for it on the board or in the space round it: make the board, or that space (offBoardSpace), bigger with set_board, or place it yourself with add_part"
        : "no room for it on the board as it is: make the board bigger (set_board), give it space round the board for parts off it (offBoardSpace), or place it yourself with add_part";
    }
    case "wont-plug-in": return "it can't plug into a breadboard: whichever way it lies, two of its pins share a strip or one has no hole. Use a part that can for it (pins in one row, a screw terminal), or leave it to the soldered board";
    case "unknown": return "nothing in the catalog to place for it";
    case "checks": return "everywhere it fitted it would have made a problem the board's checks find: place it yourself with add_part";
  }
}

// Why there's nothing to place on a build, and which one still waits for parts, if the other does.
function nothingToPlace(project: ProjectFile, layout: LayoutKind): string {
  const other: LayoutKind = layout === "board" ? "breadboard" : "board";
  const {view} = layoutToBuild(project, other);
  const waiting = partsToPlace(view.requirements, placedIds(view)).length;
  return `Nothing to place: every part the project plans is on the ${buildName(project, layout)} already. ${waiting
    ? `The ${buildName(project, other)} still waits for ${plural(waiting, "part")}: pass layout "${other}" for it.`
    : "Draw the circuit first (create_circuit, or edit_project's set_schematic), or place a part of your own with add_part; fromScratch lays the ones there out again."}`;
}

// Refs as an agent gives them, as the identities of the parts still to place; which ones aren't, as
// `errors`.
function partIds(waiting: RequiredComponent[], refs: readonly string[]): {ids: string[]; unknown: string[]} {
  const byRef = new Map(waiting.map(part => [part.ref.toUpperCase(), part.id]));
  const found = refs.map(ref => ({ref, id: byRef.get(ref.trim().toUpperCase())}));
  return {ids: found.flatMap(({id}) => id ?? []), unknown: found.filter(({id}) => !id).map(({ref}) => ref)};
}

// `boards`, by the identity of each part it names, or what's wrong with it.
function boardsGiven(given: Record<string, string[]>, waiting: RequiredComponent[], project: ProjectFile, addBreadboards: boolean): Record<string, string> | {error: string} {
  const {board} = project;
  if (!board.panels && board.type !== "breadboard") return {error: `\`boards\` says which of several breadboards a part goes on, and this is the ${board.type}: pass layout "breadboard".`};
  // The largest setup includes all existing letters and every board the placer can add.
  const setups = board.type === "breadboard" && addBreadboards ? breadboardsToTry(project) : [];
  const available = board.type === "breadboard" ? boardsIn((setups[setups.length - 1] ?? board).arrangement).map(({letter}) => letter)
    : board.panels?.map(p => p.id) ?? [];
  const on: Record<string, string> = {};
  for (const [key, refs] of Object.entries(given)) {
    const letter = key.trim().toUpperCase();
    if (!available.includes(letter)) {
      if (board.panels) return {error: `No board ${letter}. Choose from ${joinList(available)} or add one with set_panel.`};
      return {error: `No breadboard ${letter} is available. Choose from ${joinList(available)} or set the arrangement with set_breadboard.`};
    }
    const {ids, unknown} = partIds(waiting, refs);
    if (unknown.length) return {error: `\`boards\` "${key}": ${notWaiting(unknown, waiting)}`};
    for (const id of ids) {
      if (on[id] && on[id] !== letter) return {error: `\`boards\` puts ${waiting.find(part => part.id === id)?.ref} on both ${on[id]} and ${letter}: give each part once.`};
      on[id] = letter;
    }
  }
  return on;
}

const notWaiting = (refs: string[], waiting: RequiredComponent[]) =>
  `${joinList(refs)} ${refs.length === 1 ? "isn't a part" : "aren't parts"} still to place. Still to place: ${joinList(waiting.map(part => part.ref))}. (fromScratch lays the parts there out again too; update_part moves one.)`;

// `effort` is how hard it looks when the agent doesn't say: the editor's default, unless the server
// has its own (createServer()'s autoplaceEffort).
export function registerAutoplaceTool(server: McpServer, effort: PlaceEffort = d.effort) {
  server.registerTool("autoplace", {
    title: "Auto-place",
    description: "Places the parts the project plans but hasn't placed yet (the schematic's symbols from create_circuit or set_schematic, an imported netlist's parts, the other build's) with the editor's own auto-placer (its Auto-place button), so you needn't work out holes: each near what it's wired to, chips first, connectors at the edges facing out, decoupling capacitors beside their chips, on a stripboard pins of one net along a strip (with the cuts that keep nets apart), on breadboards chips across the channel, a wide dev board across two of them, and each net sharing strips, adding breadboards where one won't do (`boards` says which parts go on which). It never moves a part already on the board, unless fromScratch, and checks what it places with the board's own checks. Then call autoroute to wire it, and render_board (format \"png\") to look. `refs` places just those parts; dryRun reports where they'd go without changing anything; to try other settings, call it again with fromScratch, or edit with add_part/update_part what you'd place differently.",
    inputSchema: {
      projectId: projectIdInput,
      project: projectInput.describe("A whole project file to start from instead of a projectId: it's kept here and the reply gives its new projectId."),
      settings: settingsInput(effort),
      refs: z.array(z.string()).min(1).optional().describe('Place only these planned parts, by ref, e.g. ["R5", "C3"]; the rest stay to place. Left out: every part still to place.'),
      boards: z.record(z.string(), z.array(z.string())).optional()
        .describe('Which soldered boards or breadboards parts go on, e.g. {"A": ["U1", "R1"], "B": ["U2"]}. Use letters from the arrangement. New boards get the first unused letters starting at A. A dev board across two counts on either. Other parts go where they fit best.'),
      fromScratch: z.boolean().optional().describe("Lay the whole build out again: every wire comes off, and the parts there are placed again with those still to place (parts the circuit doesn't have stay). Changes nothing if they don't all fit. The same settings give the same layout: change `settings`, `boards` or `seed`."),
      seed: z.number().int().min(1).optional().describe("Another number usually gives another layout. Default 1."),
      dryRun: z.boolean().optional().describe("Change nothing: only report where it would place them."),
      layout: layoutInput,
    },
    annotations: {readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false},
  }, async ({projectId, project, settings, refs, boards, fromScratch, seed, dryRun, layout: given}) => {
    if (fromScratch && refs) return failure("fromScratch lays out every part: leave out `refs`, or place just those without fromScratch.");
    const from = await projectSource({project, projectId});
    if ("error" in from) return failure(from.error);
    const kept = await keptProject(from);
    if ("error" in kept) return failure(kept.error, kept.details);
    const {held} = kept;
    const layout = layoutFor(held.project, given);
    const {view, circuit} = layoutToBuild(held.project, layout);
    const current = fromScratch ? forWholeLayout(view) : view;

    const waiting = partsToPlace(current.requirements, placedIds(current));
    if (!waiting.length) return failure(nothingToPlace(held.project, layout));
    const chosen = refs && partIds(waiting, refs);
    if (chosen?.unknown.length) return failure(notWaiting(chosen.unknown, waiting));

    const options = readAutoplaceOptions({effort, ...settings});
    const on = boards && boardsGiven(boards, waiting, current, options.addBreadboards);
    if (on && "error" in on) return failure(on.error);
    const result = autoplace(current, options, {
      ...(chosen ? {ids: chosen.ids} : {}), ...(on ? {boards: on} : {}), ...(seed ? {seed} : {}), route: DEFAULT_AUTOROUTE_OPTIONS,
    });
    const preview = !from.held ? await previewLink(held) : {};
    const planned = withPlacement(current, result);
    const report = {
      ...(circuit ? {circuit} : {}),
      ...placeReport(result, options, planned, on),
      ...(fromScratch && view.wires.length ? {removed: plural(view.wires.length, "wire")} : {}),
    };
    if (dryRun) {
      return reply({
        projectId: held.id, ...preview, dryRun: "Nothing was changed: call autoplace again without dryRun to place them so.", ...report,
        ...(result.parts.length ? {pins: pinsOf(planned, result.parts.map(part => part.entry.ref))} : {}),
      });
    }
    if (fromScratch && (result.unplaced.length || !result.parts.length)) {
      return failure("Not every part found a place, so the layout is as it was:", report);
    }

    const {edited, refused} = fromScratch ? {edited: laidOutAgain(view, planned), refused: []} : partsAdded(current, result, otherLayout(held.project, layout));
    const read = readBack(withLayoutView(held.project, layout, edited), "The placed parts would leave entries the editor can't read, so no change was made:");
    if ("error" in read) return failure(read.error, read.details);
    replaceHeldProject(held, read.project);
    await saveHeldProject(held);
    const now = layoutView(held.project, layout);
    const onBoard = new Set([...now.placedIcs, ...now.placedStandardComponents, ...now.placedAdvancedComponents].map(entry => entry.ref));
    const placedRefs = result.parts.map(part => part.entry.ref).filter(ref => onBoard.has(ref));
    return reply({
      ...preview,
      ...report,
      ...(placedRefs.length ? {pins: pinsOf(now, placedRefs)} : {}),
      ...(refused.length ? {refused} : {}),
      next: placedRefs.length
        ? "Wire it with autoroute, then look at it with render_board (format \"png\")."
        : `Make room (${layout === "breadboard" ? "set_breadboard for more or bigger breadboards" : now.board.panels ? "set_panel to enlarge or add boards" : "set_board for a bigger board"}), then call autoplace again.`,
      ...checkedProject(held, layout, placedRefs.length > 0),
    });
  });
}

// The parts placed as add_part by ref: every one at once, or else one at a time, so a part edit_project
// refuses is reported and the rest still go on.
function partsAdded(current: ProjectFile, result: AutoplaceResult, other: ReturnType<typeof otherLayout>): {edited: ProjectFile; refused: string[]} {
  const ops = placingOps(result);
  const refused: string[] = [];
  try {
    return {edited: applyEdits(current, ops, other).project, refused};
  } catch (err) {
    if (!isEditError(err)) throw err;
  }
  let edited = current;
  for (const op of ops) {
    try {
      edited = applyEdits(edited, [op], other).project;
    } catch (each) {
      if (!isEditError(each)) throw each;
      refused.push(each.message);
    }
  }
  return {edited, refused};
}

// A whole layout laid out again, in the place of the one there: its circuit as it was, and how each
// header and module is mounted (a DIP chip's mounting is the settings').
function laidOutAgain(before: ProjectFile, planned: ProjectFile): ProjectFile {
  const chips = new Map(before.placedIcs.map(chip => [chip.instanceId, chip.mounting]));
  const parts = new Map(before.placedAdvancedComponents.map(part => [part.instanceId, part.mounting]));
  return {
    ...planned,
    ...(before.requirements ? {requirements: before.requirements} : {}),
    placedIcs: planned.placedIcs.map(chip => {
      const mounting = chips.get(chip.instanceId);
      return mounting && mounting !== "direct" && mounting !== "socket" ? {...chip, mounting} : chip;
    }),
    placedAdvancedComponents: planned.placedAdvancedComponents.map(part => {
      const mounting = parts.get(part.instanceId);
      return mounting ? {...part, mounting} : part;
    }),
  };
}

// What placing the parts takes, as edit_project's ops: the breadboards they go on, where there are to
// be more, each part by its ref where the placer put it, and on a stripboard the cuts that keep their
// nets apart.
function placingOps(result: AutoplaceResult): EditOp[] {
  const {arrangement, gap} = result.board ?? {};
  const ops: EditOp[] = result.board ? [{op: "set_breadboard", ...(arrangement ? {arrangement: [...arrangement]} : {}), ...(gap === undefined ? {} : {gap})}] : [];
  for (const part of result.parts) ops.push(partOp(part));
  if (result.cuts.length) ops.push({op: "add_cuts", at: result.cuts});
  return ops;
}

function partOp(part: AutoplaceResult["parts"][number]): EditOp {
  if (part.kind === "standard-component") return {op: "add_part", ref: part.entry.ref, from: part.entry.from, to: part.entry.to};
  if (part.kind === "ic") {
    const {ref, at, rotation, mounting} = part.entry;
    return {op: "add_part", ref, at, rotation, ...(mounting ? {mounting} : {})};
  }
  const {ref, at, rotation, rows, cols} = part.entry;
  return {op: "add_part", ref, at, rotation, ...(rows > 1 || cols > 1 ? {rows, cols} : {})};
}

// The breadboards the placer added or moved apart for the circuit, and what goes across them.
function breadboardsReport(planned: ProjectFile): string {
  const {board} = planned;
  if (board.type !== "breadboard") return "";
  const across = partsAcross(planned);
  return [
    `Now ${aBreadboard(board)}.`, breadboardPlacesText(board),
    across.length && `${joinList(across)} ${across.length === 1 ? "goes" : "go"} across two.`,
  ].filter(Boolean).join(" ");
}

// What the placer did, worded for an agent; `planned` is the board with it on.
function placeReport(result: AutoplaceResult, options: ReturnType<typeof readAutoplaceOptions>, planned: ProjectFile, on?: Record<string, string>) {
  const {stats, unplaced} = result;
  const boards = partsByBreadboard(planned);
  const spacing = {compact: "close together", normal: "with a free hole round each chip", roomy: "with a free hole round every part"}[stats.spacing];
  return {
    result: `${stats.placed} of ${plural(stats.toPlace, "part")} placed ${spacing}${stats.cuts ? `, with ${plural(stats.cuts, "strip cut")}` : ""}.`,
    ...(result.board ? {breadboards: breadboardsReport(planned)} : {}),
    ...(boards ? {boards} : {}),
    ...(stats.routed ? {routable: `The autorouter (on its fast setting) wired ${stats.routed.made} of ${plural(stats.routed.connections, "connection")} on it.`} : {}),
    ratsnest: `${stats.ratsnest} holes of straight lines still to wire.`,
    ...(unplaced.length ? {notPlaced: unplaced.map(part => ({ref: part.ref, why: why(part.reason, planned.board, options.addBreadboards, on?.[part.id])}))} : {}),
    settings: options,
  };
}
