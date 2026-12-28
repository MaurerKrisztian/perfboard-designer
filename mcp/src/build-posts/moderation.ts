import {
  type BuildSettings, isReportReason, type ModeratedAuthor, type ModeratedPost, type ModeratedPosts, type ModerationChange, type ModerationCounts, type ModerationList,
  MODERATION_LISTS, type ModerationLogEntry, type ModerationResult, type ModerationUndo, POST_ID, POST_STATUSES, type PostReport, type PostStatus,
} from "../editor";
import {failure, json, readBody} from "../accounts/replies";
import type {SqlValue, Statement} from "./database";
import {BuildPostsOn, Later, storageLimit} from "./env";
import {contentType, getFile, isFileName, storedBytes} from "./files";
import {forgetPages} from "./page-cache";
import {Author, boardPictureName, Post, Posts} from "./posts";
import {deletePosts, setAuthorHidden} from "./publish";

// The account routes check the current grant on each request. Moderators only get the list, build
// pictures and individual or bulk content decisions. All account and settings operations require admins.
//   GET    /admin/builds?list=&q=&offset=     a list of builds (ModerationList), with how many each list holds
//   POST   /admin/builds                      a ModerationChange: approve, take down, feature... one or many
//   POST   /admin/builds/undo                 takes one back: the ModerationUndo it was answered with
//   DELETE /admin/builds/<id>                 for good
//   GET    /admin/builds/<id>/files/<name>    a picture of a build, also of one that's taken down
//   GET    /admin/build-authors?q=            everyone who has published
//   POST   /admin/build-authors/<id>          {trusted?, blocked?}
//   GET    /admin/build-settings              with whether a webhook is told of new ones and the storage used; PUT the settings
//   GET    /admin/build-log                   what moderators did, the latest first

export const isModerationPath = (pathname: string) => /^\/admin\/build(s|-authors|-settings|-log)(\/|$)/.test(pathname);

const PAGE = 20;
// D1 takes a hundred values in one question, and a few go with the ids.
const MOST_AT_ONCE = 50;
const MAX_NOTE = 500;

const LISTS: Record<ModerationList, string> = {
  // Waiting, or on the site and not looked at since it was changed. What a blocked author left waits for nobody.
  queue: "p.hidden = 0 AND (p.status = 'waiting' OR (p.status IN ('live', 'unlisted') AND p.updatedAt > coalesce(p.reviewedAt, 0)))",
  reported: "p.reports > 0",
  live: "p.status = 'live'",
  unlisted: "p.status = 'unlisted'",
  removed: "p.status = 'removed'",
  all: "1 = 1",
};

// Emails by account, from the users list.
export type EmailsOf = (subs: string[]) => Promise<Record<string, string>>;

type Access = {admin: true; emailsOf: EmailsOf} | {admin: false; sub: string};

export async function handleModeration(request: Request, env: BuildPostsOn, who: string, access: Access, later: Later): Promise<Response> {
  const {pathname, searchParams} = new URL(request.url);
  const {method} = request;
  const forbidden = () => failure(403, "This action requires an admin.");
  if (!access.admin) {
    const list = pathname === "/admin/builds" && (method === "GET" || method === "POST");
    const picture = method === "GET" && /^\/admin\/builds\/[^/]+\/files\/[^/]+$/.test(pathname);
    if (!list && !picture) return forbidden();
  }
  const emailsOf = access.admin ? access.emailsOf : undefined;
  const exclude = access.admin ? undefined : access.sub;
  const posts = new Posts(env);
  const [, , route, id, files, name] = pathname.split("/");
  const query = (searchParams.get("q") ?? "").trim().slice(0, 100);
  const offset = Math.max(0, Math.floor(Number(searchParams.get("offset")) || 0));

  if (route === "builds" && !id) {
    if (method === "GET") {
      const list = MODERATION_LISTS.find(entry => entry === searchParams.get("list")) ?? "queue";
      return json(200, await moderated(posts, list, query, offset, emailsOf, exclude));
    }
    if (method === "POST") {
      const body = await readBody(request, 20_000);
      if (body instanceof Response) return body;
      const change = readChange(body);
      if (!change) return failure(400, "Send {ids, status?, note?, featured?, closeReports?, trust?}.");
      if (!access.admin) {
        if (change.trust !== undefined) return forbidden();
        const own = await posts.db.first(`SELECT 1 FROM posts p JOIN authors a ON p.authorId = a.id
          WHERE a.sub = ? AND p.id IN (${marks(change.ids)})`, access.sub, ...change.ids);
        if (own) return failure(403, "Another moderator must review your own builds.");
      }
      return json(200, await apply(env, posts, change, who, emailsOf, later, exclude));
    }
  }
  if (access.admin && route === "builds" && id === "undo" && method === "POST") {
    const body = await readBody(request, 50_000);
    if (body instanceof Response) return body;
    const undo = readUndo(body);
    if (!undo) return failure(400, "Send what the change was answered with, {at, posts}.");
    return json(200, {posts: await takeBack(env, posts, undo, who, access.emailsOf, later), counts: await countsOf(posts)});
  }
  if (route === "builds" && id && POST_ID.test(id)) {
    if (!files && method === "DELETE") {
      const post = await posts.post(id);
      if (!post) return failure(404, "There's no such build.");
      await deletePosts(env, posts, [post], later);
      await posts.db.batch([logEntry(who, "Deleted for good", post)]);
      return json(200, {deleted: true});
    }
    if (files === "files" && name && isFileName(name) && method === "GET") {
      const file = await getFile(env, id, name);
      return file ? new Response(file.body, {headers: {"Content-Type": contentType(name), "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"}}) : failure(404, "There's no such file.");
    }
  }
  if (!access.admin) return forbidden();
  if (route === "build-authors") {
    const {emailsOf} = access;
    if (!id && method === "GET") return json(200, {authors: await authors(posts, query, offset, emailsOf)});
    if (id && method === "POST") {
      const body = await readBody(request, 1000);
      return body instanceof Response ? body : changeAuthor(env, posts, id, body, who, emailsOf, later);
    }
  }
  if (route === "build-settings") {
    if (method === "GET") {
      const [settings, used] = await Promise.all([posts.settings(), storedBytes(env)]);
      return json(200, {settings, webhook: !!env.BUILDS_WEBHOOK_URL?.trim(), storage: {used, limit: storageLimit(env)}});
    }
    if (method === "PUT") {
      const body = await readBody(request, 1000);
      if (body instanceof Response) return body;
      const settings: BuildSettings = {
        open: body.open !== false, approval: body.approval === "flagged" ? "flagged" : "all",
        reportLimit: Math.min(100, Math.max(0, Math.floor(Number(body.reportLimit) || 0))),
      };
      await posts.saveSettings(settings);
      const approval = settings.approval === "all" ? "every build waits" : "only suspicious builds wait";
      await posts.db.batch([logEntry(who, "Settings changed", undefined, `publishing ${settings.open ? "open" : "paused"}, ${approval}, off the site at ${settings.reportLimit || "no number of"} reports`)]);
      return json(200, {settings});
    }
  }
  if (route === "build-log" && method === "GET") {
    const entries = await posts.db.all<ModerationLogEntry>("SELECT at, who, action, postId, title, detail FROM moderationLog ORDER BY at DESC LIMIT 100 OFFSET ?", offset);
    return json(200, {entries});
  }
  return failure(404, "There's nothing here.");
}

// ---- Lists

async function moderated(posts: Posts, list: ModerationList, query: string, offset: number, emailsOf?: EmailsOf, exclude?: string): Promise<ModeratedPosts> {
  const where = [LISTS[list]];
  const values: SqlValue[] = [];
  if (exclude) {
    where.push("a.sub <> ?");
    values.push(exclude);
  }
  for (const word of query.split(/\s+/).filter(Boolean).slice(0, 6)) {
    where.push("(p.id || ' ' || p.title || ' ' || p.summary || ' ' || a.name) LIKE ? ESCAPE '\\'");
    values.push(`%${word.replace(/[\\%_]/g, "\\$&")}%`);
  }
  const condition = where.map(part => `(${part})`).join(" AND ");
  // The queue is worked through, those that wait first and the oldest of them before the rest; the others are looked back over.
  const order = list === "queue" ? "p.status = 'waiting' DESC, p.updatedAt" : list === "reported" ? "p.reports DESC, p.updatedAt DESC" : "p.createdAt DESC";
  const [found, total, counts, settings] = await Promise.all([
    posts.posts(condition, values, order, PAGE, offset),
    posts.db.first<{n: number}>(`SELECT count(*) AS n FROM posts p JOIN authors a ON a.id = p.authorId WHERE ${condition}`, ...values),
    countsOf(posts, exclude), posts.settings(),
  ]);
  return {posts: await withDetails(posts, found, emailsOf), total: total?.n ?? 0, counts, settings};
}

async function countsOf(posts: Posts, exclude?: string): Promise<ModerationCounts> {
  const sums: Record<keyof ModerationCounts, string> = {
    ...Object.fromEntries(MODERATION_LISTS.map(name => [name, `CASE WHEN ${LISTS[name]} THEN 1 ELSE 0 END`])) as Record<ModerationList, string>,
    waiting: "CASE WHEN p.hidden = 0 AND p.status = 'waiting' THEN 1 ELSE 0 END", views: "p.views", reactions: "p.reactionTotal", opened: "p.opened",
  };
  const names = Object.keys(sums) as (keyof ModerationCounts)[];
  const where = exclude ? " WHERE p.authorId NOT IN (SELECT id FROM authors WHERE sub = ?)" : "";
  const row = await posts.db.first<Record<keyof ModerationCounts, number | null>>(
    `SELECT ${names.map(name => `sum(${sums[name]}) AS "${name}"`).join(", ")} FROM posts p${where}`, ...exclude ? [exclude] : []);
  return Object.fromEntries(names.map(name => [name, row?.[name] ?? 0])) as unknown as ModerationCounts;
}

const marks = (values: unknown[]) => values.map(() => "?").join(", ");

// Posts as a moderator sees them: with their reports and all that's known of their authors.
async function withDetails(posts: Posts, found: Post[], emailsOf?: EmailsOf): Promise<ModeratedPost[]> {
  if (!found.length) return [];
  const ids = found.map(post => post.id), authorIds = [...new Set(found.map(post => post.authorId))];
  const [reports, people] = await Promise.all([
    posts.db.all<PostReport & {postId: string}>(`SELECT postId, reason, note, at FROM reports WHERE closedAt IS NULL AND postId IN (${marks(ids)}) ORDER BY at DESC`, ...ids),
    moderatedAuthors(posts, `a.id IN (${marks(authorIds)})`, authorIds, authorIds.length, 0, emailsOf),
  ]);
  return found.map(post => {
    const board = boardPictureName(post.files);
    return {
      id: post.id, url: posts.url(post), title: post.title, summary: post.summary, story: post.story, tags: post.tags, built: post.built,
      photos: post.photos.map(photo => ({...photo, url: posts.fileUrl(post.id, photo.name), smallUrl: posts.fileUrl(post.id, photo.small)})),
      ...(board ? {board: posts.fileUrl(post.id, board)} : {}), ...(post.files.preview ? {preview: posts.fileUrl(post.id, post.files.preview)} : {}),
      boardText: post.details.board, parts: post.parts, wires: post.wires, status: post.status, ...(post.note ? {note: post.note} : {}), flags: post.flags,
      changed: post.reviewedAt !== null && post.updatedAt > post.reviewedAt, featured: post.featuredAt !== null, createdAt: post.createdAt, updatedAt: post.updatedAt,
      ...(post.publishedAt ? {publishedAt: post.publishedAt} : {}), ...(post.reviewedAt ? {reviewedAt: post.reviewedAt} : {}),
      reports: reports.filter(report => report.postId === post.id && isReportReason(report.reason)).map(({reason, note, at}) => ({reason, ...(note ? {note} : {}), at})),
      reactions: post.reactions, views: post.views, opened: post.opened, author: people.find(author => author.id === post.authorId)!,
    };
  });
}

type AuthorSums = Author & {posts: number; live: number | null; removed: number | null};

async function moderatedAuthors(posts: Posts, where: string, values: SqlValue[], limit: number, offset: number, emailsOf?: EmailsOf): Promise<ModeratedAuthor[]> {
  const rows = await posts.db.all<AuthorSums>(
    `SELECT a.id, a.sub, a.name, a.handle, a.trusted, a.blocked, a.banned, a.createdAt, count(p.id) AS posts,
        sum(CASE WHEN p.status = 'live' THEN 1 ELSE 0 END) AS live, sum(CASE WHEN p.status = 'removed' THEN 1 ELSE 0 END) AS removed
      FROM authors a LEFT JOIN posts p ON p.authorId = a.id WHERE ${where} GROUP BY a.id ORDER BY a.createdAt DESC LIMIT ? OFFSET ?`, ...values, limit, offset);
  const emails = await emailsOf?.(rows.map(row => row.sub));
  return rows.map(row => ({
    id: row.id, ...(emails ? {sub: row.sub, email: emails[row.sub]} : {}), name: row.name, url: posts.authorUrl(row.handle),
    trusted: !!row.trusted, blocked: !!row.blocked, banned: !!row.banned, createdAt: row.createdAt, live: row.live ?? 0, removed: row.removed ?? 0, posts: row.posts,
  }));
}

const authors = (posts: Posts, query: string, offset: number, emailsOf: EmailsOf) =>
  moderatedAuthors(posts, "a.name LIKE ? ESCAPE '\\'", [`%${query.replace(/[\\%_]/g, "\\$&")}%`], 50, offset, emailsOf);

// ---- Changes

function readChange(body: Record<string, unknown>): ModerationChange | undefined {
  const {ids, status, note, featured, closeReports, trust} = body;
  if (!Array.isArray(ids) || !ids.length || ids.length > MOST_AT_ONCE || !ids.every(id => typeof id === "string" && POST_ID.test(id))) return undefined;
  if (status !== undefined && !POST_STATUSES.includes(status as PostStatus)) return undefined;
  return {
    ids: [...new Set(ids as string[])], ...(status ? {status: status as PostStatus} : {}),
    ...(typeof note === "string" && note.trim() ? {note: note.trim().slice(0, MAX_NOTE)} : {}),
    ...(typeof featured === "boolean" ? {featured} : {}), ...(closeReports === true ? {closeReports} : {}), ...(typeof trust === "boolean" ? {trust} : {}),
  };
}

// Of a build or an author, whose entries go with their account (publish.ts, deleteAuthor()).
const logEntry = (who: string, action: string, about?: {authorId: string; id?: string; title?: string}, detail?: string): Statement =>
  ["INSERT INTO moderationLog (at, who, action, postId, authorId, title, detail) VALUES (?, ?, ?, ?, ?, ?, ?)",
    Date.now(), who, action, about?.id ?? null, about?.authorId ?? null, about?.title ?? null, detail ?? null];

const STATUS_ACTIONS: Record<PostStatus, string> = {live: "Approved", waiting: "Put back in the queue", unlisted: "Kept to its link", removed: "Taken down"};

async function apply(env: BuildPostsOn, posts: Posts, change: ModerationChange, who: string, emailsOf: EmailsOf | undefined, later: Later, exclude?: string): Promise<ModerationResult> {
  const {ids, status, note, featured, closeReports, trust} = change;
  const before = await posts.posts(`p.id IN (${marks(ids)})`, ids, "p.createdAt", ids.length);
  const now = Date.now();
  const undo: ModerationUndo = {at: now, posts: []};
  if (!before.length) return {posts: [], counts: await countsOf(posts, exclude)};
  const trusted = trust === undefined ? undefined : new Set((await posts.db.all<{id: string}>(
    `SELECT id FROM authors WHERE trusted = 1 AND id IN (${marks(before)})`, ...before.map(post => post.authorId))).map(author => author.id));
  const statements: Statement[] = [];
  for (const post of before) {
    undo.posts.push({
      id: post.id, status: post.status, note: post.note, publishedAt: post.publishedAt, reviewedAt: post.reviewedAt, featuredAt: post.featuredAt,
      ...(trusted ? {trusted: trusted.has(post.authorId)} : {}),
    });
    if (status) {
      // Remember a manual hold so an edit can't publish it automatically.
      statements.push([
        `UPDATE posts SET status = ?, note = ?, reviewedAt = ?, publishedAt = CASE WHEN ? = 'live' THEN coalesce(publishedAt, ?) ELSE publishedAt END,
          featuredAt = CASE WHEN ? = 'live' THEN featuredAt END WHERE id = ?`,
        status, status === "removed" ? note ?? null : null, Math.max(now, post.updatedAt), status, now, status, post.id,
      ]);
      statements.push(logEntry(who, STATUS_ACTIONS[status], post, note));
    }
    // Approving or taking down answers its reports as well.
    if (closeReports || (status && status !== "waiting")) {
      statements.push(["UPDATE reports SET closedAt = ? WHERE postId = ? AND closedAt IS NULL", now, post.id], ["UPDATE posts SET reports = 0 WHERE id = ?", post.id]);
      if (closeReports && !status) statements.push(logEntry(who, "Reports closed", post));
    }
    if (featured !== undefined) {
      statements.push(["UPDATE posts SET featuredAt = ? WHERE id = ?", featured ? now : null, post.id], logEntry(who, featured ? "Featured" : "No longer featured", post));
    }
    if (trust !== undefined) {
      statements.push(["UPDATE authors SET trusted = ? WHERE id = ?", Number(trust), post.authorId], logEntry(who, trust ? "Author trusted" : "Author no longer trusted", post, post.authorName));
    }
  }
  if (statements.length) await posts.db.batch(statements);
  forgetPages(env, later, ...before);
  const [after, counts] = await Promise.all([posts.posts(`p.id IN (${marks(ids)})`, ids, "p.createdAt", ids.length), countsOf(posts, exclude)]);
  return {posts: await withDetails(posts, after, emailsOf), counts, ...(exclude ? {} : {undo})};
}

const isTime = (value: unknown): value is number | null => value === null || (typeof value === "number" && Number.isFinite(value));

function readUndo({at, posts}: Record<string, unknown>): ModerationUndo | undefined {
  if (typeof at !== "number" || !Number.isFinite(at) || !Array.isArray(posts) || !posts.length || posts.length > MOST_AT_ONCE) return undefined;
  const fits = (posts as ModerationUndo["posts"]).every(post => typeof post === "object" && post !== null && typeof post.id === "string" && POST_ID.test(post.id)
    && POST_STATUSES.includes(post.status) && (post.note === null || typeof post.note === "string") && isTime(post.publishedAt) && isTime(post.reviewedAt) && isTime(post.featuredAt)
    && (post.trusted === undefined || typeof post.trusted === "boolean"));
  return fits ? {at, posts: posts as ModerationUndo["posts"]} : undefined;
}

// Builds put back as they were before a change, their reports open again.
async function takeBack(env: BuildPostsOn, posts: Posts, undo: ModerationUndo, who: string, emailsOf: EmailsOf, later: Later): Promise<ModeratedPost[]> {
  const ids = undo.posts.map(post => post.id);
  const now = await posts.posts(`p.id IN (${marks(ids)})`, ids, "p.createdAt", ids.length);
  if (!now.length) return [];
  await posts.db.batch(now.flatMap((post): Statement[] => {
    const was = undo.posts.find(entry => entry.id === post.id)!;
    return [
      ["UPDATE posts SET status = ?, note = ?, publishedAt = ?, reviewedAt = ?, featuredAt = ? WHERE id = ?",
        was.status, was.note?.slice(0, MAX_NOTE) ?? null, was.publishedAt, was.reviewedAt, was.featuredAt, post.id],
      ["UPDATE reports SET closedAt = NULL WHERE postId = ? AND closedAt = ?", post.id, undo.at],
      ["UPDATE posts SET reports = (SELECT count(*) FROM reports WHERE postId = ?1 AND closedAt IS NULL) WHERE id = ?1", post.id],
      ...(was.trusted === undefined ? [] : [["UPDATE authors SET trusted = ? WHERE id = ?", Number(was.trusted), post.authorId] as Statement]),
      logEntry(who, "Taken back", post),
    ];
  }));
  forgetPages(env, later, ...now);
  return withDetails(posts, await posts.posts(`p.id IN (${marks(ids)})`, ids, "p.createdAt", ids.length), emailsOf);
}

async function changeAuthor(env: BuildPostsOn, posts: Posts, id: string, body: Record<string, unknown>, who: string, emailsOf: EmailsOf, later: Later): Promise<Response> {
  const author = await posts.db.first<Author>("SELECT id, sub, name, handle, trusted, blocked, banned, createdAt FROM authors WHERE id = ?", id);
  if (!author) return failure(404, "There's no such author.");
  if (typeof body.trusted === "boolean") {
    await posts.db.batch([
      ["UPDATE authors SET trusted = ? WHERE id = ?", Number(body.trusted), id],
      logEntry(who, body.trusted ? "Author trusted" : "Author no longer trusted", {authorId: id}, author.name),
    ]);
  }
  if (typeof body.blocked === "boolean") {
    await setAuthorHidden(env, posts, author, {blocked: body.blocked}, later);
    await posts.db.batch([logEntry(who, body.blocked ? "Author blocked" : "Author let back in", {authorId: id}, author.name)]);
  }
  return json(200, {author: (await moderatedAuthors(posts, "a.id = ?", [id], 1, 0, emailsOf))[0]});
}
