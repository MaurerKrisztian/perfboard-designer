import {LayoutState} from "../../state/LayoutState";
import {useEffect, useLayoutEffect, useRef} from "react";
import {createPortal} from "react-dom";
import {SchematicState} from "../../state/SchematicState";
import {ProjectState} from "../../state/ProjectState";
import {ShortcutRegistry} from "../../features/shortcut-keys";
import {
  boardPartOf, copySchematic, deleteSchematicSelection, duplicateSchematic, editSchematicItem, editSymbol, hasSchematicCopy,
  mirrorSchematic, pasteSchematic, placeSymbolOnBoard, rotateSchematic, selectAllSchematic, selectedSymbols,
  showSymbolOnBoard, toggleSchematicHighlight,
} from "../../features/schematic/schematic-actions";
import {toggleLocks, valueKind} from "../../features/schematic/schematic-modify";
import {armNetLabel, pickSchematicTool, placeLabel, placeText, wireClick} from "../../features/schematic/schematic-tools";
import {connectionsOf, netKey, netMarks} from "../../features/schematic/schematic-document";
import {fitSchematic, sheetToClient} from "../../features/schematic/schematic-view";
import {useStore} from "../lib/store";
import {useEditor} from "../hooks/use-editor";
import {SchematicPicker} from "./SchematicPicker";
import {SchematicLayoutDialog} from "./SchematicLayoutDialog";
import {ValueField} from "./SchematicInspector";
import {
  closeSchematicDialog as close, ContextPick, openSchematicDialog as open, schematicUi, ValuePick,
} from "./schematic-ui";

export function SchematicEditing() {
  const dialog = useStore(schematicUi, state => state.dialog);
  const project = useEditor(() => ProjectState.current?.id);
  const sheet = useEditor(() => SchematicState.current);
  useEffect(() => {
    const context = (event: Event) => open({kind: "context", ...(event as CustomEvent<ContextPick>).detail});
    const value = (event: Event) => {
      const pick = (event as CustomEvent<ValuePick>).detail;
      const symbol = SchematicState.current?.symbols.find(s => s.id === pick.id);
      if (symbol && valueKind(symbol.part).has) open({kind: "value", ...pick});
      else editSymbol(pick.id);
    };
    document.addEventListener("schematic-context", context);
    document.addEventListener("schematic-value", value);
    const add = ShortcutRegistry.add({key: "a", scope: "schematic", description: "Search for a part to add.", event: () => {
      const p = SchematicState.pointer;
      const at = p && sheetToClient(p.x, p.y);
      open({kind: "add", anchor: at && {clientX: at.x, clientY: at.y}});
    }});
    const find = ShortcutRegistry.add({key: "f", ctrl: true, scope: "schematic", description: "Find a part or net.", event: () => open({kind: "find"})});
    return () => {
      document.removeEventListener("schematic-context", context);
      document.removeEventListener("schematic-value", value);
      add();
      find();
      close();
    };
  }, [project]);
  if (!dialog) return null;
  switch (dialog.kind) {
    case "layout": return sheet && <SchematicLayoutDialog onClose={close}/>;
    case "add":
    case "find":
    case "replace": return <SchematicPicker find={dialog.kind === "find"}
      anchor={dialog.kind === "add" ? dialog.anchor : undefined} replace={dialog.kind === "replace" ? dialog.id : undefined}/>;
    case "value":
    case "context": return createPortal(<AtPointer key={dialog.kind} pick={dialog}/>, document.body);
  }
}

// Keep the entire menu reachable, including next to the edges of a split pane or phone.
function AtPointer({pick}: {pick: ContextPick | ValuePick}) {
  const box = useRef<HTMLDivElement>(null);
  const inline = "id" in pick;
  const symbol = inline && SchematicState.current?.symbols.find(s => s.id === pick.id);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const position = () => {
      el.style.left = Math.max(6, Math.min(pick.clientX - (inline ? 60 : 0), innerWidth - el.offsetWidth - 6)) + "px";
      el.style.top = Math.max(6, Math.min(pick.clientY - (inline ? 20 : 0), innerHeight - el.offsetHeight - 6)) + "px";
    };
    position();
    const observer = new ResizeObserver(position);
    observer.observe(el);
    if (!inline) el.querySelector("button")?.focus({preventScroll: true});
    const outside = (e: Event) => {if (!el.contains(e.target as Node)) close();};
    const keys = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
      if (!inline && ["ArrowUp", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
        const buttons = Array.from(el.querySelectorAll("button"));
        const index = buttons.findIndex(btn => btn === document.activeElement);
        buttons[(index + buttons.length + (e.key === "ArrowDown" ? 1 : -1)) % buttons.length]?.focus();
      }
      e.stopPropagation();
    };
    document.addEventListener("keydown", keys);
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside);
    window.addEventListener("resize", position);
    return () => {
      observer.disconnect();
      document.removeEventListener("keydown", keys);
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside);
      window.removeEventListener("resize", position);
    };
  }, [pick, inline]);
  return (
    <div className={inline ? "schematic-popup" : "menu-panel schematic-popup"} ref={box}>
      {symbol ? <ValueField symbols={[symbol]} onClose={close}/> : !inline && <ContextMenu pick={pick}/>}
    </div>
  );
}

function ContextMenu({pick}: {pick: ContextPick}) {
  const {item, at} = pick;
  const sheet = SchematicState.current;
  const symbols = selectedSymbols();
  const single = SchematicState.selected.length === 1;
  const id = single && item?.kind === "symbol" && item.id;
  const net = sheet && connectionsOf(sheet).nets.find(n => item?.kind === "wire" ? n.wires.includes(item.index)
    : item?.kind === "label" && n.labels.includes(item.index));
  const key = net && netKey(net);
  // The build a part's placed on or shown on: the one open.
  const onBuild = LayoutState.active === "breadboard" ? "breadboard" : "board";
  const action = (label: string, run: () => void) => <button type="button" onClick={() => {close(); run();}}>{label}</button>;
  return (
    <>
      {!item && <>
        {action("Add a part…", () => open({kind: "add", anchor: pick}))}
        {action("Find part or net…", () => open({kind: "find"}))}
        {action("Add text here…", () => void placeText(at))}
        {hasSchematicCopy() && action("Paste", pasteSchematic)}
        {action("Select all", selectAllSchematic)}
        {action("Fit drawing", fitSchematic)}
      </>}
      {single && item && ["symbol", "label", "text"].includes(item.kind) &&
        action(item.kind === "label" ? "Rename…" : "Edit…", () => void editSchematicItem(item))}
      {id && action("Replace part…", () => open({kind: "replace", id}))}
      {id && (boardPartOf(id) ? action(`Show on ${onBuild}`, () => showSymbolOnBoard(id))
        : action(`Place on ${onBuild}`, () => placeSymbolOnBoard(id)))}
      {(!item || item.kind === "wire") && <>
        {action("Start wire here", () => {pickSchematicTool("wire"); wireClick(at, false);})}
        {action("Label here…", async () => {
          await armNetLabel();
          if (SchematicState.tool.kind === "label") {
            placeLabel(at);
            pickSchematicTool("select");
          }
        })}
      </>}
      {net && key && action("Highlight net", () => toggleSchematicHighlight(key, netMarks(net)))}
      {item && (symbols.length > 0 || item.kind === "label") && <>
        {action("Rotate", () => rotateSchematic())}
        {action("Mirror", mirrorSchematic)}
        {symbols.length > 0 && action(symbols.every(s => s.locked) ? "Unlock position" : "Lock position", toggleLocks)}
      </>}
      {item && <>
        {action("Copy", copySchematic)}
        {action("Duplicate", duplicateSchematic)}
        {action("Delete", deleteSchematicSelection)}
      </>}
    </>
  );
}
