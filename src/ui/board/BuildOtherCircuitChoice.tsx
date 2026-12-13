import {ViewState} from "../../state/ViewState";
import {toggleRatsnest} from "../../features/ratsnest-view";
import {buildOtherCircuit, canBuildOtherCircuit, otherLayoutName, otherLayoutParts} from "../../features/breadboard";
import {reportUsage} from "../../features/analytics";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";

// An empty layout's first choice while the project's other layout has a circuit built on it and
// there's no schematic or required connections yet: build that circuit here (its parts to place,
// its connections as the ratsnest), the breadboard's on the perfboard or the other way round.
export function BuildOtherCircuitChoice({onChosen}: {onChosen?: () => void}) {
  const can = useEditor(canBuildOtherCircuit);
  const name = useEditor(otherLayoutName);
  const parts = useEditor(otherLayoutParts);
  if (!can) return null;
  return (
    <button className="empty-board-choice is-primary" id="buildOtherCircuitBtn" onClick={() => {
      reportUsage({name: "empty_board_choice", start_choice: "place"});
      if (buildOtherCircuit()) onChosen?.();
    }}>
      <Icon name={name === "breadboard" ? "breadboard" : "board"} className="icon empty-board-choice-icon"/>
      <span className="empty-board-choice-text">
        <strong>Build the {name}&apos;s circuit here</strong>
        <span>Its {parts} part{parts === 1 ? "" : "s"} wait to be placed, and dashed lines show each connection to wire. Both builds are checked against it from then on.</span>
      </span>
    </button>
  );
}

// Offer the same control as the Nets panel before starting guided placement.
export function ShowConnections() {
  const checked = useEditor(() => ViewState.showRatsnest);
  return (
    <label className="start-connections">
      <input type="checkbox" checked={checked} onChange={toggleRatsnest}/>
      Show missing connections as dashed lines
    </label>
  );
}
