import {COMMENT_LIMITS, isReaction, isReportReason, POST_ID, REPORT_REASONS} from "../editor";
import {failure, json, readBody} from "../accounts/replies";
import {compare} from "./compare";
import {handleLibrary} from "./library";
import {handleComments} from "./comment-requests";
import {BuildPostsOn, buildsUrl, Later, WhoIsHere} from "./env";
import {forgetPages} from "./page-cache";
import {Post, Posts} from "./posts";
import {react, standing} from "./reactions";
import {networkOf, reportKey} from "./visitors";
import {moderationUrl, tellMaintainers} from "./webhook";

// What readers do on a post's page, over HTTP, without signing in but to react and comment. Each a POST of JSON
// from the site's own pages:
//   /api/seen        {post}                  someone opened the page
//   /api/opened      {post}                  someone opened a copy of the board
//   /api/reactions   {post}                  how its reactions stand now, and which are theirs (BuildStanding)
//   /api/react       {post, kind, on}        one left, or taken back; answers the same
//   /api/report      {post, reason, note}    something's wrong with it
//   /api/comment...  {post, ...}             the comments under it (comment-requests.ts)

const MAX_NOTE = 500;
// Room for a comment that's too long, to say so, in letters of three bytes.
const MAX_BODY = 20_000;

export async function handleReader(request: Request, env: BuildPostsOn, action: string, later: Later, whoIsHere: WhoIsHere): Promise<Response> {
  if (request.method !== "POST") return failure(405, "POST JSON here.");
  // Only the site's own pages: another site's can't send JSON here without asking first, which is never answered.
  if (request.headers.get("Origin") !== new URL(buildsUrl(env)).origin || !request.headers.get("Content-Type")?.startsWith("application/json")) {
    return failure(403, "Only the site's own pages can do this.");
  }
  if (env.BUILDS_LIMITER && !(await env.BUILDS_LIMITER.limit({key: `${action} ${networkOf(request)}`})).success) return failure(429, "That's a lot at once. Try again in a minute.");
  // Only signed-in commenters can send a larger JSON body with base64 pictures.
  if (action === "comment") {
    const sub = await whoIsHere();
    if (!sub) return failure(401, "Sign in to comment. Your draft stays here.");
    whoIsHere = async () => sub;
  }
  const imageBytes = action === "comment" ? COMMENT_LIMITS.images * Math.ceil(COMMENT_LIMITS.imageBytes / 3) * 4 : 0;
  const body = await readBody(request, MAX_BODY + imageBytes);
  if (body instanceof Response) return body;
  const posts = new Posts(env);
  if (["library", "follow", "bookmark", "mark-read"].includes(action)) return handleLibrary(posts, await whoIsHere(), action, body);
  const id = typeof body.post === "string" && POST_ID.test(body.post) ? body.post : undefined;
  const seen = id ? await posts.whereabouts(id) : undefined;
  if (!id || !seen || seen.status === "removed" || seen.hidden) return failure(404, "There's no such build.");

  if (action === "compare") return compare(env, posts, id, body.from, body.to);
  if (action === "comments" || action.startsWith("comment-") || action === "comment") {
    return handleComments(request, env, posts, (await posts.post(id))!, action, body, whoIsHere, later);
  }

  if (action === "seen" || action === "opened") {
    await posts.db.run(`UPDATE posts SET ${action === "seen" ? "views = views + 1" : "opened = opened + 1"} WHERE id = ?`, id);
    return json(200, {});
  }

  if (action === "reactions") return json(200, await standing(posts, id, await whoIsHere()));

  if (action === "react") {
    if (!isReaction(body.kind)) return failure(400, "That isn't one of the reactions.");
    const sub = await whoIsHere();
    if (!sub) return failure(401, "Sign in to react to a build.");
    await react(posts, id, sub, body.kind, body.on !== false);
    return json(200, await standing(posts, id, sub));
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
