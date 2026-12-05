import {BuildState} from "../../state/BuildState";
import {toggleBuildMode} from "../../features/build-mode";
import {setSheet} from "../layout/layout-store";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {cx} from "../lib/class-names";
import "./build.css";

// Build mode's switch in the phone's More sheet, whose board toolbar has no room for it: a row of its
// own, closing the sheet to show the board at its first step.
export function BuildModeSheetButton() {
  const building = useEditor(() => BuildState.on);
  return (
    <button type="button" id="buildModeSheetBtn" className={cx("build-sheet-btn", building && "is-on")} aria-pressed={building}
      onClick={() => {
        toggleBuildMode();
        setSheet(undefined);
      }}>
      <Icon name="iron" className="tool-icon"/>
      <span>
        <strong>{building ? "Leave build mode" : "Build it step by step"}</strong>
        <small>{building ? "Back to editing the board" : "The board a step at a time, to tick off as you solder"}</small>
      </span>
    </button>
  );
}
