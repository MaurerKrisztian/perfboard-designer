import {useState} from "react";
import {SchematicState} from "../../state/SchematicState";
import type {SchematicSymbol} from "../../project-file/schematic/schematic-file";
import {editSymbol, renameLabel, selectedSymbols, toggleSchematicHighlight} from "../../features/schematic/schematic-actions";
import {arrangeSelection, changeValues, toggleLocks, valueKind} from "../../features/schematic/schematic-modify";
import {armNetLabel, placeLabel, pickSchematicTool} from "../../features/schematic/schematic-tools";
import {connectionsOf, netKey, netMarks} from "../../features/schematic/schematic-document";
import {planName} from "../../features/schematic/schematic-parts";
import {shallowEqual, useEditor} from "../hooks/use-editor";
import {setSheet} from "../layout/layout-store";
import {openSchematicDialog} from "./schematic-ui";
import {Icon} from "../components/Icon";

export function ValueField({symbols, onClose}: {symbols: SchematicSymbol[]; onClose?: () => void}) {
  const values = new Set(symbols.map(s => s.part.kind === "ic" ? "" : s.part.value ?? ""));
  const first = values.size === 1 ? Array.from(values)[0] : "";
  const [text, setText] = useState(first);
  const [error, setError] = useState("");
  return (
    <form className="schematic-value" onSubmit={event => {
      event.preventDefault();
      const reason = changeValues(symbols, text);
      if (reason) return setError(reason);
      setError("");
      onClose?.();
    }}>
      <input type="text" className="ask-input" aria-label="Value" autoComplete="off" spellCheck={false}
        ref={node => {if (node && onClose && document.activeElement !== node) node.select();}}
        placeholder={values.size > 1 ? "Mixed values" : "Value"} value={text}
        onChange={event => {setText(event.target.value); setError("");}}
        onKeyDown={event => {
          if (event.key !== "Escape") return;
          event.stopPropagation();
          setText(first);
          setError("");
          event.currentTarget.blur();
          onClose?.();
        }}/>
      <button type="submit" className="btn-primary" aria-label="Apply value" title="Apply value (Enter)"
        disabled={!onClose && text === first && values.size === 1}><Icon name="check"/></button>
      {error && <span role="alert">{error}</span>}
    </form>
  );
}

function ConnectionInspector() {
  const item = useEditor(() => SchematicState.selected.length === 1 ? SchematicState.selected[0] : undefined);
  const sheet = useEditor(() => SchematicState.current);
  const lit = useEditor(() => SchematicState.highlight?.key);
  if (!sheet || !item || (item.kind !== "wire" && item.kind !== "label")) return null;
  const net = connectionsOf(sheet).nets.find(n => (item.kind === "wire" ? n.wires : n.labels).includes(item.index));
  if (!net) return null;
  const key = netKey(net);
  const label = item.kind === "label" ? item.index : net.labels[0];
  const wire = item.kind === "wire" && sheet.wires[item.index];
  const addLabel = async () => {
    if (!wire) return;
    await armNetLabel();
    if (SchematicState.tool.kind !== "label" || sheet !== SchematicState.current) return;
    placeLabel(wire.from);
    pickSchematicTool("select");
  };
  return (
    <section className="schematic-inspector" aria-label="Selected connection">
      <strong>{net.name ?? "Unnamed net"} · {net.pins.length} {net.pins.length === 1 ? "pin" : "pins"}</strong>
      {net.pins.length > 0 && <span>{net.pins.map(pin => pin.ref + "." + pin.pin).join(", ")}</span>}
      <div className="reqs-actions">
        {key && <button onClick={() => {
          setSheet(undefined);
          toggleSchematicHighlight(key, netMarks(net));
        }}>{lit === key ? "Clear highlight" : "Highlight net"}</button>}
        {label !== undefined ? <button onClick={() => void renameLabel(label)}>Rename…</button>
          : <button onClick={() => void addLabel()}>Add label…</button>}
      </div>
    </section>
  );
}

export function SchematicInspector() {
  const sheet = useEditor(() => SchematicState.current);
  const symbols = useEditor(selectedSymbols, shallowEqual);
  const active = useEditor(() => SchematicState.tool.kind === "select");
  if (!sheet || !active) return null;
  if (!symbols.length) return <ConnectionInspector/>;
  const single = symbols.length === 1 ? symbols[0] : undefined;
  const allLocked = symbols.every(s => s.locked);
  const units = new Set(symbols.map(s => {
    const {unit} = valueKind(s.part);
    return unit ?? (s.part.kind !== "ic" && s.part.definitionId);
  }));
  const editable = units.size === 1 && symbols.every(s => valueKind(s.part).has);
  const pins = single ? connectionsOf(sheet).nets.flatMap(net =>
    net.pins.filter(pin => pin.symbolId === single.id).map(pin => ({pin, net}))).sort((a, b) => a.pin.pin - b.pin.pin) : [];
  return (
    <section className="schematic-inspector" aria-label="Selected parts">
      <strong>{single ? single.ref + " · " + planName(single.part) : symbols.length + " parts selected"}</strong>
      {editable && <ValueField key={JSON.stringify(symbols.map(s => [s.id, s.part]))} symbols={symbols}/>}
      <div className="reqs-actions">
        {single && <button onClick={() => editSymbol(single.id)}>Edit</button>}
        {single && <button onClick={() => openSchematicDialog({kind: "replace", id: single.id})}>Replace</button>}
        <button title="Keep position and orientation during layout and moves" onClick={toggleLocks}>{allLocked ? "Unlock" : "Lock"}</button>
        {!single && <>
          <button onClick={() => arrangeSelection(1)}>Align row</button>
          <button onClick={() => arrangeSelection(0)}>Align column</button>
          {symbols.length > 2 && <>
            <button onClick={() => arrangeSelection(0, true)}>Space across</button>
            <button onClick={() => arrangeSelection(1, true)}>Space down</button>
          </>}
        </>}
      </div>
      {single && <details>
        <summary>Pin connections ({pins.length})</summary>
        {pins.map(({pin, net}) => (
          <button className="schematic-pin" key={pin.pin} onClick={() => {
            setSheet(undefined);
            const key = netKey(net);
            if (key) toggleSchematicHighlight(key, netMarks(net));
          }}>
            <span>{pin.pin} {pin.name}</span>
            <span>{net.name ?? (net.pins.length > 1 ? "To " + net.pins.filter(p => p !== pin).map(p => p.ref + "." + p.pin).join(", ") : "Isolated")}</span>
          </button>
        ))}
      </details>}
    </section>
  );
}
