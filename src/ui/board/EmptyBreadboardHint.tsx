import {BoardState} from "../../state/BoardState";
import {DotState} from "../../state/DotState";
import {LineState} from "../../state/LineState";
import {PartState} from "../../state/PartState";
import {SchematicState} from "../../state/SchematicState";
import {reportUsage} from "../../features/analytics";
import {placeRequiredParts, placingRequiredPart, requiredPartsToPlace} from "../../features/parts-to-place";
import {autoplaceParts} from "../../features/autoplace";
import {AutoplaceState} from "../../state/AutoplaceState";
import {canBuildOtherCircuit, setBreadboardSize} from "../../features/breadboard";
import {showWorkspace} from "../../features/schematic/workspace";
import {breadboardShape} from "../../project-file/breadboard";
import {useEditor} from "../hooks/use-editor";
import {usePhoneLayout} from "../hooks/use-media-query";
import {setSheet} from "../layout/layout-store";
import {Icon} from "../components/Icon";
import {SegmentedControl} from "../components/SegmentedControl";
import {BREADBOARD_SIZE_OPTIONS} from "../sidebar/BreadboardSection";
import {OpenExampleChoice} from "./OpenExampleChoice";
import {BuildOtherCircuitChoice, ShowConnections} from "./BuildOtherCircuitChoice";

// Over an empty breadboard: its size (to change before anything's on it), and the ways to start:
// placing the parts the schematic (or the required connections) lists (all at once with Auto-place,
// or by hand), building the circuit already
// on the project's board here, from scratch, or by drawing the schematic first. It goes once
// anything is on the breadboard, or when put away, until another project is opened.

const isBoardEmpty = () => !PartState.parts.length && !LineState.lines.length && !DotState.dots.some(dot => dot.description);

export function EmptyBreadboardHint({dismiss}: {dismiss: () => void}) {
  const empty = useEditor(isBoardEmpty);
  const phone = usePhoneLayout();
  const size = useEditor(() => BoardState.breadboardSize);
  const waiting = useEditor(() => requiredPartsToPlace().length);
  const placing = useEditor(() => !!placingRequiredPart() || !!AutoplaceState.running);
  const hasSchematic = useEditor(() => !!SchematicState.current);
  const thenRoute = useEditor(() => AutoplaceState.thenRoute);
  const buildOther = useEditor(canBuildOtherCircuit);
  if (!empty || placing) return null;
  const shape = breadboardShape(size);

  const startFromScratch = () => {
    reportUsage({name: "empty_board_choice", start_choice: "scratch"});
    dismiss();
    setSheet("add");
  };
  const placeParts = () => {
    reportUsage({name: "empty_board_choice", start_choice: "place"});
    dismiss();
    if (phone) setSheet(undefined);
    placeRequiredParts();
  };
  // Or all of them at once, laid out for you (features/autoplace.ts): the card goes once they're on.
  const autoPlace = () => {
    reportUsage({name: "empty_board_choice", start_choice: "autoplace"});
    void autoplaceParts();
  };

  return (
    <div className="empty-board empty-breadboard">
      <div className="empty-board-card" role="note" aria-labelledby="emptyBreadboardTitle">
        <button className="empty-board-close" aria-label="Dismiss" title="Dismiss" onClick={dismiss}>✕</button>
        <h2 id="emptyBreadboardTitle">{waiting ? "Place your parts" : "Start your breadboard"}</h2>
        <p className="empty-board-lead">
          Each column has two separate groups of five connected holes.
          {shape.rails.length > 0 && " Each power rail runs horizontally."}
        </p>
        <div className="empty-board-setup">
          <span className="empty-board-setup-text">
            <strong>{shape.name} breadboard</strong>
            <span>{shape.tiePoints} holes</span>
          </span>
        </div>
        <SegmentedControl id="emptyBreadboardSize" options={BREADBOARD_SIZE_OPTIONS} value={size} onChange={next => void setBreadboardSize(next)}/>
        {waiting > 0 && <ShowConnections/>}
        <div className="empty-board-choices">
          {waiting > 0 ? (
            <>
              <button className="empty-board-choice is-primary" onClick={autoPlace}>
                <Icon name="sparkle" className="icon empty-board-choice-icon"/>
                <span className="empty-board-choice-text">
                  <strong>Auto-place the {waiting} part{waiting === 1 ? "" : "s"}{hasSchematic ? " from the schematic" : ""}</strong>
                  <span>Plugged in for you, chips across the middle channel, each net sharing strips where it can{thenRoute ? ", then wired" : ""}.</span>
                </span>
              </button>
              <button className="empty-board-choice" onClick={placeParts}>
                <Icon name="plus" className="icon empty-board-choice-icon"/>
                <span className="empty-board-choice-text">
                  <strong>Place them by hand</strong>
                  <span>{phone ? "Tap" : "Click"} where each one goes and the next one follows. Place chips across the middle channel.</span>
                </span>
              </button>
            </>
          ) : <BuildOtherCircuitChoice onChosen={dismiss}/>}
          <button className={waiting || buildOther ? "empty-board-choice" : "empty-board-choice is-primary"} onClick={startFromScratch}>
            <Icon name="plus" className="icon empty-board-choice-icon"/>
            <span className="empty-board-choice-text">
              <strong>Add your first part</strong>
              <span>{phone
                ? "Pick a part, then tap a hole to place it."
                : "Pick a part and click a hole to place it. Drag between holes to add a jumper."}</span>
            </span>
          </button>
          {!hasSchematic && (
            <button className="empty-board-choice" onClick={() => {
              reportUsage({name: "empty_board_choice", start_choice: "schematic"});
              showWorkspace("schematic");
            }}>
              <Icon name="schematic" className="icon empty-board-choice-icon"/>
              <span className="empty-board-choice-text">
                <strong>Draw the schematic first</strong>
                <span>Plan connections, then place the listed parts and check your wiring.</span>
              </span>
            </button>
          )}
          {!waiting && !hasSchematic && !buildOther && <OpenExampleChoice/>}
        </div>
      </div>
    </div>
  );
}
