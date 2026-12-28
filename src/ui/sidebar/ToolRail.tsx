import {ActiveTool, ToolState} from "../../state/ToolState";
import {BoardState} from "../../state/BoardState";
import {setActiveTool} from "../../features/active-tool";
import {toggleRouteTool} from "../../features/wire";
import {openDialog} from "../dialogs/dialog-store";
import {Icon, IconName} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {cx} from "../lib/class-names";
import {WorkspaceState} from "../../state/WorkspaceState";
import {layoutStore, toggleSheet} from "../layout/layout-store";
import {useStore} from "../lib/store";
import {SchematicToolRail} from "../schematic/SchematicToolRail";

// The tool rail along the left edge (wider screens; a phone has its bottom toolbar): what a click
// on the board does. The modes first, then the two that draw: wires and solder paths. Cut exists
// only on a stripboard.

type RailTool = "select" | "eraser" | "note" | "cut" | "wire" | "solder";

interface RailEntry {
  tool: RailTool;
  icon: IconName;
  label: string;
  title: string;
  key?: string;
}

const MODES: RailEntry[] = [
  {tool: "select", icon: "select", label: "Select", title: "Select, move and pan (Esc)"},
  {tool: "eraser", icon: "eraser", label: "Erase", title: "Erase what you click (E)"},
  {tool: "note", icon: "note", label: "Note", title: "Add a note to a pad (N)"},
  {tool: "cut", icon: "cut", label: "Cut", title: "Cut the strip at a hole, or mend a cut (K)"},
];

const DRAWING: RailEntry[] = [
  {tool: "wire", icon: "wire", label: "Wire", title: "Wire: insulated jumpers, joined only at their ends (W)", key: "W"},
  {tool: "solder", icon: "solder-path", label: "Solder", title: "Solder path: a trail of solder joining every hole it runs over (S)", key: "S"},
];

function pick(tool: RailTool) {
  if (tool === "wire" || tool === "solder") toggleRouteTool(tool);
  else setActiveTool({kind: tool} as ActiveTool);
}

// The board's, or while the schematic is in front, the schematic's.
export function ToolRail() {
  const schematic = useEditor(() => WorkspaceState.focus === "schematic");
  return schematic ? <SchematicToolRail/> : <BoardToolRail/>;
}

function BoardToolRail() {
  const active = useEditor(() => ToolState.active.kind);
  const pinned = useStore(layoutStore, layout => layout.sidebars.tools);
  const sheet = useStore(layoutStore, layout => layout.sheet);
  const stripboard = useEditor(() => BoardState.hasStrips);
  const breadboard = useEditor(() => BoardState.isBreadboard);
  const several = useEditor(() => !!BoardState.setup.panels);
  // Nothing's soldered on a breadboard: no solder paths, no strips to cut.
  const hidden = (tool: RailTool) => (tool === "cut" && !stripboard) || (tool === "solder" && breadboard);
  const button = ({tool, icon, label, title, key}: RailEntry) => (
    <button key={tool} className={cx("rail-btn", active === tool && "is-active")}
      title={breadboard && tool === "wire" ? "Wire: jumper wires, from hole to hole (W)" : title} aria-pressed={active === tool}
      hidden={hidden(tool)} onClick={() => pick(tool)}>
      <Icon name={icon}/>
      <span>{label}</span>
      {key && <span className="rail-key" aria-hidden="true">{key}</span>}
    </button>
  );
  return (
    <nav className="tool-rail" aria-label="Tools">
      {MODES.map(button)}
      <div className="rail-divider" role="separator"/>
      {DRAWING.map(button)}
      {!pinned && <>
        <div className="rail-divider"/>
        <button className="rail-btn" title="Add a part (A)" aria-expanded={sheet === "add"} aria-controls="controls"
          onClick={() => toggleSheet("add")}>
          <Icon name="plus"/><span>Part</span><span className="rail-key" aria-hidden="true">A</span>
        </button>
        <button className="rail-btn" title="Wire and board settings" aria-expanded={sheet === "more"} aria-controls="controls"
          onClick={() => toggleSheet("more")}>
          <Icon name="settings"/><span>Setup</span>
        </button>
      </>}
      {!breadboard && !several && <button className="rail-btn" title="Design a printable 3D enclosure" onClick={() => openDialog({kind: "enclosure"})}>
        <Icon name="enclosure"/><span>Case</span>
      </button>}
    </nav>
  );
}
