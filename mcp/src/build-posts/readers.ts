import {isReaction, isReportReason, POST_ID, type ReactionCounts, REPORT_REASONS} from "../editor";
import {failure, json, readBody} from "../accounts/replies";
import {BuildPostsOn, buildsUrl, Later} from "./env";
import {forgetPages} from "./page-cache";
import {Post, Posts} from "./posts";
import {networkOf, reactionKey, reportKey} from "./visitors";
import {moderationUrl, tellMaintainers} from "./webhook";

// What readers do on a post's page, over HTTP, without signing in. Each a POST of JSON from the site's own pages:
//   /api/seen      {post, again}                   someone opened the page (`again`: loaded it once more, not counted)
//   /api/opened    {post}                          someone opened a copy of the board
//   /api/react     {post, kind, on, visitor}       a reaction left, or taken back (`visitor`: visitors.ts)
//   /api/report    {post, reason, note}            something's wrong with it
// Each answers with how the post's reactions stand, as the page may have been made a few minutes ago.

const VISITOR = /^[a-z0-9-]{16,64}$/;
const MAX_NOTE = 500;

export async function handleReader(request: Request, env: BuildPostsOn, action: string, later: Later): Promise<Response> {
  if (request.method !== "POST") return failure(405, "POST JSON here.");
  // Only the site's own pages: another site's can't send JSON here without asking first, which is never answered.
  if (request.headers.get("Origin") !== new URL(buildsUrl(env)).origin || !request.headers.get("Content-Type")?.startsWith("application/json")) {
    return failure(403, "Only the site's own pages can do this.");
  }
  if (env.BUILDS_LIMITER && !(await env.BUILDS_LIMITER.limit({key: `${action} ${networkOf(request)}`})).success) return failure(429, "That's a lot at once. Try again in a minute.");
  const body = await readBody(request, 5000);
  if (body instanceof Response) return body;
  const posts = new Posts(env);
  const id = typeof body.post === "string" && POST_ID.test(body.post) ? body.post : undefined;
  const seen = id ? await posts.whereabouts(id) : undefined;
  if (!id || !seen || seen.status === "removed" || seen.hidden) return failure(404, "There's no such build.");

  if (action === "seen" || action === "opened") {
    if (body.again !== true) await posts.db.run(`UPDATE posts SET ${action === "seen" ? "views = views + 1" : "opened = opened + 1"} WHERE id = ?`, id);
    return json(200, await standing(posts, id));
  }

  if (action === "react") {
    if (!isReaction(body.kind)) return failure(400, "That isn't one of the reactions.");
    if (typeof body.visitor !== "string" || !VISITOR.test(body.visitor)) return failure(400, "The page is out of date. Load it again.");
    const visitor = await reactionKey(id, body.visitor);
    await posts.db.batch([
      body.on === false
        ? ["DELETE FROM reactions WHERE postId = ? AND visitor = ? AND kind = ?", id, visitor, body.kind]
        : ["INSERT OR IGNORE INTO reactions (postId, visitor, kind, at) VALUES (?, ?, ?, ?)", id, visitor, body.kind, Date.now()],
      [`UPDATE posts SET reactionTotal = (SELECT count(*) FROM reactions WHERE postId = ?1),
          reactions = (SELECT coalesce(json_group_object(kind, n), '{}') FROM (SELECT kind, count(*) AS n FROM reactions WHERE postId = ?1 GROUP BY kind)) WHERE id = ?1`, id],
      // One taken back is no longer among those its author has seen.
      ["UPDATE posts SET seenReactions = min(seenReactions, reactionTotal) WHERE id = ?", id],
    ]);
    return json(200, await standing(posts, id));
  }

  if (action === "report") {
    if (!isReportReason(body.reason)) return failure(400, "Say what's wrong with it.");
    const note = typeof body.note === "string" ? body.note.trim().slice(0, MAX_NOTE) : "";
    const visitor = await reportKey(id, request, env);
    const again = await posts.db.first("SELECT 1 AS again FROM reports WHERE postId = ? AND visitor = ? AND closedAt IS NULL", id, visitor);
    // Keep a moderator's decision for this version. Repeating a closed report used to erase
    // the very timestamp that prevents an unchanged build being taken off the site again.
    const [changed] = await posts.db.batch([
      [`INSERT INTO reports (postId, visitor, reason, note, at) VALUES (?, ?, ?, ?, ?)
        ON CONFLICT (postId, visitor) DO UPDATE SET reason = excluded.reason, note = excluded.note, at = excluded.at, closedAt = NULL
        WHERE reports.closedAt IS NULL OR reports.closedAt < (SELECT updatedAt FROM posts WHERE id = excluded.postId)`,
        id, visitor, body.reason, note || null, Date.now()],
      ["UPDATE posts SET reports = (SELECT count(*) FROM reports WHERE postId = ?1 AND closedAt IS NULL) WHERE id = ?1", id],
    ]);
    if (!changed) return json(200, {reported: true});
    const post = (await posts.post(id))!;
    const {reportLimit} = await posts.settings();
    // Enough readers say so: it leaves the lists and search engines until a moderator has looked. Its link still works.
    // Not once a moderator found nothing wrong with it as it is, or whoever dislikes it could take it down for ever.
    const delisted = reportLimit > 0 && post.reports >= reportLimit && post.status === "live"
      && !await posts.db.first("SELECT 1 AS cleared FROM reports WHERE postId = ? AND closedAt >= ?", id, post.updatedAt);
    if (delisted) {
      await posts.db.run("UPDATE posts SET status = 'waiting' WHERE id = ? AND status = 'live' AND reports >= ?", id, reportLimit);
      forgetPages(env, later, post);
    }
    if (!again) tellReport(env, later, posts, post, REPORT_REASONS.find(({id}) => id === body.reason)!.label, note, delisted);
    return json(200, {reported: true});
  }
  return failure(404, "There's nothing here.");
}

function tellReport(env: BuildPostsOn, later: Later, posts: Posts, post: Post, reason: string, note: string, delisted: boolean): void {
  tellMaintainers(env, later, `"${post.title}" was reported: ${reason}${note ? ` ("${note}")` : ""}${delisted ? ". It's off the site until you've looked." : ""}\n${posts.url(post)}\nModerate: ${moderationUrl(env)}`);
}

async function standing(posts: Posts, id: string): Promise<{reactions: ReactionCounts; opened: number}> {
  const row = await posts.db.first<{reactions: string; opened: number}>("SELECT reactions, opened FROM posts WHERE id = ?", id);
  return {reactions: JSON.parse(row?.reactions ?? "{}") as ReactionCounts, opened: row?.opened ?? 0};
}
