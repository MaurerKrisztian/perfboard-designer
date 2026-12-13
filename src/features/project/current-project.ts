import {onRedraw} from "../draw-canvas";
import {notifyEditorChanged} from "../editor-events";
import {tell} from "../ask-dialog";
import {reportUsage} from "../analytics";
import {getSaveJson} from "./save-project";
import {loadProject} from "./load-project";
import {ProjectState} from "../../state/ProjectState";
import {ProjectFile} from "../../project-file/project-file";
import {NewBoard, rememberNewBoard, savedBoardFor} from "./new-board";
import {ProjectFileError, readProjectFile, ReadProjectResult} from "../../project-file/read-project-file";
import {
  createStoredProject, deleteStoredProject, getLastOpenProjectId, getStoredProject, listStoredProjects,
  migrateLegacySave, readStoredProjectFile, renameStoredProject, setLastOpenProjectId, unusedProjectName,
  writeStoredProjectFile,
} from "./project-store";

// Which stored project the board is, and keeping it saved. Every change to the board ends in a
// redraw, so a redraw schedules a save of the open project; hovering redraws too, so a save only
// writes when the project changed. Opening another project saves the one being left first.

export const DEFAULT_PROJECT_NAME = "Untitled project";
// For a project opened from a share link that doesn't name it.
const SHARED_PROJECT_NAME = "Shared project";
const SAVE_DELAY_MS = 500;

let pendingSave: number | undefined;
// The open project's file as last written or opened, to tell a real change from a redraw.
let lastSaved: string | undefined;

const changeListeners: (() => void)[] = [];

// Called when another project is opened, or the open one is renamed.
export function onProjectChange(listener: () => void) {
  changeListeners.push(listener);
}

function setCurrent(project: {id: string; name: string} | undefined) {
  ProjectState.current = project;
  changeListeners.forEach(listener => listener());
  notifyEditorChanged();
}

export function saveNow() {
  window.clearTimeout(pendingSave);
  pendingSave = undefined;
  const project = ProjectState.current;
  if (!project) return;
  const json = JSON.stringify(getSaveJson());
  if (json === lastSaved) return;
  try {
    writeStoredProjectFile(project.id, json, project.name);
    lastSaved = json;
  } catch (e) {
    console.error("Can't autosave the project to local storage.", e);
  }
}

// Timed from the first redraw after a save rather than the last, so a stream of redraws (moving
// the mouse, dragging a part) can't keep putting the save off.
function scheduleSave() {
  if (pendingSave === undefined) pendingSave = window.setTimeout(saveNow, SAVE_DELAY_MS);
}

function whyUnreadable(err: unknown): string {
  return err instanceof ProjectFileError ? err.message : "It isn't a valid project file.";
}

function reportSkipped(what: string, skipped: number) {
  if (skipped > 0) {
    void tell("Some of it was left out", `Opened "${what}", but ${skipped} item${skipped === 1 ? "" : "s"} couldn't be read and ${skipped === 1 ? "was" : "were"} left out.`);
  }
}

// Opens a stored project, after saving the one being left. Returns false, telling the user why
// and leaving the board as it was, if the project can't be read.
export function openProject(id: string): boolean {
  const name = getStoredProject(id)?.name ?? DEFAULT_PROJECT_NAME;
  saveNow();
  let skipped: number;
  try {
    ({skipped} = loadProject(JSON.parse(readStoredProjectFile(id) ?? "null")));
  } catch (err) {
    console.error(err);
    void tell(`Couldn't open "${name}"`, whyUnreadable(err));
    return false;
  }
  lastSaved = JSON.stringify(getSaveJson());
  setLastOpenProjectId(id);
  setCurrent({id, name});
  reportSkipped(name, skipped);
  return true;
}

// Stores `project` as a new project called `name` and opens it. If the browser won't store it,
// it's opened anyway, unsaved, so the user still gets what they asked for.
function createAndOpen(name: string, project: ProjectFile): boolean {
  let id: string;
  try {
    id = createStoredProject(name, JSON.stringify(project)).id;
  } catch (e) {
    console.error(e);
    void tell(`"${name}" isn't being saved`, "This browser won't store it (its storage may be full or turned off), so changes to it won't be kept. Use Save Project to File to keep a copy.");
    saveNow();
    loadProject(project);
    setCurrent(undefined);
    return false;
  }
  return openProject(id);
}

// Starts an empty project and opens it: on `board` when given (the New project card's choice,
// remembered as the next one's starting point), else on a board of the open one's type and size.
export function newProject(name: string, setup?: NewBoard): boolean {
  const current = getSaveJson();
  if (setup) rememberNewBoard(setup);
  // The open board's type and size, but not its own hole names: they're that board's printing.
  const open = current.board.type === "stripboard" ? {...current.board, cuts: []} : {...current.board};
  delete open.holeNames;
  const board = setup ? savedBoardFor(setup) : open;
  return createAndOpen(name, {
    ...current, requirements: undefined, description: undefined, build: undefined, schematic: undefined, board, pads: [], wires: [], placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: [],
  });
}

// Opens the project file `parse` returns as a new stored project called `name` (or a numbered
// variant). `what` is how the user knows it, in messages.
function importProject(parse: () => unknown, name: string, what: string) {
  let read: ReadProjectResult;
  try {
    read = readProjectFile(parse());
  } catch (err) {
    console.error(err);
    void tell(`Couldn't open "${what}"`, whyUnreadable(err));
    return;
  }
  createAndOpen(unusedProjectName(name), read.project);
  reportSkipped(what, read.skipped);
}

// Opens a project file the user picked as a new stored project, named after the file.
export function importProjectFile(text: string, fileName: string) {
  importProject(() => JSON.parse(text), fileName.replace(/\.json$/i, "").trim() || DEFAULT_PROJECT_NAME, fileName);
}

// Opens files dropped on the page, in turn, each as a new stored project: the last one stays open.
// A dropped folder is a File too, one that can't be read.
export async function importProjectFiles(files: File[]) {
  for (const file of files) {
    let text: string;
    try {
      text = await file.text();
    } catch (err) {
      console.error(err);
      void tell(`Couldn't open "${file.name}"`, "It couldn't be read. Drop a project file, not a folder.");
      continue;
    }
    reportUsage({name: "import_project", import_from: "drop"});
    importProjectFile(text, file.name);
  }
}

// Opens a project from a share link as a new stored project: the receiver gets a copy, and the
// project they had open stays as it was. `raw` is the project file the link carried, unchecked.
export function importSharedProject(raw: unknown, name: string | undefined) {
  const projectName = name?.trim() || SHARED_PROJECT_NAME;
  importProject(() => raw, projectName, projectName);
}

// Stores a copy of a project as "<name> copy". The open project stays open.
export function duplicateProject(id: string) {
  if (ProjectState.current?.id === id) saveNow();
  const original = getStoredProject(id);
  const json = readStoredProjectFile(id);
  if (!original || json === null) return;
  try {
    createStoredProject(unusedProjectName(`${original.name} copy`), json);
  } catch (e) {
    console.error(e);
    void tell(`Couldn't copy "${original.name}"`, "This browser's storage may be full.");
  }
}

export function renameProject(id: string, name: string) {
  renameStoredProject(id, name);
  if (ProjectState.current?.id === id) setCurrent({id, name});
}

// Deletes stored projects for good. Deleting the open one opens the most recently edited of the
// rest instead, or a new empty project when none are left. `forAccount`: an account it's kept in
// deletes it too; false when it's only leaving this browser (signing out), or the account has
// deleted it already.
export function deleteProjects(ids: string[], forAccount = true) {
  const wasOpen = !!ProjectState.current && ids.includes(ProjectState.current.id);
  if (wasOpen) {
    // So a pending save can't bring it back.
    window.clearTimeout(pendingSave);
    pendingSave = undefined;
    setCurrent(undefined);
  }
  ids.forEach(id => deleteStoredProject(id, forAccount));
  if (!wasOpen) return;
  const next = listStoredProjects()[0];
  if (!next || !openProject(next.id)) newProject(unusedProjectName(DEFAULT_PROJECT_NAME));
}

export function deleteProject(id: string) {
  deleteProjects([id]);
}

// Shows the open project again as it's stored, once a newer version of it came from the account:
// without saving the board over it first. Its undo history starts again.
export function reloadOpenProject() {
  const project = ProjectState.current;
  if (!project) return;
  window.clearTimeout(pendingSave);
  pendingSave = undefined;
  const name = getStoredProject(project.id)?.name ?? project.name;
  try {
    loadProject(JSON.parse(readStoredProjectFile(project.id) ?? "null"));
  } catch (err) {
    console.error(err);
    return;
  }
  lastSaved = JSON.stringify(getSaveJson());
  setCurrent({id: project.id, name});
}

// Reopens the project open last time, or else the most recently edited one, or starts the first.
function reopenLastProject() {
  try {
    migrateLegacySave("My project");
    const lastOpen = getLastOpenProjectId();
    const id = lastOpen && getStoredProject(lastOpen) ? lastOpen : listStoredProjects()[0]?.id;
    if (id && openProject(id)) return;
    newProject(unusedProjectName(DEFAULT_PROJECT_NAME));
  } catch (e) {
    console.error("Local storage isn't available, so the board won't be saved.", e);
    setCurrent(undefined);
  }
}

// At startup: reopens the last project and keeps it saved from then on.
export function startProjects() {
  reopenLastProject();
  onRedraw(scheduleSave);
  // A tab being closed or sent to the background may never get to run the pending save.
  window.addEventListener("pagehide", saveNow);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") saveNow();
  });
}
