import {askConfirm, tell} from "../ask-dialog";
import {ProjectFileError} from "../../project-file/read-project-file";
import {decodeEmbeddedProject, linkedProjectName, readShareFragment, ShareLink} from "../../project-file/share-link";
import {notifyEditorChanged} from "../editor-events";
import {ProjectState} from "../../state/ProjectState";
import {writeProjectPost} from "./project-store";
import {importSharedProject} from "./current-project";
import {downloadHostedProject, hostedProjectAddress, isPublishedBoard} from "./hosted-project";
import {loadExampleProjects, openExample, runExample} from "./open-example";
import {fetchLiveProject, fetchStoredProject} from "./project-storage";
import {fitToScreen} from "../zoom";
import {reportUsage} from "../analytics";

// Opening a share link (src/project-file/share-link.ts): the project it carries or points at is
// added to the receiver's projects as a new one. The Share dialog that makes links is in the UI
// (src/ui/dialogs/ShareDialog.tsx).

// A link's `src` project, after the user agrees to it being downloaded: fetching it tells that
// site about the visit. Undefined when they decline. A board published on the builds site is
// Perfboard Designer's own, so it's fetched without asking.
async function fetchHostedProject(link: Extract<ShareLink, {kind: "hosted"}>): Promise<unknown> {
  const url = hostedProjectAddress(link);
  if (!isPublishedBoard(url) && !await askConfirm("Open a project from another site?", `This link opens a project file from ${url.host}: ${url.href}. Download and open it?`, "Download and open")) return undefined;
  return downloadHostedProject(url);
}

// The project a link carries or points at, parsed but not yet checked; undefined when the user
// declines downloading a hosted one. A stored project, or one shared by a live link, comes from
// Perfboard Designer's own storage, so it's fetched without asking.
export function linkedProject(link: ShareLink): Promise<unknown> {
  if (link.kind === 'hosted') return fetchHostedProject(link);
  if (link.kind === 'stored') return fetchStoredProject(link.id);
  if (link.kind === 'live') return fetchLiveProject(link.key);
  return decodeEmbeddedProject(link);
}

// The link's kind as its fragment says it, for counting (analytics.ts).
function linkType(link: ShareLink) {
  if (link.kind === 'embedded') return link.format;
  if (link.kind === 'live') return 'live';
  if (link.kind === 'stored') return 'p';
  return isPublishedBoard(hostedProjectAddress(link)) ? 'build' : 'src';
}

// `#example=music-box` opens one of the examples (examples/, whose page on the site links here), and
// `#example=music-box&run=1` opens it running in the simulator.
async function openLinkedExample(id: string, run: boolean) {
  try {
    const {exampleId, exampleProjects} = await loadExampleProjects();
    const example = exampleProjects.find(example => exampleId(example) === id);
    if (!example) {
      void tell("Couldn't find that example", "It may have been renamed. File › Open Example Project lists them all.");
      return;
    }
    reportUsage({name: "open_shared_link", link_type: "example"});
    (run ? runExample : openExample)(example);
  } catch (err) {
    console.error(err);
    void tell("Couldn't open the example", "Check your connection and open the link again.");
  }
}

// Opens the project in the address bar's fragment, if it holds a share link or names an example.
async function openLinkedProject() {
  const params = new URLSearchParams(location.hash.slice(1));
  const example = params.get("example");
  if (example) {
    history.replaceState(null, '', location.pathname + location.search);
    return openLinkedExample(example, params.get("run") === "1");
  }
  const link = readShareFragment(location.hash);
  if (!link) return;
  // Off the address bar first, so reloading the page doesn't add the project again.
  history.replaceState(null, '', location.pathname + location.search);
  let raw: unknown;
  try {
    raw = await linkedProject(link);
  } catch (err) {
    console.error(err);
    void tell("Couldn't open the shared project", err instanceof ProjectFileError ? err.message : "The link is damaged.");
    return;
  }
  if (raw === undefined) return;
  reportUsage({name: "open_shared_link", link_type: linkType(link)});
  const previous = ProjectState.current?.id;
  importSharedProject(raw, linkedProjectName(link));
  const project = ProjectState.current?.id;
  if (project && project !== previous && link.kind === "hosted") {
    const url = hostedProjectAddress(link);
    const source = isPublishedBoard(url) && /\/boards\/([a-z0-9]{6})(?:\/v\d+)?\.json$/.exec(url.pathname)?.[1];
    if (source) {
      try {
        writeProjectPost(project, {remixOf: source});
        notifyEditorChanged();
      } catch { /* The project's credit also stays in its description. */ }
    }
  }
  // Someone else's board may not fit the view at the zoom it was left at: show all of it.
  fitToScreen(true);
}

// At startup, after the last project was reopened (so this one isn't then replaced by it): opens
// the link the editor was opened with, and any pasted into the address bar of a tab already on
// it, which only changes the fragment.
export function startOpeningSharedLinks() {
  void openLinkedProject();
  window.addEventListener('hashchange', () => void openLinkedProject());
}
