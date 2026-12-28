import {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js";
import * as z from "zod";
import {
  breadboardBlocks, breadboardShape, buildSteps, computeNets, describeBuildSteps, GridPos, hasLayoutItems, layoutProjectWires, offBoardSpace, partPins, ProjectFile,
} from "../editor";
import {holdProject, previewLink, saveHeldProject} from "../project-handles";
import {OpError} from "../edit-error";
import {holeGiven} from "../op-holes";
import {
  expectNetsFor, expectNetsInput, holeInput, keepExpectNets, projectIdInput, projectInput, projectSource, readSource, withExpectedNets,
} from "../project-source";
import {boardSummary, partCount} from "../project-summary";
import {netsReport} from "../nets-report";
import {renderBoard} from "../render-board";
import {boardPng, MAX_PNG_HOLES, schematicPng} from "../board-png";
import {validateLayout} from "../validate";
import {failure, pngReply, reply, textReply} from "../reply";
import {errorMessage, offBoard, outsideSpace, placeOf, plural, showPlace} from "../text";
import {drawnView, layoutFor, layoutInput, layoutSaid, layoutView, viewInput} from "../layout-source";

// Looking at a board: validate_project, get_nets, get_pin_positions, get_build_steps and
// render_board. Each takes a project kept here or a whole file.

// Above this many holes, render_board asks for an area instead of drawing the whole board as text.
const MAX_RENDERED_HOLES = 6000;
// Holes closer than this in a PNG are too small to read: the reply suggests `area`.
const MIN_READABLE_HOLE_PX = 20;

export function registerBoardTools(server: McpServer) {
  server.registerTool("validate_project", {
    title: "Validate project",
    description: "Checks a project file and lists every problem with where it is: entries the editor would leave out, unknown parts, pins off the board, two parts' pins in one hole (an error, but for a part plugged into female headers, every pin in a female-header's socket; two parts' leads, a warning), overlapping parts, wires that connect nothing (a loose end, or no pins on their net), duplicate wires, a two-lead part with both leads on one net or strip (shorted out), IC pins and two-lead parts' leads connected to nothing, supply rails shorted together (a positive supply and ground, two different voltages, a battery's two terminals; VCC with 5V or GND with AGND is one rail), polarized parts in backwards (an LED, an electrolytic capacitor or + and − pins the wrong way round on the supply rails, or a diode conducting straight across the supply), and on a stripboard, pins or wire ends in a cut hole. The rails are pins named like VCC, GND or 5V, battery holders' terminals, and holes noted with a rail's name (\"+9V\"). With expectNets, every connection missing from the board or extra on it is an error (and a kept project saves them as its required connections). Without them, enabled saved requirements check intended connections, missing components/pins and unused pins; unspecified pins produce an incomplete-coverage warning, not a full match. Notes list what's worth a look but often meant: a wire passing over a pin or lead without ending there (so not joined to it), a strip joining a chip's own pins, and wires crossing each other (fine: insulated jumpers). The editor shows people the same problems at the same levels. Fix all errors before making a link. A project sent whole is kept here: the reply's projectId stands for it in every other tool.",
    inputSchema: {project: projectInput, projectId: projectIdInput, expectNets: expectNetsInput, layout: layoutInput},
    annotations: {readOnlyHint: false, destructiveHint: false, openWorldHint: false},
  }, async ({project, projectId, expectNets, layout}) => {
    const from = await projectSource({project, projectId});
    if ("error" in from) return failure(from.error);
    const revision = from.held?.revision;
    const nets = from.held ? keepExpectNets(from.held, expectNets, layout) : expectNetsFor(expectNets).expectNets;
    const {ok, project: read, view, layout: checked, leftOut, problems, notes} = validateLayout(from.held?.project ?? from.raw, layout, nets);
    if (from.held && (expectNets || from.held.revision !== revision)) await saveHeldProject(from.held);
    // A file sent whole is kept as the editor reads it, with expectNets saved in it.
    const held = from.held ?? (read ? await holdProject(withExpectedNets(read, nets, checked), {...(nets ? {expectNets: nets} : {})}) : undefined);
    const keptPartly = !from.held && read && leftOut > 0;
    return reply({
      ok,
      ...(held ? {projectId: held.id} : {}),
      ...(held && !from.held ? await previewLink(held) : {}),
      ...(keptPartly ? {kept: "The copy kept under projectId leaves out the entries that couldn't be read, so its wire indexes can differ from the file's."} : {}),
      ...(read && view ? {...layoutSaid(read, checked), board: boardSummary(view.board), parts: partCount(view), wires: view.wires.length} : {}),
      problems,
      ...(notes.length ? {notes} : {}),
    });
  });

  server.registerTool("get_nets", {
    title: "Get nets",
    description: "Which pins the board connects: every net with its name (from its pins, e.g. GND), its pins (\"U1.8 VCC\" for a chip's pin, \"D1.K\" or \"C1.+\" for a polarized lead, \"R1.1\" otherwise) and the wires on it (indexes into wires). Also pins connected to nothing, wires that connect no pins, junctions (holes where three or more things are joined) and crossings (where a wire goes over another wire or over a hole without joining it). Wires are insulated jumpers: a wire joins only the holes at its two ends, so crossings are information, not connections or shorts. On a stripboard the strips connect too.",
    inputSchema: {project: projectInput, projectId: projectIdInput, layout: layoutInput},
    annotations: {readOnlyHint: true, destructiveHint: false, openWorldHint: false},
  }, async ({project, projectId, layout}) => {
    const from = await projectSource({project, projectId});
    if ("error" in from) return failure(from.error);
    const {project: whole, view: read, layout: shown, wireIndex, problems} = validateLayout(from.raw, layout);
    if (!whole || !read) return failure("The project couldn't be read.", problems);
    const errors = problems.filter(p => p.severity === "error").length;
    return reply({
      ...layoutSaid(whole, shown), board: boardSummary(read.board),
      ...(errors ? {errors: `validate_project finds ${plural(errors, "error")}: these are the nets of the board as the editor would read it.`} : {}),
      ...netsReport(read, computeNets(read), layoutProjectWires(read), wireIndex),
    });
  });

  server.registerTool("get_pin_positions", {
    title: "Get pin positions",
    description: "Where every placed part's pins land, as [column, row] holes (on a breadboard with the `hole`'s printed name too, \"A:e5\"), with pin numbers and labels (e.g. U1 pin 8 VCC), after rotation, plus holes a part's body covers. Use it to route wires to the right holes. The project file doesn't store these: they follow from each part's anchor, rotation and footprint.",
    inputSchema: {
      project: projectInput,
      projectId: projectIdInput,
      refs: z.array(z.string()).optional().describe('Only these parts, e.g. ["U1", "R2"]. All parts when omitted.'),
      layout: layoutInput,
    },
    annotations: {readOnlyHint: true, destructiveHint: false, openWorldHint: false},
  }, async ({project, projectId, refs, layout}) => {
    const from = await projectSource({project, projectId});
    if ("error" in from) return failure(from.error);
    const whole = readSource(from.raw);
    if ("error" in whole) return failure(whole.error);
    const shown = layoutFor(whole.project, layout);
    const read = {project: layoutView(whole.project, shown)};
    const {board} = read.project;
    const wanted = refs?.map(ref => ref.toUpperCase());
    const parts = partPins(read.project)
      .filter(part => !wanted || wanted.includes(part.ref.toUpperCase()))
      .map(({ref, kind, part, known, pins, mountingHole, cornerMount, coveredHoles}) => ({
        ref, kind, part, ...(known ? {} : {unknownPart: true}), pins: pins.map(pin => {
          const hole = placeOf(board, pin.at);
          return {...pin, ...(typeof hole === "string" ? {hole} : {})};
        }), ...(mountingHole ? {mountingHole, ...(cornerMount ? {cornerMount} : {})} : {}), ...(coveredHoles.length ? {coveredHoles} : {}),
      }));
    return reply({...layoutSaid(whole.project, shown), board: boardSummary(board), parts});
  });

  server.registerTool("get_build_steps", {
    title: "Get build steps",
    description: "The order to build the board in, a step at a time, as the editor's build mode, the shared board's page and the project PDF walk the builder through it: the board's own build order (edit_project's set_build_order), else the automatic one: strip cuts; the parts, lowest first so the board rests on them when it's turned over to solder (resistors and diodes, sockets and headers, small capacitors and transistors, LEDs, electrolytics and regulators, connectors and tall parts, modules); then the wire links and the copper side's solder bridges and wiring; and last a test before the chips go into their sockets and the parts plugged into female headers into theirs (soldered in with the sockets). A link on the component side that shares a hole with a part's pin goes in with that part, as the two go through the hole together and are soldered as one joint, and one a part sits over goes in just before that part; `tip` says how. Each thing comes with what it is, where it goes and `as`, how set_build_order names it; each wire to cut (not a solder bridge) with `length`: the piece to cut and the insulation to strip off each end, in mm (its run along the board, hole to hole, a little more where a link rises over what it crosses, and what each end takes: through the board to solder below, onto a joint on the copper side, into a terminal or a plug). A lead to a part off the board is measured as drawn, to be cut longer.",
    inputSchema: {project: projectInput, projectId: projectIdInput},
    annotations: {readOnlyHint: true, destructiveHint: false, openWorldHint: false},
  }, async ({project, projectId}) => {
    const from = await projectSource({project, projectId});
    if ("error" in from) return failure(from.error);
    const read = readSource(from.raw);
    if ("error" in read) return failure(read.error);
    const board = read.project;
    if (!hasLayoutItems(board) && board.breadboard && hasLayoutItems(board.breadboard)) {
      return failure("The build steps are for soldering the project's board, which has nothing on it: this circuit is only on breadboards, where parts and jumpers just plug in. render_board shows where each goes.");
    }
    const steps = buildSteps(board);
    const texts = describeBuildSteps(steps, board);
    return reply({
      order: board.build ? "the board's own (set_build_order), with anything it doesn't name where the automatic order puts it" : "automatic",
      steps: steps.map((step, i) => ({
        step: i + 1, title: step.title, ...(step.note ? {note: step.note} : {}), ...(step.copperSide ? {side: "copper side up"} : {}),
        items: step.items.map(item => {
          const text = texts.get(item.key);
          const as = item.kind === "part" ? item.ref : item.kind === "chip" ? {chip: item.ref}
            : item.kind === "wire" ? {wire: [board.wires[item.index].from, board.wires[item.index].to]}
            : item.kind === "cut" ? {cut: item.at} : "test";
          return {
            name: text?.name, what: text?.what, ...(text?.where ? {where: text.where} : {}), ...(text?.length ? {length: text.length} : {}),
            ...(text?.tip ? {tip: text.tip} : {}), as,
          };
        }),
      })),
    });
  });

  server.registerTool("render_board", {
    title: "Render board",
    description: "Draws the board as text, one cell per hole with column and row numbers (a breadboard's as they're printed on it): each part's pins by a key letter and pin number (a1, a2...), holes under a part's body, wire ends, the holes a wire runs over without joining them, strip cuts and holes with notes. Below it, which part each key is and every wire with its ends and net. Use it to see where there's free space and how wires run before placing parts or routing more. With format \"png\", a picture of the board as the editor draws it instead, to see how it looks: parts' bodies and where they reach, labels, wire colours. With view \"schematic\", a picture of the project's schematic (set_schematic draws one). To show the user the board, use show_board.",
    inputSchema: {
      project: projectInput,
      projectId: projectIdInput,
      area: z.union([z.object({from: holeInput, to: holeInput}), z.string()]).optional()
        .describe('Only this part of the board: two opposite corner holes, or a soldered board or breadboard by its letter, "B". The whole board when left out.'),
      format: z.enum(["text", "png"]).optional()
        .describe('"text" (default): the board as text. "png": a picture of it, 50 px per hole, scaled down to fit 1000 px.'),
      view: viewInput.describe('What to draw: "board" or "breadboard", as `layout` says too, or "schematic": the project\'s schematic as a PNG picture, as the editor draws it on paper (`area` and `format` don\'t apply).'),
      layout: layoutInput,
    },
    annotations: {readOnlyHint: true, destructiveHint: false, openWorldHint: false},
  }, async ({project, projectId, area, format, view, layout}) => {
    const from = await projectSource({project, projectId});
    if ("error" in from) return failure(from.error);
    const whole = readSource(from.raw);
    if ("error" in whole) return failure(whole.error);
    const drawn = drawnView(whole.project, view, layout);
    if (typeof drawn !== "string") return failure(drawn.error);
    if (drawn === "schematic") return pngSchematic(whole.project);
    const read = {project: layoutView(whole.project, drawn)};
    const {cols, rows} = read.project.board;
    let pick: Area | undefined;
    try {
      pick = area === undefined ? undefined : areaGiven(read.project, area);
    } catch (err) {
      if (err instanceof OpError) return failure(err.message);
      throw err;
    }
    if (format === "png") return pngBoard(read.project, pick);
    const size = pick ? (Math.abs(pick.to[0] - pick.from[0]) + 1) * (Math.abs(pick.to[1] - pick.from[1]) + 1) : cols * rows;
    if (size > MAX_RENDERED_HOLES) {
      return failure(`That's ${size} holes, too many to draw at once (up to ${MAX_RENDERED_HOLES}): give \`area\`, e.g. {"from": [0, 0], "to": [59, 39]}.`);
    }
    const space = offBoardSpace(read.project.board);
    if (pick && areaOffBoard(pick, cols, rows, space)) return failure(`\`area\` is ${space ? outsideSpace(cols, rows, space) : offBoard(cols, rows)}.`);
    return textReply(renderBoard(read.project, pick));
  });
}

// `breadboard`: the letter of the one it is, when it's a whole one.
type Area = {from: GridPos; to: GridPos; breadboard?: string};

// render_board's `area`: two corners, or a breadboard by its letter.
function areaGiven(project: ProjectFile, area: string | {from: readonly number[] | string; to: readonly number[] | string}): Area {
  if (typeof area !== "string") return {from: holeGiven(project, area.from, "`area.from`"), to: holeGiven(project, area.to, "`area.to`")};
  const {board} = project;
  if (board.panels) {
    const p = board.panels.find(p => p.id === area.trim().toUpperCase());
    if (!p) throw new OpError("Choose a board letter from " + board.panels.map(p => p.id).join(", "));
    return {from: [p.x, p.y], to: [p.x + p.cols - 1, p.y + p.rows - 1]};
  }
  const blocks = board.type === "breadboard" ? breadboardBlocks(board) : [];
  const block = blocks.find(({label}) => (label || "A") === area.trim().toUpperCase());
  if (board.type !== "breadboard" || !block) {
    const has = blocks.map(({label}) => `"${label}"`).join(", ");
    throw new OpError(`\`area\` "${area}" isn't a breadboard here${blocks.length > 1 ? ` (they're ${has})` : ""}: give two corner holes, {"from": …, "to": …}.`);
  }
  const {cols, rows} = breadboardShape(board.size);
  return {from: [block.left, block.top], to: [block.left + cols - 1, block.top + rows - 1], ...(block.label ? {breadboard: block.label} : {})};
}

// Whether an area misses the board (and the `space` round it, where a text drawing may reach).
function areaOffBoard({from, to}: Area, cols: number, rows: number, space = 0): boolean {
  const misses = (a: number, b: number, length: number) => Math.max(a, b) < -space || Math.min(a, b) >= length + space;
  return misses(from[0], to[0], cols) || misses(from[1], to[1], rows);
}

// render_board with view "schematic".
async function pngSchematic(project: ProjectFile) {
  if (!project.schematic) return failure("The project has no schematic: edit_project's set_schematic draws one.");
  try {
    const drawn = await schematicPng(project);
    if (!drawn) return failure("The project has no schematic.");
    const {symbols} = project.schematic;
    return pngReply(drawn.png, `${drawn.width}×${drawn.height} px picture of the schematic: ${plural(symbols.length, "part")}.`);
  } catch (err) {
    return failure(`The picture couldn't be drawn: ${errorMessage(err)}`);
  }
}

// render_board with format "png".
async function pngBoard(project: ProjectFile, area?: Area) {
  const {cols, rows} = project.board;
  if (cols * rows > MAX_PNG_HOLES) {
    return failure(`A ${cols}×${rows} board is too big to draw as a picture (up to ${MAX_PNG_HOLES} holes): use format "text" with \`area\`.`);
  }
  if (area && areaOffBoard(area, cols, rows)) return failure(`\`area\` is ${offBoard(cols, rows)}.`);
  try {
    const {png, width, height, holePx, shown} = await boardPng(project, area);
    const board = boardSummary(project.board);
    const part = area && (area.breadboard ? `breadboard ${area.breadboard}` : `${showPlace(project.board, shown.from)} to ${showPlace(project.board, shown.to)}`);
    const what = part ? `${part} of the ${board}` : `the ${board}`;
    const several = project.board.type === "breadboard" && project.board.arrangement && !area;
    const small = holePx < MIN_READABLE_HOLE_PX ? ` Too small to read: give \`area\` to zoom in${several ? ', one breadboard at a time ("A")' : ""}.` : "";
    return pngReply(png, `${width}×${height} px picture of ${what}, holes ${Math.round(holePx * 10) / 10} px apart.${small}`);
  } catch (err) {
    return failure(`The picture couldn't be drawn: ${errorMessage(err)}`);
  }
}
