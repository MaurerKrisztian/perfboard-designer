import {useEffect, useState} from "react";
import {NewProjectDialog} from "./NewProjectDialog";
import {ProjectState} from "../../state/ProjectState";
import {listStoredProjects} from "../../features/project/project-store";
import {saveNow} from "../../features/project/current-project";
import {useEditor} from "../hooks/use-editor";
import {Modal} from "../components/Modal";
import {importProjectFromFile} from "../header/AppHeader";
import {openDialog} from "./dialog-store";
import {ProjectCard} from "./ProjectCard";
import {ACCOUNTS} from "../../features/account/account-api";
import {accountRoom} from "../../features/account/account-sync";
import {readStored, writeStored} from "../lib/local-storage";
import {AccountState} from "../../state/AccountState";

// The Projects dialog: a card per project kept in this browser, with a picture of its board, to
// open, rename, copy, download or delete. Setup opens on its own, preserving the search.

// The search box appears once there are this many projects to look through.
const SEARCH_FROM = 7;
// How full the account is before the dialog says how many it holds, of how many it may.
const NEAR_FULL = 0.9;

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
  const [hideTip, setHideTip] = useState(() => readStored("hide_sync_tip", false));
  const syncedAt = useEditor(() => AccountState.syncedAt);
  const inAccount = useEditor(() => accountRoom()?.count ?? 0);
  const limit = useEditor(() => (AccountState.status === "signed-in" ? AccountState.projectLimit ?? 0 : 0));
  const full = limit > 0 && inAccount >= limit;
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

  if (mode.kind === "new") {
    return <NewProjectDialog onCancel={startNew ? onClose : () => setMode({kind: "list"})} onCreated={onClose}/>;
  }

  return (
    <Modal title={<>Projects <span className="projects-count">{projects.length || ""}</span></>} titleClassName="projects-title"
      className="projects-card" onClose={onClose} onEscape={onEscape}>
      <div className="modal-body">
        {ACCOUNTS && !signedIn && !hideTip && projects.length >= 3 && (
          <div className="projects-sync-tip">
            <span>Sync your projects across devices.{" "}
              <button className="share-text-btn" onClick={() => openDialog({kind: "account", source: "projects"})}>Sign in</button>
            </span>
            <button className="close-btn" aria-label="Dismiss sync tip" onClick={() => {
              writeStored("hide_sync_tip", true);
              setHideTip(true);
            }}>×</button>
          </div>
        )}
        {limit > 0 && inAccount >= Math.floor(limit * NEAR_FULL) && (
          <div className="projects-sync-tip" role="status">
            <span>{full
              ? `Your account is full (${inAccount} of ${limit} projects). New projects are saved in this browser only until you delete some you no longer need.`
              : `${inAccount} of ${limit} projects in your account. When it's full, new ones are saved in this browser only.`}</span>
          </div>
        )}
        {searchable && (
          <input type="search" className="projects-search" placeholder="Search projects..." aria-label="Search projects"
            value={query} onChange={e => setQuery(e.target.value)}/>
        )}
        <ul className="projects-grid">
          <li className="project-card project-new">
            <button className="project-new-btn" onClick={() => setMode({kind: "new"})}>
              <span className="project-new-icon">＋</span><span>New project</span>
            </button>
          </li>
          {shown.map(project => (
            <ProjectCard key={project.id} project={project} isOpen={project.id === openId} mode={mode} setMode={setMode}
              menuOpen={menuFor === project.id} onToggleMenu={() => setMenuFor(id => id === project.id ? undefined : project.id)}
              onChanged={refresh} onOpened={onClose} accountLimit={full ? limit : undefined}/>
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
