import {downloadHostedProject, hostedProjectAddress, isPublishedBoard} from "../features/project/hosted-project";
import {fetchLiveProject, fetchStoredProject} from "../features/project/project-storage";
import {ProjectFileError, readProjectFile} from "../project-file/read-project-file";
import {decodeEmbeddedProject, linkedProjectName, readShareFragment, ShareLink} from "../project-file/share-link";
import type {CameraView} from "../viewer-3d/camera-rig";

// One board in 3D and nothing else (embed/index.html), for a frame on another page: a published build's page
// opens it for "Spin it in 3D" (mcp/src/build-posts/site/). It takes the same fragment as the editor and the
// page for reading a board (view/). It spins slowly until somebody takes hold of it.
//
// Like that page, it's only the editor's pure code and a few leaf modules (.eslintrc.cjs), and a link's words
// go in as text.

const VIEWS: {view: CameraView; label: string}[] = [
  {view: "angled", label: "Angled"},
  {view: "top", label: "Top"},
  {view: "bottom", label: "Solder side"},
];

const page = document.getElementById("embed") as HTMLElement;
const note = document.getElementById("embedNote") as HTMLElement;

function linkedProject(link: ShareLink): Promise<unknown> {
  if (link.kind === "stored") return fetchStoredProject(link.id);
  if (link.kind === "live") return fetchLiveProject(link.key);
  if (link.kind === "embedded") return decodeEmbeddedProject(link);
  // There's no asking in a frame whether another site may hear of the visit, so only boards from the builds site.
  const url = hostedProjectAddress(link);
  if (!isPublishedBoard(url)) throw new ProjectFileError("Only boards published with Perfboard Designer can be shown here.");
  return downloadHostedProject(url);
}

function button(label: string, onClick: () => void): HTMLButtonElement {
  const made = document.createElement("button");
  made.type = "button";
  made.textContent = label;
  made.addEventListener("click", onClick);
  return made;
}

function fullscreenButton(): HTMLElement {
  const corner = document.createElement("div");
  corner.className = "embed-corner";
  const full = button("", () => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()));
  full.setAttribute("aria-label", "Full screen");
  full.title = "Full screen";
  full.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5M20 9V4h-5M15 20h5v-5M4 15v5h5"/></svg>';
  corner.append(full);
  return corner;
}

async function showBoard() {
  const link = readShareFragment(location.hash);
  if (!link) throw new ProjectFileError("There's no board in this link.");
  const [raw, {Turntable}] = await Promise.all([linkedProject(link), import("../viewer-3d/turntable")]);
  const {project} = readProjectFile(raw);
  let turntable: InstanceType<typeof Turntable>;
  try {
    turntable = new Turntable(project);
  } catch (err) {
    console.error(err);
    throw new ProjectFileError("The 3D view needs WebGL, which this browser has turned off or doesn't support.");
  }
  const name = linkedProjectName(link);
  turntable.canvas.tabIndex = 0;
  turntable.canvas.setAttribute("role", "img");
  turntable.canvas.setAttribute("aria-label", `${name ?? "The board"} in 3D. Turn it with the arrow keys, zoom with plus and minus.`);

  const views = document.createElement("div");
  views.className = "embed-views";
  views.setAttribute("role", "group");
  views.setAttribute("aria-label", "View");
  const buttons = VIEWS.map(({view, label}) => ({view, element: button(label, () => turntable.show(view))}));
  views.append(...buttons.map(({element}) => element));
  const showView = () => {
    const at = turntable.currentView();
    for (const {view, element} of buttons) element.setAttribute("aria-pressed", String(view === at));
  };
  turntable.onViewChange(showView);

  note.hidden = true;
  turntable.mount(page, {spin: true});
  showView();
  page.append(views);
  if (document.fullscreenEnabled) page.append(fullscreenButton());
}

showBoard().catch((err: unknown) => {
  console.error(err);
  note.hidden = false;
  note.textContent = err instanceof ProjectFileError ? err.message : "This board couldn't be shown.";
});
