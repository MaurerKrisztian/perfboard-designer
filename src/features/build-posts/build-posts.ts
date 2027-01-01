import {
  boardFacts, keptTags, OwnPost, OwnPosts, POST_LIMITS, postProblem, PostText, publicBoard, SentPhoto, suggestedStory, suggestedSummary, suggestedTags, suggestedTitle, tidyPostText,
} from "../../project-file/build-post";
import {initialLayout, layoutProject} from "../../project-file/layouts";
import type {ProjectFile} from "../../project-file/project-file";
import {AccountState} from "../../state/AccountState";
import {BuildPostState, DraftPhoto, PostDraft} from "../../state/BuildPostState";
import {DescriptionState} from "../../state/DescriptionState";
import {ProjectState} from "../../state/ProjectState";
import type {BoardPose} from "../../viewer-3d/turntable";
import {AccountError, ACCOUNTS} from "../account/account-api";
import {accountRequest} from "../account/account";
import {reportUsage} from "../analytics";
import {notifyEditorChanged, subscribeEditor} from "../editor-events";
import {BUILDS_SITE} from "../project/hosted-project";
import {readProjectPost, writeProjectPost} from "../project/project-store";
import {getSaveJson} from "../project/save-project";
import {boardFingerprint, textFingerprint} from "../project/short-links";
import {deleteOwnPost, fetchOwnPost, fetchOwnPosts, markNewsSeen, PublishedPost, sendPost} from "./build-posts-api";
import {draftKey, restoreDraft, writeDraft} from "./draft-store";
import {linkPicture} from "./link-picture";
import {boardSnapshot, draftBoard, editDraft, sendsBoard} from "./post-draft";
import {readyPhoto} from "./photos";

// Publishing a build (docs/build-posts.md): the open project's board with a story and photos, as a page of its own
// on the builds site. What's written is a draft (BuildPostState.draft) that the Publish dialog edits: it stays
// while the dialog is closed, and its words are kept in this browser beside the project until they're sent. An
// optional extra beside accounts, which it needs only to send: the editor asks nobody about builds until then.

// Whether this editor publishes builds at all.
export const PUBLISHING = ACCOUNTS && BUILDS_SITE !== undefined;

// The picture of the board taken for a post: 16:10, as the site's cards are.
const BOARD_PICTURE = {width: 1600, height: 1000};
const SAVE_DELAY_MS = 500;
// What this browser knows of the account's builds: whether it has any, and when it was asked. At startup the server is
// asked for the reactions of somebody who has; of anybody else only now and then, as they may publish on another device.
const PUBLISHER_KEY = "build_posts_account";
const ASK_AGAIN_MS = 3 * 24 * 60 * 60 * 1000;
// Names a project has until somebody gives it one: no title for a post.
const UNNAMED = /^(untitled|shared|my) project( \d+)?( copy)?$/i;

const TEXT_FIELDS = ["title", "summary", "story", "tags", "author", "built", "stage", "feedback", "question"] as const;

const signedIn = () => AccountState.status === "signed-in";
const request = <T>(action: () => Promise<T>) => accountRequest(action, "Sign in to publish builds.");

// ---- What the account has published

let asked: Promise<OwnPosts> | undefined;

function setOwn(own: OwnPosts | undefined) {
  BuildPostState.own = own;
  if (own) rememberPublisher(own.posts.length > 0);
  notifyEditorChanged();
}

function rememberPublisher(published: boolean) {
  try {
    if (AccountState.user) localStorage.setItem(PUBLISHER_KEY, JSON.stringify({account: AccountState.user.email, published, at: Date.now()}));
  } catch {
    // Storage is off: reactions show once My builds is opened.
  }
}

// Signed out: nothing about the account stays here.
function forgetPublisher() {
  try {
    localStorage.removeItem(PUBLISHER_KEY);
  } catch {
    // Storage is off.
  }
}

function worthAsking(account: string): boolean {
  try {
    const known = JSON.parse(localStorage.getItem(PUBLISHER_KEY) ?? "null") as {account?: string; published?: boolean; at?: number} | null;
    return known?.account !== account || known.published === true || !(Date.now() - (known.at ?? 0) < ASK_AGAIN_MS);
  } catch {
    return false;
  }
}

// Asks the account for its builds. Throws with what went wrong, which BuildPostState.problem says too.
export function loadOwnPosts(): Promise<OwnPosts> {
  if (asked) return asked;
  const pending = request(fetchOwnPosts).then(own => {
    if (asked !== pending) return own;
    BuildPostState.problem = undefined;
    setOwn(own);
    return own;
  }, (err: unknown) => {
    if (asked === pending) {
      BuildPostState.problem = err instanceof Error ? err.message : String(err);
      notifyEditorChanged();
    }
    throw err;
  }).finally(() => {
    if (asked === pending) asked = undefined;
  });
  asked = pending;
  return pending;
}

const newOnes = (what: "newReactions" | "newComments") => signedIn() ? BuildPostState.own?.posts.reduce((sum, post) => sum + (post[what] ?? 0), 0) ?? 0 : 0;

// The reactions and comments their builds have had since they last looked: how many, and in words ("2 new reactions and
// 1 new comment").
export const newsCount = () => newOnes("newReactions") + newOnes("newComments");
export function newsWords(): string {
  const say = (count: number, what: string) => count ? [`${count} new ${what}${count === 1 ? "" : "s"}`] : [];
  return [...say(newOnes("newReactions"), "reaction"), ...say(newOnes("newComments"), "comment")].join(" and ");
}

// They've looked at their builds: what's there is no news any more.
export async function seeNews() {
  if (!newsCount()) return;
  await request(markNewsSeen);
  const own = BuildPostState.own;
  if (own) setOwn({...own, posts: own.posts.map(post => ({...post, newReactions: 0, newComments: 0}))});
}

// The build published from a project, as far as this browser or the account knows.
export function postOf(projectId: string): string | undefined {
  return projectBuild(projectId)?.id ?? readProjectPost(projectId).id;
}

// Only show links confirmed by the signed-in account. Local hints can outlive a sign-out.
export function projectBuild(projectId: string): OwnPost | undefined {
  if (!signedIn() || !BuildPostState.own) return;
  const {posts} = BuildPostState.own;
  return posts.find(post => post.projectId === projectId) ?? posts.find(post => !post.projectId && post.id === readProjectPost(projectId).id);
}

export async function deletePost(post: OwnPost) {
  try {
    await request(() => deleteOwnPost(post.id));
  } catch (err) {
    // Gone already: it's what was asked for.
    if (!(err instanceof AccountError) || err.status !== 404) throw err;
  }
  forgetPost(post.id, post.projectId);
  reportUsage({name: "publish_build", publish_action: "delete", publish_photos: "none"});
}

function forgetPost(id: string, projectId: string | undefined) {
  void writeDraft("post:" + id).catch(() => undefined);
  for (const project of [projectId, ProjectState.current?.id]) {
    if (!project) continue;
    const known = readProjectPost(project);
    if (known.id === id) keepProjectPost(project, {remixOf: known.remixOf, draft: known.draft});
  }
  if (BuildPostState.draft?.post?.id === id) clearDraft();
  const own = BuildPostState.own;
  if (own) setOwn({...own, posts: own.posts.filter(post => post.id !== id)});
}

function keepProjectPost(projectId: string, post: ReturnType<typeof readProjectPost>) {
  try {
    writeProjectPost(projectId, post);
  } catch (err) {
    console.error("Can't keep the build's draft in local storage.", err);
  }
}

// ---- The draft

function setDraft(draft: PostDraft | undefined) {
  BuildPostState.draft = draft;
  notifyEditorChanged();
}

let pendingSave: number | undefined;
// Counts the drafts there have been, so a picture still being made for one can't land in the next.
let drafts = 0;
// Board renders can also become obsolete within a draft, e.g. when "Update the board" is toggled.
let pictureVersion = 0;

function saveDraft() {
  window.clearTimeout(pendingSave);
  pendingSave = undefined;
  const draft = BuildPostState.draft;
  if (!draft) return;
  const key = draftKey(draft);
  if (!key) return;
  if (draft.projectId && !draft.post) {
    const words = Object.fromEntries(TEXT_FIELDS.map(field => [field, draft[field]]));
    keepProjectPost(draft.projectId, {...readProjectPost(draft.projectId), draft: words});
  }
  const done = (status: "saved" | "error") => {
    if (draft !== BuildPostState.draft) return;
    BuildPostState.saveStatus = status;
    notifyEditorChanged();
  };
  void writeDraft(key, draft).then(() => done("saved"), () => done("error"));
}

async function resume(draft: PostDraft, turn: number) {
  const restored = await restoreDraft(draft).catch(() => {
    if (turn === opening) BuildPostState.saveStatus = "error";
    return draft;
  });
  if (turn !== opening) {
    restored.photos.forEach(photo => { if (!draft.photos.includes(photo)) release(photo); });
    return;
  }
  if (restored !== draft) BuildPostState.saveStatus = "saved";
  setDraft(restored);
  return restored;
}

function eraseSavedDraft(draft: PostDraft) {
  const key = draftKey(draft);
  if (key) void writeDraft(key).catch(() => undefined);
}

// Changes what's written, and keeps it shortly after.
export function changeDraft(change: Partial<PostText> & {updateBoard?: boolean; revisionNote?: string}) {
  const draft = BuildPostState.draft;
  if (!draft) return;
  BuildPostState.saveStatus = "saving";
  setDraft({...draft, ...change, built: (change.stage ?? draft.stage) === "built"});
  if (change.updateBoard !== undefined && change.updateBoard !== draft.updateBoard) {
    pictureVersion++;
    void retakeBoardPicture(getSaveJson());
  }
  pendingSave ??= window.setTimeout(saveDraft, SAVE_DELAY_MS);
}

function clearDraft(keepPhotos: DraftPhoto[] = []) {
  window.clearTimeout(pendingSave);
  pendingSave = undefined;
  BuildPostState.draft?.photos.forEach(photo => {
    if (!keepPhotos.includes(photo)) release(photo);
  });
  BuildPostState.saveStatus = "idle";
  drafts++;
  pictureVersion++;
  setDraft(undefined);
}

function release(photo: DraftPhoto) {
  if ("file" in photo.sent) URL.revokeObjectURL(photo.url);
}

// A first go at a post, from what the project says of itself, or as it was left.
function firstDraft(projectId: string | undefined, file: ProjectFile): PostDraft {
  const kept = projectId ? readProjectPost(projectId).draft : undefined;
  const name = ProjectState.current?.name.trim() ?? "";
  const description = DescriptionState.current;
  const {type, parts, wires} = boardFacts(file);
  const title = suggestedTitle(UNNAMED.test(name) ? "" : name, description);
  const summary = suggestedSummary(description);
  const words: PostText = kept ? tidyPostText(kept) : {
    title: title.length >= POST_LIMITS.title.min ? title : `${title || BOARD_NAMES[type]} project`,
    summary: summary.length >= POST_LIMITS.summary.min ? summary :
      `${summary ? summary + " · " : ""}${BOARD_NAMES[type]} layout with ${parts} parts and ${wires} ${wires === 1 ? "wire" : "wires"}.`,
    story: suggestedStory(description),
    tags: suggestedTags(file).slice(0, 3), author: "", built: false, stage: "progress", feedback: false,
  };
  return {...words, author: words.author || ownName(), ...(projectId ? {projectId} : {}), photos: [], updateBoard: true};
}

const ownName = () => BuildPostState.own?.author?.name ?? "";

// Counts the times it was opened, so a slow answer can't undo a later one.
let opening = 0;

// Opens the draft for the open project, or for the published build named: carried on with where it was left. A build
// that's been published from the project is changed, rather than published twice; signed out there's no getting at
// it, so there's no draft (publishedAlready() says so). Throws when a published one can't be fetched.
export async function openDraft(postId?: string): Promise<void> {
  const turn = ++opening;
  const file = getSaveJson();
  const project = ProjectState.current?.id;
  if (signedIn() && !BuildPostState.own) await loadOwnPosts().catch(() => undefined);
  if (turn !== opening) return;
  const id = postId ?? (project ? postOf(project) : undefined);
  const open = BuildPostState.draft;
  if (open && open.post?.id === id && open.projectId === project && !(open.post && !project)) {
    if (!open.author && ownName()) changeDraft({author: ownName()});
    // The board may have been worked on meanwhile.
    void retakeBoardPicture(file);
    return;
  }
  if (pendingSave !== undefined) saveDraft();
  if (!id) {
    clearDraft();
    const first = firstDraft(project, file);
    const next = await resume(first, turn);
    if (next === first && boardFacts(file).parts >= POST_LIMITS.parts) void takeBoardPicture(undefined, file);
    else if (next) void retakeBoardPicture(file);
    return;
  }
  if (!signedIn()) {
    clearDraft();
    return;
  }
  try {
    const post = await request(() => fetchOwnPost(id));
    if (turn !== opening) return;
    const next = editDraft(post, project, project ? readProjectPost(project) : {}, open);
    clearDraft(next.photos);
    if (open?.post?.id === id || next.photos.some(photo => "file" in photo.sent)) setDraft(next);
    else if (!await resume(next, turn)) return;
    void retakeBoardPicture(file);
  } catch (err) {
    if (turn !== opening) return;
    if (postId || !(err instanceof AccountError) || err.status !== 404) throw err;
    // Deleted from another device: published anew.
    clearDraft();
    forgetPost(id, project);
    setDraft(firstDraft(project, file));
    void takeBoardPicture(undefined, file);
  }
}

// Whether the open project's build is published and only its author, signed in, can get at it.
export function publishedAlready(): boolean {
  const project = ProjectState.current?.id;
  return !signedIn() && !!project && !!postOf(project);
}

// The dialog reloads through its usual loading, error and retry states after this.
export function discardDraft() {
  const projectId = BuildPostState.draft?.projectId;
  if (BuildPostState.draft) eraseSavedDraft(BuildPostState.draft);
  clearDraft();
  if (projectId) keepProjectPost(projectId, {...readProjectPost(projectId), draft: undefined});
}

// Explicit conflict recovery. Keep the current draft intact until the fresh copy arrives.
// The local circuit may be older than the published one, so replacing it needs an opt-in.
export async function loadLatestBuild(id: string) {
  const draft = BuildPostState.draft;
  const turn = ++opening;
  const post = await request(() => fetchOwnPost(id));
  if (!draft || turn !== opening || draft !== BuildPostState.draft) {
    throw new Error("Your draft changed while loading. Try again when it’s ready.");
  }
  const project = ProjectState.current?.id;
  const known = project ? readProjectPost(project) : {};
  const next = editDraft(post, project, {...known, draft: undefined});
  next.updateBoard = false;
  discardDraft();
  if (project && next.projectId) {
    keepProjectPost(project, {...known, draft: undefined, id: post.id, revision: post.revision, board: publicFingerprint(post.board)});
  }
  setDraft(next);
}

// ---- Its pictures

const newKey = () => Math.random().toString(36).slice(2);

async function preparing<T>(work: () => Promise<T>): Promise<T> {
  BuildPostState.preparing++;
  notifyEditorChanged();
  try {
    return await work();
  } finally {
    BuildPostState.preparing--;
    notifyEditorChanged();
  }
}

// Changes the pictures of the draft as it is by now: a photo may take a while to be ready.
function changePhotos(change: (photos: DraftPhoto[]) => DraftPhoto[]) {
  const draft = BuildPostState.draft;
  if (!draft) return;
  BuildPostState.saveStatus = "saving";
  const photos = change(draft.photos);
  // Keep inline picture references attached to their photos after a cover change or a removal.
  let inCode = false;
  const story = draft.story.split("\n").map(line => {
    if (/^```[\w+-]*\s*$/.test(line)) inCode = !inCode;
    const reference = !inCode && /^!\[photo ([1-6])\]$/.exec(line);
    if (!reference) return line;
    const old = draft.photos[Number(reference[1]) - 1];
    if (!old) return line;
    const at = photos.findIndex(photo => photo.key === old.key || (old.render && photo.render));
    return at < 0 ? "" : `![photo ${at + 1}]`;
  }).join("\n");
  setDraft({...draft, story, photos});
  saveDraft();
}

export const photoRoom = () => POST_LIMITS.photos - (BuildPostState.draft?.photos.length ?? 0);

// Adds photos, before the picture of the board: a photo of the real thing makes the better cover. Resolves with what
// was wrong with any that couldn't be added.
export function addPhotos(files: Blob[]): Promise<string[]> {
  return preparing(async () => {
    const problems: string[] = [];
    const about = drafts;
    const full = () => {
      if (photoRoom() > 0) return false;
      problems.push(`A build has up to ${POST_LIMITS.photos} pictures.`);
      return true;
    };
    for (const source of files) {
      if (about !== drafts || full()) break;
      try {
        const {file, small, width, height} = await readyPhoto(source);
        // Another draft was opened or a concurrent upload filled the last slot.
        if (about !== drafts || full()) break;
        const photo: DraftPhoto = {key: newKey(), url: URL.createObjectURL(file), width, height, caption: "", sent: {file, small}};
        changePhotos(photos => {
          const board = photos.findIndex(each => each.render);
          const at = board < 0 ? photos.length : board;
          return [...photos.slice(0, at), photo, ...photos.slice(at)];
        });
      } catch (err) {
        console.error(err);
        problems.push(err instanceof Error ? err.message : "That picture couldn't be added.");
      }
    }
    return problems;
  });
}

export function changePhoto(key: string, change: {caption: string}) {
  changePhotos(photos => photos.map(photo => photo.key === key ? {...photo, ...change} : photo));
}

export function movePhoto(key: string, to: number) {
  changePhotos(photos => {
    const from = photos.findIndex(photo => photo.key === key);
    if (from < 0) return photos;
    const moved = [...photos];
    const [photo] = moved.splice(from, 1);
    moved.splice(Math.max(0, Math.min(moved.length, to)), 0, photo);
    return moved;
  });
}

export function removePhoto(key: string) {
  changePhotos(photos => {
    const gone = photos.find(photo => photo.key === key);
    if (gone?.render) pictureVersion++;
    if (gone) release(gone);
    return photos.filter(photo => photo !== gone);
  });
}

// Takes the 3D picture of the board, in place of the one there is: from `pose`, or from where the board looks its
// best. Without WebGL there's none, and the post shows the flat board instead.
export function takeBoardPicture(pose?: BoardPose, current = getSaveJson()): Promise<void> {
  const project = BuildPostState.draft ? draftBoard(BuildPostState.draft, current) : current;
  const version = ++pictureVersion;
  return preparing(async () => {
    try {
      const {boardPicture} = await import("../../viewer-3d/turntable");
      const picture = await boardPicture(project, {...BOARD_PICTURE, pose});
      if (version === pictureVersion) await setBoardPicture(picture, boardFingerprint(project), pose, version);
    } catch (err) {
      console.error("Couldn't take the board's 3D picture.", err);
    }
  });
}

// Uses a picture taken of the board (posed by hand, or by takeBoardPicture()) in the draft.
export async function setBoardPicture(picture: Blob, board: string, pose?: BoardPose, version = ++pictureVersion) {
  const {file, small, width, height} = await readyPhoto(picture);
  if (version !== pictureVersion) return;
  changePhotos(photos => {
    const at = photos.findIndex(photo => photo.render);
    if (at < 0 && photos.length >= POST_LIMITS.photos) return photos;
    const taken: DraftPhoto = {
      key: photos[at]?.key ?? newKey(), url: URL.createObjectURL(file), width, height, caption: photos[at]?.caption ?? "",
      render: {board, ...(pose ? {pose} : {})}, sent: {file, small},
    };
    if (at < 0) return [...photos, taken];
    release(photos[at]);
    return photos.map((photo, i) => i === at ? taken : photo);
  });
}

// The board has changed since its 3D picture was taken: it's taken again, from the same place.
function stalePicture(draft: PostDraft, file: ProjectFile) {
  const photo = draft.photos.find(each => each.render);
  if (!photo?.render) return false;
  if (draft.post && "published" in photo.sent) return sendsBoard(draft, file);
  return photo.render.board !== boardFingerprint(draftBoard(draft, file));
}

async function retakeBoardPicture(file: ProjectFile) {
  const draft = BuildPostState.draft;
  if (draft && stalePicture(draft, file)) await takeBoardPicture(draft.photos.find(photo => photo.render)?.render?.pose, file);
}

// ---- Sending it

export const realPhotos = (draft: PostDraft) => draft.photos.filter(photo => !photo.render).length;

// What still stops the draft being published, in a line; undefined when nothing does.
export const draftProblem = (draft: PostDraft, parts: number) => postProblem(tidyPostText(draft), {photos: realPhotos(draft), parts});

// The board as the post's page draws it, for the picture shown with its link.
const shownBoard = (file: ProjectFile) => layoutProject(file, initialLayout(file));

export const BOARD_NAMES = {perfboard: "Perfboard", stripboard: "Stripboard", breadboard: "Breadboard"} as const;

// A file of the builds site, which lets any page read its pictures and boards.
async function published(url: string): Promise<Response | undefined> {
  const response = await fetch(url);
  return response.ok ? response : undefined;
}

async function coverFile({photos: [cover]}: PostDraft): Promise<Blob | undefined> {
  if (!cover) return undefined;
  return "file" in cover.sent ? cover.sent.file : (await published(cover.url))?.blob();
}

// The picture for the post's links. A post is worth having without one, so trouble making it is only logged.
async function draftLinkPicture(draft: PostDraft, words: PostText, file: ProjectFile): Promise<Blob | undefined> {
  try {
    const {type, parts} = boardFacts(file);
    const line = [words.author, BOARD_NAMES[type], `${parts} parts`].join(" · ");
    return await linkPicture({title: words.title, line, cover: await coverFile(draft), board: shownBoard(file)});
  } catch (err) {
    console.error("Couldn't make the picture for the post's links.", err);
    return undefined;
  }
}

// Publishes the draft, or the changes to a build that's published already. Throws with what went wrong, leaving the
// draft as it is.
export async function publishDraft(file: ProjectFile, onProgress?: (sent: number) => void, signal?: AbortSignal): Promise<PublishedPost> {
  const draft = BuildPostState.draft;
  if (!draft) throw new Error("There's nothing to publish.");
  const {post, projectId} = draft;
  const words = tidyPostText(draft);
  if (stalePicture(draft, file)) throw new Error("The 3D picture couldn’t refresh. Turn it to take a new picture or remove it before saving.");
  const withBoard = sendsBoard(draft, file);
  const files: {file: Blob; small: Blob}[] = [];
  const photos = draft.photos.map((photo): SentPhoto => {
    const about = {...(photo.caption.trim() ? {caption: photo.caption} : {}), ...(photo.render ? {render: true as const} : {})};
    return "file" in photo.sent ? {...about, file: files.push(photo.sent) - 1} : {...about, name: photo.sent.published.name};
  });
  const preview = await draftLinkPicture(draft, words, withBoard || !post ? file : post.board);

  const answer = await request(() => sendPost(
    {...words, photos, ...(!post && projectId ? {remixOf: readProjectPost(projectId).remixOf} : {}), ...(projectId ? {projectId} : {}), baseRevision: post?.revision, baseUpdatedAt: post?.updatedAt,
      ...(withBoard && post ? {revisionNote: draft.revisionNote} : {})},
    {...(withBoard ? {board: JSON.stringify(publicBoard(file))} : {}), ...(preview ? {preview} : {}), photos: files},
    {id: post?.id, onProgress, signal}));

  if (projectId) {
    const known = readProjectPost(projectId);
    const pose = draft.photos.find(photo => photo.render)?.render?.pose;
    keepProjectPost(projectId, {remixOf: known.remixOf, id: answer.post.id, revision: answer.post.revision, board: publicFingerprint(withBoard || !post ? file : post.board), ...(pose ? {pose} : {})});
  }
  if (withBoard && !projectId && post?.projectId) {
    // Replacing from a copy keeps the original association, but its cached snapshot is stale.
    const known = readProjectPost(post.projectId);
    if (known.id === post.id) keepProjectPost(post.projectId, {...known, revision: answer.post.revision, board: publicFingerprint(file)});
  }
  const others = (BuildPostState.own?.posts ?? []).filter(each => each.id !== answer.post.id);
  const had = BuildPostState.own?.posts.find(each => each.id === answer.post.id);
  // Only the whole list says how many comments each has.
  setOwn({author: answer.author, posts: [{...answer.post, comments: had?.comments, newComments: had?.newComments}, ...others].sort((a, b) => b.createdAt - a.createdAt)});
  const real = realPhotos(draft);
  reportUsage({
    name: "publish_build", publish_action: post ? "update" : "publish",
    publish_photos: real > 1 ? "several" : real ? "one" : draft.photos.length ? "3d" : "none",
  });
  eraseSavedDraft(draft);
  clearDraft();
  return answer;
}

const publicFingerprint = (file: ProjectFile) => textFingerprint(boardSnapshot(file));

export const loadPublishedBuild = (id: string) => request(() => fetchOwnPost(id));

// On another device, or after a newer publication, fetch the snapshot once for this revision.
export async function publishedFingerprint(projectId: string, post: OwnPost) {
  const known = readProjectPost(projectId);
  if (known.id === post.id && known.board && known.revision === post.revision && post.revision) return known.board;
  const latest = await loadPublishedBuild(post.id);
  if (latest.revision !== post.revision) {
    await loadOwnPosts();
    return;
  }
  const board = publicFingerprint(latest.board);
  if (projectBuild(projectId) === post) {
    keepProjectPost(projectId, {...readProjectPost(projectId), id: post.id, revision: post.revision, board});
  }
  return board;
}

export function boardMovedOn(projectId: string, fingerprint?: string): boolean {
  if (!fingerprint) {
    const known = readProjectPost(projectId);
    const post = projectBuild(projectId);
    if (!known.revision || !post || known.id !== post.id || known.revision !== post.revision) return false;
    fingerprint = known.board;
  }
  return !!fingerprint && fingerprint !== publicFingerprint(getSaveJson());
}

// The tags offered for a board, but those taken already.
export const offeredTags = (draft: PostDraft, file: ProjectFile) => suggestedTags(file).filter(tag => !keptTags(draft.tags).includes(tag));

// ---- Along with the editor

// At startup: reactions to the builds of whoever has published from this browser, once they're signed in; and what's
// written isn't lost with the tab.
export function trackBuildPosts() {
  if (!PUBLISHING) return;
  let account: string | undefined;
  const follow = () => {
    const now = signedIn() ? AccountState.user?.email : undefined;
    if (now === account) return;
    const previous = account;
    account = now;
    asked = undefined;
    BuildPostState.own = undefined;
    BuildPostState.problem = undefined;
    if (previous) {
      opening++;
      if (pendingSave !== undefined) saveDraft();
      clearDraft();
    }
    if (now && worthAsking(now)) void loadOwnPosts().catch(() => undefined);
    if (!now) forgetPublisher();
  };
  follow();
  subscribeEditor(follow);
  window.addEventListener("pagehide", () => {
    if (pendingSave !== undefined) saveDraft();
  });
}
