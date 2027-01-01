import {
  COMMENT_ID, COMMENT_LISTS, COMMENT_REPORT_REASONS, type CommentChange, type CommentChanged, type CommentList, type CommentStatus, type ModeratedComment, type ModeratedComments,
  type PostFlag, type PostReport,
} from "../editor";
import {failure, json, readBody} from "../accounts/replies";
import {deleteComments} from "./comments";
import type {SqlValue, Statement} from "./database";
import type {BuildPostsOn, Later} from "./env";
import {COMMENTS_TO_LOOK_AT, countsOf, type EmailsOf, logEntry, marks, moderatedAuthors} from "./moderation-lists";
import {forgetPostPage} from "./page-cache";
import type {Posts} from "./posts";

// Moderating what people write under builds, for admins and moderators alike (moderation.ts, which has checked who's asking):
//   GET    /admin/build-comments?list=&q=&offset=   a list of them (CommentList), with how many each list holds
//   POST   /admin/build-comments                    a CommentChange: puts one or several on the site, or takes them down
//   DELETE /admin/build-comments/<id>               for good; admins only
// A moderator's own are left to another, as their builds are.

const PAGE = 30;
const MOST_AT_ONCE = 50;

const LISTS: Record<CommentList, string> = {
  queue: COMMENTS_TO_LOOK_AT,
  live: "c.status = 'live'",
  removed: "c.status = 'removed'",
  all: "1 = 1",
};
const FROM = "FROM comments c JOIN posts p ON p.id = c.postId JOIN authors a ON a.id = c.authorId";

interface Asked {
  who: string;
  // What follows the route's name in the path.
  id?: string;
  list: string | null;
  query: string;
  offset: number;
  emailsOf?: EmailsOf;
  // A moderator's own account, whose comments they don't see; none for an admin.
  exclude?: string;
}

export async function handleCommentModeration(request: Request, env: BuildPostsOn, posts: Posts, {who, id, list, query, offset, emailsOf, exclude}: Asked, later: Later): Promise<Response> {
  const {method} = request;
  if (!id && method === "GET") return json(200, await moderated(posts, COMMENT_LISTS.find(name => name === list) ?? "queue", query, offset, emailsOf, exclude));
  if (!id && method === "POST") {
    const body = await readBody(request, 5000);
    if (body instanceof Response) return body;
    const change = readChange(body);
    if (!change) return failure(400, "Send {ids, status}: \"live\" or \"removed\".");
    const before = await rowsOf(posts, `c.id IN (${marks(change.ids)})`, change.ids, "c.createdAt", MOST_AT_ONCE);
    if (exclude && before.some(comment => comment.sub === exclude)) return failure(403, "Another moderator must look at your own comments.");
    return json(200, await apply(env, posts, before, change.status, who, later, emailsOf, exclude));
  }
  if (id && COMMENT_ID.test(id) && method === "DELETE") {
    const [comment] = await rowsOf(posts, "c.id = ?", [id], "c.createdAt", 1);
    if (!comment) return failure(404, "There's no such comment.");
    await deleteComments(env, posts, "id", id, [entry(who, "Comment deleted for good", comment)]);
    forgetPostPage(env, later, {id: comment.postId, slug: comment.slug});
    return json(200, {deleted: true, counts: await countsOf(posts, exclude)});
  }
  return failure(404, "There's nothing here.");
}

function readChange({ids, status}: Record<string, unknown>): CommentChange | undefined {
  if (!Array.isArray(ids) || !ids.length || ids.length > MOST_AT_ONCE || !ids.every(id => typeof id === "string" && COMMENT_ID.test(id))) return undefined;
  return status === "live" || status === "removed" ? {ids: [...new Set(ids as string[])], status} : undefined;
}

interface Row {
  id: string;
  text: string;
  images: string;
  status: CommentStatus;
  flags: string;
  createdAt: number;
  reviewedAt: number | null;
  authorId: string;
  authorName: string;
  sub: string;
  postId: string;
  slug: string;
  title: string;
}

const rowsOf = (posts: Posts, where: string, values: SqlValue[], order: string, limit: number, offset = 0) => posts.db.all<Row>(
  `SELECT c.id, c.text, c.images, c.status, c.flags, c.createdAt, c.reviewedAt, c.authorId, a.name AS authorName, a.sub, c.postId, p.slug, p.title
    ${FROM} WHERE ${where} ORDER BY ${order} LIMIT ? OFFSET ?`, ...values, limit, offset);

async function moderated(posts: Posts, list: CommentList, query: string, offset: number, emailsOf?: EmailsOf, exclude?: string): Promise<ModeratedComments> {
  const where = [LISTS[list]];
  const values: SqlValue[] = [];
  if (exclude) {
    where.push("a.sub <> ?");
    values.push(exclude);
  }
  for (const word of query.split(/\s+/).filter(Boolean).slice(0, 6)) {
    where.push("(c.id || ' ' || c.text || ' ' || a.name || ' ' || p.id || ' ' || p.title) LIKE ? ESCAPE '\\'");
    values.push(`%${word.replace(/[\\%_]/g, "\\$&")}%`);
  }
  const condition = where.map(part => `(${part})`).join(" AND ");
  // What's worked through begins with the ones that wait, the oldest first.
  const order = list === "queue" ? "c.status = 'waiting' DESC, c.createdAt, c.rowid" : "c.createdAt DESC, c.rowid DESC";
  const [found, total, counts] = await Promise.all([
    rowsOf(posts, condition, values, order, PAGE, offset),
    posts.db.first<{n: number}>(`SELECT count(*) AS n ${FROM} WHERE ${condition}`, ...values),
    countsOf(posts, exclude),
  ]);
  return {comments: await withDetails(posts, found, emailsOf), total: total?.n ?? 0, counts};
}

// Comments as a moderator sees them: with their reports and all that's known of who wrote them.
async function withDetails(posts: Posts, found: Row[], emailsOf?: EmailsOf): Promise<ModeratedComment[]> {
  if (!found.length) return [];
  const ids = found.map(comment => comment.id), authorIds = [...new Set(found.map(comment => comment.authorId))];
  const [reports, people] = await Promise.all([
    posts.db.all<PostReport & {commentId: string}>(`SELECT commentId, reason, note, at FROM commentReports WHERE closedAt IS NULL AND commentId IN (${marks(ids)}) ORDER BY at DESC`, ...ids),
    moderatedAuthors(posts, `a.id IN (${marks(authorIds)})`, authorIds, authorIds.length, 0, emailsOf),
  ]);
  return found.map(({id, text, images, status, flags, createdAt, reviewedAt, authorId, postId, slug, title}) => ({
    id, text, images: JSON.parse(images) as string[], status, flags: JSON.parse(flags) as PostFlag[], createdAt, ...(reviewedAt ? {reviewedAt} : {}),
    reports: reports.filter(report => report.commentId === id && COMMENT_REPORT_REASONS.some(reason => reason.id === report.reason))
      .map(({reason, note, at}) => ({reason, ...(note ? {note} : {}), at})),
    post: {id: postId, title, url: `${posts.url({id: postId, slug})}#comment-${id}`}, author: people.find(author => author.id === authorId)!,
  }));
}

// The build it's on and whose it is, but none of its words: the log outlives a comment.
const entry = (who: string, action: string, {authorId, authorName, postId, title}: Row): Statement => logEntry(who, action, {authorId, id: postId, title}, `by ${authorName}`);

const ACTIONS: Record<CommentStatus, Record<CommentChange["status"], string>> = {
  waiting: {live: "Comment approved", removed: "Comment taken down"},
  live: {live: "Comment kept", removed: "Comment taken down"},
  removed: {live: "Comment put back", removed: "Comment taken down"},
};

async function apply(env: BuildPostsOn, posts: Posts, before: Row[], status: CommentChange["status"], who: string, later: Later, emailsOf?: EmailsOf, exclude?: string): Promise<CommentChanged> {
  const now = Date.now();
  if (before.length) {
    await posts.db.batch(before.flatMap((comment): Statement[] => [
      // A newer confirmation may have replaced a removed one. Restore the comment without counting the reader twice.
      [`UPDATE comments SET status = ?1, reviewedAt = ?2, reports = 0,
        publishedAt = CASE WHEN ?3 = 'live' THEN coalesce(publishedAt, ?4) ELSE publishedAt END,
        made = CASE WHEN made = 1 AND status = 'removed' AND ?1 = 'live' AND EXISTS (
          SELECT 1 FROM comments other WHERE other.postId = comments.postId AND other.authorId = comments.authorId
            AND other.made = 1 AND other.status != 'removed'
        ) THEN 0 ELSE made END WHERE id = ?5`,
        status, now, status, now, comment.id],
      ["UPDATE commentReports SET closedAt = ? WHERE commentId = ? AND closedAt IS NULL", now, comment.id],
      entry(who, ACTIONS[comment.status][status], comment),
    ]));
    forgetPostPage(env, later, ...before.map(({postId, slug}) => ({id: postId, slug})));
  }
  const ids = before.map(comment => comment.id);
  const [after, counts] = await Promise.all([ids.length ? rowsOf(posts, `c.id IN (${marks(ids)})`, ids, "c.createdAt", ids.length) : [], countsOf(posts, exclude)]);
  return {comments: await withDetails(posts, after, emailsOf), counts};
}
