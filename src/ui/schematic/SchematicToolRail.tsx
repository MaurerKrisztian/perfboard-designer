import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {cx} from "../lib/class-names";
import {armedPick, pickSchematic, SCHEMATIC_PICKS, SchematicPick} from "./schematic-tool-picks";
import {openSchematicDialog} from "./schematic-ui";
import {SchematicState} from "../../state/SchematicState";

// Label, power and annotation tools live together in the top toolbar.
const TOOLS: SchematicPick[] = ["select", "wire", "erase"];

function DrawingActions({phone = false}: {phone?: boolean}) {
  const populated = useEditor(() => !!SchematicState.current?.symbols.length);
  const cls = phone ? "tool-mode-btn" : "rail-btn";
  return <>
    {!phone && <button className={cls} title="Add a part (A)" onClick={() => openSchematicDialog({kind: "add"})}>
      <Icon name="plus"/><span>Part</span><span className="rail-key" aria-hidden="true">A</span>
    </button>}
    <button className={cls} title="Find part or net (Ctrl+F)" disabled={!populated} onClick={() => openSchematicDialog({kind: "find"})}>
      <Icon name="search" className={phone ? "tool-icon" : "icon"}/><span>Find</span>
    </button>
    <button className={cls} title="Arrange parts and route wires" disabled={!populated} onClick={() => openSchematicDialog({kind: "layout"})}>
      <Icon name="autoroute" className={phone ? "tool-icon" : "icon"}/><span>Layout</span>
    </button>
  </>;
}

export function SchematicToolRail() {
  const active = useEditor(armedPick);
  return (
    <nav className="tool-rail" aria-label="Schematic tools">
      {TOOLS.map(pick => {
        const {icon, label, title, key} = SCHEMATIC_PICKS[pick];
        return (
          <button key={pick} className={cx("rail-btn", active === pick && "is-active")} title={title} aria-pressed={active === pick}
            data-schematic-tool={pick} onClick={() => pickSchematic(pick)}>
            <Icon name={icon}/>
            <span>{label}</span>
            {key && <span className="rail-key" aria-hidden="true">{key}</span>}
          </button>
        );
      })}
      <div className="rail-divider" role="separator"/>
      <DrawingActions/>
    </nav>
  );
}

// The same as a row, for the phone's More sheet: the tools the bottom toolbar has no room for.
export function SchematicToolModes() {
  const active = useEditor(armedPick);
  const picks: SchematicPick[] = ["select", "ground", "power", "no-connect", "text", "erase"];
  return (
    <div className="tool-modes" id="schematicToolModes">
      {picks.map(pick => {
        const {icon, label, title} = SCHEMATIC_PICKS[pick];
        return (
          <button key={pick} className={cx("tool-mode-btn", active === pick && "active-mode")} title={title} onClick={() => pickSchematic(pick)}>
            <Icon name={icon} className="tool-icon"/>
            <span>{label}</span>
          </button>
        );
      })}
      <DrawingActions phone/>
    </div>
  );
}
