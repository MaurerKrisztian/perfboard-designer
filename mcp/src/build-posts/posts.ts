import {
  type BoardRevision, type BuildStage, type BuildSettings, DEFAULT_BUILD_SETTINGS, type PostFlag, type PostPhoto, type PostStatus, postPath,
} from "../editor";
import type {BoardType, PostCard, PostFiles} from "./site/cards";
export type {BoardType, PostCard, PostFiles} from "./site/cards";
import type {BoardDetails} from "./board-details";
import {PostsDatabase, SqlValue, Statement} from "./database";
import {BuildPostsOn, buildsUrl} from "./env";

// Build posts as the database holds them, and the questions the site, the authors' and the moderators' routes
// ask about them (tables: database.ts).

export interface Author {
  id: string;
  sub: string;
  name: string;
  handle: string;
  trusted: number;
  blocked: number;
  banned: number;
  createdAt: number;
}

export interface Post extends PostCard {
  remixOf: string | null;
  revision: number;
  revisionAt: number | null;
  revisionNote: string;
  hidden: boolean;
  authorId: string;
  boardHash: string;
  projectId: string | null;
  note: string | null;
  flags: PostFlag[];
  reports: number;
  seenReactions: number;
  views: number;
  story: string;
  details: BoardDetails;
}

// Whether the author `a` looks after the site's builds.
export const IS_MODERATOR = "EXISTS (SELECT 1 FROM buildModerators m WHERE m.sub = a.sub)";

const CARD_COLUMNS = `p.id, p.slug, p.status, p.title, p.summary, p.tags, p.built, p.stage, p.feedback, p.question, p.boardType,
  (SELECT count(*) FROM comments c JOIN authors maker ON maker.id = c.authorId WHERE c.postId = p.id AND c.made = 1 AND c.status = 'live' AND maker.blocked = 0 AND maker.banned = 0) AS makes,
  json_extract(p.details, '$.difficulty') AS difficulty, p.parts, p.wires, p.createdAt, p.updatedAt,
  p.publishedAt, p.reviewedAt, p.featuredAt, p.reactions, p.reactionTotal, p.opened, p.photos, p.files, a.name AS authorName, a.handle AS authorHandle,
  ${IS_MODERATOR} AS authorModerator`;
const POST_COLUMNS = `${CARD_COLUMNS}, p.remixOf, p.revision, p.revisionAt, p.revisionNote, p.hidden, p.authorId, p.boardHash, p.projectId, p.note, p.flags, p.reports, p.seenReactions, p.views, p.story, p.details`;
const FROM = "FROM posts p JOIN authors a ON a.id = p.authorId";
// What the site lists: approved, by nobody blocked.
const LISTED = "p.status = 'live' AND p.hidden = 0";

const JSON_COLUMNS = ["tags", "reactions", "photos", "files", "flags", "details"] as const;

// A row with its JSON read and its 0s and 1s as they're meant.
function fromRow<T extends PostCard>(row: Record<string, unknown>): T {
  const post: Record<string, unknown> = {...row, built: !!row.built, feedback: !!row.feedback};
  if ("hidden" in row) post.hidden = !!row.hidden;
  if ("authorModerator" in row) post.authorModerator = !!row.authorModerator;
  for (const column of JSON_COLUMNS) if (typeof row[column] === "string") post[column] = JSON.parse(row[column] as string);
  return post as unknown as T;
}

export type PostOrder = "new" | "loved" | "updated" | "unanswered";
export interface CardFilter {
  order?: PostOrder;
  stage?: BuildStage;
  feedback?: boolean;
  tag?: string;
  board?: BoardType;
  author?: string;
  source?: string;
  madeBy?: string;
  // Words, all of which its title, summary, tags or author have.
  search?: string;
}

// A LIKE pattern for a word anywhere in a text.
const anywhere = (word: string) => `%${word.replace(/[\\%_]/g, "\\$&")}%`;

function filterSql(filter: CardFilter): {where: string; values: SqlValue[]} {
  const where = [LISTED];
  const values: SqlValue[] = [];
  const add = (sql: string, ...given: SqlValue[]) => {
    where.push(sql);
    values.push(...given);
  };
  if (filter.source) add("p.remixOf = ?", filter.source);
  if (filter.madeBy) add("EXISTS (SELECT 1 FROM comments c WHERE c.postId = p.id AND c.authorId = ? AND c.status = 'live' AND c.made = 1)", filter.madeBy);
  if (filter.order === "updated") add("p.revision > 1");
  if (filter.order === "unanswered") add(`p.feedback = 1 AND NOT EXISTS (
    SELECT 1 FROM comments c JOIN authors reader ON reader.id = c.authorId WHERE c.postId = p.id AND c.authorId != p.authorId
    AND c.status = 'live' AND reader.blocked = 0 AND reader.banned = 0 AND c.revision = p.revision)`);
  if (filter.stage) add("p.stage = ?", filter.stage);
  if (filter.feedback) add("p.feedback = 1");
  if (filter.tag) add("p.id IN (SELECT postId FROM postTags WHERE tag = ?)", filter.tag);
  if (filter.board) add("p.boardType = ?", filter.board);
  if (filter.author) add("p.authorId = ?", filter.author);
  for (const word of (filter.search ?? "").split(/\s+/).filter(Boolean).slice(0, 6)) {
    add("(p.title || ' ' || p.summary || ' ' || p.tags || ' ' || a.name) LIKE ? ESCAPE '\\'", anywhere(word));
  }
  return {where: where.join(" AND "), values};
}

export class Posts {
  readonly db: PostsDatabase;

  constructor(private readonly env: BuildPostsOn) {
    this.db = new PostsDatabase(env);
  }

  // Where a post, its author or one of its files is on the site.
  url = (post: {id: string; slug: string}) => buildsUrl(this.env) + postPath(post);
  authorUrl = (handle: string) => `${buildsUrl(this.env)}/by/${handle}/`;
  fileUrl = (postId: string, name: string) => `${buildsUrl(this.env)}/media/${postId}/${name}`;

  // ---- The site

  async cards(filter: CardFilter, limit: number, offset = 0): Promise<PostCard[]> {
    const {where, values} = filterSql(filter);
    const order = filter.order === "loved" ? "p.reactionTotal DESC, p.publishedAt DESC"
      : filter.order === "updated" ? "p.revisionAt DESC" : "p.publishedAt DESC";
    const rows = await this.db.all<Record<string, unknown>>(`SELECT ${CARD_COLUMNS} ${FROM} WHERE ${where} ORDER BY ${order}, p.id LIMIT ? OFFSET ?`, ...values, limit, offset);
    return rows.map(row => fromRow<PostCard>(row));
  }

  async count(filter: CardFilter): Promise<number> {
    const {where, values} = filterSql(filter);
    return (await this.db.first<{n: number}>(`SELECT count(*) AS n ${FROM} WHERE ${where}`, ...values))?.n ?? 0;
  }

  // Stage counts respect the feedback toggle. The feedback count respects the selected stage.
  async stageCounts(filter: CardFilter) {
    const {where, values} = filterSql({...filter, stage: undefined, feedback: false});
    const rows = await this.db.all<{stage: BuildStage; feedback: number; n: number}>(
      `SELECT p.stage, p.feedback, count(*) AS n ${FROM} WHERE ${where} GROUP BY p.stage, p.feedback`, ...values);
    const counts = {all: 0, progress: 0, ready: 0, built: 0, feedback: 0};
    for (const row of rows) {
      if (row.feedback && (!filter.stage || row.stage === filter.stage)) counts.feedback += row.n;
      if (!filter.feedback || row.feedback) {
        counts.all += row.n;
        counts[row.stage] += row.n;
      }
    }
    return counts;
  }

  async featured(limit: number): Promise<PostCard[]> {
    const rows = await this.db.all<Record<string, unknown>>(
      `SELECT ${CARD_COLUMNS} ${FROM} WHERE ${LISTED} AND p.featuredAt IS NOT NULL ORDER BY p.featuredAt DESC LIMIT ?`, limit);
    return rows.map(row => fromRow<PostCard>(row));
  }

  // The tags of what's listed that at least so many builds have, the most used first.
  tags(atLeast: number, limit: number): Promise<{tag: string; posts: number}[]> {
    // Board names already have canonical lists. Their tag aliases redirect there.
    return this.db.all(`SELECT t.tag, count(*) AS posts FROM postTags t JOIN posts p ON p.id = t.postId WHERE ${LISTED}
      AND t.tag NOT IN ('perfboard', 'stripboard', 'breadboard')
      GROUP BY t.tag HAVING count(*) >= ? ORDER BY posts DESC, t.tag LIMIT ?`, atLeast, limit);
  }

  // What the listed builds are made on, the most used first.
  boards(): Promise<{board: BoardType; posts: number}[]> {
    return this.db.all(`SELECT p.boardType AS board, count(*) AS posts FROM posts p WHERE ${LISTED} GROUP BY p.boardType ORDER BY posts DESC`);
  }

  // Others a reader may like: what shares the most of its tags, then the same kind of board, then whatever's new.
  async related(post: PostCard, limit: number): Promise<PostCard[]> {
    const marks = post.tags.map(() => "?").join(", ");
    const shared = post.tags.length ? `(SELECT count(*) FROM postTags t WHERE t.postId = p.id AND t.tag IN (${marks})) DESC, ` : "";
    const rows = await this.db.all<Record<string, unknown>>(
      `SELECT ${CARD_COLUMNS} ${FROM} WHERE ${LISTED} AND p.id != ?
        ORDER BY ${shared}p.boardType = ? DESC, p.publishedAt DESC LIMIT ?`,
      post.id, ...post.tags, post.boardType, limit);
    return rows.map(row => fromRow<PostCard>(row));
  }

  // Everything listed, for the sitemap.
  async listed(limit: number): Promise<Pick<PostCard, "id" | "slug" | "title" | "updatedAt" | "photos" | "files">[]> {
    const rows = await this.db.all<Record<string, unknown>>(
      `SELECT p.id, p.slug, p.title, max(p.updatedAt, p.publishedAt) AS updatedAt, p.photos, p.files FROM posts p WHERE ${LISTED}
        ORDER BY p.publishedAt DESC LIMIT ?`, limit);
    return rows.map(row => fromRow<PostCard>(row));
  }

  // The authors of what's listed, with how many builds each has there.
  authors(atLeast: number, limit: number): Promise<{handle: string; posts: number; updatedAt: number}[]> {
    return this.db.all(`SELECT a.handle, count(*) AS posts, max(p.updatedAt) AS updatedAt ${FROM} WHERE ${LISTED}
      GROUP BY a.id HAVING count(*) >= ? ORDER BY updatedAt DESC LIMIT ?`, atLeast, limit);
  }

  // Where a post is and whether it may be seen, without the rest of it.
  whereabouts(id: string): Promise<{slug: string; status: PostStatus; hidden: number; updatedAt: number; files: string} | null> {
    return this.db.first("SELECT slug, status, hidden, updatedAt, files FROM posts WHERE id = ?", id);
  }

  async isGone(id: string): Promise<boolean> {
    return !!await this.db.first("SELECT 1 AS gone FROM gone WHERE id = ?", id);
  }

  // ---- One post, or an author's

  async post(id: string): Promise<Post | undefined> {
    const row = await this.db.first<Record<string, unknown>>(`SELECT ${POST_COLUMNS} ${FROM} WHERE p.id = ?`, id);
    return row ? fromRow<Post>(row) : undefined;
  }

  async posts(where: string, values: SqlValue[], order: string, limit: number, offset = 0): Promise<Post[]> {
    const rows = await this.db.all<Record<string, unknown>>(`SELECT ${POST_COLUMNS} ${FROM} WHERE ${where} ORDER BY ${order}, p.id LIMIT ? OFFSET ?`, ...values, limit, offset);
    return rows.map(row => fromRow<Post>(row));
  }

  author(sub: string): Promise<Author | null> {
    return this.db.first<Author>("SELECT id, sub, name, handle, trusted, blocked, banned, createdAt FROM authors WHERE sub = ?", sub);
  }

  authorByHandle(handle: string): Promise<Author | null> {
    return this.db.first<Author>("SELECT id, sub, name, handle, trusted, blocked, banned, createdAt FROM authors WHERE handle = ?", handle);
  }

  async revisions(post: Post): Promise<BoardRevision[]> {
    const current = {revision: post.revision, revisionAt: post.revisionAt ?? post.createdAt, revisionNote: post.revisionNote};
    if (post.revision === 1) return [current];
    const earlier = await this.db.all<BoardRevision>(
      "SELECT revision, revisionAt, revisionNote FROM boardRevisions WHERE postId = ? AND revision < ? ORDER BY revision DESC", post.id, post.revision);
    return [current, ...earlier];
  }

  // Everything of a post but its files, its address kept as one that's gone.
  deletion(id: string, at: number): Statement[] {
    return [
      ["INSERT OR IGNORE INTO gone (id, at) VALUES (?, ?)", id, at],
      ["DELETE FROM bookmarks WHERE postId = ?", id],
      ["DELETE FROM follows WHERE kind = 'post' AND target = ?", id],
      ["UPDATE posts SET remixOf = NULL WHERE remixOf = ?", id],
      ["DELETE FROM boardRevisions WHERE postId = ?", id],
      ["DELETE FROM postTags WHERE postId = ?", id],
      ["DELETE FROM reactions WHERE postId = ?", id],
      ["DELETE FROM reports WHERE postId = ?", id],
      ["DELETE FROM commentReports WHERE commentId IN (SELECT id FROM comments WHERE postId = ?)", id],
      ["DELETE FROM comments WHERE postId = ?", id],
      ["DELETE FROM posts WHERE id = ?", id],
    ];
  }

  // ---- Settings

  async settings(): Promise<BuildSettings> {
    const row = await this.db.first<{value: string}>("SELECT value FROM settings WHERE name = 'builds'");
    return {...DEFAULT_BUILD_SETTINGS, ...(row ? JSON.parse(row.value) as Partial<BuildSettings> : {})};
  }

  async saveSettings(settings: BuildSettings): Promise<void> {
    await this.db.run("INSERT INTO settings (name, value) VALUES ('builds', ?) ON CONFLICT (name) DO UPDATE SET value = excluded.value", JSON.stringify(settings));
  }
}

// Every file a post has, but its photos.
export const fileNames = (files: PostFiles) => [files.board, ...files.pictures.map(picture => picture.name), ...(files.preview ? [files.preview] : [])];
export const photoNames = (photos: PostPhoto[]) => photos.flatMap(photo => [photo.name, photo.small]);

// The name of the picture of the board as it looks: from above, or on its breadboard.
export const boardPictureName = (files: PostFiles) => (files.pictures.find(picture => picture.kind === "top") ?? files.pictures[0])?.name;
