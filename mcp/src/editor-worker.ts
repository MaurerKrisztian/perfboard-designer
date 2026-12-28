// One short-lived browser worker per request. Reuse the MCP handlers and their
// input validators, with private in-memory handles instead of a network transport.
import type {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js";
import * as z from "zod";
import {registerCatalogTools} from "./tools/catalog-tools";
import {registerProjectTools} from "./tools/project-tools";
import {registerAutoplaceTool} from "./tools/autoplace-tool";
import {registerAutorouteTool} from "./tools/autoroute-tool";
import {registerBoardTools} from "./tools/board-tools";
import {registerSchematicTools} from "./tools/schematic-tools";
import {registerShareLinkTools, PUBLIC_EDITOR_URL} from "./tools/share-link-tools";
import {heldProject, holdProject} from "./project-handles";
import {drawnView, layoutOfOps, layoutView} from "./layout-source";
import {editOp, type GivenOp} from "./edit-ops";
import {partList, type ProjectFile, readShareFragment, relayoutSchematic, requirementsFollowSchematic} from "./editor";

type Result = {isError?: boolean; content: {text?: string}[]};
type Args = Record<string, unknown>;
type Step = {tool: string; args: Args};
const handlers = new Map<string, (args: Args) => Promise<Result>>();
const local = {
  registerTool(name: string, config: {inputSchema: z.ZodRawShape}, call: (args: Args) => Promise<Result>) {
    const schema = z.strictObject(config.inputSchema);
    handlers.set(name, args => call(schema.parse(args)));
  },
} as unknown as McpServer;
registerCatalogTools(local);
registerProjectTools(local);
registerAutoplaceTool(local, "fast");
registerAutorouteTool(local);
registerBoardTools(local);
registerSchematicTools(local);
registerShareLinkTools(local, PUBLIC_EDITOR_URL);

async function execute({project, steps, breadboard, link, name, expectNets}: {
  project: ProjectFile; steps: Step[]; breadboard: boolean; link?: string; name?: string; expectNets?: string[][];
}) {
  if (!Array.isArray(steps) || steps.length < 1 || steps.length > 8) throw new Error("Invalid tool plan.");
  const ops = steps[0].args.ops;
  const sheet = project.schematic;
  if (sheet && steps.length === 1 && steps[0].tool === "edit_project" &&
    Array.isArray(ops) && ops.length > 1 && ops.every(op => op?.op === "update_symbol" && op.locked === undefined)) {
    if (project.requirements && !requirementsFollowSchematic(project)) throw new Error("Resolve conflicting requirements before changing placement.");
    const positions = new Map<string, Pick<typeof sheet.symbols[number], "at" | "rotation" | "mirror">>();
    for (const move of z.array(editOp).max(60).parse(ops)) {
      if (move.op !== "update_symbol") throw new Error("Invalid move.");
      const symbol = sheet.symbols.find(s => s.ref.toUpperCase() === move.ref.toUpperCase());
      if (!symbol || symbol.locked || positions.has(symbol.id)) throw new Error("Unknown, locked or repeated symbol " + move.ref);
      positions.set(symbol.id, {at: move.at ?? symbol.at, rotation: move.rotation ?? symbol.rotation, mirror: move.mirror ?? symbol.mirror});
    }
    const schematic = relayoutSchematic(sheet, {positions, preservePositions: true, connections: "prefer-wires"});
    if (schematic === sheet) throw new Error("Could not reconnect these positions safely.");
    return {project: {...project, schematic}, changed: true, schematicOnly: false, reports: [], breadboard, name, expectNets};
  }
  let held = await holdProject(project, {name, expectNets});
  const reports: {tool: string; text: string}[] = [];
  let share: string | undefined;
  let picture: ProjectFile | undefined;
  let view: string | undefined;
  let changed = false;
  let schematicOnly = false;
  for (const {tool, args} of steps) {
    if (!args || typeof args !== "object" || ["project", "projectId", "store", "storeAs", "editorUrl", "link"].some(k => k in args)) {
      throw new Error("Invalid project arguments.");
    }
    const params = {...args};
    if (tool === "get_schematic") delete params.reviewPlacement;
    const starts = ["new_project", "create_circuit", "read_share_link"].includes(tool);
    if (starts || tool === "list_parts" || (tool === "get_part" && params.ref === undefined)) {
      if (tool === "read_share_link") {
        const fragment = link?.slice(link.indexOf("#") + 1).trim() ?? "";
        if (readShareFragment(fragment)?.kind !== "embedded") throw new Error("Paste a self-contained project link.");
        params.link = fragment;
      }
      if (tool === "new_project" && params.example) throw new Error("Use File → Open Example Project to open an example.");
    } else {
      params.projectId = held.id;
      // The side in front, unless its ops say which one they're for.
      if (["edit_project", "autoplace", "autoroute", "get_nets", "get_pin_positions", "validate_project", "render_board", "show_board"].includes(tool)
        && params.view === undefined) {
        const meant = tool === "edit_project" && Array.isArray(params.ops) ? layoutOfOps(params.ops as GivenOp[]) : undefined;
        params.layout ??= (meant === "both" ? undefined : meant) ?? (breadboard ? "breadboard" : "board");
      }
    }
    // Images use the browser's renderer, including for the MCP Apps show_board view.
    if (tool === "show_board" || (tool === "render_board" && (params.format === "png" ||
      (!params.format && !params.area) || params.view === "schematic"))) {
      const drawn = drawnView(held.project, params.view as Parameters<typeof drawnView>[1], params.layout as Parameters<typeof drawnView>[2]);
      if (typeof drawn !== "string" || !["board","breadboard","schematic"].includes(drawn)) throw new Error("Unknown view.");
      view = drawn;
      if (view === "schematic" && !held.project.schematic) throw new Error("No schematic yet. Ask to draw one from the board.");
      picture = structuredClone(layoutView(held.project, view === "breadboard" ? "breadboard" : "board"));
      continue;
    }
    // get_project normally exports the entire file and a handle. Only expose circuit facts
    // in the assistant. Include intended nets even on a schematic with no physical parts.
    if (tool === "get_project") {
      if (Object.keys(args).length) throw new Error("get_project takes no arguments.");
      const active = layoutView(held.project, breadboard ? "breadboard" : "board");
      const {type, cols, rows} = active.board;
      const panels = active.board.panels?.map(p => ({
        id: p.id, name: p.name, type: p.type, x: p.x, y: p.y, cols: p.cols, rows: p.rows, holeNames: p.holeNames,
        ...(p.type === "stripboard" ? {strips: p.strips, cuts: p.cuts} : {}),
      }));
      const parts = partList(active).filter(p => !p.hardwareIcon).map(({ref, part, value, at}) => ({ref, part, value, at}));
      const sheet = await handlers.get("get_schematic")!({projectId: held.id, format: "spec"});
      const schematic = sheet.isError ? undefined : JSON.parse(sheet.content[0].text!);
      reports.push({tool, text: JSON.stringify({board: {type, cols, rows, panels}, schematic, parts, wires: active.wires.length})});
      continue;
    }
    // Replacing a drawing here only affects the scratch copy. The editor asks
    // explicitly before committing it to the original project.
    const ops = params.ops;
    const conversion = tool === "edit_project" && Array.isArray(ops) && ops.length === 1 &&
      ops[0]?.op === "set_schematic" && ops[0].fromBoard === true && !params.expectNets;
    if (conversion) ops[0].replace = true;
    const run = handlers.get(tool);
    if (!run) throw new Error("Unsupported editor tool.");
    const revision = held.revision;
    const result = await run(params);
    const text = result.content[0]?.text ?? "";
    if (result.isError) throw new Error(tool + " · " + text.slice(0, 800));
    if (starts) {
      const next = await heldProject(JSON.parse(text).projectId);
      if (!next) throw new Error("Project unavailable.");
      held = next;
      breadboard = false;
    }
    if (starts || revision !== held.revision || conversion) {
      schematicOnly = !changed && conversion && (params.layout === "breadboard") === breadboard;
      changed = true;
      picture = undefined;
      view = undefined;
    }
    if (tool === "make_share_link") share = JSON.parse(text).link;
    else if (tool !== "read_share_link") {
      const report = tool === "render_board" ? text : JSON.stringify(JSON.parse(text), (key, value) =>
        ["project", "projectId", "previewUrl", "link", "revision", "instanceId", "custom", "description"].includes(key)
          ? undefined : value);
      reports.push({tool, text: report.slice(0, 80000) + (report.length > 80000 ? "\n… (truncated)" : "")});
    }
  }
  return {reports, share, picture, view, changed, schematicOnly,
    project: held.project, name: held.name, expectNets: held.expectNets, breadboard};
}

self.onmessage = ({data}) => {
  void execute(data).then(result => self.postMessage({result})).catch(error => {
    self.postMessage({error: String(error.message || error).slice(0, 900)});
  });
};
