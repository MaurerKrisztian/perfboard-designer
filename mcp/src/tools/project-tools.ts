import {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js";
import * as z from "zod";
import {fileVersionFor, ProjectFile} from "../editor";
import {EXAMPLE_IDS, EXAMPLES, exampleProject} from "../examples";
import {editOp} from "../edit-ops";
import {applyEdits, isEditError, pinsOf} from "../edit-project";
import {heldProject, holdProject, saveHeldProject, unknownProjectId} from "../project-handles";
import {expectNetsInput, keepExpectNets, keptProject, projectIdInput, projectInput, projectSource, readBack} from "../project-source";
import {checkedProject} from "../checked-project";
import {failure, reply} from "../reply";

// Making and changing the projects kept here: new_project, edit_project and get_project.

const DEFAULT_COLS = 30;
const DEFAULT_ROWS = 20;

export function registerProjectTools(server: McpServer) {
  server.registerTool("new_project", {
    title: "New project",
    description: "Starts a project kept here under a projectId: a blank board, or one of the example projects (perfboard://examples/...) to copy from. Returns the projectId and the project file. Then add parts and wires with edit_project, and pass the projectId to every other tool instead of the whole file.",
    inputSchema: {
      cols: z.number().int().min(1).max(500).optional().describe(`Holes across. ${DEFAULT_COLS} when left out.`),
      rows: z.number().int().min(1).max(500).optional().describe(`Holes down. ${DEFAULT_ROWS} when left out.`),
      type: z.enum(["perfboard", "stripboard"]).optional().describe("perfboard (default): a separate pad per hole. stripboard: copper strips joining every hole along each row (or column)."),
      strips: z.enum(["horizontal", "vertical"]).optional().describe("A stripboard's strips: along rows (horizontal, default) or columns."),
      name: z.string().optional().describe("The project's name, used by make_share_link."),
      example: z.enum(EXAMPLE_IDS).optional().describe(`Start from an example instead of a blank board: ${Object.entries(EXAMPLES).map(([id, e]) => `"${id}" (${e.title})`).join(", ")}.`),
    },
    annotations: {readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false},
  }, async ({cols, rows, type, strips, name, example}) => {
    let project: ProjectFile;
    if (example) {
      if (cols || rows || type || strips) return failure("An example comes with its board: leave out cols, rows, type and strips, and change it with edit_project's set_board.");
      project = exampleProject(example)!;
    } else {
      if (strips && type !== "stripboard") return failure("`strips` is for a stripboard: add type \"stripboard\".");
      project = blankProject(cols ?? DEFAULT_COLS, rows ?? DEFAULT_ROWS, type === "stripboard" ? strips ?? "horizontal" : undefined);
    }
    const held = await holdProject(project, {name: name ?? (example ? EXAMPLES[example].title : undefined)});
    return reply({...checkedProject(held), project: held.project});
  });

  server.registerTool("edit_project", {
    title: "Edit project",
    description: "Changes a project kept here, by a list of ops applied in order: add_part, update_part (move, turn, change value or ref), remove_parts, add_wire (from/to, or a `path` of holes made into one wire per leg), update_wire, remove_wires, set_board, add_cuts / remove_cuts (stripboard), set_pad (a note on a hole), set_description (what the board is and how it works, for whoever opens it), set_build_order (the steps to build it in, when the automatic order isn't the one). If any op can't be done, none are. Returns what changed, where the pins of added or moved parts landed, and the board checked as validate_project does (with any expectNets remembered for it, which stay saved as the project's required connections); when it has no errors, also its nets. get_project returns the whole file. The goal is a board that's right, looks neat and is easy to solder, not just the shortest wires: parts in tidy rows near what they connect to, connectors at the edges, straight wires with few corners and no crossing you can avoid, none over a part's body. Before giving the user the link, look at it (render_board with format \"png\"), rework what's messy and check it again.",
    inputSchema: {
      projectId: projectIdInput,
      project: projectInput.describe("A whole project file to start from instead of a projectId: it's kept here and the reply gives its new projectId."),
      ops: z.array(editOp).min(1),
      expectNets: expectNetsInput,
    },
    annotations: {readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false},
  }, async ({projectId, project, ops, expectNets}) => {
    const from = await projectSource({project, projectId});
    if ("error" in from) return failure(from.error);
    const kept = await keptProject(from);
    if ("error" in kept) return failure(kept.error, kept.details);
    const {held} = kept;

    let result;
    try {
      result = applyEdits(held.project, ops);
    } catch (err) {
      if (isEditError(err)) return failure(err.message);
      throw err;
    }
    const read = readBack(result.project, "These ops would leave entries the editor can't read, so no change was made:");
    if ("error" in read) return failure(read.error, read.details);

    keepExpectNets(held, expectNets, read.project);
    await saveHeldProject(held);
    return reply({
      changes: result.changes,
      ...(result.placed.length ? {pins: pinsOf(held.project, result.placed)} : {}),
      ...checkedProject(held),
    });
  });

  server.registerTool("get_project", {
    title: "Get project",
    description: "The whole project file of a project kept here, as the editor would save it (through version 8, preserving component identities and optional requirements), one entry per line.",
    inputSchema: {projectId: z.string()},
    annotations: {readOnlyHint: true, destructiveHint: false, openWorldHint: false},
  }, async ({projectId}) => {
    const held = await heldProject(projectId);
    if (!held) return failure(unknownProjectId(projectId));
    return reply({projectId: held.id, revision: held.revision, ...(held.name ? {name: held.name} : {}), project: held.project});
  });
}

// An empty board; a stripboard when it has strips.
function blankProject(cols: number, rows: number, strips?: "horizontal" | "vertical"): ProjectFile {
  const board: ProjectFile["board"] = strips ? {type: "stripboard", cols, rows, strips, cuts: []} : {type: "perfboard", cols, rows};
  const empty = {pads: [], wires: [], placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: [], customIcs: []};
  return {version: fileVersionFor({board, ...empty}), board, ...empty};
}
