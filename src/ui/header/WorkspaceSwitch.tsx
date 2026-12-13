import {WorkspaceState} from "../../state/WorkspaceState";
import {showWorkspace} from "../../features/schematic/workspace";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {usePhoneLayout} from "../hooks/use-media-query";
import {cx} from "../lib/class-names";

// The project's two sides, in the header: its schematic (the circuit as it's drawn) and its board
// (as it's built), one at a time, or side by side on a wide screen. A phone shows one at a time.
export function WorkspaceSwitch() {
  const layout = useEditor(() => WorkspaceState.layout);
  const focus = useEditor(() => WorkspaceState.focus);
  const phone = usePhoneLayout();
  // Side by side, a phone shows the one in front.
  const shown = phone && layout === "split" ? focus : layout;
  return (
    <div className="workspace-switch" role="radiogroup" aria-label="Show">
      <button type="button" role="radio" aria-checked={shown === "schematic"} id="showSchematicBtn"
        className={cx("workspace-btn", shown === "schematic" && "is-on")}
        title="Schematic: draw the circuit, what connects to what" onClick={() => showWorkspace("schematic")}>
        <Icon name="schematic"/><span className="btn-label">Schematic</span>
      </button>
      <button type="button" role="radio" aria-checked={shown === "board"} id="showBoardBtn"
        className={cx("workspace-btn", shown === "board" && "is-on")}
        title="Board: lay the parts out and wire them" onClick={() => showWorkspace("board")}>
        <Icon name="board"/><span className="btn-label">Board</span>
      </button>
      {!phone && (
        <button type="button" role="radio" aria-checked={shown === "split"} id="showSplitBtn"
          className={cx("workspace-btn", shown === "split" && "is-on")}
          title="Both side by side: a part picked on one is picked on the other" onClick={() => showWorkspace("split")}>
          <Icon name="split"/><span className="btn-label">Both</span>
        </button>
      )}
    </div>
  );
}
