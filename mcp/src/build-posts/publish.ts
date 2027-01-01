import {
  type BuildSettings, boardFacts, boardLikeness, boardProblem, type EditablePost, isSuspicious, keptCaption, keptRevisionNote, type OwnPost, type OwnPosts, POST_LIMITS, POST_ID, postProblem, postSlug,
  type PostFlag, type PostPhoto, type PostStatus, type PostText, type ProjectFile, ProjectFileError, publicBoard, readProjectFile, type SentPhoto,
  tidyPostText,
} from "../editor";
import {failure, json} from "../accounts/replies";
import {MAX_STORED_BYTES} from "../stored-projects";
import {boardDetails, boardPictures} from "./board-details";
import {commentCounts, deleteComments} from "./comments";
import {BuildPostsOn, Later, sitePage, storageLimit} from "./env";
import {deleteAllFiles, deleteFiles, NewFile, newFileName, putFiles, readTextFile, storedBytes} from "./files";
import {postFlags} from "./flags";
import {forgetPages, forgetPostPage} from "./page-cache";
import {checkPhoto} from "./photo-check";
import {Author, boardPictureName, fileNames, photoNames, Post, PostFiles, Posts} from "./posts";
import {randomId, sha256} from "./random-id";
import {reactionDeletion} from "./reactions";
import {moderationUrl, tellMaintainers} from "./webhook";
import type {Statement} from "./database";

// An author's own builds, over HTTP. Part of the account routes (../accounts/account-requests.ts), which have
// already checked the page asking, the cookie and that the account isn't banned:
//   GET    /account/builds        their builds, with what readers made of them
//   POST   /account/builds        publishes one: multipart, a SentPost as `post`, the project file as `board`,
//                                 the picture for links as `preview`, and photo-0, small-0, photo-1...
//   POST   /account/builds/seen   they've looked at their new reactions and comments
//   GET    /account/builds/<id>   one, with everything it takes to change it
//   PUT    /account/builds/<id>   changes it; `board` and `preview` only when they're new
//   DELETE /account/builds/<id>   takes it down for good
// Everything sent is checked and tidied again here: the editor's checks are only for its user.

const PHOTO_ROOM = POST_LIMITS.photoBytes + POST_LIMITS.smallPhotoBytes;
const MAX_REQUEST_BYTES = POST_LIMITS.photos * PHOTO_ROOM + POST_LIMITS.preview.bytes + MAX_STORED_BYTES + 200_000;
const MIN_PHOTO_SIDE = 200;
// The biggest real boards take a quarter of a megabyte a picture. Only wires crossing all over a big one get here.
const MAX_PICTURE_LENGTH = 5_000_000;
const MB = 1_000_000;

const NO_ROOM = "Publishing is paused for now, as the site's storage is full. Your draft stays here: try again later.";

// What a request was refused for, in words for the author.
class Refusal extends Error {
  constructor(message: string, readonly status = 400, readonly conflictId?: string) {
    super(message);
  }
}

export async function handleOwnBuilds(request: Request, env: BuildPostsOn, sub: string, later: Later): Promise<Response> {
  const path = new URL(request.url).pathname.slice("/account/builds".length).replace(/^\//, "");
  const {method} = request;
  const posts = new Posts(env);
  const author = await posts.author(sub);
  try {
    if (!path) {
      if (method === "GET") return json(200, await ownPosts(posts, author));
      if (method === "POST") return json(200, await publish(request, env, posts, author, sub, later));
      return failure(405, "GET your builds, or POST a new one.");
    }
    if (path === "seen" && method === "POST") {
      if (author) {
        await posts.db.batch([
          ["UPDATE posts SET seenReactions = reactionTotal WHERE authorId = ? AND seenReactions != reactionTotal", author.id],
          ["UPDATE authors SET seenCommentsAt = ? WHERE id = ?", Date.now(), author.id],
        ]);
      }
      return json(200, {seen: true});
    }
    const post = author ? await posts.post(path) : undefined;
    if (!author || !post || post.authorId !== author.id) return failure(404, "There's no such build of yours. It may have been deleted.");
    if (method === "GET") {
      const board = await readTextFile(env, post.id, post.files.board);
      if (!board) return failure(500, "The published board couldn't be loaded. Try again later.");
      return json(200, {post: {...editable(posts, post, JSON.parse(board)), revisions: await posts.revisions(post)}});
    }
    if (method === "PUT") return json(200, await change(request, env, posts, author, post, later));
    if (method === "DELETE") {
      await deletePosts(env, posts, [post], later);
      return json(200, {deleted: true});
    }
    return failure(405, "GET, PUT or DELETE a build.");
  } catch (err) {
    if (err instanceof Refusal) return failure(err.status, err.message, err.conflictId ? {conflictId: err.conflictId} : {});
    throw err;
  }
}

// ---- Reading

async function ownPosts(posts: Posts, author: Author | null): Promise<OwnPosts> {
  if (!author) return {posts: []};
  const [own, counts] = await Promise.all([posts.posts("p.authorId = ?", [author.id], "p.createdAt DESC", POST_LIMITS.postsPerAccount), commentCounts(posts, author.id)]);
  return {
    author: {name: author.name, url: posts.authorUrl(author.handle)},
    posts: own.map(post => ({...ownPost(posts, post), ...(counts.get(post.id) ?? {comments: 0, newComments: 0})})),
  };
}

// A post but for its comments, which only the list of them says.
function ownPost(posts: Posts, post: Post): OwnPost {
  const cover = post.photos[0]?.small ?? boardPictureName(post.files);
  return {
    id: post.id, url: posts.url(post), title: post.title, status: post.status, revision: post.revision, question: post.question, stage: post.stage, feedback: post.feedback, ...(post.note ? {note: post.note} : {}),
    createdAt: post.createdAt, updatedAt: post.updatedAt, ...(post.projectId ? {projectId: post.projectId} : {}),
    ...(cover ? {cover: posts.fileUrl(post.id, cover)} : {}),
    reactions: post.reactions, newReactions: Math.max(0, post.reactionTotal - post.seenReactions), views: post.views, opened: post.opened,
  };
}

function editable(posts: Posts, post: Post, board: ProjectFile): EditablePost {
  return {
    ...ownPost(posts, post), board, summary: post.summary, story: post.story, tags: post.tags, author: post.authorName, built: post.built,
    photos: post.photos.map(photo => ({...photo, url: posts.fileUrl(post.id, photo.name), smallUrl: posts.fileUrl(post.id, photo.small)})),
  };
}

// ---- What was sent

interface Sent {
  text: PostText;
  revisionNote: string;
  remixOf?: string;
  photos: SentPhoto[];
  projectId?: string;
  board?: ProjectFile;
  preview?: Uint8Array;
  form: FormData;
}

const bytesOf = async (part: File) => new Uint8Array(await part.arrayBuffer());

async function readSent(request: Request, previous?: Post): Promise<Sent> {
  const length = Number(request.headers.get("Content-Length"));
  if (!length) throw new Refusal("The size of what's sent must be known.", 411);
  if (length > MAX_REQUEST_BYTES) throw new Refusal(`That's more than ${Math.floor(MAX_REQUEST_BYTES / MB)} MB in all. Leave out a photo.`, 413);
  let form: FormData, sent: Record<string, unknown>;
  try {
    form = await request.formData();
    sent = JSON.parse(String(form.get("post"))) as Record<string, unknown>;
  } catch {
    throw new Refusal("What was sent couldn't be read.");
  }
  if (typeof sent !== "object" || sent === null) throw new Refusal("What was sent couldn't be read.");
  const projectId = typeof sent.projectId === "string" && /^[a-z0-9]{4,40}$/.test(sent.projectId) ? sent.projectId : undefined;
  // Check the snapshot the editor actually opened, before processing uploads or changing the author.
  if (previous) {
    if (sent.baseRevision === undefined || sent.baseUpdatedAt === undefined) {
      throw new Refusal("Refresh the editor and reopen this build before saving. Copy your unsaved changes first.", 409, previous.id);
    }
    if (sent.baseRevision !== previous.revision || sent.baseUpdatedAt !== previous.updatedAt) throw new Refusal(STALE, 409, previous.id);
    // Keep existing labels if a client omits these fields.
    if (!("question" in sent)) sent.question = previous.question;
    if (!("feedback" in sent)) sent.feedback = previous.feedback;
    if (!("stage" in sent) && sent.built === previous.built) sent.stage = previous.stage;
  } else if (sent.baseRevision !== undefined || sent.baseUpdatedAt !== undefined) {
    throw new Refusal("Open the published build to update it.", 409);
  }
  const preview = form.get("preview");
  return {
    remixOf: typeof sent.remixOf === "string" && POST_ID.test(sent.remixOf) ? sent.remixOf : undefined,
    revisionNote: keptRevisionNote(sent.revisionNote), text: tidyPostText(sent), photos: Array.isArray(sent.photos) ? sent.photos.slice(0, POST_LIMITS.photos) as SentPhoto[] : [],
    ...(projectId ? {projectId} : {}), ...(form.has("board") ? {board: await readBoard(form.get("board"))} : {}),
    ...(preview instanceof File ? {preview: await readPreview(preview)} : {}), form,
  };
}

async function readBoard(part: File | string | null): Promise<ProjectFile> {
  const text = part instanceof File ? await part.text() : part ?? "";
  if (new TextEncoder().encode(text).length > MAX_STORED_BYTES) throw new Refusal("This board is too big to publish.", 413);
  let board: ProjectFile;
  try {
    board = publicBoard(readProjectFile(JSON.parse(text)).project);
  } catch (err) {
    throw new Refusal(err instanceof ProjectFileError ? err.message : "The board couldn't be read.");
  }
  const problem = boardProblem(board);
  if (problem) throw new Refusal(problem, 413);
  return board;
}

async function readPreview(part: File): Promise<Uint8Array> {
  const {width, height, bytes: most} = POST_LIMITS.preview;
  const picture = part.size <= most ? checkPhoto(await bytesOf(part)) : undefined;
  if (picture?.type !== "jpg" || picture.width !== width || picture.height !== height) throw new Refusal("The picture for links couldn't be read.");
  return picture.bytes;
}

// The photos as the post keeps them: those it had, by name, and new ones with their files to store.
async function readPhotos(sent: Sent, had: PostPhoto[]): Promise<{photos: PostPhoto[]; files: NewFile[]}> {
  const files: NewFile[] = [];
  const photos: PostPhoto[] = [];
  for (const [index, entry] of sent.photos.entries()) {
    if (typeof entry !== "object" || entry === null) throw new Refusal(`Photo ${index + 1} couldn't be read.`);
    const caption = keptCaption(entry.caption);
    if ("name" in entry) {
      const kept = had.find(photo => photo.name === entry.name);
      // Twice the same one would be one photo looking like two.
      if (!kept || photos.some(photo => photo.name === kept.name)) continue;
      photos.push({name: kept.name, width: kept.width, height: kept.height, small: kept.small, smallWidth: kept.smallWidth, smallHeight: kept.smallHeight,
        ...(caption ? {caption} : {}), ...(kept.render ? {render: true as const} : {})});
      continue;
    }
    const large = sent.form.get(`photo-${entry.file}`), small = sent.form.get(`small-${entry.file}`);
    if (!(large instanceof File) || !(small instanceof File)) throw new Refusal(`Photo ${index + 1} didn't arrive. Add it again.`);
    if (large.size > POST_LIMITS.photoBytes || small.size > POST_LIMITS.smallPhotoBytes) throw new Refusal(`Photo ${index + 1} is too big.`, 413);
    const [big, little] = [checkPhoto(await bytesOf(large)), checkPhoto(await bytesOf(small))];
    if (!big || !little) throw new Refusal(`Photo ${index + 1} isn't a picture this can show. Use a JPEG, PNG or WebP.`);
    if (Math.max(big.width, big.height) > POST_LIMITS.photoSide || Math.max(little.width, little.height) > POST_LIMITS.smallPhotoSide) {
      throw new Refusal(`Photo ${index + 1} is too big.`, 413);
    }
    if (Math.min(big.width, big.height) < MIN_PHOTO_SIDE) throw new Refusal(`Photo ${index + 1} is too small: at least ${MIN_PHOTO_SIDE} pixels a side.`);
    const name = newFileName("photo", big.type), smallName = newFileName("small", little.type);
    files.push({name, data: big.bytes}, {name: smallName, data: little.bytes});
    photos.push({
      name, width: big.width, height: big.height, small: smallName, smallWidth: little.width, smallHeight: little.height,
      ...(caption ? {caption} : {}), ...(entry.render === true ? {render: true as const} : {}),
    });
  }
  return {photos, files};
}

// The board's part of a post: its file, its pictures, and what the page says of it.
async function boardParts(env: BuildPostsOn, board: ProjectFile) {
  const facts = boardFacts(board);
  const pictures = boardPictures(board).map(picture => ({...picture, name: newFileName(picture.kind, "svg")}));
  if (pictures.some(({svg}) => svg.length > MAX_PICTURE_LENGTH)) throw new Refusal("There's too much on this board to publish: its pictures would take readers too long to load.", 413);
  const boardFile = newFileName("board", "json");
  return {
    ...facts, details: boardDetails(board, sitePage(env, "")), boardHash: await sha256(boardLikeness(board)),
    files: {board: boardFile, pictures: pictures.map(({kind, name, width, height}) => ({kind, name, width: Math.round(width), height: Math.round(height)}))},
    newFiles: [{name: boardFile, data: JSON.stringify(board)}, ...pictures.map(({name, svg}) => ({name, data: svg}))],
  };
}

const realPhotos = (photos: PostPhoto[]) => photos.filter(photo => !photo.render).length;

// ---- Authors

const today = () => new Date().toISOString().slice(0, 10);

// The author's part of a page's address, one nobody has: "ada-lovelace", else with a number after it.
async function freeHandle(posts: Posts, name: string, own?: string): Promise<string> {
  const words = postSlug(name);
  // A name in letters an address can't spell has none of its own.
  const base = words === "build" ? "maker" : words.slice(0, 40).replace(/-+$/, "");
  for (const handle of [...(base === "maker" ? [] : [base]), ...[2, 3, 4, 5].map(n => `${base}-${n}`), `${base}-${randomId(6)}`]) {
    const taken = await posts.authorByHandle(handle);
    if (!taken || taken.id === own) return handle;
  }
  return `${base}-${randomId(10)}`;
}

// Whoever publishes or comments, under the public name they give: a row of its own the first time.
export async function savedAuthor(posts: Posts, sub: string, name: string): Promise<Author> {
  const [id, handle] = [randomId(10), await freeHandle(posts, name)];
  await posts.db.run("INSERT INTO authors (id, sub, name, handle, createdAt) VALUES (?, ?, ?, ?, ?) ON CONFLICT (sub) DO NOTHING", id, sub, name, handle, Date.now());
  return (await posts.author(sub))!;
}

// A losing edit must not rename the author across all their other builds. Gate the rename
// in the same transaction as the write, using the same condition as the tags and history.
async function renameAuthor(posts: Posts, author: Author, name: string, match: string, values: (string | number)[]): Promise<Statement[]> {
  if (name === author.name) return [];
  const handle = await freeHandle(posts, name, author.id);
  return [[`UPDATE authors SET name = ?, handle = ? WHERE id = ? AND EXISTS (SELECT 1 FROM posts WHERE ${match})`,
    name, handle, author.id, ...values]];
}

// Counts one more of today's posts or changes, or refuses it.
async function takeTurn(posts: Posts, author: Author, what: "dayPosts" | "dayEdits"): Promise<void> {
  const day = today();
  const other = what === "dayPosts" ? "dayEdits" : "dayPosts";
  const limit = what === "dayPosts" ? POST_LIMITS.postsPerDay : POST_LIMITS.editsPerDay;
  const taken = await posts.db.run(
    `UPDATE authors SET ${what} = CASE WHEN day = ? THEN ${what} + 1 ELSE 1 END, ${other} = CASE WHEN day = ? THEN ${other} ELSE 0 END, day = ?
      WHERE id = ? AND (day != ? OR ${what} < ?)`, day, day, day, author.id, day, limit);
  if (!taken) {
    throw new Refusal(what === "dayPosts" ? `That's ${limit} builds today. Publish the next one tomorrow.` : "That's a lot of changes for one day. Try again tomorrow.", 429);
  }
}

function checkOpen(settings: BuildSettings, author: Author | null): void {
  if (author?.blocked) throw new Refusal("This account can't publish builds any more.", 403);
  if (!settings.open) throw new Refusal("Publishing is paused for now. Your draft stays here: try again later.", 503);
}

// ---- Publishing

async function rejectDuplicate(posts: Posts, author: Author, projectId: string) {
  const existing = await posts.db.first<{id: string}>(
    "SELECT id FROM posts WHERE authorId = ? AND projectId = ? ORDER BY createdAt DESC LIMIT 1", author.id, projectId);
  if (existing) throw new Refusal("This project already has a published build. Your draft is still here.", 409, existing.id);
}

async function publish(request: Request, env: BuildPostsOn, posts: Posts, found: Author | null, sub: string, later: Later) {
  const settings = await posts.settings();
  checkOpen(settings, found);
  const sent = await readSent(request);
  if (!sent.board) throw new Refusal("The board is missing.");
  // A retry or a stale tab cannot turn a create request into an unguarded edit.
  if (found && sent.projectId) await rejectDuplicate(posts, found, sent.projectId);
  const {photos, files: photoFiles} = await readPhotos(sent, []);
  const problem = postProblem(sent.text, {photos: realPhotos(photos), parts: boardFacts(sent.board).parts});
  if (problem) throw new Refusal(problem);

  // Looked at before it counts as one of today's; putFiles() has the last word.
  if (await storedBytes(env) >= storageLimit(env)) throw new Refusal(NO_ROOM, 503);
  const author = found ?? await savedAuthor(posts, sub, sent.text.author);
  const had = (await posts.db.first<{n: number}>("SELECT count(*) AS n FROM posts WHERE authorId = ?", author.id))?.n ?? 0;
  if (had >= POST_LIMITS.postsPerAccount) throw new Refusal(`An account holds up to ${POST_LIMITS.postsPerAccount} builds. Delete one first.`, 409);
  await takeTurn(posts, author, "dayPosts");

  const board = await boardParts(env, sent.board);
  const now = Date.now();
  const flags = await flagsOf(posts, sent.text, photos, author, {hash: board.boardHash, text: JSON.stringify(sent.board)}, now, had === 0);
  const status: PostStatus = author.trusted || (settings.approval === "flagged" && !isSuspicious(flags)) ? "live" : "waiting";
  const source = sent.remixOf && await posts.whereabouts(sent.remixOf);
  const remix = source && source.status === "live" && !source.hidden ? sent.remixOf : undefined;
  const id = await freeId(posts);
  const files: PostFiles = {...board.files, ...(sent.preview ? {preview: newFileName("preview", "jpg")} : {})};
  const {text} = sent;
  const rename = await renameAuthor(posts, author, text.author, "id = ?", [id]);
  const added = [...board.newFiles, ...photoFiles, ...(files.preview && sent.preview ? [{name: files.preview, data: sent.preview}] : [])];
  if (!await putFiles(env, id, added)) throw new Refusal(NO_ROOM, 503);
  // Two tabs may both have passed the early check. Only the winner inserts a row,
  // and only that row can supply tags or authorize a profile change.
  const [created] = await posts.db.batch([
    [`INSERT INTO posts (question, remixOf, id, authorId, slug, status, title, summary, tags, built, stage, feedback, boardType, parts, wires, boardHash, projectId, createdAt, updatedAt, publishedAt,
        reviewedAt, flags, photos, files, story, details)
      SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
      WHERE NOT EXISTS (SELECT 1 FROM posts WHERE authorId = ? AND projectId = ?)`,
      text.question ?? "", remix ?? null, id, author.id, postSlug(text.title), status, text.title, text.summary, JSON.stringify(text.tags), Number(text.built), text.stage, Number(text.feedback), board.type, board.parts, board.wires,
      board.boardHash, sent.projectId ?? null, now, now, status === "live" ? now : null, null, JSON.stringify(flags),
      JSON.stringify(photos), JSON.stringify(files), text.story, JSON.stringify(board.details), author.id, sent.projectId ?? null],
    ["INSERT INTO postTags (postId, tag) SELECT p.id, t.value FROM posts p, json_each(?) t WHERE p.id = ?", JSON.stringify(text.tags), id],
    ...rename,
  ]);
  if (!created) {
    await deleteFiles(env, id, added.map(file => file.name));
    if (sent.projectId) await rejectDuplicate(posts, author, sent.projectId);
    throw new Refusal(STALE, 409);
  }
  const post = (await posts.post(id))!;
  forgetPages(env, later, post);
  if (source && remix) forgetPostPage(env, later, {id: remix, slug: source.slug});
  if (!author.trusted) {
    tellMaintainers(env, later, `${status === "live" ? "New build" : "A build is waiting for you"}: "${post.title}" by ${post.authorName}\n${posts.url(post)}\nModerate: ${moderationUrl(env)}`);
  }
  return {post: ownPost(posts, post), author: {name: post.authorName, url: posts.authorUrl(post.authorHandle)}};
}

async function freeId(posts: Posts): Promise<string> {
  for (;;) {
    const id = randomId(6);
    if (!await posts.whereabouts(id) && !await posts.isGone(id)) return id;
  }
}

// `createdAt`: when the post was first published. Somebody else's with the same board counts only if it was there before.
async function flagsOf(posts: Posts, text: PostText, photos: PostPhoto[], author: Author, board: {hash: string; text: string}, createdAt: number, firstPost: boolean): Promise<PostFlag[]> {
  const same = await posts.db.first<{id: string; slug: string}>("SELECT id, slug FROM posts WHERE boardHash = ? AND authorId != ? AND createdAt < ? ORDER BY createdAt LIMIT 1",
    board.hash, author.id, createdAt);
  return postFlags(text, {captions: photos.flatMap(photo => photo.caption ?? []), photos: realPhotos(photos), firstPost, board: board.text, ...(same ? {duplicateOf: posts.url(same)} : {})});
}

// ---- Changing

const STALE = "This build changed elsewhere. Your edits are still here.";

async function change(request: Request, env: BuildPostsOn, posts: Posts, author: Author, post: Post, later: Later) {
  const settings = await posts.settings();
  checkOpen(settings, author);
  const sent = await readSent(request, post);
  const {photos, files: photoFiles} = await readPhotos(sent, post.photos);
  const problem = postProblem(sent.text, {photos: realPhotos(photos), parts: sent.board ? boardFacts(sent.board).parts : post.parts});
  if (problem) throw new Refusal(problem);
  await takeTurn(posts, author, "dayEdits");

  // The duplicate detector ignores part values and names. A revision compares the entire public snapshot.
  const previous = await readTextFile(env, post.id, post.files.board);
  if (!previous) throw new Refusal("The previous board couldn't be loaded. Try again later.", 503);
  const same = sent.board && JSON.stringify(sent.board) === JSON.stringify(publicBoard(readProjectFile(JSON.parse(previous)).project));
  const board = sent.board && !same ? await boardParts(env, sent.board) : undefined;
  const archive = !!board && post.status === "live";
  const revision = post.revision + (board ? 1 : 0);
  const revisionNote = board ? sent.revisionNote : post.revisionNote;
  const preview = sent.preview ? newFileName("preview", "jpg") : post.files.preview;
  const files: PostFiles = {...(board?.files ?? {board: post.files.board, pictures: post.files.pictures}), ...(preview ? {preview} : {})};
  const added = [...(board?.newFiles ?? []), ...photoFiles, ...(sent.preview && preview ? [{name: preview, data: sent.preview}] : [])];
  const stored = await putFiles(env, post.id, added);
  if (!stored) throw new Refusal("The site has no room for new photos or a changed board for now. Your build stays as it was.", 503);

  const {text} = sent;
  const boardHash = board?.boardHash ?? post.boardHash;
  const boardText = board ? JSON.stringify(sent.board) : previous;
  const flags = await flagsOf(posts, {...text, story: text.story + "\n" + revisionNote}, photos, author, {hash: boardHash, text: boardText}, post.createdAt, post.flags.some(flag => flag.kind === "new-author"));
  const status = changedStatus(post, author, flags, settings);
  const now = Math.max(Date.now(), post.updatedAt + 1, (post.reviewedAt ?? 0) + 1);
  // Apply every write against the same snapshot inside one D1 transaction. A concurrent edit
  // must not replace the board behind a revision link or remove files needed by the winner.
  const match = "id = ? AND updatedAt = ? AND status = ? AND hidden = 0";
  const before = [post.id, post.updatedAt, post.status];
  const updates = await renameAuthor(posts, author, text.author, match, before);
  if (archive) updates.push([
    `INSERT INTO boardRevisions (postId, revision, board, revisionAt, revisionNote)
       SELECT id, revision, ?, coalesce(revisionAt, createdAt), revisionNote FROM posts WHERE ${match}`,
    post.files.board, ...before,
  ]);
  const results = await posts.db.batch([
    ...updates,
    [`DELETE FROM postTags WHERE postId IN (SELECT id FROM posts WHERE ${match})`, ...before],
    [`INSERT INTO postTags (postId, tag) SELECT p.id, t.value FROM (SELECT id FROM posts WHERE ${match}) p, json_each(?) t`,
      ...before, JSON.stringify(text.tags)],
    [`UPDATE posts SET question = ?, revision = ?, revisionAt = ?, revisionNote = ?, slug = ?, status = ?, title = ?, summary = ?, tags = ?, built = ?, stage = ?, feedback = ?, boardType = ?, parts = ?, wires = ?, boardHash = ?, updatedAt = ?,
        publishedAt = ?, reviewedAt = ?, note = ?, flags = ?, photos = ?, files = ?, story = ?, details = ? WHERE ${match}`,
      text.question ?? "", revision, board ? now : post.revisionAt, revisionNote, postSlug(text.title), status, text.title, text.summary, JSON.stringify(text.tags), Number(text.built), text.stage, Number(text.feedback), board?.type ?? post.boardType,
      board?.parts ?? post.parts, board?.wires ?? post.wires, boardHash, now,
      post.publishedAt ?? (status === "live" ? now : null), post.reviewedAt, status === "removed" ? post.note : null,
      JSON.stringify(flags), JSON.stringify(photos), JSON.stringify(files), text.story, JSON.stringify(board?.details ?? post.details), ...before],
  ]);
  if (!results.at(-1)) {
    await deleteFiles(env, post.id, added.map(file => file.name));
    throw new Refusal(STALE, 409, post.id);
  }
  const kept = new Set([...fileNames(files), ...photoNames(photos)]);
  if (archive) kept.add(post.files.board);
  later(deleteFiles(env, post.id, [...fileNames(post.files), ...photoNames(post.photos)].filter(file => !kept.has(file))));
  const changed = (await posts.post(post.id))!;
  forgetPages(env, later, post, changed);
  // One that waits again, and one that stays, the first time it's changed since a moderator looked at it.
  const news = status === "waiting" ? post.status !== "waiting" && "A changed build is waiting for you"
    : !author.trusted && post.reviewedAt !== null && post.updatedAt <= post.reviewedAt && "A build you've looked at was changed";
  if (news) tellMaintainers(env, later, `${news}: "${changed.title}" by ${changed.authorName}\n${posts.url(changed)}\nModerate: ${moderationUrl(env)}`);
  return {post: ownPost(posts, changed), author: {name: changed.authorName, url: posts.authorUrl(changed.authorHandle)}};
}

// An approved build stays where it is when its author changes it, and shows in the queue as changed; but one that
// gains something suspicious waits again, as does one that was taken down and is sent in once more.
function changedStatus(post: Post, author: Author, flags: PostFlag[], settings: BuildSettings): PostStatus {
  if (post.status === "removed") return "waiting";
  if (author.trusted) return post.status;
  const had = new Set(post.flags.map(({kind, detail}) => `${kind} ${detail}`));
  if (post.status !== "waiting") return isSuspicious(flags.filter(({kind, detail}) => !had.has(`${kind} ${detail}`))) ? "waiting" : post.status;
  // One held back only by its flags goes live once they're gone.
  const heldByModerator = post.reviewedAt !== null || post.reports > 0;
  return settings.approval === "flagged" && !heldByModerator && !isSuspicious(flags) ? "live" : "waiting";
}

// ---- Deleting

export async function deletePosts(env: BuildPostsOn, posts: Posts, gone: Post[], later: Later): Promise<void> {
  const now = Date.now();
  await posts.db.batch(gone.flatMap(post => posts.deletion(post.id, now)));
  forgetPages(env, later, ...gone);
  later(Promise.all(gone.map(post => deleteAllFiles(env, post.id))));
}

// The account is being deleted: everything it published or wrote goes with it.
export async function deleteAuthor(env: BuildPostsOn, sub: string, later: Later): Promise<void> {
  const posts = new Posts(env);
  await posts.db.batch([["DELETE FROM buildModerators WHERE sub = ?", sub], ["DELETE FROM follows WHERE sub = ?", sub],
    ["DELETE FROM bookmarks WHERE sub = ?", sub], ...reactionDeletion(sub)]);
  const author = await posts.author(sub);
  if (!author) return;
  const own = await posts.posts("p.authorId = ?", [author.id], "p.createdAt", 1000);
  if (own.length) await deletePosts(env, posts, own, later);
  const commented = await commentedOn(posts, author);
  await deleteComments(env, posts, "authorId", author.id, [["DELETE FROM follows WHERE kind = 'author' AND target = ?", author.id], ["DELETE FROM moderationLog WHERE authorId = ?", author.id], ["DELETE FROM authors WHERE id = ?", author.id]]);
  forgetPostPage(env, later, ...commented);
}

// The builds an author has written something under.
const commentedOn = (posts: Posts, author: Author) =>
  posts.db.all<{id: string; slug: string}>("SELECT id, slug FROM posts WHERE id IN (SELECT postId FROM comments WHERE authorId = ?) LIMIT 1000", author.id);

// The whole account was banned, or let back in: its builds and comments are hidden meanwhile.
export async function setAuthorBanned(env: BuildPostsOn, sub: string, banned: boolean, later: Later): Promise<void> {
  const posts = new Posts(env);
  if (banned) await posts.db.run("DELETE FROM buildModerators WHERE sub = ?", sub);
  const author = await posts.author(sub);
  if (author) await setAuthorHidden(env, posts, author, {banned}, later);
}

// Blocks an author from publishing and commenting, or notes their account's ban. Either hides their builds and comments
// until it's lifted.
export async function setAuthorHidden(env: BuildPostsOn, posts: Posts, author: Author, change: {banned?: boolean; blocked?: boolean}, later: Later): Promise<void> {
  const banned = change.banned ?? !!author.banned, blocked = change.blocked ?? !!author.blocked;
  await posts.db.batch([
    ["UPDATE authors SET banned = ?, blocked = ? WHERE id = ?", Number(banned), Number(blocked), author.id],
    ["UPDATE posts SET hidden = ? WHERE authorId = ?", Number(banned || blocked), author.id],
  ]);
  forgetPages(env, later, ...await posts.posts("p.authorId = ?", [author.id], "p.createdAt", 1000));
  forgetPostPage(env, later, ...await commentedOn(posts, author));
}
