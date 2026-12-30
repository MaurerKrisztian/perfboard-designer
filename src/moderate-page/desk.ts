import {AccountError, AccountUser, fetchAccount, signInWithCredential, SignedOutError} from "../features/account/account-api";
import {askConfirm, askText, tell} from "../features/ask-dialog";
import {
  isSuspicious, ModeratedAuthor, ModeratedPost, MODERATION_LISTS, ModerationChange, ModerationCounts, ModerationList, ModerationUndo, BuildSettings,
} from "../project-file/build-post-moderation";
import {createStore} from "../ui/lib/store";
import {deleteBuild, fetchBuilds, isOnSite, sendAuthorChange, sendChange, sendUndo} from "./moderation-api";

// What the moderation page shows and everything a moderator does from it. A change is sent at once and can be taken
// back exactly as it was; the build then leaves the list if it no longer belongs there, and the next one is up.

export type DeskView = ModerationList | "comments" | "authors" | "settings" | "log";
const VIEWS: readonly DeskView[] = [...MODERATION_LISTS, "comments", "authors", "settings", "log"];
export const isList = (view: DeskView): view is ModerationList => (MODERATION_LISTS as readonly string[]).includes(view);

interface Desk {
  // Whether whoever's here may be: "no" is someone signed in who isn't a maintainer.
  access: "checking" | "signed-out" | "no" | "yes";
  user?: AccountUser;
  view: DeskView;
  // Words the builds (or comments, or authors) shown have.
  query: string;
  // As much of the list as has been loaded.
  posts?: ModeratedPost[];
  total: number;
  counts?: ModerationCounts;
  settings?: BuildSettings;
  loading: boolean;
  problem?: string;
  // The builds picked, to change together.
  picked: readonly string[];
  // The one the keys act on, and whether to bring it into sight: not when it was only clicked.
  at?: string;
  follow: boolean;
  // Being changed right now.
  busy: readonly string[];
  // The last thing done, and the way back.
  done?: {text: string; undo?: ModerationUndo};
}

export const desk = createStore<Desk>({access: "checking", view: "queue", query: "", total: 0, loading: false, picked: [], follow: false, busy: []});

const words = (err: unknown) => err instanceof Error ? err.message : String(err);

// ---- Who's here

export async function checkAccess() {
  try {
    letIn(await fetchAccount());
  } catch (err) {
    desk.set(err instanceof SignedOutError ? {access: "signed-out", problem: err.reason === "banned" ? err.message : undefined} : {access: "signed-out", problem: words(err)});
  }
}

export async function signIn(credential: string) {
  letIn(await signInWithCredential(credential));
}

function letIn(user: AccountUser) {
  const allowed = user.admin || user.moderator;
  desk.set({user, access: allowed ? "yes" : "no", ...readAddress(user), posts: undefined, done: undefined, picked: [], problem: undefined});
  if (allowed) void load();
}

// What went wrong with a request; a session that ended leads back to signing in.
function failed(err: unknown) {
  if (err instanceof SignedOutError) desk.set({access: "signed-out", problem: undefined});
  else if (err instanceof AccountError && err.status === 403) void checkAccess();
  else desk.set({problem: words(err)});
}

// ---- Which list: in the page's address, "#live" or "#all/amplifier", so Back works and one can be kept open

export const addressOf = (view: DeskView, query = "") => `#${view}${query ? `/${encodeURIComponent(query)}` : ""}`;

function readAddress(user = desk.get().user): {view: DeskView; query: string} {
  const [name, query = ""] = location.hash.slice(1).split("/");
  try {
    const view = VIEWS.find(view => view === name) ?? "queue";
    if (!user?.admin && !isList(view) && view !== "comments") return {view: "queue", query: ""};
    return {view, query: decodeURIComponent(query)};
  } catch {
    return {view: "queue", query: ""};
  }
}

export function followAddress(): () => void {
  const show = () => {
    desk.set({...readAddress(), posts: undefined, total: 0, picked: [], at: undefined, problem: undefined});
    if (desk.get().access === "yes") void load();
    window.scrollTo(0, 0);
  };
  show();
  window.addEventListener("hashchange", show);
  return () => window.removeEventListener("hashchange", show);
}

export function search(query: string) {
  const {view} = desk.get();
  // Replaced, not pushed: each letter typed isn't a step for Back.
  history.replaceState(null, "", addressOf(view, query.trim()));
  desk.set({query});
  if (isList(view)) void load();
}

// ---- The list

let turn = 0;

export async function load(more = false) {
  const {view, query, posts} = desk.get();
  if (!isList(view)) return loadCounts();
  const mine = ++turn;
  desk.set({loading: true});
  try {
    const page = await fetchBuilds(view, query.trim(), more ? posts?.length ?? 0 : 0);
    if (mine !== turn) return;
    const shown = more ? [...(posts ?? []), ...page.posts.filter(post => !posts?.some(had => had.id === post.id))] : page.posts;
    const {at, picked} = desk.get();
    // What's worked through begins with the first one up; elsewhere the keys act on nothing until it's been picked out.
    const first = view === "queue" || view === "reported" ? shown[0]?.id : undefined;
    desk.set({
      posts: shown, total: page.total, counts: page.counts, settings: page.settings, problem: undefined,
      at: shown.some(post => post.id === at) ? at : first, follow: false, picked: picked.filter(id => shown.some(post => post.id === id)),
    });
  } catch (err) {
    if (mine === turn) failed(err);
  } finally {
    if (mine === turn) desk.set({loading: false});
  }
}

// How many each list holds, for a page opened on something else than a list.
async function loadCounts() {
  if (desk.get().counts) return;
  try {
    const {counts, settings} = await fetchBuilds("queue", "", 0);
    desk.set({counts, settings});
  } catch (err) {
    failed(err);
  }
}

// Whether a build is in a list, as the server sorts them (mcp/src/build-posts/moderation.ts).
function belongs(list: ModerationList, post: ModeratedPost): boolean {
  switch (list) {
    case "queue": return !post.author.blocked && !post.author.banned && (post.status === "waiting" || (post.status !== "removed" && post.updatedAt > (post.reviewedAt ?? 0)));
    case "reported": return post.reports.length > 0;
    case "all": return true;
    default: return post.status === list;
  }
}

// Changed builds take their place in the list, or leave it.
function settle(changed: ModeratedPost[], gone: readonly string[] = []) {
  const {view, posts = [], at, picked, total} = desk.get();
  if (!isList(view)) return;
  const now = posts.map(post => changed.find(({id}) => id === post.id) ?? post);
  const left = now.filter(post => !gone.includes(post.id) && belongs(view, post));
  // The one the keys were on has gone: the one after it is up.
  const next = left.some(post => post.id === at) ? at : now.slice(now.findIndex(post => post.id === at)).find(post => left.includes(post))?.id ?? left[left.length - 1]?.id;
  desk.set({posts: left, total: total - (now.length - left.length), at: at && next, follow: next !== at, picked: picked.filter(id => left.some(post => post.id === id))});
  if (left.length < 4 && desk.get().total > left.length) void load(true);
}

export function moveTo(id: string | undefined, follow = false) {
  desk.set({at: id, follow});
}

export function togglePicked(id: string) {
  desk.set(({picked}) => ({picked: picked.includes(id) ? picked.filter(other => other !== id) : [...picked, id]}));
}

export const pickOnly = (ids: string[]) => desk.set({picked: ids});

// ---- Changes

const named = (posts: ModeratedPost[]) => posts.length === 1 ? `“${posts[0].title}”` : `${posts.length} builds`;

async function change(posts: ModeratedPost[], what: Omit<ModerationChange, "ids">, done: string) {
  const ids = posts.map(post => post.id).filter(id => !desk.get().busy.includes(id));
  if (!ids.length) return;
  desk.set(({busy}) => ({busy: [...busy, ...ids], done: undefined}));
  try {
    const {posts: changed, counts, undo} = await sendChange({ids, ...what});
    desk.set({counts, done: {text: done, undo}});
    settle(changed);
    // The author's other builds say so too.
    if (what.trust !== undefined) for (const {author} of changed) spread(author);
  } catch (err) {
    failed(err);
  } finally {
    desk.set(({busy}) => ({busy: busy.filter(id => !ids.includes(id))}));
  }
}

export const approve = (posts: ModeratedPost[]) => change(posts, {status: "live"}, `Approved ${named(posts)}`);
export const approveAndTrust = (post: ModeratedPost) => change([post], {status: "live", trust: true}, `Approved, and ${post.author.name}'s next builds go live by themselves`);
export const keepToLink = (posts: ModeratedPost[]) => change(posts, {status: "unlisted"}, `Kept ${named(posts)} to ${posts.length === 1 ? "its link" : "their links"}`);
export const waitAgain = (posts: ModeratedPost[]) => change(posts, {status: "waiting"}, `Put ${named(posts)} back in the queue`);
export const closeReports = (posts: ModeratedPost[]) => change(posts, {closeReports: true}, `Closed the reports on ${named(posts)}`);
export const feature = (post: ModeratedPost, featured: boolean) =>
  change([post], {featured}, featured ? `${named([post])} is the one shown large on the front page` : `${named([post])} isn't featured any more`);

// What a moderator most often has to say, each one tap away.
const REASONS = [
  "This reads like an advert. Tell us about the board itself and send it in again.",
  "There's too little here for others to learn from. Add a photo, or say how it works, and send it in again.",
  "The photos or text look like someone else's. Use your own, or say whose they are.",
  "This isn't about a circuit on a board.",
  "It isn't safe to build as it's shown.",
];

export async function takeDown(posts: ModeratedPost[]) {
  const note = await askText({
    title: `Take down ${named(posts)}?`,
    message: `Only ${posts.length === 1 ? "its author" : "their authors"} will still see ${posts.length === 1 ? "it" : "them"}, with your note. They can put it right and send it in again.`,
    placeholder: "A word to the author, if you like", okLabel: "Take it down", suggestions: REASONS,
  });
  if (note !== null) await change(posts, {status: "removed", ...(note.trim() ? {note: note.trim()} : {})}, `Took down ${named(posts)}`);
}

export async function undoLast() {
  const undo = desk.get().done?.undo;
  if (!undo) return;
  desk.set({done: undefined});
  try {
    const {posts, counts} = await sendUndo(undo);
    desk.set({counts, done: {text: "Taken back"}});
    await load();
    if (desk.get().posts?.some(post => post.id === posts[0]?.id)) moveTo(posts[0].id, true);
  } catch (err) {
    failed(err);
  }
}

export async function deleteForGood(posts: ModeratedPost[]) {
  const one = posts.length === 1;
  if (!await askConfirm(`Delete ${named(posts)} for good?`, `${one ? "Its page, photos, reactions and comments are" : "Their pages, photos, reactions and comments are"} gone for everyone, ${one ? "its author" : "their authors"} too. This can't be taken back.`, "Delete for good", true)) return;
  const gone: string[] = [];
  desk.set(({busy}) => ({busy: [...busy, ...posts.map(post => post.id)], done: undefined}));
  try {
    for (const {id} of posts) {
      await deleteBuild(id);
      gone.push(id);
    }
    desk.set({done: {text: `Deleted ${named(posts)}`}});
  } catch (err) {
    failed(err);
  } finally {
    desk.set(({busy}) => ({busy: busy.filter(id => !posts.some(post => post.id === id))}));
    settle([], gone);
    void load();
  }
}

// ---- Authors

// An author changed: every build of theirs on show says so.
function spread(author: ModeratedAuthor) {
  desk.set(({posts}) => ({posts: posts?.map(post => post.author.id === author.id ? {...post, author} : post)}));
}

// Resolves with the author as they are now, or undefined when nothing was changed.
export async function setAuthor(author: ModeratedAuthor, what: {trusted?: boolean; blocked?: boolean}): Promise<ModeratedAuthor | undefined> {
  if (what.blocked && !await askConfirm(`Block ${author.name}?`, "Their builds and comments leave the site, and they can't publish or comment any more. The rest of their account isn't touched, and you can let them back in.", "Block", true)) return undefined;
  try {
    const now = await sendAuthorChange(author.id, what);
    spread(now);
    desk.set({done: {text: what.blocked === undefined ? now.trusted ? `${now.name}'s builds go live by themselves` : `${now.name}'s builds wait like anyone's` : now.blocked ? `Blocked ${now.name}` : `${now.name} is back in`}});
    // Theirs are hidden, or back: which list holds them has changed.
    if (what.blocked !== undefined) void load();
    return now;
  } catch (err) {
    void tell("Couldn't change it", words(err));
    return undefined;
  }
}

// ---- What a moderator can wave through at once: waiting, nothing odd about it, nobody has complained

export const isClean = (post: ModeratedPost) => post.status === "waiting" && !isSuspicious(post.flags) && !post.reports.length && isOnSite(post);
