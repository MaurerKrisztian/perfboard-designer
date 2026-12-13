import {FormEvent, useEffect, useRef, useState} from "react";
import {Workspace, WorkspaceState} from "../../state/WorkspaceState";
import {showWorkspace} from "../../features/schematic/workspace";
import {startSchematic} from "../../features/schematic/schematic-document";
import {SegmentedControl} from "../components/SegmentedControl";
import {ProjectState} from "../../state/ProjectState";
import {listStoredProjects, unusedProjectName} from "../../features/project/project-store";
import {DEFAULT_PROJECT_NAME, newProject, saveNow} from "../../features/project/current-project";
import {reportUsage} from "../../features/analytics";
import {useEditor} from "../hooks/use-editor";
import {Modal} from "../components/Modal";
import {importProjectFromFile} from "../header/AppHeader";
import {openDialog} from "./dialog-store";
import {ProjectCard} from "./ProjectCard";
import {emptyProjectOn, lastNewBoard, NewBoard} from "../../features/project/new-board";
import {drawProjectThumbnail} from "../../features/project/project-thumbnail";
import {BoardSetupFields, describeBoard} from "../components/BoardSetupFields";
import {AccountState} from "../../state/AccountState";

// The Projects dialog: a card per project kept in this browser, with a picture of its board, to
// open, rename, copy, download or delete; and a first card that starts a new one, on the board
// picked for it. Naming, setting up, renaming and confirming a delete happen in the card itself.

// The search box appears once there are this many projects to look through.
const SEARCH_FROM = 7;

// What the dialog is in the middle of, beyond listing. One thing at a time.
export type ProjectsMode =
  | {kind: "list"}
  | {kind: "new"}
  | {kind: "rename"; id: string}
  | {kind: "confirm-delete"; id: string};

// Opens the dialog, after saving the open project so its card shows what's on the board right now.
export function openProjectsDialog(startNew: boolean) {
  saveNow();
  openDialog({kind: "projects", startNew});
}

export function ProjectsDialog({startNew, onClose}: {startNew: boolean; onClose: () => void}) {
  const [mode, setMode] = useState<ProjectsMode>(startNew ? {kind: "new"} : {kind: "list"});
  const [query, setQuery] = useState("");
  const [menuFor, setMenuFor] = useState<string>();
  const [projects, setProjects] = useState(listStoredProjects);
  const refresh = () => setProjects(listStoredProjects());
  const openId = useEditor(() => ProjectState.current?.id);
  const openName = useEditor(() => ProjectState.current?.name);
  const signedIn = useEditor(() => AccountState.status !== "signed-out");
  const syncedAt = useEditor(() => AccountState.syncedAt);
  // Another project opened, the open one renamed, or projects came from the account.
  useEffect(() => setProjects(listStoredProjects()), [openId, openName, syncedAt]);

  const searchable = projects.length >= SEARCH_FROM;
  const needle = searchable ? query.trim().toLowerCase() : "";
  const shown = needle ? projects.filter(p => p.name.toLowerCase().includes(needle)) : projects;

  // A click anywhere but on a card's menu closes it.
  useEffect(() => {
    if (!menuFor) return;
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element).closest(".project-menu, .project-menu-btn")) setMenuFor(undefined);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [menuFor]);

  // Escape backs out one step: an open card menu, then a rename or delete, then the dialog.
  const onEscape = () => {
    if (menuFor) setMenuFor(undefined);
    else if (mode.kind !== "list") setMode({kind: "list"});
    else onClose();
  };

  return (
    <Modal title={<>Projects <span className="projects-count">{projects.length || ""}</span></>} titleClassName="projects-title"
      className="projects-card" onClose={onClose} onEscape={onEscape}>
      <div className="modal-body">
        {searchable && (
          <input type="search" className="projects-search" placeholder="Search projects..." aria-label="Search projects"
            value={query} onChange={e => setQuery(e.target.value)}/>
        )}
        <ul className="projects-grid">
          <NewProjectCard creating={mode.kind === "new"} onStart={() => setMode({kind: "new"})} onCancel={() => setMode({kind: "list"})}
            onCreate={(name, board, start) => {
              if (!newProject(name || unusedProjectName(DEFAULT_PROJECT_NAME), board)) return;
              showWorkspace(start);
              if (start === "schematic") void startSchematic();
              reportUsage({name: "new_project", board_type: board.type});
              onClose();
            }}/>
          {shown.map(project => (
            <ProjectCard key={project.id} project={project} isOpen={project.id === openId} mode={mode} setMode={setMode}
              menuOpen={menuFor === project.id} onToggleMenu={() => setMenuFor(id => id === project.id ? undefined : project.id)}
              onChanged={refresh} onOpened={onClose}/>
          ))}
          {needle && shown.length === 0 && <li className="projects-empty">No projects match "{query.trim()}".</li>}
        </ul>
      </div>
      <div className="modal-footer projects-footer">
        <span className="projects-footer-hint">{signedIn ? "Saved in this browser, and those in your account there too, as you edit" : "Saved in this browser as you edit"}</span>
        <button className="btn" onClick={() => {
          onClose();
          void importProjectFromFile();
        }}>Import from File...</button>
      </div>
    </Modal>
  );
}

interface NewProjectCardProps {
  creating: boolean;
  onStart: () => void;
  onCancel: () => void;
  onCreate: (name: string, board: NewBoard, start: Workspace) => void;
}

// The first card: starts a new project, then, across the dialog's width, asks for its name and the
// board it's on, starting from the board picked last time, with a picture of that board.
function NewProjectCard({creating, onStart, onCancel, onCreate}: NewProjectCardProps) {
  const [name, setName] = useState(() => unusedProjectName(DEFAULT_PROJECT_NAME));
  const [start, setStart] = useState<Workspace>(WorkspaceState.focus);
  const [board, setBoard] = useState(lastNewBoard);
  // Enter in a size box commits it and submits the form in one go: submit what was just committed.
  const latest = useRef(board);
  const changeBoard = (next: NewBoard) => {
    latest.current = next;
    setBoard(next);
  };
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (creating) input.current?.select();
  }, [creating]);

  if (!creating) {
    return (
      <li className="project-card project-new">
        <button className="project-new-btn" onClick={onStart}>
          <span className="project-new-icon">＋</span><span>New project</span>
        </button>
      </li>
    );
  }
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onCreate(name.trim(), latest.current, start);
  };
  return (
    <li className="project-card project-new is-creating">
      <form className="project-new-form" onSubmit={submit}>
        <div className="project-new-fields">
          <label className="project-new-label" htmlFor="newProjectName">Name</label>
          <input ref={input} id="newProjectName" type="text" className="project-new-input" value={name} onChange={e => setName(e.target.value)}/>
          <span className="project-new-label">Start in</span>
          <SegmentedControl<Workspace> id="newProjectWorkspace" value={start} onChange={setStart}
            options={[{value: "board", label: "Board"}, {value: "schematic", label: "Schematic"}]}/>
          {start === "board" && <BoardSetupFields board={board} onChange={changeBoard} idPrefix="newProject"/>}
        </div>
        <figure className="project-new-preview">
          {start === "board" ? <>
            <BoardPreview board={board}/>
            <figcaption>{describeBoard(board)}</figcaption>
          </> : <figcaption>Draw the circuit first. Switch to Board when you’re ready to choose a board and place the parts.</figcaption>}
        </figure>
        <div className="project-new-actions">
          <button type="button" className="btn" onClick={onCancel}>Cancel</button>
          <button type="submit" className="btn-primary">Create project</button>
        </div>
      </form>
    </li>
  );
}

// The empty board as it will open.
function BoardPreview({board}: {board: NewBoard}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const {type, strips, cols, rows} = board;
  useEffect(() => {
    if (canvas.current) drawProjectThumbnail(canvas.current, emptyProjectOn({type, strips, cols, rows}));
  }, [type, strips, cols, rows]);
  return <canvas ref={canvas} className="project-new-board" aria-hidden="true"/>;
}
