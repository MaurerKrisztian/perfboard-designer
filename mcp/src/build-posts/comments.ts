import {COMMENT_LIMITS, type CommentStatus} from "../editor";
import type {BuildPostsOn} from "./env";
import {deleteFiles} from "./files";
import type {Statement} from "./database";
import {IS_MODERATOR, Posts} from "./posts";

// Comments as the database holds them (tables: database.ts), and the questions the site and the authors' routes ask about
// them. Each is by an account's row in `authors`, which whoever comments gets as whoever publishes does.

// A comment as its build's page shows it.
export interface PageComment {
  id: string;
  text: string;
  revision: number;
  pin: string | null;
  replyTo: string | null;
  made: number;
  fixedIn: number | null;
  archived: number;
  images: string[];
  status: CommentStatus;
  createdAt: number;
  authorName: string;
  authorHandle: string;
  authorModerator: boolean;
  // Whether to link the writer’s public profile.
  published: boolean;
  // By the build's own author.
  builder: boolean;
  // By whoever is looking.
  own: boolean;
}

export interface PostComments {
  // The latest of them, the oldest first.
  comments: PageComment[];
  // How many everyone can see in all.
  total: number;
}

const SEEN = "c.status = 'live' AND a.blocked = 0 AND a.banned = 0";
const FROM = "FROM comments c JOIN authors a ON a.id = c.authorId";

// A build's comments as everyone sees them; with `viewer`, an author's id, also those only they do.
export async function commentsOn(posts: Posts, post: {id: string; authorId: string}, viewer = ""): Promise<PostComments> {
  type Row = {images: string} & Omit<PageComment, "images" | "authorModerator" | "published" | "builder" | "own"> & Record<"authorModerator" | "published" | "builder" | "own", number>;
  const [rows, count] = await Promise.all([
    posts.db.all<Row>(
      `SELECT c.id, c.text, c.images, c.pin, c.replyTo, c.made, c.revision, c.fixedIn,
          EXISTS (SELECT 1 FROM boardRevisions r WHERE r.postId = c.postId AND r.revision = c.revision) AS archived, c.status, c.createdAt, a.name AS authorName, a.handle AS authorHandle, ${IS_MODERATOR} AS authorModerator,
          c.status = 'live' AND a.blocked = 0 AND a.banned = 0 AS published, a.id = ? AS builder, a.id = ? AS own
        ${FROM} WHERE c.postId = ? AND ((${SEEN}) OR a.id = ?) ORDER BY c.createdAt DESC, c.rowid DESC LIMIT ?`,
      post.authorId, viewer, post.id, viewer, COMMENT_LIMITS.shown),
    posts.db.first<{n: number}>(`SELECT count(*) AS n ${FROM} WHERE c.postId = ? AND ${SEEN}`, post.id),
  ]);
  const comments = rows.reverse().map(row => ({...row, images: JSON.parse(row.images) as string[], authorModerator: !!row.authorModerator, published: !!row.published, builder: !!row.builder, own: !!row.own}));
  return {comments, total: count?.n ?? 0};
}

// Other people's comments on each of an author's builds, and how many came since the author last looked.
export async function commentCounts(posts: Posts, authorId: string): Promise<Map<string, {comments: number; newComments: number}>> {
  const rows = await posts.db.all<{postId: string; comments: number; newComments: number}>(
    `SELECT c.postId, count(*) AS comments, sum(c.publishedAt > (SELECT seenCommentsAt FROM authors WHERE id = ?1)) AS newComments
      ${FROM} WHERE c.postId IN (SELECT id FROM posts WHERE authorId = ?1) AND c.authorId != ?1 AND ${SEEN} GROUP BY c.postId`, authorId);
  return new Map(rows.map(({postId, comments, newComments}) => [postId, {comments, newComments}]));
}

// Comments and what readers said of them, gone for good.
export async function deleteComments(env: BuildPostsOn, posts: Posts, field: "id" | "authorId", value: string, extra: Statement[] = []) {
  const files = await posts.db.all<{postId: string; images: string}>(
    `SELECT postId, images FROM comments WHERE ${field} = ? AND images != '[]'`, value);
  await posts.db.batch([
    [`DELETE FROM commentReports WHERE commentId IN (SELECT id FROM comments WHERE ${field} = ?)`, value],
    [`DELETE FROM comments WHERE ${field} = ?`, value],
    ...extra,
  ]);
  for (const {postId, images} of files) await deleteFiles(env, postId, JSON.parse(images) as string[]);
}
