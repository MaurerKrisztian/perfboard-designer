import {useEffect, useRef, useState} from "react";
import {setActiveTool} from "../../features/active-tool";
import {reportUsage} from "../../features/analytics";
import {DEFAULT_PROJECT_NAME, newProject} from "../../features/project/current-project";
import {emptyProjectOn, lastNewBoard, NewBoard} from "../../features/project/new-board";
import {unusedProjectName} from "../../features/project/project-store";
import {drawProjectThumbnail} from "../../features/project/project-thumbnail";
import {startSchematic} from "../../features/schematic/schematic-document";
import {showWorkspace} from "../../features/schematic/workspace";
import {fitToScreen} from "../../features/zoom";
import {
  breadboardBoard, breadboardShape, BreadboardSetup, BreadboardSize, breadboardSummary, gapForModules, withBreadboardAt, withoutBreadboard,
} from "../../project-file/breadboard";
import {breadboardProject, emptyBreadboard} from "../../project-file/layouts";
import {BoardState} from "../../state/BoardState";
import {WorkspaceState} from "../../state/WorkspaceState";
import {BoardSetupFields, describeBoard} from "../components/BoardSetupFields";
import {BreadboardMap} from "../components/BreadboardMap";
import {Icon} from "../components/Icon";
import {Modal} from "../components/Modal";
import {dismissStartCard, setSheet} from "../layout/layout-store";
import {usePhoneLayout} from "../hooks/use-media-query";

const STARTS = [
  {id: "schematic", label: "Schematic", icon: "schematic"},
  {id: "breadboard", label: "Breadboard", icon: "breadboard"},
  {id: "perfboard", label: "Perfboard", icon: "board"},
  {id: "stripboard", label: "Stripboard", icon: "stripboard"},
] as const;
type Start = typeof STARTS[number]["id"];
const SIZES: BreadboardSize[] = ["mini", "half", "full"];

// The breadboards picked, those below others far enough from them for a usual dev board to go across.
const withGap = (setup: BreadboardSetup): BreadboardSetup => ({...setup, gap: gapForModules(setup.size)});

export function NewProjectDialog({onCancel, onCreated}: {onCancel: () => void; onCreated: () => void}) {
  const [name, setName] = useState(() => unusedProjectName(DEFAULT_PROJECT_NAME));
  const [board, setBoard] = useState(lastNewBoard);
  const [start, setStart] = useState<Start>(() => WorkspaceState.focus === "schematic" ? "schematic"
    : BoardState.isBreadboard ? "breadboard" : board.type);
  const [setup, setSetup] = useState<BreadboardSetup>({size: BoardState.breadboard.size});
  const phone = usePhoneLayout();
  const input = useRef<HTMLInputElement>(null);
  // Don't cover the choices with the on-screen keyboard on opening.
  useEffect(() => {
    if (!phone) input.current?.select();
  }, [phone]);

  // A size field commits on Enter, in the same event that submits the form.
  const latest = useRef(board);
  const changeBoard = (next: NewBoard) => {
    latest.current = next;
    setBoard(next);
  };
  const choose = (next: Start) => {
    if (next === "perfboard" || next === "stripboard") changeBoard({...board, type: next});
    setStart(next);
  };
  const create = () => {
    const breadboard = start === "breadboard" ? withGap(setup) : undefined;
    if (!newProject(name.trim() || unusedProjectName(DEFAULT_PROJECT_NAME), latest.current, breadboard)) return;
    setActiveTool({kind: "select"});
    setSheet(undefined);
    showWorkspace(start === "schematic" ? "schematic" : "board");
    if (start === "schematic") void startSchematic();
    else {
      dismissStartCard();
      requestAnimationFrame(() => fitToScreen(true));
    }
    reportUsage({name: "new_project", board_type: breadboard ? "breadboard" : latest.current.type});
    onCreated();
  };

  return (
    <Modal title="New project" className="new-project-dialog" onClose={onCancel} onSubmit={create}>
      <div className="modal-body">
        <label className="project-new-label" htmlFor="newProjectName">Project name
          <input ref={input} id="newProjectName" type="text" className="project-new-input" value={name}
            placeholder={DEFAULT_PROJECT_NAME} onChange={e => setName(e.target.value)}/>
        </label>
        <div className="project-new-label">
          <span id="newProjectStart">Start in</span>
          <div className="project-starts" id="newProjectWorkspace" role="group" aria-labelledby="newProjectStart">
            {STARTS.map(({id, icon, label}) => (
              <button type="button" key={id} aria-pressed={start === id} onClick={() => choose(id)}>
                <Icon name={icon} className="icon"/>{label}
              </button>
            ))}
          </div>
        </div>
        {start === "schematic" ? (
          <div className="project-new-intro">
            <Icon name="schematic" className="icon"/>
            <div><strong>Draw the circuit first</strong>
              <p>Connect symbols on a blank schematic. When you switch to a board, your parts will be ready to place.</p>
            </div>
          </div>
        ) : (
          <div className="project-new-setup">
            {start === "breadboard" ? (
              <div className="project-breadboard">
                <div role="group" aria-label="Breadboard size" className="project-breadboard-sizes">
                  {SIZES.map(value => {
                    const shape = breadboardShape(value);
                    return (
                      <button type="button" key={value} aria-pressed={value === setup.size} onClick={() => setSetup({...setup, size: value})}>
                        <strong>{shape.name}</strong><span>{shape.tiePoints} holes</span>
                      </button>
                    );
                  })}
                </div>
                <BreadboardMap setup={setup} onAdd={spot => setSetup(withBreadboardAt(setup, spot))}
                  onRemove={letter => setSetup(breadboardBoard(withoutBreadboard(setup, letter)))}/>
              </div>
            ) : <BoardSetupFields hideType board={board} onChange={changeBoard} idPrefix="newProject"/>}
            <BoardPreview board={board} breadboards={start === "breadboard" ? setup : undefined}/>
          </div>
        )}
      </div>
      <div className="modal-footer">
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn-primary">Create project</button>
      </div>
    </Modal>
  );
}

function BoardPreview({board, breadboards}: {board: NewBoard; breadboards?: BreadboardSetup}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const shape = breadboards && breadboardShape(breadboards.size);
  useEffect(() => {
    const file = emptyProjectOn(board);
    if (breadboards) file.breadboard = emptyBreadboard(withGap(breadboards));
    if (canvas.current) drawProjectThumbnail(canvas.current, breadboards ? breadboardProject(file) : file);
  }, [board, breadboards]);
  return (
    <figure className="project-new-preview">
      <canvas ref={canvas} className="project-new-board" aria-hidden="true"/>
      <figcaption aria-live="polite">
        {!shape ? describeBoard(board)
          : breadboards.arrangement ? `${breadboardSummary(breadboards).tiePoints} holes · joined by jumpers`
            : `${shape.columns} columns · ${shape.rails.length || "No"} power rails`}
      </figcaption>
    </figure>
  );
}
