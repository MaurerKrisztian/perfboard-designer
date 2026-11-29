import {ProjectState} from "../../state/ProjectState";
import {useEditor} from "../hooks/use-editor";
import {openProjectsDialog} from "../dialogs/ProjectsDialog";
import {inAccount} from "../../features/account/account";
import {AccountState} from "../../state/AccountState";

// The open project's name in the header; opens the Projects dialog.
export function ProjectNameButton() {
  const name = useEditor(() => ProjectState.current?.name);
  const kept = useEditor(() => AccountState.status !== "signed-out" && !!ProjectState.current && inAccount(ProjectState.current.id));
  return (
    <button
      id="currentProjectBtn"
      className="project-name-btn"
      title={!name ? "This board isn't being saved in this browser." : kept
        ? "Saved in this browser and your account as you edit. Click to see all projects."
        : "Saved in this browser as you edit. Click to see all projects."}
      onClick={() => openProjectsDialog(false)}
    >
      {name ?? "Not saved"}
    </button>
  );
}
