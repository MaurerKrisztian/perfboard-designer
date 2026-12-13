import {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js";
import * as z from "zod";
import {
  boardProgress, checkBoard, computeNets, type NetPin, pinName, placedIds, type ProjectFile, requirementsFollowSchematic, type SavedSchematic,
  schematicChecks, schematicConnections, symbolPins,
} from "../editor";
import {projectIdInput, projectInput, projectSource, readSource} from "../project-source";
import {reply, failure} from "../reply";
import {partFields, partTitleOf, schematicPinNames} from "../schematic-spec";

// get_schematic: the project's schematic in words, for an agent: its parts, nets and problems, and
// how far the board has got with it. Other formats expose reusable inputs or exact geometry.

export function registerSchematicTools(server: McpServer) {
  server.registerTool("get_schematic", {
    title: "Get schematic",
    description: 'Read the schematic. The default summary includes parts, nets, unused and open pins, problems, and board progress. Use format "spec" for a reusable list of parts and connections, or "drawing" for exact symbol positions, locks, pin ends, wires, labels and notes. Edit incrementally with edit_project. For a picture use render_board with view "schematic".',
    inputSchema: {
      project: projectInput, projectId: projectIdInput,
      format: z.enum(["summary", "spec", "drawing"]).optional()
        .describe("spec uses REF.number pins for create_circuit. drawing coordinates are in schematic grid units."),
    },
    annotations: {readOnlyHint: true, destructiveHint: false, openWorldHint: false},
  }, async ({project, projectId, format}) => {
    const from = await projectSource({project, projectId});
    if ("error" in from) return failure(from.error);
    const read = readSource(from.raw);
    if ("error" in read) return failure(read.error);
    const board = read.project;
    const schematic = board.schematic;
    if (!schematic) {
      return reply({
        schematic: "none",
        next: "edit_project's set_schematic draws one: from the circuit's parts and nets (parts not on the board wait to be placed), or from the board as it's wired (fromBoard: true).",
      });
    }
    if (format === "drawing") return reply({...schematic, symbols: schematic.symbols.map(symbol => ({
      ...symbol, pins: symbolPins(symbol),
    }))});
    return reply(describeSchematic(board, schematic, format === "spec"));
  });
}

function describeSchematic(project: ProjectFile, schematic: SavedSchematic, spec: boolean) {
  const connections = schematicConnections(schematic);
  const onBoard = placedIds(project);
  const byId = new Map(schematic.symbols.map(symbol => [symbol.id, symbol]));
  // A pin as get_nets writes it: "U1.8 VCC", "D1.K", "R1.1".
  const name = (symbolId: string, pin: number, label?: string) => {
    const symbol = byId.get(symbolId);
    if (spec) return `${symbol?.ref}.${pin}`;
    const netPin: NetPin = {ref: symbol?.ref ?? "?", kind: symbol?.part.kind ?? "standard-component", pin, ...(label ? {label} : {}), at: [0, 0]};
    return pinName(netPin);
  };
  const parts = schematic.symbols.map(symbol => {
    const fields = partFields(symbol.part);
    const title = partTitleOf(symbol.part);
    return {
      ref: symbol.ref, ...fields, ...(symbol.variant ? {variant: symbol.variant} : {}),
      ...(!spec && title !== fields.part ? {name: title} : {}),
      ...(!spec ? {id: symbol.id, onBoard: onBoard.has(symbol.id), ...(symbol.locked ? {locked: true} : {})} : {}),
    };
  });
  // A pin's name as the symbol shows it (a transistor's B).
  const labelOf = (symbolId: string, pin: number) => {
    const symbol = byId.get(symbolId);
    return symbol ? schematicPinNames(symbol).find(item => item.pin === pin)?.label : undefined;
  };
  const nets = connections.nets
    .filter(net => net.pins.length > 1 || net.pins.length === 1 && net.labels.length)
    .map(net => ({...(net.name ? {name: net.name} : {}), pins: net.pins.map(pin => name(pin.symbolId, pin.pin, pin.name ?? labelOf(pin.symbolId, pin.pin)))}));
  const unused = connections.noConnects.flatMap(mark => mark.pin && !mark.joined ? [name(mark.pin.symbolId, mark.pin.pin, labelOf(mark.pin.symbolId, mark.pin.pin))] : []);
  if (spec) return {parts, nets, unused};
  const unconnected = connections.unconnected.map(pin => name(pin.symbolId, pin.pin, labelOf(pin.symbolId, pin.pin)));
  const boardParts = [...project.placedIcs, ...project.placedStandardComponents, ...project.placedAdvancedComponents]
    .map(part => ({id: part.instanceId ?? part.ref, ref: part.ref}));
  const problems = schematicChecks(schematic, boardParts, connections).map(({level, message}) => ({level, message}));

  // How far the board has got with it, while its connections are the requirements.
  const placed = schematic.symbols.filter(symbol => onBoard.has(symbol.id)).length;
  const inStep = requirementsFollowSchematic(project);
  let progress: Record<string, unknown> = {partsPlaced: `${placed} of ${schematic.symbols.length}`};
  if (inStep && project.requirements) {
    const actual = computeNets(project);
    const check = boardProgress(project, actual.nets, checkBoard(project, actual));
    progress = {
      ...progress,
      connectionsWired: `${check.wired} of ${check.nets}`,
      status: check.complete ? "The board is built as drawn." : check.boardError ? "Check board wiring or placement." : check.status,
      ...(check.conflicts.length ? {conflicts: check.conflicts.map(issue => issue.message)} : {}),
      ...(placed < schematic.symbols.length ? {toPlace: parts.filter(part => !part.onBoard).map(part => part.ref)} : {}),
    };
  } else if (!inStep) {
    progress.outOfStep = "The saved requirements differ from the drawing. Inspect both before replacing either. Use set_schematic with fromRequirements: true and replace: true to draw the saved requirements.";
  }
  return {
    parts, nets, ...(unused.length ? {unused} : {}), ...(unconnected.length ? {unconnected} : {}),
    problems: problems.length ? problems : "none",
    board: progress,
  };
}
