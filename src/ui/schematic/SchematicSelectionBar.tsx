import {useDatasheetWords} from "../hooks/use-datasheet-words";
import {SchematicState} from "../../state/SchematicState";
import {PartState} from "../../state/PartState";
import {plannedPartValue} from "../../project-file/part-list";
import {
  deleteSchematicSelection, duplicateSchematic, editSchematicItem, mirrorSchematic, placeSymbolOnBoard, rotateSchematic,
  showSymbolOnBoard,
} from "../../features/schematic/schematic-actions";
import {toggleLocks} from "../../features/schematic/schematic-modify";
import {planName} from "../../features/schematic/schematic-parts";
import {requestRedraw} from "../../features/redraw-request";
import {ActionRow} from "../components/ActionRow";
import {Icon, IconName} from "../components/Icon";
import {shallowEqual, useEditor} from "../hooks/use-editor";
import {usePhoneLayout} from "../hooks/use-media-query";
import {cx} from "../lib/class-names";
import {activeLayoutName} from "../../features/layouts";
import {datasheetFor} from "../../parts/datasheets";
import {selectedMicrocontroller} from "../../features/programs";
import {openDatasheet} from "../lib/open-datasheet";
import {openProgram} from "../program/program-store";

// What can be done to what's selected on the schematic, as a bar floating over its bottom edge,
// as the board's selection bar: only what applies, so a finger has every action a key gives.

type Action = "program" | "edit" | "unlock" | "turn" | "mirror" | "place" | "show" | "datasheet" | "duplicate" | "delete";

// `short`: the label under the icon on a phone, where the bar is narrow.
const ACTIONS: Record<Action, {icon: IconName; label: string; short?: string; title: string}> = {
  program: {icon: "code", label: "Program", title: "Write what it does, as an Arduino sketch, and run it in the circuit (U)"},
  edit: {icon: "pencil", label: "Edit", title: "Its value, ref and pins (double-click)"},
  unlock: {icon: "unlock", label: "Unlock", title: "Unlock this part to move it"},
  turn: {icon: "rotate", label: "Turn", title: "A quarter turn (R)"},
  mirror: {icon: "flip", label: "Mirror", title: "Mirror left to right (X)"},
  place: {icon: "board", label: "Place on board", short: "Place", title: "Go to the board and place this part there"},
  show: {icon: "board", label: "Show on board", short: "On board", title: "Go to the board with this part selected"},
  datasheet: {icon: "datasheet", label: "Datasheet", title: "Open its datasheet (PDF)"},
  duplicate: {icon: "duplicate", label: "Duplicate", title: "Duplicate (Ctrl+D)"},
  delete: {icon: "trash", label: "Delete", title: "Delete (Del)"},
};

// The datasheet of the one symbol selected.
function selectedDatasheet() {
  const [item] = SchematicState.selected;
  const symbol = item?.kind === "symbol" ? SchematicState.current?.symbols.find(other => other.id === item.id) : undefined;
  return symbol && datasheetFor(symbol.part);
}

// What's selected, in a few words, and what applies to it.
function selection(): {label: string; actions: Action[]} {
  const schematic = SchematicState.current;
  const selected = SchematicState.selected;
  if (!schematic || !selected.length || SchematicState.tool.kind !== "select") return {label: "", actions: []};
  if (selected.length > 1) {
    const turnable = selected.some(item => item.kind === "symbol" || item.kind === "label");
    return {label: `${selected.length} selected`, actions: [...(turnable ? ["turn", "mirror"] as Action[] : []), "duplicate", "delete"]};
  }
  const [item] = selected;
  if (item.kind === "symbol") {
    const symbol = schematic.symbols.find(other => other.id === item.id);
    if (!symbol) return {label: "", actions: []};
    const value = plannedPartValue(symbol.part);
    const onBoard = PartState.parts.some(part => part.instanceId === symbol.id);
    return {
      label: `${symbol.ref} ${value ?? planName(symbol.part)}`,
      actions: [...(selectedMicrocontroller() ? ["program"] : []) as Action[], "edit", ...(symbol.locked ? ["unlock"] : ["turn", "mirror"]) as Action[], onBoard ? "show" : "place",
        ...(selectedDatasheet() ? ["datasheet"] : []) as Action[], "duplicate", "delete"],
    };
  }
  if (item.kind === "label") {
    const label = schematic.labels[item.index];
    return {label: label?.name ?? "Label", actions: ["edit", "turn", "duplicate", "delete"]};
  }
  if (item.kind === "text") return {label: "Text", actions: ["edit", "duplicate", "delete"]};
  if (item.kind === "wire") return {label: "Wire", actions: ["duplicate", "delete"]};
  return {label: "Unused pin mark", actions: ["delete"]};
}

function run(action: Action) {
  const [item] = SchematicState.selected;
  switch (action) {
    case "program":
      return openProgram(selectedMicrocontroller());
    case "edit":
      if (item) void editSchematicItem(item);
      return;
    case "unlock":
      return toggleLocks();
    case "turn":
      return rotateSchematic(true);
    case "mirror":
      return mirrorSchematic();
    case "place":
      if (item?.kind === "symbol") placeSymbolOnBoard(item.id);
      return;
    case "show":
      if (item?.kind === "symbol") showSymbolOnBoard(item.id);
      return;
    case "datasheet": {
      const sheet = selectedDatasheet();
      if (sheet) openDatasheet(sheet);
      return;
    }
    case "duplicate":
      return duplicateSchematic();
    case "delete":
      return deleteSchematicSelection();
  }
}

function deselect() {
  SchematicState.selected = [];
  requestRedraw();
}

export function SchematicSelectionBar() {
  const phone = usePhoneLayout();
  const label = useEditor(() => selection().label);
  const actions = useEditor(() => selection().actions, shallowEqual);
  // Placing and showing are on the build open: the breadboard, or the board.
  const build = useEditor(activeLayoutName);
  const datasheet = useDatasheetWords(selectedDatasheet);
  const words = (action: Action) => {
    const {label, short, title, icon} = ACTIONS[action];
    if (action === "datasheet" && datasheet) return {icon, short, ...datasheet};
    if (action !== "place" && action !== "show") return {icon, label, short, title};
    const on = build === "breadboard" ? "breadboard" : "board";
    return {
      icon: build === "breadboard" ? "breadboard" as IconName : icon,
      label: label.replace("board", on), short: short?.replace("board", on),
      title: title.replace(/the board/g, `the ${build}`),
    };
  };
  const button = (action: Action) => {
    const {icon, label, short, title} = words(action);
    return (
      <button key={action} data-action={action} className={action === "delete" ? "is-danger" : action === "place" ? "is-primary" : undefined}
        title={title} aria-label={label} onClick={() => run(action)}>
        <Icon name={icon}/>
        {short ? <><span className="label-long">{label}</span><span className="label-short">{short}</span></> : <span>{label}</span>}
      </button>
    );
  };
  return (
    <div id="schematicSelectionBar" className={cx("selection-bar item-bar", !phone && "is-in-pane")} role="toolbar" aria-label="Selected on the schematic" hidden={!actions.length}>
      <span className="selection-bar-label">{label}</span>
      <ActionRow key={label}>{actions.filter(action => action !== "delete").map(button)}</ActionRow>
      {actions.includes("delete") && button("delete")}
      <button className="selection-bar-close" title="Deselect (Esc)" aria-label="Deselect" onClick={deselect}>
        <Icon name="x"/>
      </button>
    </div>
  );
}
