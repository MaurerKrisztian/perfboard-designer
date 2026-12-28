import {ToolState} from "../../state/ToolState";
import {setActiveTool} from "../../features/active-tool";
import {toggleRouteTool} from "../../features/wire";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {useStore} from "../lib/store";
import {cx} from "../lib/class-names";
import {layoutStore, setSheet, Sheet, toggleSheet} from "../layout/layout-store";
import {BuildState} from "../../state/BuildState";
import {WorkspaceState} from "../../state/WorkspaceState";
import {BoardState} from "../../state/BoardState";
import {armedPick, pickSchematic, SchematicPick} from "../schematic/schematic-tool-picks";
import {useSimulating} from "../simulation/SimulationLazy";

// The phone layout's toolbar along the bottom (hidden on wider screens): Select, Wire and Solder
// pick a tool (on the schematic: Select, Wire and Label); Add, Nets and More slide up a sheet over
// the board, and the backdrop behind a sheet closes it.
export function MobileNav() {
  const tool = useEditor(() => ToolState.active.kind);
  const sheet = useStore(layoutStore, layout => layout.sheet);
  // In build mode the Nets sheet is the build guide.
  const building = useEditor(() => BuildState.on);
  // While the circuit runs it's the simulation's scope and readings.
  const simulating = useSimulating();
  const schematic = useEditor(() => WorkspaceState.focus === "schematic");
  const schematicTool = useEditor(armedPick);
  const breadboard = useEditor(() => BoardState.isBreadboard);

  const pickTool = (kind: "select" | "wire" | "solder") => {
    setSheet(undefined);
    if (kind === "select") setActiveTool({kind: "select"});
    else toggleRouteTool(kind);
  };
  const pickOnSchematic = (pick: SchematicPick) => {
    setSheet(undefined);
    pickSchematic(pick);
  };
  const sheetButton = (name: Sheet) => ({className: cx(sheet === name && "active-mode"), onClick: () => toggleSheet(name)});

  return (
    <>
      <nav id="mobileNav" className="mobile-nav" aria-label={schematic ? "Schematic tools" : "Board tools"}>
        {schematic ? (
          <>
            <button className={cx(schematicTool === "select" && "active-mode")} onClick={() => pickOnSchematic("select")}>
              <Icon name="select" className="nav-icon"/><span>Select</span>
            </button>
            <button className={cx(schematicTool === "wire" && "active-mode")} onClick={() => pickOnSchematic("wire")}>
              <Icon name="wire" className="nav-icon"/><span>Wire</span>
            </button>
            <button className={cx(schematicTool === "net" && "active-mode")} onClick={() => pickOnSchematic("net")}>
              <Icon name="net-label" className="nav-icon"/><span>Label</span>
            </button>
          </>
        ) : (
          <>
            <button className={cx(tool === "select" && "active-mode")} onClick={() => pickTool("select")}>
              <Icon name="select" className="nav-icon"/><span>Select</span>
            </button>
            <button className={cx(tool === "wire" && "active-mode")} onClick={() => pickTool("wire")}>
              <Icon name="wire" className="nav-icon"/><span>Wire</span>
            </button>
            {!breadboard && (
              <button className={cx(tool === "solder" && "active-mode")} onClick={() => pickTool("solder")}>
                <Icon name="solder-path" className="nav-icon"/><span>Solder</span>
              </button>
            )}
          </>
        )}
        <button {...sheetButton("add")} className={cx("nav-add", sheet === "add" && "active-mode")} aria-label="Add a part">
          <span className="nav-add-disc"><Icon name="plus" className="nav-icon"/></span><span>Add</span>
        </button>
        <button {...sheetButton("nets")}>
          <Icon name={simulating ? "wave" : building && !schematic ? "list-check" : "nets"} className="nav-icon"/>
          <span>{simulating ? "Scope" : building && !schematic ? "Steps" : "Nets"}</span>
        </button>
        <button {...sheetButton("more")}><Icon name="more" className="nav-icon"/><span>More</span></button>
      </nav>
      <div id="sheetBackdrop" className="sheet-backdrop" hidden={!sheet} onClick={() => setSheet(undefined)}/>
    </>
  );
}
