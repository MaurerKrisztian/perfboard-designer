import {type ModeratedAuthor, type ModerationCounts, type ModerationList, MODERATION_LISTS} from "../editor";
import type {SqlValue, Statement} from "./database";
import {Author, Posts} from "./posts";

// What moderating builds (moderation.ts) and moderating comments (comment-moderation.ts) share: what each list holds,
// the authors as a moderator sees them, and the log.

export const LISTS: Record<ModerationList, string> = {
  // Waiting, or on the site and not looked at since it was changed. What a blocked author left waits for nobody.
  queue: "p.hidden = 0 AND (p.status = 'waiting' OR (p.status IN ('live', 'unlisted') AND p.updatedAt > coalesce(p.reviewedAt, 0)))",
  reported: "p.reports > 0",
  live: "p.status = 'live'",
  unlisted: "p.status = 'unlisted'",
  removed: "p.status = 'removed'",
  all: "1 = 1",
};

// What's to look at of the comments `c` by the authors `a`: those waiting, or that a reader reported. What a blocked
// author left waits for nobody.
export const COMMENTS_TO_LOOK_AT = "a.blocked = 0 AND a.banned = 0 AND (c.status = 'waiting' OR c.reports > 0)";

// Emails by account, from the users list.
export type EmailsOf = (subs: string[]) => Promise<Record<string, string>>;

export const marks = (values: unknown[]) => values.map(() => "?").join(", ");

// How many each list holds. `exclude`: a moderator, who doesn't see their own.
export async function countsOf(posts: Posts, exclude?: string): Promise<ModerationCounts> {
  const sums: Record<keyof Omit<ModerationCounts, "comments">, string> = {
    ...Object.fromEntries(MODERATION_LISTS.map(name => [name, `CASE WHEN ${LISTS[name]} THEN 1 ELSE 0 END`])) as Record<ModerationList, string>,
    waiting: "CASE WHEN p.hidden = 0 AND p.status = 'waiting' THEN 1 ELSE 0 END", views: "p.views", reactions: "p.reactionTotal", opened: "p.opened",
  };
  const names = Object.keys(sums) as (keyof typeof sums)[];
  const where = exclude ? " WHERE p.authorId NOT IN (SELECT id FROM authors WHERE sub = ?)" : "";
  const [row, comments] = await Promise.all([
    posts.db.first<Record<keyof typeof sums, number | null>>(
      `SELECT ${names.map(name => `sum(${sums[name]}) AS "${name}"`).join(", ")} FROM posts p${where}`, ...exclude ? [exclude] : []),
    posts.db.first<{n: number}>(`SELECT count(*) AS n FROM comments c JOIN authors a ON a.id = c.authorId WHERE ${COMMENTS_TO_LOOK_AT}${exclude ? " AND a.sub <> ?" : ""}`,
      ...exclude ? [exclude] : []),
  ]);
  return {...Object.fromEntries(names.map(name => [name, row?.[name] ?? 0])) as Omit<ModerationCounts, "comments">, comments: comments?.n ?? 0};
}

type AuthorSums = Author & {posts: number; live: number | null; removed: number | null; comments: number};

export async function moderatedAuthors(posts: Posts, where: string, values: SqlValue[], limit: number, offset: number, emailsOf?: EmailsOf): Promise<ModeratedAuthor[]> {
  const rows = await posts.db.all<AuthorSums>(
    `SELECT a.id, a.sub, a.name, a.handle, a.trusted, a.blocked, a.banned, a.createdAt, count(p.id) AS posts,
        sum(CASE WHEN p.status = 'live' THEN 1 ELSE 0 END) AS live, sum(CASE WHEN p.status = 'removed' THEN 1 ELSE 0 END) AS removed,
        (SELECT count(*) FROM comments c WHERE c.authorId = a.id) AS comments
      FROM authors a LEFT JOIN posts p ON p.authorId = a.id WHERE ${where} GROUP BY a.id ORDER BY a.createdAt DESC LIMIT ? OFFSET ?`, ...values, limit, offset);
  const emails = await emailsOf?.(rows.map(row => row.sub));
  return rows.map(row => ({
    id: row.id, ...(emails ? {sub: row.sub, email: emails[row.sub]} : {}), name: row.name, url: posts.authorUrl(row.handle),
    trusted: !!row.trusted, blocked: !!row.blocked, banned: !!row.banned, createdAt: row.createdAt, live: row.live ?? 0, removed: row.removed ?? 0, posts: row.posts, comments: row.comments,
  }));
}

// Of a build, a comment or an author, whose entries go with their account (publish.ts, deleteAuthor()).
export const logEntry = (who: string, action: string, about?: {authorId: string; id?: string; title?: string}, detail?: string): Statement =>
  ["INSERT INTO moderationLog (at, who, action, postId, authorId, title, detail) VALUES (?, ?, ?, ?, ?, ?, ?)",
    Date.now(), who, action, about?.id ?? null, about?.authorId ?? null, about?.title ?? null, detail ?? null];
