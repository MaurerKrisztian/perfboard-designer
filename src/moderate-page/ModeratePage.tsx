import {useEffect, useRef, useState} from "react";
import {ACCOUNTS} from "../features/account/account-api";
import {BUILDS_SITE} from "../features/project/hosted-project";
import type {ModerationList} from "../project-file/build-post-moderation";
import {Icon, IconSprite} from "../ui/components/Icon";
import {AskDialog} from "../ui/dialogs/AskDialog";
import {cx} from "../ui/lib/class-names";
import {renderGoogleButton} from "../ui/lib/google-sign-in";
import {useStore} from "../ui/lib/store";
import {Authors} from "./Authors";
import {BuildList} from "./BuildList";
import {Comments} from "./Comments";
import {addressOf, checkAccess, desk, DeskView, followAddress, isList, signIn, undoLast} from "./desk";
import {Log} from "./Log";
import {Settings} from "./Settings";

// Looking after the builds people publish (docs/build-posts.md, "Moderation"), for the site's maintainers: what waits
// for them, what readers reported, everything on the site, what's written under it, its authors, the settings and what
// was done. The server refuses anyone else, whatever this page shows.

const LISTS: {view: ModerationList; label: string}[] = [
  {view: "queue", label: "To look at"},
  {view: "reported", label: "Reported"},
  {view: "live", label: "In the gallery"},
  {view: "unlisted", label: "By link only"},
  {view: "removed", label: "Taken down"},
  {view: "all", label: "All builds"},
];
const PAGES: {view: DeskView; label: string}[] = [{view: "authors", label: "Authors"}, {view: "settings", label: "Settings"}, {view: "log", label: "What was done"}];

const KEYS: [string, string][] = [
  ["J K", "Next, previous"], ["A", "Approve"], ["T", "Approve and trust"], ["L", "Keep to its link"], ["X", "Take down"],
  ["O", "Open its page"], ["S", "Pick it"], ["Z", "Take the last one back"], ["/", "Search"],
];

export function ModeratePage() {
  const access = useStore(desk, state => state.access);
  useEffect(() => {
    if (ACCOUNTS) void checkAccess();
    return followAddress();
  }, []);

  return (
    <>
      <IconSprite/>
      <header className="app-header desk-header">
        <a className="brand-logo" href="../" title="Perfboard Designer">
          <svg className="brand-mark" viewBox="0 0 28 28" aria-hidden="true">
            <circle cx="14" cy="14" r="11" className="brand-mark-copper"/>
            <path d="M6.5 10.5a8.5 8.5 0 0 1 6-5.6" className="brand-mark-shine"/>
            <circle cx="14" cy="14" r="4.5" className="brand-mark-hole"/>
          </svg>
          <strong>Community builds</strong>
        </a>
        <a className="btn btn-quiet desk-to-site" href={BUILDS_SITE} target="_blank" rel="noopener">Open the site<Icon name="external"/></a>
      </header>
      {!ACCOUNTS || !BUILDS_SITE ? <Gate title="Nothing to look after here">Published builds are turned off in this copy of Perfboard Designer.</Gate>
        : access === "yes" ? <Desk/>
        : access === "checking" ? <Gate title="One moment">Checking who you are…</Gate>
        : access === "no" ? <NotForThem/>
        : <SignIn/>}
      <AskDialog/>
    </>
  );
}

function Gate({title, children}: {title: string; children: React.ReactNode}) {
  return (
    <main className="desk-gate">
      <h1>{title}</h1>
      <div>{children}</div>
    </main>
  );
}

function NotForThem() {
  const email = useStore(desk, state => state.user?.email);
  return (
    <Gate title="Moderator access required">
      <p>You're signed in as {email}. An admin can grant you access. Your own builds are in the editor under your account.</p>
      <p><a className="btn" href="../app/#my-builds">My builds</a> <a className="btn" href={BUILDS_SITE}>Community builds</a></p>
    </Gate>
  );
}

function SignIn() {
  const problem = useStore(desk, state => state.problem);
  const button = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const element = button.current;
    if (!element) return;
    const controller = new AbortController();
    const failed = (err: unknown) => {
      if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Couldn't sign in.");
    };
    void renderGoogleButton(element, credential => void signIn(credential).catch(failed), () => setError(""), controller.signal).catch(failed);
    return () => controller.abort();
  }, []);

  return (
    <Gate title="Moderate builds">
      <p>Sign in with a moderator or admin account.</p>
      <div className="desk-google" ref={button}/>
      {(error || problem) && <p className="is-warning" role="alert">{error || problem}</p>}
    </Gate>
  );
}

function Desk() {
  const admin = useStore(desk, state => !!state.user?.admin);
  const view = useStore(desk, state => state.view);
  const counts = useStore(desk, state => state.counts);
  const nav = useRef<HTMLElement>(null);
  // On a phone the lists are a row that scrolls: the open one is kept in sight.
  useEffect(() => {
    nav.current?.querySelector("[aria-current]")?.scrollIntoView({block: "nearest", inline: "center"});
  }, [view]);

  return (
    <div className="desk">
      <nav className="desk-nav" aria-label="Builds" ref={nav}>
        {LISTS.map(({view: list, label}) => (
          <a key={list} href={addressOf(list)} aria-current={view === list ? "page" : undefined}>
            <i className={cx(`is-${list}`, !!counts?.[list] && (list !== "queue" || counts.waiting > 0) && "is-lit")}/>
            <span>{label}</span>
            {counts && <b>{counts[list].toLocaleString("en")}</b>}
          </a>
        ))}
        <hr/>
        <a href={addressOf("comments")} aria-current={view === "comments" ? "page" : undefined}>
          <i className={cx("is-comments", !!counts?.comments && "is-lit")}/>
          <span>Comments</span>
          {counts?.comments !== undefined && <b title="To look at">{counts.comments.toLocaleString("en")}</b>}
        </a>
        {admin && <hr/>}
        {admin && PAGES.map(page => <a key={page.view} href={addressOf(page.view)} aria-current={view === page.view ? "page" : undefined}><span>{page.label}</span></a>)}
        {isList(view) && (
          <dl className="desk-keys">
            {KEYS.filter(([keys]) => admin || (keys !== "T" && keys !== "Z")).map(([keys, does]) => <div key={keys}><dt>{keys.split(" ").map(key => <kbd key={key}>{key}</kbd>)}</dt><dd>{does}</dd></div>)}
          </dl>
        )}
      </nav>
      <main className="desk-main">
        {isList(view) ? <BuildList key={view} list={view}/> : view === "comments" ? <Comments/> : view === "authors" ? <Authors/> : view === "settings" ? <Settings/> : <Log/>}
      </main>
      <Done/>
    </div>
  );
}

const SHOWN_MS = 12_000;

// The last thing done, with the way back, for a while.
function Done() {
  const done = useStore(desk, state => state.done);
  const [gone, setGone] = useState<typeof done>();

  useEffect(() => {
    if (!done) return;
    const timer = window.setTimeout(() => setGone(done), SHOWN_MS);
    return () => window.clearTimeout(timer);
  }, [done]);

  return (
    <div className="desk-done" role="status">
      {done && done !== gone && (
        <div>
          <Icon name="check"/><span>{done.text}</span>
          {done.undo && <button type="button" className="btn" onClick={() => void undoLast()}><Icon name="undo"/>Undo</button>}
        </div>
      )}
    </div>
  );
}
