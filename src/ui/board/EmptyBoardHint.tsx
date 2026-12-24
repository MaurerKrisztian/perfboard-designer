import {useState} from "react";
import {BoardState} from "../../state/BoardState";
import {DotState} from "../../state/DotState";
import {LineState} from "../../state/LineState";
import {PartState} from "../../state/PartState";
import {ProjectState} from "../../state/ProjectState";
import {changeOpenBoard, NewBoard} from "../../features/project/new-board";
import {boardSize} from "../../features/project/resize-grid";
import {reportUsage} from "../../features/analytics";
import {OpenExampleChoice} from "./OpenExampleChoice";
import {BoardSetupFields, boardSpan, describeBoard} from "../components/BoardSetupFields";
import {useEditor} from "../hooks/use-editor";
import {usePhoneLayout} from "../hooks/use-media-query";
import {Icon} from "../components/Icon";
import {openDesignAssistant, useAssistantProfile} from "../assistant/Assistant";
import {placeRequiredParts, placingRequiredPart, requiredPartsToPlace} from "../../features/parts-to-place";
import {autoplaceParts} from "../../features/autoplace";
import {AutoplaceState} from "../../state/AutoplaceState";
import {importExtensions, importNetlistFromFile, importSources} from "../integrations/import-netlist";
import {LayoutState} from "../../state/LayoutState";
import {useStore} from "../lib/store";
import {dismissStartCard, layoutStore, setSheet} from "../layout/layout-store";
import {SchematicState} from "../../state/SchematicState";
import {showWorkspace} from "../../features/schematic/workspace";
import {EmptyBreadboardHint} from "./EmptyBreadboardHint";
import {BuildOtherCircuitChoice, ShowConnections} from "./BuildOtherCircuitChoice";
import {canBuildOtherCircuit} from "../../features/breadboard";

// Over an empty board: the board it's on (to change before anything is placed on it), and five
// ways to start: from scratch (which puts the card away), by drawing the schematic first (the
// schematic's side, src/ui/schematic/), from the 555 blinker example, by having an AI agent design
// it through the optional assistant or the MCP server, or from a schematic's netlist
// (src/ui/integrations/). Once a netlist has brought parts to place, it offers to place
// them instead, all at once laid out for you (Auto-place) or by hand, and steps aside while they're placed. It goes once the board has anything on it (a part, a wire or a note),
// or when put away, until another project is opened.

const isBoardEmpty = () => !PartState.parts.length && !LineState.lines.length && !DotState.dots.some(dot => dot.description);

// The breadboard's card, or the board's.
export function EmptyBoardHint() {
  const layout = useEditor(() => LayoutState.active);
  const project = useEditor(() => ProjectState.current?.id);
  const choice = useEditor(() => requiredPartsToPlace().length ? "place" : canBuildOtherCircuit() ? "build" : "empty");
  const dismissed = useStore(layoutStore, state => state.dismissed);
  if (dismissed?.project === project && dismissed?.layouts[layout] === choice) return null;
  const dismiss = () => dismissStartCard(choice);
  return layout === "breadboard" ? <EmptyBreadboardHint dismiss={dismiss}/> : <EmptySolderedBoardHint dismiss={dismiss}/>;
}

function EmptySolderedBoardHint({dismiss}: {dismiss: () => void}) {
  const empty = useEditor(isBoardEmpty);
  const assistant = useAssistantProfile();
  const phone = usePhoneLayout();
  const projectId = useEditor(() => ProjectState.current?.id);
  const {type, strips, appearances} = useEditor(() => BoardState.setup);
  const cols = useEditor(() => boardSize().cols);
  const rows = useEditor(() => boardSize().rows);
  const waiting = useEditor(() => requiredPartsToPlace().length);
  // While those parts are being placed (from the Nets panel's To place too), the board is for that.
  const placing = useEditor(() => !!placingRequiredPart() || !!AutoplaceState.running);
  const hasSchematic = useEditor(() => !!SchematicState.current);
  const thenRoute = useEditor(() => AutoplaceState.thenRoute);
  // The other build's circuit, when it's offered, is the first choice.
  const buildOther = useEditor(canBuildOtherCircuit);
  // Which project it was dismissed on, or set up on: they last until another one opens.
  const [changingOn, setChangingOn] = useState<{id?: string}>();
  if (!empty || placing) return null;
  const changing = changingOn?.id === projectId;
  const board: NewBoard = {type: type === "stripboard" ? "stripboard" : "perfboard", strips, appearances, cols, rows};

  // Starting from scratch puts the card away and, beside the board, puts the cursor in the parts
  // list's search box (ComponentsSection) to find the first part.
  const startFromScratch = () => {
    reportUsage({name: "empty_board_choice", start_choice: "scratch"});
    dismiss();
    setSheet("add");
  };

  // The parts a netlist brought, one after another; the card goes, and on a phone the sheets too.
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
    <div className="empty-board">
      <div className="empty-board-card" role="note" aria-labelledby="emptyBoardTitle">
        <button className="empty-board-close" aria-label="Dismiss" title="Dismiss" onClick={dismiss}>✕</button>
        <h2 id="emptyBoardTitle">{waiting ? "Place your parts" : "Start your board"}</h2>
        <div className="empty-board-setup">
          <span className="empty-board-setup-text">
            <strong>{describeBoard(board)}</strong>
            <span>{boardSpan(board)}</span>
          </span>
          <button className="empty-board-change" aria-expanded={changing}
            onClick={() => setChangingOn(changing ? undefined : {id: projectId})}>{changing ? "Done" : "Change"}</button>
        </div>
        {changing && <BoardSetupFields board={board} onChange={next => void changeOpenBoard(next)} idPrefix="emptyBoard"/>}
        {waiting > 0 ? (
          <div className="empty-board-choices">
            <ShowConnections/>
            <button className="empty-board-choice is-primary" onClick={autoPlace}>
              <Icon name="sparkle" className="icon empty-board-choice-icon"/>
              <span className="empty-board-choice-text">
                <strong>Auto-place the {waiting} part{waiting === 1 ? "" : "s"}{hasSchematic ? " from the schematic" : ""}</strong>
                <span>Laid out for you, each near what it&apos;s wired to and connectors at the edges{thenRoute ? ", then wired" : ""}.</span>
              </span>
            </button>
            <button className="empty-board-choice" onClick={placeParts}>
              <Icon name="plus" className="icon empty-board-choice-icon"/>
              <span className="empty-board-choice-text">
                <strong>Place them by hand</strong>
                <span>{phone ? "Tap" : "Click"} where each one goes and the next one follows.</span>
              </span>
            </button>
          </div>
        ) : (
        <div className="empty-board-choices">
          <BuildOtherCircuitChoice onChosen={dismiss}/>
          <button className={buildOther ? "empty-board-choice" : "empty-board-choice is-primary"} onClick={startFromScratch}>
            <Icon name="plus" className="icon empty-board-choice-icon"/>
            <span className="empty-board-choice-text">
              <strong>Start from scratch</strong>
              <span>{phone
                ? "Tap Add to place a part, then hold a pad and drag to run a wire."
                : "Pick a part, click a hole to place it, and drag between pads to wire."}</span>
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
                <span>Plan what connects to what; the board then lists the parts to place and checks your wiring.</span>
              </span>
            </button>
          )}
          <OpenExampleChoice/>
          {__PERFBOARD_AI_URL__ && assistant?.plan === "pro" && board.type === "perfboard" ? (
            <button className="empty-board-choice" onClick={() => {
              reportUsage({name: "empty_board_choice", start_choice: "ai"});
              dismiss();
              openDesignAssistant();
            }}>
              <Icon name="sparkle" className="icon empty-board-choice-icon"/>
              <span className="empty-board-choice-text">
                <strong>Design it with AI</strong>
                <span>Describe your circuit in the assistant. Review parts and wiring before applying.</span>
              </span>
            </button>
          ) : (
            <a className="empty-board-choice" href="../mcp-server/" target="_blank" rel="noopener"
              onClick={() => reportUsage({name: "empty_board_choice", start_choice: "ai"})}>
              <Icon name="sparkle" className="icon empty-board-choice-icon"/>
              <span className="empty-board-choice-text">
                <strong>Connect an MCP client <Icon name="external" className="icon empty-board-external"/></strong>
                <span>Connect Claude, ChatGPT or Cursor to our MCP server and describe the circuit you want.</span>
              </span>
            </a>
          )}
          <button className="empty-board-choice" onClick={() => {
            reportUsage({name: "empty_board_choice", start_choice: "import"});
            void importNetlistFromFile();
          }}>
            <Icon name="board" className="icon empty-board-choice-icon"/>
            <span className="empty-board-choice-text">
              <strong>Import from {importSources()}</strong>
              <span>Bring a schematic&apos;s parts and connections in from its netlist ({importExtensions()}).</span>
            </span>
          </button>
        </div>
        )}
      </div>
    </div>
  );
}
