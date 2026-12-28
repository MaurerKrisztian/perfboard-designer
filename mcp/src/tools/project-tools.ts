import {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js";
import * as z from "zod";
import {BREADBOARD_SIZES, DEFAULT_APPEARANCES, DEFAULT_PERFBOARD_GRID, fileVersionFor, ProjectFile} from "../editor";
import {appearanceInput, resolveAppearance} from "../board-appearance";
import {EXAMPLE_IDS, EXAMPLES, exampleProject} from "../examples";
import {breadboardArrangement, breadboardGap, circuitFields, editOp} from "../edit-ops";
import {applyEdits, isEditError, pinsOf} from "../edit-project";
import {heldProject, holdProject, previewLink, saveHeldProject, unknownProjectId} from "../project-handles";
import {expectNetsInput, keepExpectNets, keptProject, projectIdInput, projectInput, projectSource, readBack} from "../project-source";
import {checkedProject} from "../checked-project";
import {layoutFor, layoutInput, layoutOfOps, layoutView, otherLayout, withLayoutView} from "../layout-source";
import {failure, reply} from "../reply";

// Making and changing the projects kept here: new_project, edit_project and get_project.

const DEFAULT_STRIPBOARD_GRID = {cols: 30, rows: 20};

export function registerProjectTools(server: McpServer) {
  server.registerTool("new_project", {
    title: "New project",
    description: "Start a blank board or copy an example project. Returns the projectId and project file. When previewUrl is present, give it to the user before editing so they can follow live. For a schematic from parts and nets, use create_circuit instead.",
    inputSchema: {
      cols: z.number().int().min(1).max(500).optional().describe(`Holes across. Defaults to ${DEFAULT_PERFBOARD_GRID.cols} for perfboard or ${DEFAULT_STRIPBOARD_GRID.cols} for stripboard.`),
      rows: z.number().int().min(1).max(500).optional().describe(`Holes down. Defaults to ${DEFAULT_PERFBOARD_GRID.rows} for perfboard or ${DEFAULT_STRIPBOARD_GRID.rows} for stripboard.`),
      type: z.enum(["perfboard", "stripboard", "breadboard"]).optional().describe("perfboard (default): a separate pad per hole. stripboard: copper strips joining every hole along each row (or column). breadboard: solderless breadboards to plug parts into, one or several (the project's own board stays a blank perfboard, to solder it on later)."),
      size: z.enum(BREADBOARD_SIZES).optional().describe('Breadboards: "half" (400 holes, 30 columns, default), "full" (830 holes, 63 columns) or "mini" (170 holes, 17 columns, no power rails).'),
      arrangement: breadboardArrangement.describe('Several breadboards, a string per row of them: ["AB"] has B to the right of A, ["A","B"] below it. As edit_project\'s set_breadboard takes it.'),
      gap: breadboardGap.describe("Empty rows between a breadboard and the one below it: 2 (default) for a 0.9\" wide dev board to go across the two, 3 for a 1.0\" one."),
      strips: z.enum(["horizontal", "vertical"]).optional().describe("A stripboard's strips: along rows (horizontal, default) or columns."),
      appearance: appearanceInput,
      name: z.string().optional().describe("The project's name, used by make_share_link."),
      example: z.enum(EXAMPLE_IDS).optional().describe(`Start from an example instead of a blank board: ${Object.entries(EXAMPLES).map(([id, e]) => `"${id}" (${e.title})`).join(", ")}.`),
    },
    annotations: {readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false},
  }, async ({cols, rows, type, size, arrangement, gap, strips, name, example, appearance}) => {
    let project: ProjectFile;
    if (example) {
      if (cols || rows || type || strips || size || arrangement || gap !== undefined) {
        return failure("An example comes with its board: leave out cols, rows, type, size, arrangement, gap and strips, and change it with edit_project's set_board.");
      }
      project = exampleProject(example)!;
    } else {
      if (strips && type !== "stripboard") return failure("`strips` is for a stripboard: add type \"stripboard\".");
      if ((size || arrangement || gap !== undefined) && type !== "breadboard") return failure("`size`, `arrangement` and `gap` are for breadboards: add type \"breadboard\".");
      if (type === "breadboard" && (cols || rows || appearance)) return failure("Breadboards come in sizes: give `size` and `arrangement` instead of cols, rows and appearance.");
      const grid = type === "stripboard" ? DEFAULT_STRIPBOARD_GRID : DEFAULT_PERFBOARD_GRID;
      project = blankProject(cols ?? grid.cols, rows ?? grid.rows, type === "stripboard" ? strips ?? "horizontal" : undefined);
    }
    let places: string[] = [];
    try {
      setInitialAppearance(project.board, appearance);
      if (type === "breadboard") {
        const {project: view, changes} = applyEdits(layoutView(project, "breadboard"), [{op: "set_breadboard", size, arrangement, gap}]);
        project = withLayoutView(project, "breadboard", view);
        places = changes;
      }
    } catch (error) {
      if (isEditError(error)) return failure(`${error.reason} No project was made.`);
      throw error;
    }
    const held = await holdProject(project, {name: name ?? (example ? EXAMPLES[example].title : undefined)});
    return reply({...await previewLink(held), ...(places.length ? {changes: places} : {}), ...checkedProject(held, layoutFor(held.project)), project: held.project});
  });

  server.registerTool("create_circuit", {
    title: "Create a circuit and draw its schematic",
    description: 'Start a project from a circuit in one call. Give components or parts, and the nets between them. No coordinates required. Example {"components":{"R1":"resistor 1k","D1":"red LED","J1":"screw-terminal-2"},"nets":{"VCC":["J1.1","R1.1"],"OUT":["R1.2","D1.A"],"GND":["D1.K","J1.2"]}}. Returns a projectId. When previewUrl is present, give it to the user before editing so they can follow live. Use edit_project for incremental changes and render_board with view "schematic" for a PNG.',
    inputSchema: {name: z.string().optional(), appearance: appearanceInput, ...circuitFields},
    annotations: {readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false},
  }, async ({name, appearance, ...circuit}) => {
    let result;
    try {
      const project = blankProject(DEFAULT_PERFBOARD_GRID.cols, DEFAULT_PERFBOARD_GRID.rows);
      setInitialAppearance(project.board, appearance);
      result = applyEdits(project, [{op: "set_schematic", ...circuit}]);
    } catch (error) {
      if (isEditError(error)) return failure(error.message);
      throw error;
    }
    const read = readBack(result.project, "The editor cannot read these entries. No project was created.");
    if ("error" in read) return failure(read.error, read.details);
    const held = await holdProject(read.project, {name});
    return reply({
      projectId: held.id, revision: held.revision, ...await previewLink(held), changes: result.changes,
      next: 'Look at it with render_board (view "schematic") or get_schematic. To build it: autoplace, then autoroute, then render_board (format "png"). For breadboards, start with autoplace layout "breadboard"; for a soldered board, set its type and size first with edit_project\'s set_board.',
    });
  });

  server.registerTool("edit_project", {
    title: "Edit project",
    description: "Apply ops in order, all or none. update_part edits refs and values even before placement. Edit the schematic incrementally with add_symbol, update_symbol (position, rotation, mirror, lock), remove_symbols, connect, disconnect, rename_net, set_unused, set_schematic_text or auto_layout. set_schematic draws a complete circuit or derives one from the board or requirements. Replacing a drawing requires replace: true. remove_schematic keeps the required connections. Board ops include add_part (place a symbol by ref), update_part, update_footprint, remove_parts, add_wire, update_wire, remove_wires, set_board, set_panel (add, update or remove soldered boards, holes like B:A1, jumpers between boards), add_cuts, remove_cuts, set_pad, set_description and set_build_order. With layout \"breadboard\" (or set_breadboard among the ops) the board ops build it on the project's breadboards instead: set_breadboard sizes and arranges them; holes go by the names printed on them (\"A:e5\", \"A:top +12\"); no solder paths, cuts or build order; a hole takes one lead or wire end, and a wire to a pin by name goes in an empty hole of its strip. Returns changes and the board check as validate_project does. A board with parts still to place can report errors even after the edit succeeds. Use get_project for the file and render_board to see the result.",
    inputSchema: {
      projectId: projectIdInput,
      project: projectInput.describe("A whole project file to start from instead of a projectId: it's kept here and the reply gives its new projectId."),
      ops: z.array(editOp).min(1),
      expectNets: expectNetsInput,
      layout: layoutInput,
    },
    annotations: {readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false},
  }, async ({projectId, project, ops, expectNets, layout: given}) => {
    const from = await projectSource({project, projectId});
    if ("error" in from) return failure(from.error);
    const kept = await keptProject(from);
    if ("error" in kept) return failure(kept.error, kept.details);
    const {held} = kept;
    const meant = given ?? layoutOfOps(ops);
    if (meant === "both") {
      return failure("These ops are for both builds: set_breadboard is the breadboard's; set_board, set_panel, cuts, a build order and solder paths are the soldered board's. Do each in an edit of its own. No change was made.");
    }
    const layout = layoutFor(held.project, meant);

    let result;
    try {
      result = applyEdits(layoutView(held.project, layout), ops, otherLayout(held.project, layout));
    } catch (err) {
      if (isEditError(err)) return failure(err.message);
      throw err;
    }
    const read = readBack(withLayoutView(held.project, layout, result.project), "These ops would leave entries the editor can't read, so no change was made:");
    if ("error" in read) return failure(read.error, read.details);

    keepExpectNets(held, expectNets, layout, read.project);
    await saveHeldProject(held);
    return reply({
      changes: result.changes,
      ...(result.placed.length ? {pins: pinsOf(layoutView(held.project, layout), result.placed)} : {}),
      ...checkedProject(held, layout),
      ...(!from.held ? await previewLink(held) : {}),
    });
  });

  server.registerTool("get_project", {
    title: "Get project",
    description: "The whole project file of a project kept here, as the editor would save it (preserving component identities, optional requirements and the schematic), one entry per line. The hosted MCP also returns previewUrl to watch future edits.",
    inputSchema: {projectId: z.string()},
    annotations: {readOnlyHint: true, destructiveHint: false, openWorldHint: false},
  }, async ({projectId}) => {
    const held = await heldProject(projectId);
    if (!held) return failure(unknownProjectId(projectId));
    return reply({projectId: held.id, revision: held.revision, ...await previewLink(held), ...(held.name ? {name: held.name} : {}), project: held.project});
  });
}

// An empty board; a stripboard when it has strips.
function blankProject(cols: number, rows: number, strips?: "horizontal" | "vertical"): ProjectFile {
  const board: ProjectFile["board"] = strips ? {type: "stripboard", cols, rows, strips, cuts: []} : {type: "perfboard", cols, rows};
  board.appearance = {...DEFAULT_APPEARANCES[board.type]};
  const empty = {pads: [], wires: [], placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: [], customIcs: []};
  return {version: fileVersionFor({board, ...empty}), board, ...empty};
}

function setInitialAppearance(board: ProjectFile["board"], input: z.infer<typeof appearanceInput>) {
  if (board.type === "breadboard" || input === undefined) return;
  board.appearance = resolveAppearance(board.type, input, board.appearance);
}
