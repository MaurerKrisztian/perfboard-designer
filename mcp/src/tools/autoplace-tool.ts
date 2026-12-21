import {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js";
import * as z from "zod";
import {
  autoplace, type AutoplaceResult, type UnplacedReason, DEFAULT_AUTOPLACE_OPTIONS, DEFAULT_AUTOROUTE_OPTIONS, partsToPlace, placedIds, PLACE_EFFORTS, PLACE_SPACINGS,
  DIP_MOUNTINGS, type PlaceEffort, type ProjectFile, readAutoplaceOptions,
} from "../editor";
import {applyEdits, isEditError, pinsOf} from "../edit-project";
import type {EditOp} from "../edit-ops";
import {previewLink, replaceHeldProject, saveHeldProject} from "../project-handles";
import {keptProject, projectIdInput, projectInput, projectSource, readBack} from "../project-source";
import {checkedProject} from "../checked-project";
import {layoutInput, layoutView, otherLayout, withLayoutView} from "../layout-source";
import {failure, reply} from "../reply";
import {joinList, plural} from "../text";

// autoplace: the editor's own auto-placer (src/project-file/autoplace/, behind To place's Auto-place)
// putting the parts a project plans but hasn't placed yet (its schematic's symbols, an imported
// netlist's parts, the other build's) on the board, each near what it's wired to. What it places goes
// on as edit_project's add_part by ref, so every rule of placing a planned part holds. Only the words
// are this server's.

const d = DEFAULT_AUTOPLACE_OPTIONS;
const byDefault = (value: unknown) => ` Default ${JSON.stringify(value)}.`;

// The settings, with `effort` the server's own default.
const settingsInput = (effort: PlaceEffort) => z.object({
  icMounting: z.enum(DIP_MOUNTINGS).optional().describe(`How to mount new DIP chips on a perfboard or stripboard. Modules and existing parts keep their mounting.${byDefault(d.icMounting)}`),
  spacing: z.enum(PLACE_SPACINGS).optional().describe(`Room between parts: "compact" (as close as they fit: the smallest board, hardest to wire), "normal" (a free hole round each chip and module), "roomy" (a free hole round every part: easiest to wire and solder), or "auto" (lays it out all three ways, has the autorouter try each, and keeps the one it wires best, the most compact of equals).${byDefault(d.spacing)}`),
  connectorsAtEdges: z.boolean().optional().describe(`Parts whose front has to face out (screw terminals, jacks, USB sockets: get_part's front) go at the board's edge facing out; other connectors and battery holders near an edge.${byDefault(d.connectorsAtEdges)}`),
  decouplingNearChips: z.boolean().optional().describe(`A capacitor between a chip's supply and ground goes right beside that chip's supply pins.${byDefault(d.decouplingNearChips)}`),
  effort: z.enum(PLACE_EFFORTS).optional().describe(`"thorough": several layouts, the best kept (a few seconds); "fast": a quick one.${byDefault(effort)}`),
}).optional().describe("How it lays the parts out: the editor's Auto-place settings. Each one left out is its default; the reply gives them all as used.");

// Why a part wasn't placed, and what may help; a board keeping space round it for parts off it has
// had that tried too.
function why(reason: UnplacedReason, space: boolean): string {
  switch (reason) {
    case "no-room": return space
      ? "no room for it on the board or in the space round it: make the board, or that space (offBoardSpace), bigger with set_board, or place it yourself with add_part"
      : "no room for it on the board as it is: make the board bigger (set_board), give it space round the board for parts off it (offBoardSpace), or place it yourself with add_part";
    case "unknown": return "nothing in the catalog to place for it";
    case "checks": return "everywhere it fitted it would have made a problem the board's checks find: place it yourself with add_part";
  }
}

// `effort` is how hard it looks when the agent doesn't say: the editor's default, unless the server
// has its own (createServer()'s autoplaceEffort).
export function registerAutoplaceTool(server: McpServer, effort: PlaceEffort = d.effort) {
  server.registerTool("autoplace", {
    title: "Auto-place",
    description: "Places the parts the project plans but hasn't placed yet (the schematic's symbols from create_circuit or set_schematic, an imported netlist's parts, the other build's) with the editor's own auto-placer (its Auto-place button), so you needn't work out holes: each near what it's wired to, chips first, connectors at the edges facing out, decoupling capacitors beside their chips, on a stripboard pins of one net along a strip (with the cuts that keep nets apart), on a breadboard chips across the channel and each net sharing strips. It never moves a part already on the board, and checks what it places with the board's own checks. Then call autoroute to wire it, and render_board (format \"png\") to look. `refs` places just those parts; dryRun reports where they'd go without changing anything; try other settings (spacing) by calling it again after remove_parts, or edit with add_part/update_part what you'd place differently.",
    inputSchema: {
      projectId: projectIdInput,
      project: projectInput.describe("A whole project file to start from instead of a projectId: it's kept here and the reply gives its new projectId."),
      settings: settingsInput(effort),
      refs: z.array(z.string()).min(1).optional().describe('Place only these planned parts, by ref, e.g. ["R5", "C3"]; the rest stay to place. Left out: every part still to place.'),
      dryRun: z.boolean().optional().describe("Change nothing: only report where it would place them."),
      layout: layoutInput,
    },
    annotations: {readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false},
  }, async ({projectId, project, settings, refs, dryRun, layout = "board"}) => {
    const from = await projectSource({project, projectId});
    if ("error" in from) return failure(from.error);
    const kept = await keptProject(from);
    if ("error" in kept) return failure(kept.error, kept.details);
    const {held} = kept;
    const current = layoutView(held.project, layout);

    const waiting = partsToPlace(current.requirements, placedIds(current));
    if (!waiting.length) {
      return failure("Nothing to place: every part the project plans is on the board already. Draw the circuit first (create_circuit, or edit_project's set_schematic), or place a part of your own with add_part.");
    }
    let ids: string[] | undefined;
    if (refs) {
      const byRef = new Map(waiting.map(part => [part.ref.toUpperCase(), part.id]));
      const unknown = refs.filter(ref => !byRef.has(ref.trim().toUpperCase()));
      if (unknown.length) {
        return failure(`${joinList(unknown)} ${unknown.length === 1 ? "isn't a part" : "aren't parts"} still to place. Still to place: ${joinList(waiting.map(part => part.ref))}.`);
      }
      ids = refs.map(ref => byRef.get(ref.trim().toUpperCase()) as string);
    }

    const options = readAutoplaceOptions({effort, ...settings});
    const result = autoplace(current, options, {...(ids ? {ids} : {}), route: DEFAULT_AUTOROUTE_OPTIONS});
    const preview = !from.held ? await previewLink(held) : {};
    const report = placeReport(result, options, !!current.board.offBoardSpace);
    if (dryRun) {
      const placed = {...current, placedIcs: [...current.placedIcs], placedStandardComponents: [...current.placedStandardComponents], placedAdvancedComponents: [...current.placedAdvancedComponents]};
      for (const part of result.parts) {
        if (part.kind === "ic") placed.placedIcs.push(part.entry);
        else if (part.kind === "standard-component") placed.placedStandardComponents.push(part.entry);
        else placed.placedAdvancedComponents.push(part.entry);
      }
      return reply({
        projectId: held.id, ...preview, dryRun: "Nothing was changed: call autoplace again without dryRun to place them so.", ...report,
        ...(result.parts.length ? {pins: pinsOf(placed as ProjectFile, result.parts.map(part => part.entry.ref))} : {}),
      });
    }

    // Placed as add_part by ref: every part at once, or else one at a time, so a part edit_project
    // refuses is reported and the rest still go on.
    const ops = placingOps(result);
    const other = otherLayout(held.project, layout);
    let edited: ProjectFile | undefined;
    const refused: string[] = [];
    try {
      edited = applyEdits(current, ops, other).project;
    } catch (err) {
      if (!isEditError(err)) throw err;
      edited = current;
      for (const op of ops) {
        try {
          edited = applyEdits(edited, [op], other).project;
        } catch (each) {
          if (!isEditError(each)) throw each;
          refused.push(each.message);
        }
      }
    }
    const read = readBack(withLayoutView(held.project, layout, edited), "The placed parts would leave entries the editor can't read, so no change was made:");
    if ("error" in read) return failure(read.error, read.details);
    replaceHeldProject(held, read.project);
    await saveHeldProject(held);
    const now = layoutView(held.project, layout);
    const onBoard = new Set([...now.placedIcs, ...now.placedStandardComponents, ...now.placedAdvancedComponents].map(entry => entry.ref));
    const placedRefs = result.parts.map(part => part.entry.ref).filter(ref => onBoard.has(ref));
    const checked = checkedProject(held, layout);
    return reply({
      ...preview,
      ...report,
      ...(placedRefs.length ? {pins: pinsOf(now, placedRefs)} : {}),
      ...(refused.length ? {refused} : {}),
      next: placedRefs.length
        ? "Wire it with autoroute, then look at it with render_board (format \"png\")."
        : "Make room (set_board for a bigger board), then call autoplace again.",
      ...(!checked.ok && placedRefs.length ? {unwired: "Until it's wired, the check below finds the placed parts' pins connected to nothing and their connections missing: autoroute wires them."} : {}),
      ...checked,
    });
  });
}

// What placing the parts takes, as edit_project's ops: each part by its ref where the placer put it,
// and on a stripboard the cuts that keep their nets apart.
function placingOps(result: AutoplaceResult): EditOp[] {
  const ops: EditOp[] = result.parts.map(part => {
    if (part.kind === "standard-component") return {op: "add_part", ref: part.entry.ref, from: part.entry.from, to: part.entry.to};
    if (part.kind === "ic") {
      const {ref, at, rotation, mounting} = part.entry;
      return {op: "add_part", ref, at, rotation, ...(mounting ? {mounting} : {})};
    }
    const {ref, at, rotation, rows, cols} = part.entry;
    return {op: "add_part", ref, at, rotation, ...(rows > 1 || cols > 1 ? {rows, cols} : {})};
  });
  if (result.cuts.length) ops.push({op: "add_cuts", at: result.cuts});
  return ops;
}

// What the placer did, worded for an agent.
function placeReport(result: AutoplaceResult, options: ReturnType<typeof readAutoplaceOptions>, space: boolean) {
  const {stats, unplaced} = result;
  const spacing = {compact: "close together", normal: "with a free hole round each chip", roomy: "with a free hole round every part"}[stats.spacing];
  return {
    result: `${stats.placed} of ${plural(stats.toPlace, "part")} placed ${spacing}${stats.cuts ? `, with ${plural(stats.cuts, "strip cut")}` : ""}.`,
    ...(stats.routed ? {routable: `The autorouter (on its fast setting) wired ${stats.routed.made} of ${plural(stats.routed.connections, "connection")} on it.`} : {}),
    ratsnest: `${stats.ratsnest} holes of straight lines still to wire.`,
    ...(unplaced.length ? {notPlaced: unplaced.map(part => ({ref: part.ref, why: why(part.reason, space)}))} : {}),
    settings: options,
  };
}
