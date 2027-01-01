import {ReactNode, RefObject, useEffect, useRef, useState} from "react";
import {ProjectThumbnail} from "./ProjectCard";
import {BUILDS_SITE} from "../../features/project/hosted-project";
import {boardFacts, POST_LIMITS} from "../../project-file/build-post";
import {DescriptionState} from "../../state/DescriptionState";
import {ProjectState} from "../../state/ProjectState";
import {makeLiveShareFragment, makeShareFragment, makeStoredShareFragment, readingPageUrl} from "../../project-file/share-link";
import {downloadProjectFile, getSaveJson} from "../../features/project/save-project";
import {SHORT_LINKS, storedPictures} from "../../features/project/project-storage";
import {listStoredProjects, readShortLinks, SavedShortLink} from "../../features/project/project-store";
import {boardFingerprint, forgetShortLink, rememberShortLink} from "../../features/project/short-links";
import {askConfirm} from "../../features/ask-dialog";
import {reportUsage} from "../../features/analytics";
import {Icon} from "../components/Icon";
import {Modal} from "../components/Modal";
import {SegmentedControl} from "../components/SegmentedControl";
import {useEditor} from "../hooks/use-editor";
import {cx} from "../lib/class-names";
import {copyText} from "../lib/copy-text";
import {openDialog, type ShareSelection} from "./dialog-store";
import {ACCOUNTS, OwnedSnapshot} from "../../features/account/account-api";
import {createSnapshot, deleteSnapshot, inAccount, listSnapshots, liveLinkOf, shareProject} from "../../features/account/account";
import {GoogleButton} from "./SignInDialog";
import {boardMovedOn, postOf, PUBLISHING} from "../../features/build-posts/build-posts";
import {openPublishDialog} from "../posts/PublishDialog";
import {AccountState} from "../../state/AccountState";

// Community opens a private preview before publishing. The other tabs create links:
// - Self-contained link: the board as it is now, carried in the link itself. Always there, needs no server.
// - Snapshot link: a copy stored on Perfboard Designer's project storage, with pictures of it (SVG and
//   PNG). The snapshot links made for a project are kept in this browser and listed (short-links.ts),
//   so closing the dialog doesn't lose them.
// - Live link: signed in, the project as it's saved in the account (src/features/account/), until
//   sharing stops. Opened in the editor it's copied there once; only the page keeps up.
// Any of them opens the editor, or the page that shows the board for reading (view/,
// src/view-page/), with the same fragment: the "Opens" switch under the tabs. Opening links in the
// editor is in src/features/project/open-shared-link.ts.

// Some chat apps and mail clients cut links off past a few thousand characters.
const LONG_LINK = 8000;

interface Note {
  text: string;
  warning?: boolean;
}

// What a link opens: the board in the receiver's editor, or a page to read about it.
type LinkTarget = ShareSelection["target"];

const TARGETS: {value: LinkTarget; label: string}[] = [
  {value: "page", label: "View page"},
  {value: "editor", label: "Editor"},
];

const TARGET_NOTES: Record<LinkTarget, string> = {
  page: "A read-only page with the board, its description, parts and nets.",
  editor: "Their own editable copy, in the editor.",
};

// A live link opened in the editor is copied there once (open-shared-link.ts), so only the page
// keeps showing the latest version.
const LIVE_TARGET_NOTES: Record<LinkTarget, string> = {
  page: "A read-only page that always shows your latest version.",
  editor: "Their own copy of your latest version, which won't follow later edits.",
};

type LinkKind = "community" | ShareSelection["tab"];

const KINDS: {value: LinkKind; label: string}[] = [
  ...(PUBLISHING ? [{value: "community" as const, label: "Community"}] : []),
  ...(ACCOUNTS ? [{value: "live" as const, label: "Live link"}] : []),
  ...(SHORT_LINKS ? [{value: "short" as const, label: "Snapshot link"}] : []),
  {value: "full", label: "Self-contained"},
];

// What each kind of link shares, where that's kept and whether later edits reach it, said the same
// way for all options so they can be told apart at a glance.
interface KindFacts {
  shares: string;
  kept: string;
  edits: string;
  // Whether later edits reach whoever has the link.
  live: boolean;
  history?: string;
}

const KIND_FACTS: Record<LinkKind, KindFacts> = {
  community: {shares: "A public build page with your layout and parts list", kept: "Until you remove the build",
    edits: "Only when you publish an update", history: "Compare versions and revisit feedback", live: false},
  live: {shares: "Your latest saved version", kept: "In your account", edits: "Visible until you stop sharing", live: true},
  short: {shares: "A fixed copy of this version", kept: "Publicly listed. Expires after a year unopened.", edits: "Never included", live: false},
  full: {shares: "A copy of this version", kept: "In the link itself, with no upload or sign-in", edits: "Create a new link to share changes", live: false},
};

function KindFactsList({facts}: {facts: KindFacts}) {
  return (
    <dl className="share-facts">
      <dt>Shares</dt><dd>{facts.shares}</dd>
      <dt>Kept</dt><dd>{facts.kept}</dd>
      <dt>Later edits</dt><dd className={facts.live ? "is-live" : undefined}>{facts.edits}</dd>
      <dt>Version history</dt><dd className={facts.history ? "has-history" : undefined}>{facts.history || "No version history"}</dd>
    </dl>
  );
}

// The link's address with a share link's fragment; never the fragment the editor was opened with.
function shareUrl(target: LinkTarget, fragment: string): string {
  const editor = `${location.origin}${location.pathname}`;
  return `${target === "page" ? readingPageUrl(editor) : editor}#${fragment}`;
}

// Selects a link in its box, showing its start (the address) rather than the tail selecting scrolls to.
function selectLink(input: HTMLInputElement | null) {
  if (!input) return;
  input.focus();
  input.select();
  input.scrollLeft = 0;
}

export function ShareDialog({onClose, selection}: {onClose: () => void; selection?: ShareSelection}) {
  const hasDescription = useEditor(() => !!DescriptionState.current);
  const status = useEditor(() => AccountState.status);
  const [kind, setKind] = useState<LinkKind>(selection?.tab ?? (PUBLISHING ? "community" : ACCOUNTS ? "live" : "full"));
  const [chosenTarget, setTarget] = useState<LinkTarget | undefined>(selection?.target);
  const target = chosenTarget ?? (kind === "live" || hasDescription ? "page" : "editor");
  const canCreate = status === "signed-in";

  return (
    <Modal title="Share" className="share-card" onClose={onClose}>
      <div className="modal-body">
        {KINDS.length > 1 && (
          <div className="share-tabs">
            <SegmentedControl id="shareKind" options={KINDS} value={kind} onChange={setKind}/>
          </div>
        )}
        {kind === "community" ? <PublishCard signedIn={canCreate} onGuest={() => setKind("full")}/> : <>
          <KindFactsList facts={KIND_FACTS[kind]}/>
          <div className="share-opens">
            <span className="share-label">Opens</span>
            <SegmentedControl id="shareTarget" options={TARGETS} value={target} onChange={value => setTarget(value)}/>
            <span className="share-note">{(kind === "live" ? LIVE_TARGET_NOTES : TARGET_NOTES)[target]}</span>
          </div>
          {kind !== "full" && !canCreate && (
            <div className="share-signin">
              {status === "checking" ? <span>Checking your account…</span> : ACCOUNTS ? (
                <>
                  <strong>Sign in to create a {kind === "live" ? "live" : "snapshot"} link</strong>
                  <span className="share-note">Anyone with the link can open it.</span>
                  <GoogleButton key={kind} source={kind === "live" ? "live" : "snapshot"}/>
                </>
              ) : <span>Snapshot creation requires an editor with sign-in enabled.</span>}
              <button type="button" className="share-text-btn" onClick={() => {
                if (ACCOUNTS) reportUsage({name: "login_prompt", sign_in_source: kind === "live" ? "live" : "snapshot", prompt_action: "guest"});
                setKind("full");
              }}>Share without an account</button>
            </div>
          )}
          {kind === "full" && <FullLink target={target}/>}
          {kind === "short" && <ShortLinks target={target} canCreate={canCreate}/>}
          {kind === "live" && canCreate && <LiveLink target={target}/>}
        </>}
        <div className="share-extras">
          {kind !== "community" && <p className="share-note share-description">
            <Icon name="note"/>
            {hasDescription ? "The description goes with it." : "No description yet."}{" "}
            <button type="button" className="share-text-btn" onClick={() => openDialog({kind: "description", fromShare: {tab: kind, target}})}>
              {hasDescription ? "Edit" : "Add one"}
            </button>
          </p>}
          {/* For chat apps that cut long links off, or someone who'd rather open a file. */}
          <p className="share-note share-description">
            <Icon name="to-bottom"/>
            Or send the project file.{" "}
            <button type="button" className="share-text-btn" onClick={() => downloadProjectFile(JSON.stringify(getSaveJson()), ProjectState.current?.name)}>
              Download it
            </button>
          </p>
        </div>
      </div>
    </Modal>
  );
}

// Beyond a link: a page of the board's own that people and search engines can find.
function PublishCard({signedIn, onGuest}: {signedIn: boolean; onGuest: () => void}) {
  const published = useEditor(() => (ProjectState.current ? postOf(ProjectState.current.id) : undefined));
  // The board can't change while the dialog is open.
  const [changed] = useState(() => (ProjectState.current ? boardMovedOn(ProjectState.current.id) : false));
  const [file] = useState(getSaveJson);
  const ready = boardFacts(file).parts >= POST_LIMITS.parts;
  return (
    <>
      <section className="share-feature">
        <div>
          <a href={`${BUILDS_SITE}/`} target="_blank" rel="noopener">Community Builds ↗</a>
          <h3>{published ? "Share your progress" : "Give your circuit a home"}</h3>
          <p>{published && changed ? "Your layout has changed. Publish a new version on the same page." :
            "Share a work in progress, a finished design or a board you’ve tested."}</p>
        </div>
        {ready ? <div className="share-board"><ProjectThumbnail file={file}/></div> :
          <span className="share-publish-leds" aria-hidden="true"><i/><i/><i/><i/></span>}
      </section>
      <div className="share-perks">
        <span><Icon name="camera"/>Show real photos and tell your story.</span>
        <span><Icon name="comment"/>Get feedback on specific parts and wires.</span>
        <span><Icon name="duplicate"/>Track progress and mark issues fixed.</span>
        <a href="../watch/share-your-build/" target="_blank" rel="noopener"><Icon name="play"/>Watch how it works (4 min)</a>
      </div>
      <KindFactsList facts={KIND_FACTS.community}/>
      <div className="share-preview-action">
        <button type="button" className="btn-primary" onClick={() => openPublishDialog("share")}>
          <Icon name="eye"/>{published ? "Review and update build" : ready ? "Preview my build" : "Choose a project"}
        </button>
        <p className="share-note">{published ? "Only the updates you publish appear on your build page." :
          signedIn ? "Your preview stays private until you publish." : "Private preview. Sign in to publish."}</p>
        {!signedIn && <button type="button" className="share-text-btn" onClick={onGuest}>Share a link without an account</button>}
      </div>
    </>
  );
}

function NoteText({note}: {note?: Note}) {
  if (!note?.text) return null;
  return <p className={cx("share-note", note.warning && "is-warning")} aria-live="polite">{note.text}</p>;
}

// The board as it is now, in the link itself.
function FullLink({target}: {target: LinkTarget}) {
  const [fragment, setFragment] = useState("");
  const [problem, setProblem] = useState<Note>();

  useEffect(() => {
    let current = true;
    makeShareFragment(getSaveJson(), ProjectState.current?.name).then(made => {
      if (current) setFragment(made);
    }, (err: unknown) => {
      console.error(err);
      if (current) setProblem({text: "This browser can't make share links. Send the project file instead (below).", warning: true});
    });
    return () => {
      current = false;
    };
  }, []);

  const link = fragment && shareUrl(target, fragment);
  const note: Note | undefined = problem ?? (link.length > LONG_LINK
    ? {text: `This link is ${link.length.toLocaleString()} characters long, so some chat apps and mail clients may cut it off. A snapshot link, or the project file (below), gets round that.`, warning: true}
    : undefined);

  return (
    <>
      <CopyRow label="Share link" value={link} placeholder="Making the link..." selected preview={target === "page"}
        onCopied={() => reportUsage({name: "share", method: target === "page" ? "page_link" : "full_link"})}/>
      <NoteText note={note}/>
    </>
  );
}

// The project shared from the signed-in account by a live link: anyone with it sees the board as
// it's saved there, every change included, until sharing stops. Signed out, how to get one.
function LiveLink({target}: {target: LinkTarget}) {
  const project = ProjectState.current;
  const kept = useEditor(() => (project ? inAccount(project.id) : false));
  const live = useEditor(() => (project ? liveLinkOf(project.id) : undefined));
  const sync = useEditor(syncStatus);
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState<Note>();
  const mounted = useMounted();

  if (!project) return <NoteText note={{text: "Open a saved project to share it by a live link."}}/>;

  const change = async (shared: boolean) => {
    if (!shared && !await confirmStopSharing(project.name)) return;
    setBusy(true);
    setInfo({text: shared ? "Creating the live link..." : "Stopping..."});
    try {
      await shareProject(project.id, shared);
      if (mounted.current) setInfo(shared ? undefined : {text: "Not shared any more: the old live link doesn't open it."});
    } catch (err) {
      console.error(err);
      if (mounted.current) setInfo({text: `Couldn't change it: ${err instanceof Error ? err.message : String(err)}`, warning: true});
    } finally {
      if (mounted.current) setBusy(false);
    }
  };

  if (!live) {
    return (
      <>
        <div className="share-actions">
          <button className="btn-primary" disabled={busy} onClick={() => void change(true)}><Icon name="link"/>Create live link</button>
          {!kept && <span className="share-note">This also keeps the project in your account.</span>}
        </div>
        <NoteText note={info}/>
      </>
    );
  }

  return (
    <>
      <div className="share-live-status">
        <span className="share-live-dot" aria-hidden="true"/>
        <strong>Shared</strong>
        <span className="share-note">{sync}</span>
        <button type="button" className="share-text-btn share-another" disabled={busy} onClick={() => void change(false)}>Stop sharing</button>
      </div>
      <CopyRow label="Live link" value={shareUrl(target, makeLiveShareFragment(live, project.name))} selected preview={target === "page"}/>
      <NoteText note={info}/>
    </>
  );
}

// When whoever has the live link sees the latest edits: once they're saved to the account.
function syncStatus(): string {
  if (AccountState.syncing) return "Saving your latest edits...";
  if (AccountState.problem) return "Latest edits not saved to your account yet.";
  return "Your edits reach it a few seconds after you make them.";
}

// Stores a copy of the board for a snapshot link, under the name typed (or the project's), and lists
// the snapshot links made for this project, each opening `target`.
function ShortLinks({target, canCreate}: {target: LinkTarget; canCreate: boolean}) {
  const project = ProjectState.current;
  const [name, setName] = useState(project?.name ?? "");
  const [links, setLinks] = useState<SavedShortLink[]>(() => project ? readShortLinks(project.id) : []);
  // The one just made, at the top and ready to copy.
  const [madeNow, setMadeNow] = useState<string>();
  // The board can't change while the dialog is open.
  const [boardNow] = useState(() => boardFingerprint(getSaveJson()));
  const [info, setInfo] = useState<Note>();
  const [busy, setBusy] = useState(false);
  // A dialog closed meanwhile mustn't get the result, but the link is still worth keeping.
  const mounted = useMounted();

  const make = async () => {
    const board = getSaveJson();
    const wanted = name.trim();
    setBusy(true);
    setInfo({text: "Storing a copy of the board..."});
    try {
      const id = await createSnapshot(board, {...(wanted ? {id: wanted} : {}), ...(project ? {name: project.name} : {})});
      reportUsage({name: "share", method: "short_link"});
      const made: SavedShortLink = {id, ...(project ? {name: project.name} : {}), madeAt: Date.now(), board: boardFingerprint(board)};
      // Not kept when the board isn't a stored project (this browser's storage is off), but still shown.
      const kept = project ? rememberShortLink(project.id, made) : [made, ...links.filter(link => link.id !== id)];
      if (!mounted.current) return;
      setLinks(kept);
      setMadeNow(id);
      setInfo(undefined);
    } catch (err) {
      console.error(err);
      if (!mounted.current) return;
      setInfo({text: `Couldn't make a snapshot link: ${err instanceof Error ? err.message : String(err)} The self-contained link works without it.`, warning: true});
    } finally {
      if (mounted.current) setBusy(false);
    }
  };

  // Asks first: losing a link is what the list is there to prevent.
  const forget = async (id: string) => {
    if (!await confirmForget(id)) return;
    if (!mounted.current) return;
    setLinks(project ? forgetShortLink(project.id, id) : links.filter(link => link.id !== id));
    if (id === madeNow) setMadeNow(undefined);
  };

  const fresh = links.find(link => link.id === madeNow);
  const others = links.filter(link => link !== fresh);

  return (
    <>
      {fresh
        ? <CopyRow label="Snapshot link" value={shareUrl(target, makeStoredShareFragment(fresh.id, fresh.name))} selected preview={target === "page"}/>
        : canCreate && (
          <form className="share-row" aria-label="Make a snapshot link" onSubmit={e => {
            e.preventDefault();
            if (!busy) void make();
          }}>
            <label className="share-label share-inline-label" htmlFor="shortLinkName">Link name</label>
            <input id="shortLinkName" type="text" maxLength={40} placeholder="e.g. led-blinker"
              value={name} onChange={e => setName(e.target.value)}/>
            <button type="submit" className="btn-primary" disabled={busy}>{busy ? "Creating..." : "Create"}</button>
          </form>
        )}
      <NoteText note={info}/>
      {fresh && canCreate && <SavedLinkActions link={fresh} onAnother={() => setMadeNow(undefined)}/>}
      {canCreate && <p className="share-note">Delete published snapshots from your account under My shared links.</p>}
      {others.length > 0 && (
        <section className="share-saved" aria-label="Snapshot links made for this project">
          <h3 className="share-label">{fresh ? "Earlier links" : "Your snapshot links"}</h3>
          <ul>
            {others.map(link => (
              <SavedLink key={link.id} link={link} target={target} changedSince={link.board !== boardNow}>
                <button type="button" className="btn share-icon-btn" title="Forget in this browser" aria-label={`Forget ${link.id}`}
                  onClick={() => void forget(link.id)}><Icon name="x"/></button>
              </SavedLink>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

const confirmForget = (id: string) => askConfirm(`Forget the snapshot link "${id}"?`,
  "This hides it in this browser. To delete a public snapshot you own, use My shared links in your account.", "Forget", true);

const confirmStopSharing = (name: string) => askConfirm(`Stop sharing "${name}"?`,
  "The live link stops working for everyone who has it. Sharing again later makes a new link.", "Stop sharing", true);

// Load the account list only when opened. Local history alone never grants deletion rights.
export function MySharedLinks() {
  const [open, setOpen] = useState(false);
  return (
    <details className="account-more" onToggle={event => setOpen(event.currentTarget.open)}>
      <summary>My shared links</summary>
      {open && <SharedLinkList/>}
    </details>
  );
}

function SharedLinkList() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const projects = listStoredProjects();
  const live = projects.flatMap(project => {
    const key = liveLinkOf(project.id);
    return key ? [{...project, key}] : [];
  });
  const [snapshots, setSnapshots] = useState<OwnedSnapshot[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);
  const [next, setNext] = useState<string>();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");
    listSnapshots(next).then(page => {
      if (!active) return;
      setSnapshots(previous => next ? [...previous, ...page.projects] : page.projects);
      setCursor(page.nextCursor);
    }, (err: unknown) => {
      if (active) setLoadError(err instanceof Error ? err.message : "Couldn’t load your snapshots.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [next, retry]);

  const stop = async (id: string, name: string) => {
    if (!await confirmStopSharing(name) || !liveLinkOf(id)) return;
    setBusy(true);
    setError("");
    try {
      await shareProject(id, false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn’t stop sharing.");
    } finally {
      setBusy(false);
    }
  };
  const remove = async (id: string) => {
    if (!await askConfirm(`Delete snapshot “${id}”?`,
      "The public link and its pictures will stop working for everyone. Your project and any downloaded copies stay intact. This can’t be undone.",
      "Delete snapshot", true)) return;
    setBusy(true);
    setError("");
    try {
      await deleteSnapshot(id);
      setSnapshots(items => items.filter(item => item.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn’t delete the snapshot.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="share-saved account-links">
      {!live.length && !snapshots.length && !loading && !loadError && <p className="share-note">No shared links here yet.</p>}
      {live.length > 0 && <>
        <h3 className="share-label">Live links</h3>
        <ul>{live.map(({id, name, key}) => (
          <li key={id} className="share-saved-link">
            <span className="share-saved-name"><strong>{name}</strong></span>
            <CopyButton text={shareUrl("page", makeLiveShareFragment(key, name))} label="Copy" title="Copy live link"/>
            <button className="share-text-btn" disabled={busy} onClick={() => void stop(id, name)}>Stop sharing</button>
          </li>
        ))}</ul>
      </>}
      {error && <p className="share-note is-warning" role="alert">{error}</p>}
      {snapshots.length > 0 && <>
        <h3 className="share-label">Your public snapshots</h3>
        <ul>{snapshots.map(link => (
          <SavedLink key={link.id} link={{...link, madeAt: link.storedAt}} target="page">
            <button type="button" className="btn-danger share-small-btn" disabled={busy}
              aria-label={`Delete snapshot ${link.id}`} onClick={() => void remove(link.id)}>Delete</button>
          </SavedLink>
        ))}</ul>
      </>}
      {loading ? <p className="share-note" role="status">Loading snapshots…</p> : loadError ? (
        <p className="share-note is-warning" role="alert">{loadError}{" "}
          <button className="share-text-btn" onClick={() => setRetry(retry + 1)}>Retry</button>
        </p>
      ) : cursor && <button className="share-text-btn" onClick={() => setNext(cursor)}>Load more snapshots</button>}
      <p className="share-note">Older links saved in this browser are in each project’s Share dialog.</p>
    </div>
  );
}

// One snapshot link made for the project, on a line: its name and date, and buttons to copy it or its pictures.
// A stored copy never changes, so it's marked once the board has moved on from it.
function SavedLink({link, target, changedSince, children}: {
  link: Pick<SavedShortLink, "id" | "madeAt" | "name">;
  target: LinkTarget;
  changedSince?: boolean;
  children: ReactNode;
}) {
  const pictures = storedPictures(link.id);
  return (
    <li className="share-saved-link">
      <span className="share-saved-name">
        <strong>{link.id}</strong>
        <span>{new Date(link.madeAt).toLocaleDateString()}</span>
        {changedSince && <span className="share-saved-changed" title="This link shows the board as it was when the link was made. Make a new link for the board as it is now.">outdated</span>}
      </span>
      <span className="share-saved-buttons">
        <CopyButton text={shareUrl(target, makeStoredShareFragment(link.id, link.name))} label="Copy" title="Copy the snapshot link"/>
        <CopyButton text={pictures.svg} label="SVG" title="Copy the address of a picture of the board (SVG)"/>
        <CopyButton text={pictures.png} label="PNG" title="Copy the address of a picture of the board (PNG)"/>
        {children}
      </span>
    </li>
  );
}

// Under a link just made: its pictures, and making another.
function SavedLinkActions({link, onAnother}: {link: SavedShortLink; onAnother: () => void}) {
  const pictures = storedPictures(link.id);
  return (
    <div className="share-actions">
      <span className="share-note">Stored as <strong>{link.id}</strong>. Picture:</span>
      <CopyButton text={pictures.svg} label="SVG" title="Copy the address of a picture of the board (SVG)"/>
      <CopyButton text={pictures.png} label="PNG" title="Copy the address of a picture of the board (PNG)"/>
      <button type="button" className="share-text-btn share-another" onClick={onAnother}>New link</button>
    </div>
  );
}

// A small button that copies `text`, saying so for a moment.
function CopyButton({text, label, title}: {text: string; label: string; title: string}) {
  const [state, setState] = useState<"idle" | "copied" | "blocked">("idle");
  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 1600);
    return () => clearTimeout(timer);
  }, [state]);
  return (
    <button type="button" className="btn share-small-btn" title={state === "blocked" ? "Copying was blocked by the browser." : title}
      onClick={() => void copyText(text).then(worked => setState(worked ? "copied" : "blocked"))}>
      {state === "copied" ? <><Icon name="check"/>{label}</> : state === "blocked" ? "Blocked" : label}
    </button>
  );
}

// One link with a Copy button (and for a page, Preview); `selected` selects it as it appears, ready to copy.
function CopyRow({label, value, placeholder, selected = false, preview = false, onCopied}: {
  label: string; value: string; placeholder?: string; selected?: boolean; preview?: boolean; onCopied?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setCopied(false);
    if (selected && value) selectLink(input.current);
  }, [value, selected]);

  const copy = async () => {
    const worked = await copyText(value);
    setCopied(worked);
    setBlocked(!worked);
    if (worked) onCopied?.();
    else selectLink(input.current);
  };

  return (
    <div className="share-row">
      <input ref={input} type="text" className="share-link-input" readOnly aria-label={label} value={value} placeholder={placeholder}
        onFocus={e => e.currentTarget.select()}/>
      {/* The page as whoever's sent the link sees it. Only for the page: the editor's link would
          open the board here again, as a copy. */}
      {preview && value && (
        <a className="btn share-icon-btn" href={value} target="_blank" rel="noopener" title="Preview: open the page in a new tab, as whoever you send it to will see it" aria-label="Preview">
          <Icon name="external"/>
        </a>
      )}
      <button className="btn-primary share-copy" disabled={!value}
        title={blocked ? "Copying was blocked. The link is selected: copy it yourself." : undefined}
        onClick={() => void copy()}>
        {copied ? <><Icon name="check"/>Copied</> : <><Icon name="duplicate"/>Copy</>}
      </button>
    </div>
  );
}

// Whether the component is still on the page, for work that finishes after it may have gone.
function useMounted(): RefObject<boolean> {
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  return mounted;
}
