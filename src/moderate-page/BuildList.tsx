import {ReactNode, useEffect, useRef} from "react";
import type {ModeratedPost, ModerationList} from "../project-file/build-post-moderation";
import {Icon} from "../ui/components/Icon";
import {useStore} from "../ui/lib/store";
import {BuildCard} from "./BuildCard";
import {addressOf, approve, approveAndTrust, deleteForGood, desk, isClean, keepToLink, load, moveTo, pickOnly, search, takeDown, togglePicked, undoLast} from "./desk";
import {isOnSite} from "./moderation-api";
import {count} from "./words";

// A list of builds, worked through with a click or a key each, or several at once.

const TITLES: Record<ModerationList, string> = {
  queue: "To look at", reported: "Reported by readers", live: "In the gallery", unlisted: "By link only", removed: "Taken down", all: "All builds",
};

const NOTHING: Record<ModerationList, {title: string; text: string}> = {
  queue: {title: "All caught up", text: "Nothing waits for you. New builds show up here."},
  reported: {title: "No complaints", text: "What readers report shows up here."},
  live: {title: "The gallery is empty", text: "Builds you approve are listed here, and in the gallery."},
  unlisted: {title: "None", text: "Builds that are fine but not for the gallery: their links work, and nothing lists them."},
  removed: {title: "None", text: "Builds you take down are kept here until you delete them for good or their authors send them in again."},
  all: {title: "No builds yet", text: "Publish one of your own from the editor to get the gallery going."},
};

export function BuildList({list}: {list: ModerationList}) {
  const {posts, total, query, loading, problem, picked, at, follow, busy, settings, counts} = useStore(desk, state => state);
  const admin = desk.get().user?.admin;
  const searchBox = useRef<HTMLInputElement>(null);
  useKeys(searchBox);

  const chosen = posts?.filter(post => picked.includes(post.id)) ?? [];
  const clean = list === "queue" ? posts?.filter(isClean) ?? [] : [];
  const full = list === "queue" || list === "reported";
  return (
    <>
      <div className="desk-head">
        <h1>{TITLES[list]}{posts && total > 0 && <b>{total.toLocaleString("en")}</b>}</h1>
        <label className="desk-search">
          <Icon name="search"/>
          <input ref={searchBox} type="search" className="projects-search" placeholder="Title, author or id" aria-label="Search these builds" value={query}
            onChange={e => search(e.target.value)} onKeyDown={e => e.key === "Escape" && e.currentTarget.blur()}/>
        </label>
      </div>
      {list === "queue" && settings && (
        <p className="desk-lead">
          {!settings.open && <><strong>Publishing is paused.</strong> </>}
          {settings.approval === "all"
            ? "Every new build waits for you: its link works, but the gallery and search engines don't have it until you approve it."
            : "Most builds appear immediately. Approving a live build adds a Reviewed badge to this version."}
          {admin ? <> <a href={addressOf("settings")}>Change</a></> : " Another moderator reviews your own builds."}
        </p>
      )}
      {list === "live" && counts && counts.live > 0 && (
        <p className="desk-lead">In all: {count(counts.views, "visit")}, {count(counts.reactions, "reaction")}, and {count(counts.opened, "copy", "copies")} opened in the editor.</p>
      )}
      {problem && <p className="desk-problem" role="alert">{problem} <button type="button" className="btn" onClick={() => void load()}>Try again</button></p>}

      {chosen.length > 0 ? (
        <Bar text={`${count(chosen.length, "build")} picked`}>
          <button type="button" className="btn-primary" onClick={() => void approve(chosen)}><Icon name="check"/>Approve</button>
          <button type="button" className="btn" onClick={() => void keepToLink(chosen)}><Icon name="link"/>Link only</button>
          {list === "removed"
            ? admin && <button type="button" className="btn-danger" onClick={() => void deleteForGood(chosen)}><Icon name="trash"/>Delete for good</button>
            : <button type="button" className="btn-danger" onClick={() => void takeDown(chosen)}><Icon name="x"/>Take down</button>}
          <button type="button" className="btn btn-quiet" onClick={() => pickOnly([])}>Pick none</button>
        </Bar>
      ) : clean.length > 1 && (
        <Bar text={`${clean.length} of these have nothing odd about them.`}>
          <button type="button" className="btn" onClick={() => void approve(clean)}><Icon name="check"/>Approve these {clean.length}</button>
          <button type="button" className="btn btn-quiet" onClick={() => pickOnly(clean.map(post => post.id))}>Pick them</button>
        </Bar>
      )}

      {posts?.length ? (
        <ol className="desk-list">
          {posts.map(post => <BuildCard key={post.id} post={post} full={full} current={post.id === at} follow={follow} picked={picked.includes(post.id)} busy={busy.includes(post.id)}/>)}
        </ol>
      ) : posts ? (
        <div className="desk-nothing">
          <span aria-hidden="true"><i/><i/><i/><i/></span>
          <h2>{query ? "Nothing found" : NOTHING[list].title}</h2>
          <p>{query ? `No build here has “${query}”.` : NOTHING[list].text}</p>
        </div>
      ) : !problem && <p className="desk-lead" role="status">Getting the builds…</p>}
      {posts && posts.length < total && <button type="button" className="btn desk-more" disabled={loading} onClick={() => void load(true)}>{loading ? "Loading…" : `Show more (${total - posts.length} left)`}</button>}
    </>
  );
}

export function Bar({text, children}: {text: string; children: ReactNode}) {
  return <div className="desk-bar"><strong>{text}</strong>{children}</div>;
}

const typing = (target: EventTarget | null) => target instanceof HTMLElement && (target.isContentEditable || /^(TEXTAREA|SELECT)$/.test(target.tagName) || (target instanceof HTMLInputElement && target.type !== "checkbox"));

// One key each, for whoever has a pile to get through. An open dialog keeps the keys to itself (Modal).
function useKeys(searchBox: React.RefObject<HTMLInputElement | null>) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || typing(e.target)) return;
      const {posts = [], at, busy, user} = desk.get();
      const index = posts.findIndex(post => post.id === at);
      const post: ModeratedPost | undefined = posts[index];
      const free = post && !busy.includes(post.id);
      const go = (to: number) => moveTo(posts[Math.min(posts.length - 1, Math.max(0, to))]?.id, true);
      const actions: Record<string, (() => void) | undefined | false> = {
        j: () => go(index + 1), k: () => go(index - 1),
        a: free && (() => void approve([post])), t: user?.admin && free && (() => void approveAndTrust(post)), l: free && (() => void keepToLink([post])),
        x: free && post.status !== "removed" && (() => void takeDown([post])), s: post && (() => togglePicked(post.id)),
        o: post && isOnSite(post) && (() => void window.open(post.url, "_blank", "noopener")),
        z: user?.admin && (() => void undoLast()), "/": () => searchBox.current?.focus(),
      };
      const action = actions[e.key.toLowerCase()];
      if (!action) return;
      e.preventDefault();
      action();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchBox]);
}
