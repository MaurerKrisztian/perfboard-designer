import {
  type BuildSettings, DEFAULT_BUILD_SETTINGS, type PostFlag, type PostPhoto, type PostStatus, postPath, type ReactionCounts, type SolderedBoardType,
} from "../editor";
import type {BoardDetails, PictureKind} from "./board-details";
import {PostsDatabase, SqlValue, Statement} from "./database";
import {BuildPostsOn, buildsUrl} from "./env";

// Build posts as the database holds them, and the questions the site, the authors' and the moderators' routes
// ask about them (tables: database.ts).

export type BoardType = SolderedBoardType | "breadboard";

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

// The names of a post's files that aren't photos.
export interface PostFiles {
  // The project file, as anyone can open it.
  board: string;
  pictures: {kind: PictureKind; name: string; width: number; height: number}[];
  // The picture shown where the post's link is pasted.
  preview?: string;
}

// What a card shows of a post.
export interface PostCard {
  id: string;
  slug: string;
  status: PostStatus;
  title: string;
  summary: string;
  tags: string[];
  built: boolean;
  boardType: BoardType;
  parts: number;
  wires: number;
  createdAt: number;
  updatedAt: number;
  publishedAt: number | null;
  reviewedAt: number | null;
  featuredAt: number | null;
  reactions: ReactionCounts;
  reactionTotal: number;
  opened: number;
  photos: PostPhoto[];
  files: PostFiles;
  authorName: string;
  authorHandle: string;
  authorModerator: boolean;
}

export interface Post extends PostCard {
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

const CARD_COLUMNS = `p.id, p.slug, p.status, p.title, p.summary, p.tags, p.built, p.boardType, p.parts, p.wires, p.createdAt, p.updatedAt,
  p.publishedAt, p.reviewedAt, p.featuredAt, p.reactions, p.reactionTotal, p.opened, p.photos, p.files, a.name AS authorName, a.handle AS authorHandle,
  ${IS_MODERATOR} AS authorModerator`;
const POST_COLUMNS = `${CARD_COLUMNS}, p.hidden, p.authorId, p.boardHash, p.projectId, p.note, p.flags, p.reports, p.seenReactions, p.views, p.story, p.details`;
const FROM = "FROM posts p JOIN authors a ON a.id = p.authorId";
// What the site lists: approved, by nobody blocked.
const LISTED = "p.status = 'live' AND p.hidden = 0";

const JSON_COLUMNS = ["tags", "reactions", "photos", "files", "flags", "details"] as const;

// A row with its JSON read and its 0s and 1s as they're meant.
function fromRow<T extends PostCard>(row: Record<string, unknown>): T {
  const post: Record<string, unknown> = {...row, built: !!row.built};
  if ("hidden" in row) post.hidden = !!row.hidden;
  if ("authorModerator" in row) post.authorModerator = !!row.authorModerator;
  for (const column of JSON_COLUMNS) if (typeof row[column] === "string") post[column] = JSON.parse(row[column] as string);
  return post as unknown as T;
}

export type PostOrder = "new" | "loved";
export interface CardFilter {
  order?: PostOrder;
  tag?: string;
  board?: BoardType;
  author?: string;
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
    const order = filter.order === "loved" ? "p.reactionTotal DESC, p.publishedAt DESC" : "p.publishedAt DESC";
    const rows = await this.db.all<Record<string, unknown>>(`SELECT ${CARD_COLUMNS} ${FROM} WHERE ${where} ORDER BY ${order} LIMIT ? OFFSET ?`, ...values, limit, offset);
    return rows.map(row => fromRow<PostCard>(row));
  }

  async count(filter: CardFilter): Promise<number> {
    const {where, values} = filterSql(filter);
    return (await this.db.first<{n: number}>(`SELECT count(*) AS n ${FROM} WHERE ${where}`, ...values))?.n ?? 0;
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
    const rows = await this.db.all<Record<string, unknown>>(`SELECT ${POST_COLUMNS} ${FROM} WHERE ${where} ORDER BY ${order} LIMIT ? OFFSET ?`, ...values, limit, offset);
    return rows.map(row => fromRow<Post>(row));
  }

  author(sub: string): Promise<Author | null> {
    return this.db.first<Author>("SELECT id, sub, name, handle, trusted, blocked, banned, createdAt FROM authors WHERE sub = ?", sub);
  }

  authorByHandle(handle: string): Promise<Author | null> {
    return this.db.first<Author>("SELECT id, sub, name, handle, trusted, blocked, banned, createdAt FROM authors WHERE handle = ?", handle);
  }

  // Everything of a post but its files, its address kept as one that's gone.
  deletion(id: string, at: number): Statement[] {
    return [
      ["INSERT OR IGNORE INTO gone (id, at) VALUES (?, ?)", id, at],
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
