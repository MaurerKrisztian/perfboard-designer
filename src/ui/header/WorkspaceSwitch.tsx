import {WorkspaceState} from "../../state/WorkspaceState";
import {LayoutState} from "../../state/LayoutState";
import {BoardState} from "../../state/BoardState";
import {focusWorkspace, showWorkspace} from "../../features/schematic/workspace";
import {projectBoardLayout, switchLayout} from "../../features/layouts";
import type {LayoutKind} from "../../project-file/layouts";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {usePhoneLayout} from "../hooks/use-media-query";
import {cx} from "../lib/class-names";

// The project's three sides, in the header, in the order a circuit's made: its schematic (the
// circuit as it's drawn), its breadboard (built to try it) and its board (soldered, a perfboard or
// a stripboard), one at a time; and on a wide screen Side by side, the schematic beside whichever of
// the two builds is picked. A phone shows one at a time.
export function WorkspaceSwitch() {
  const layout = useEditor(() => WorkspaceState.layout);
  const focus = useEditor(() => WorkspaceState.focus);
  const built = useEditor(() => LayoutState.active);
  // The project's own board's name, whichever is open: "Perfboard" or "Stripboard".
  const boardName = useEditor(() => {
    const setup = BoardState.isBreadboard ? projectBoardLayout().setup : BoardState.setup;
    return setup.panels ? "Boards" : setup.type === "stripboard" ? "Stripboard" : "Perfboard";
  });
  const phone = usePhoneLayout();
  // Side by side, the one in front is the one lit (and a phone shows only it).
  const side = layout === "split" ? focus : layout;
  const shown = side === "schematic" ? "schematic" : built;
  const split = layout === "split" && !phone;

  const showSchematic = () => {
    if (split) focusWorkspace("schematic");
    else showWorkspace("schematic");
  };
  const showBuild = (kind: LayoutKind) => {
    switchLayout(kind);
    if (layout === "split") focusWorkspace("board");
    else showWorkspace("board");
  };
  const toggleSplit = () => showWorkspace(split ? (focus === "schematic" ? "schematic" : "board") : "split");

  return (
    <div className="workspace-switch" role="group" aria-label="Show">
      <div className="workspace-steps" role="radiogroup" aria-label="Side">
        <button type="button" role="radio" aria-checked={shown === "schematic"} id="showSchematicBtn"
          className={cx("workspace-btn", shown === "schematic" && "is-on")}
          title="Schematic: draw the circuit, what connects to what" onClick={showSchematic}>
          <Icon name="schematic"/><span className="btn-label">Schematic</span>
        </button>
        <button type="button" role="radio" aria-checked={shown === "breadboard"} id="showBreadboardBtn"
          className={cx("workspace-btn", shown === "breadboard" && "is-on")}
          title="Breadboard: build it without solder to try it out" onClick={() => showBuild("breadboard")}>
          <Icon name="breadboard"/><span className="btn-label">Breadboard</span>
        </button>
        <button type="button" role="radio" aria-checked={shown === "board"} id="showBoardBtn"
          className={cx("workspace-btn", shown === "board" && "is-on")}
          title={`${boardName}: lay the parts out and wire them to solder`} onClick={() => showBuild("board")}>
          <Icon name="board"/><span className="btn-label">{boardName}</span>
        </button>
      </div>
      {!phone && (
        <button type="button" aria-pressed={split} id="showSplitBtn"
          className={cx("workspace-btn workspace-split", split && "is-on")}
          title={split ? "Show one side at a time" : `Side by side: the schematic beside the ${built === "breadboard" ? "breadboard" : boardName.toLowerCase()}; a part picked on one is picked on the other`}
          onClick={toggleSplit}>
          <Icon name="split"/><span className="btn-label">Side by side</span>
        </button>
      )}
    </div>
  );
}
