import {
  COMMENT_ID, COMMENT_LIMITS, COMMENT_REPORT_REASONS, commentProblem, type CommentStatus, isSuspicious, keptAuthorName, keptComment, POST_LIMITS,
} from "../editor";
import {failure, json} from "../accounts/replies";
import {deleteComments, commentsOn} from "./comments";
import {BuildPostsOn, Later, WhoIsHere} from "./env";
import {deleteFiles, type NewFile, newFileName, putFiles} from "./files";
import {checkPhoto} from "./photo-check";
import {commentFlags} from "./flags";
import {forgetPostPage} from "./page-cache";
import {type Author, type Post, Posts} from "./posts";
import {savedAuthor} from "./publish";
import {randomId, sha256} from "./random-id";
import {commentForm, commentItems, type Commenter} from "./site/comments-section";
import {Site} from "./site/site";
import {reportKey} from "./visitors";
import {moderationUrl, tellMaintainers} from "./webhook";

// What readers do with the comments on a build's page, over HTTP as the rest they do there (readers.ts, which has checked
// who's asking and that the build is there). Writing one takes an account:
//   /api/comments         {post}                          the comments and the form, for whoever is signed in
//   /api/comment          {post, text, name, images}      writes one (`name`: only for a new author)
//   /api/comment-resolve  {post, comment, revision, fixed}  the builder marks a fix or undoes it
//   /api/comment-delete   {post, comment}                 takes back one of their own
//   /api/comment-report   {post, comment, reason, note}   something's wrong with one; no need to sign in
// All but the last answer with the list and the form as HTML, made by what makes them for the page.

export async function handleComments(request: Request, env: BuildPostsOn, posts: Posts, post: Post, action: string, body: Record<string, unknown>, whoIsHere: WhoIsHere, later: Later): Promise<Response> {
  const comment = typeof body.comment === "string" && COMMENT_ID.test(body.comment) ? body.comment : "";
  if (action === "comment-report") return report(request, env, posts, post, comment, body, later);
  const sub = await whoIsHere();
  const author = sub ? await posts.author(sub) : null;
  // Older pages have no version in their form. They can only have loaded version one.
  if ((action === "comment" || body.revision !== undefined) && (body.revision ?? 1) !== post.revision) return failure(409, BOARD_CHANGED);
  if (action === "comments") return json(200, await parts(env, posts, post, sub, author));
  if (!sub) return failure(401, "You're signed out. Sign in again, then post it: what you wrote stays here.");
  if (action === "comment") return write(env, posts, post, sub, author, body, later);
  if (action === "comment-resolve") {
    if (!author || author.id !== post.authorId || author.blocked || author.banned) return failure(403, "Only the builder can mark a fix.");
    if (typeof body.fixed !== "boolean" || body.revision !== post.revision) return failure(400, "Choose a version and a fix.");
    const changed = await posts.db.run(
      `UPDATE comments SET fixedIn = ? WHERE id = ? AND postId = ? AND status = 'live' AND revision < ?
       AND EXISTS (SELECT 1 FROM posts WHERE id = ? AND revision = ? AND hidden = 0 AND status != 'removed')`,
      body.fixed ? post.revision : null, comment, post.id, post.revision, post.id, post.revision);
    if (!changed) return failure(409, "Only feedback on a previous board can be marked fixed. Refresh the page.");
    forgetPostPage(env, later, post);
    return json(200, await parts(env, posts, post, sub, author));
  }
  if (action === "comment-delete") {
    const own = author && await posts.db.first("SELECT 1 AS own FROM comments WHERE id = ? AND postId = ? AND authorId = ?", comment, post.id, author.id);
    if (own) {
      await deleteComments(env, posts, "id", comment);
      forgetPostPage(env, later, post);
    }
    return json(200, await parts(env, posts, post, sub, author));
  }
  return failure(404, "There's nothing here.");
}

const BOARD_CHANGED = "The board has changed. Copy any unsent comment and reload to see the latest version.";

async function parts(env: BuildPostsOn, posts: Posts, post: Post, sub: string | undefined, author: Author | null) {
  const site = new Site(env);
  const [list, who] = await Promise.all([commentsOn(posts, post, author?.id), commenter(posts, sub, author)]);
  const owner = author?.id === post.authorId;
  const confirmed = author && !owner && await posts.db.first(
    "SELECT 1 FROM comments WHERE postId = ? AND authorId = ? AND made = 1 AND status != 'removed'", post.id, author.id);
  return {list: commentItems(site, post, list, owner).text, count: list.total, form: commentForm(site, post, who, owner || !!confirmed).text};
}

async function commenter(posts: Posts, sub: string | undefined, author: Author | null): Promise<Commenter> {
  if ((await posts.settings()).comments === "off") return "closed";
  if (!sub) return "signed-out";
  if (author?.blocked || author?.banned) return "blocked";
  return {name: author?.name};
}

function pictures(images: unknown = []): NewFile[] | undefined {
  if (!Array.isArray(images) || images.length > COMMENT_LIMITS.images) return;
  const files: NewFile[] = [];
  for (const encoded of images) {
    if (typeof encoded !== "string" || encoded.length > Math.ceil(COMMENT_LIMITS.imageBytes / 3) * 4) return;
    let bytes: Uint8Array;
    try {
      bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
    } catch {
      return;
    }
    if (bytes.length > COMMENT_LIMITS.imageBytes) return;
    const photo = checkPhoto(bytes);
    if (!photo || Math.max(photo.width, photo.height) > COMMENT_LIMITS.imageSide) return;
    files.push({name: newFileName("comment", photo.type), data: photo.bytes});
  }
  return files;
}

async function write(env: BuildPostsOn, posts: Posts, post: Post, sub: string, found: Author | null, body: Record<string, unknown>, later: Later): Promise<Response> {
  const settings = await posts.settings();
  if (settings.comments === "off") return failure(503, "Comments are closed for now.");
  if (found?.blocked || found?.banned) return failure(403, "This account can't comment any more.");
  const made = body.made === true;
  if (made && found?.id === post.authorId) return failure(400, "Mark your own build as Built and working in the editor.");
  const replyTo = typeof body.replyTo === "string" && COMMENT_ID.test(body.replyTo) ? body.replyTo : "";
  if (body.replyTo && (!replyTo || !await posts.db.first(
    `SELECT 1 FROM comments c JOIN authors a ON a.id = c.authorId WHERE c.postId = ? AND c.id = ?
      AND c.status = 'live' AND a.blocked = 0 AND a.banned = 0`, post.id, replyTo))) return failure(400, "That comment is no longer available.");
  const pin = typeof body.pin === "string" ? body.pin : "";
  const wire = /^wire:([1-9]\d{0,3})$/.exec(pin);
  if (pin && !(wire ? post.details.paths?.[Number(wire[1]) - 1] : Object.hasOwn(post.details.boxes, pin))) {
    return failure(400, "Choose a part or wire on the current board.");
  }
  const text = keptComment(body.text) || (made ? "I built this and it works." : "");
  const problem = commentProblem(text);
  if (problem) return failure(400, problem);
  // A new comment must not rename earlier, already moderated comments.
  const name = found?.name ?? keptAuthorName(body.name);
  if (name.length < POST_LIMITS.author.min) return failure(400, `Add the name to show with it, at least ${POST_LIMITS.author.min} characters long.`);

  const files = pictures(body.images);
  if (!files) return failure(400, `Attach up to ${COMMENT_LIMITS.images} JPEG, PNG or WebP images, each at most ${COMMENT_LIMITS.imageSide}px and ${COMMENT_LIMITS.imageBytes / 1000} KB.`);
  const hash = files.length ? await sha256(JSON.stringify(body.images)) : "";
  const now = Date.now();
  const author = found ?? await savedAuthor(posts, sub, name);
  const flags = commentFlags(text, author.name);
  const waits = settings.comments === "all" || (settings.comments === "flagged" && (files.length > 0 || isSuspicious(flags)));
  const status: CommentStatus = waits && !author.trusted ? "waiting" : "live";
  const id = randomId(8);
  const since = now - 24 * 60 * 60 * 1000;
  const priorComment = () => posts.db.first<{status: CommentStatus}>(
    "SELECT status FROM comments WHERE postId = ? AND authorId = ? AND text = ? AND imageHash = ? AND revision = ? AND made = ? AND coalesce(pin, '') = ? AND coalesce(replyTo, '') = ?",
    post.id, author.id, text, hash, post.revision, Number(made), pin, replyTo);
  const existing = async (prior: {status: CommentStatus}) => json(200, {...await parts(env, posts, post, sub, author), status: prior.status});
  const tooMany = () => failure(429, `That's ${COMMENT_LIMITS.perDay} comments in 24 hours. Try again later.`);
  // Skip storage writes for retries and exhausted accounts. The insert repeats these checks atomically.
  if (files.length && found) {
    const prior = await priorComment();
    if (prior) return existing(prior);
    const recent = await posts.db.first<{n: number}>("SELECT count(*) AS n FROM comments WHERE authorId = ? AND createdAt > ?", author.id, since);
    if (recent && recent.n >= COMMENT_LIMITS.perDay) return tooMany();
  }
  const names = files.map(file => file.name);
  if (!await putFiles(env, post.id, files)) return failure(507, "Image storage is full. Remove the images to post your comment.");
  // A retry gets new file names. Compare the image content and discard unused uploads.
  let inserted = 0;
  try {
    inserted = await posts.db.run(
      `INSERT OR IGNORE INTO comments (id, postId, authorId, status, text, flags, createdAt, publishedAt, images, imageHash, revision, made, pin, replyTo)
        SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?13, ?14, ?15, ?16
        WHERE NOT EXISTS (SELECT 1 FROM comments WHERE postId = ?2 AND authorId = ?3 AND text = ?5 AND imageHash = ?10 AND revision = ?13 AND made = ?14 AND pin IS ?15 AND replyTo IS ?16)
          AND (SELECT count(*) FROM comments WHERE authorId = ?3 AND createdAt > ?11) < ?12
          AND EXISTS (SELECT 1 FROM posts WHERE id = ?2 AND revision = ?13 AND hidden = 0 AND status != 'removed')
          AND EXISTS (SELECT 1 FROM authors WHERE id = ?3 AND blocked = 0 AND banned = 0)`,
      id, post.id, author.id, status, text, JSON.stringify(flags), now, status === "live" ? now : null,
      JSON.stringify(names), hash, since, COMMENT_LIMITS.perDay, post.revision, Number(made), pin || null, replyTo || null);
  } finally {
    if (!inserted) await deleteFiles(env, post.id, names);
  }
  if (!inserted) {
    if (!await posts.db.first("SELECT 1 FROM posts WHERE id = ? AND revision = ?", post.id, post.revision)) return failure(409, BOARD_CHANGED);
    const prior = await priorComment();
    if (prior) return existing(prior);
    if (made && await posts.db.first("SELECT 1 FROM comments WHERE postId = ? AND authorId = ? AND made = 1 AND status != 'removed'", post.id, author.id)) {
      return failure(409, "You already confirmed this build. You can share more photos in a regular comment.");
    }
    return tooMany();
  }
  if (status === "live") forgetPostPage(env, later, post);
  if (!author.trusted) tell(env, later, posts, post, id, `${status === "live" ? "New comment" : "A comment is waiting for you"} on "${post.title}" by ${author.name}: "${excerpt(text)}"`);
  return json(200, {...await parts(env, posts, post, sub, author), status});
}

const MAX_NOTE = 500;
const excerpt = (text: string) => text.length > 300 ? `${text.slice(0, 300)}…` : text;

const tell = (env: BuildPostsOn, later: Later, posts: Posts, post: Post, id: string, news: string) =>
  tellMaintainers(env, later, `${news}\n${posts.url(post)}#comment-${id}\nModerate: ${moderationUrl(env)}#comments`);

async function report(request: Request, env: BuildPostsOn, posts: Posts, post: Post, id: string, body: Record<string, unknown>, later: Later): Promise<Response> {
  const reason = COMMENT_REPORT_REASONS.find(reason => reason.id === body.reason);
  if (!reason) return failure(400, "Say what's wrong with it.");
  const comment = await posts.db.first<{text: string}>("SELECT text FROM comments WHERE id = ? AND postId = ? AND status = 'live'", id, post.id);
  if (!comment) return failure(404, "That comment isn't there any more.");
  const note = typeof body.note === "string" ? body.note.trim().slice(0, MAX_NOTE) : "";
  const visitor = await reportKey(id, request, env);
  const again = await posts.db.first("SELECT 1 AS again FROM commentReports WHERE commentId = ? AND visitor = ?", id, visitor);
  const {reportLimit} = await posts.settings();
  // A report a moderator has answered stays answered: a comment can't be changed. For the same reason enough of them take
  // only one off the page that no moderator has looked at yet.
  const [, , delisted] = await posts.db.batch([
    [`INSERT INTO commentReports (commentId, visitor, reason, note, at) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT (commentId, visitor) DO UPDATE SET reason = excluded.reason, note = excluded.note, at = excluded.at WHERE commentReports.closedAt IS NULL`,
      id, visitor, reason.id, note || null, Date.now()],
    ["UPDATE comments SET reports = (SELECT count(*) FROM commentReports WHERE commentId = ?1 AND closedAt IS NULL) WHERE id = ?1", id],
    ["UPDATE comments SET status = 'waiting' WHERE id = ?1 AND status = 'live' AND reviewedAt IS NULL AND ?2 > 0 AND reports >= ?2", id, reportLimit],
  ]);
  if (delisted) forgetPostPage(env, later, post);
  if (!again) {
    tell(env, later, posts, post, id, `A comment on "${post.title}" was reported: ${reason.label}${note ? ` ("${note}")` : ""}${delisted ? ". It's off the page until you've looked." : ""}\n"${excerpt(comment.text)}"`);
  }
  return json(200, {reported: true});
}
