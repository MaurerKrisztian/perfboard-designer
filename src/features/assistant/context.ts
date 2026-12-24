import {checkBoard} from "../../project-file/board-checks";
import {computeNets, pinName} from "../../project-file/nets";
import {partList, plannedPartValue} from "../../project-file/part-list";
import {requiredPartName} from "../../project-file/part-plans";
import {problemText} from "../../project-file/problem-text";
import type {ProjectFile} from "../../project-file/project-file";
import {schematicChecks} from "../../project-file/schematic/schematic-checks";
import {BoardState} from "../../state/BoardState";
import {PartState} from "../../state/PartState";
import {SchematicState} from "../../state/SchematicState";
import {SelectionState} from "../../state/SelectionState";
import {WorkspaceState} from "../../state/WorkspaceState";
import {boardSnapshot} from "../project/save-project";
import {connectionsOf} from "../schematic/schematic-document";
import type {Context} from "./api";

const label = (text: string) => text.trim().slice(0, 64);
const issue = (text: string) => text.slice(0, 160);
const selectedSymbols = () => {
  const ids = new Set(SchematicState.selected.flatMap(item => item.kind === "symbol" ? [item.id] : []));
  return SchematicState.current?.symbols.filter(symbol => ids.has(symbol.id)).slice(0, 12) ?? [];
};

export function contextLabel() {
  const schematic = WorkspaceState.focus === "schematic";
  const board = schematic ? "schematic" : BoardState.setup.type;
  const refs = (schematic ? selectedSymbols() : SelectionState.parts.slice(0, 12)).map(part => part.ref);
  return board + (refs.length ? " · " + refs.join(", ") : "");
}

function part(ref: string, name: string, value?: string) {
  return {ref: label(ref), name: label(name) || label(ref), value: label(value ?? "") || undefined};
}

// When parts are selected, include only their nets. Keep their pins first on large rails.
function relatedNets<P extends {ref: string}>(nets: {name?: string; pins: P[]}[], refs: Set<string>, describe: (pin: P) => string) {
  const selected = (pin: P) => refs.has(pin.ref);
  return nets.filter(net => refs.size ? net.pins.some(selected) : net.pins.length > 1)
    .slice(0, 8).map(net => {
      const pins = [...net.pins].sort((a, b) => Number(selected(b)) - Number(selected(a)))
        .slice(0, 16).map(pin => label(describe(pin)));
      return {name: label(net.name || "") || "Net " + pins[0].slice(0, 60), pins};
    });
}

// Never serialize the project, even in a draft. Pick only the fields exposed by the UI.
export function boardContext(project: ProjectFile, selection: string[], edit = false): Context {
  const refs = new Set(selection.slice(0, 12));
  const connections = computeNets(project);
  const parts = refs.size || edit ? partList(project).filter(row => !row.hardwareIcon && (!refs.size || refs.has(row.ref))) : [];
  const problems = checkBoard(project, connections).map(problem => problemText(problem, project));
  return {
    board: project.board.type,
    ...(edit ? {edit: true} : {}),
    selection: parts.slice(0, 12).map(row => part(row.ref, row.part, row.value)),
    nets: relatedNets(connections.nets, refs, pinName),
    issues: problems.filter(p => !refs.size || p.refs.some(ref => refs.has(ref)))
      .slice(0, 10).map(p => issue(p.title + ". " + p.detail)),
  };
}

// Take one fresh snapshot on Send. Never use a previous project's debounced Nets panel data.
export function circuitContext(): Context {
  if (WorkspaceState.focus !== "schematic") {
    return boardContext(boardSnapshot(), SelectionState.parts.map(item => item.ref));
  }
  const schematic = SchematicState.current;
  if (!schematic) return {board: "schematic", selection: [], nets: [], issues: []};
  const symbols = selectedSymbols();
  const ids = new Set(symbols.map(symbol => symbol.id));
  const connections = connectionsOf(schematic);
  const checks = schematicChecks(schematic, PartState.parts.map(p => ({id: p.instanceId, ref: p.ref})), connections);
  return {
    board: "schematic",
    selection: symbols.map(s => part(s.ref, requiredPartName(s.part), plannedPartValue(s.part))),
    nets: relatedNets(connections.nets, new Set(symbols.map(s => s.ref)),
      pin => `${pin.ref}.${pin.pin}${pin.name ? " " + pin.name : ""}`),
    issues: checks.filter(p => !ids.size || p.symbols.some(id => ids.has(id)))
      .slice(0, 10).map(p => issue(p.message)),
  };
}
