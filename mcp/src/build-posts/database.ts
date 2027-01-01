import {BuildPostsOn} from "./env";

// The posts' database. Its tables are made by the Worker itself, the first time a question finds
// them missing, so there's no migration to run by hand after a deploy (or to forget).

// Each entry brings the tables one version on. Never change one that's been deployed: add another.
const VERSIONS: string[][] = [[
  // Whoever has published or commented, one row per account (`sub`, never shown). Posts point at the random `id`;
  // `handle` is the author's address. `blocked` by a moderator here, `banned` with the whole account.
  `CREATE TABLE IF NOT EXISTS authors (
    id TEXT PRIMARY KEY, sub TEXT NOT NULL UNIQUE, name TEXT NOT NULL, handle TEXT NOT NULL UNIQUE,
    trusted INTEGER NOT NULL DEFAULT 0, blocked INTEGER NOT NULL DEFAULT 0, banned INTEGER NOT NULL DEFAULT 0,
    createdAt INTEGER NOT NULL, day TEXT NOT NULL DEFAULT '', dayPosts INTEGER NOT NULL DEFAULT 0, dayEdits INTEGER NOT NULL DEFAULT 0
  )`,
  // `tags`, `photos`, `files`, `flags`, `reactions` and `details` are JSON (posts.ts says of what). The long
  // ones come last, so reading a card never has to get past them.
  // `hidden`: its author is blocked or banned. `publishedAt`: first approved, what the gallery is ordered by.
  // `reviewedAt`: last looked at by a moderator; a post changed since has a later `updatedAt`. `reports`: how
  // many are open. `seenReactions`: how many of its reactions its author has seen.
  `CREATE TABLE IF NOT EXISTS posts (
    id TEXT PRIMARY KEY, authorId TEXT NOT NULL, slug TEXT NOT NULL, status TEXT NOT NULL, hidden INTEGER NOT NULL DEFAULT 0,
    title TEXT NOT NULL, summary TEXT NOT NULL, tags TEXT NOT NULL, built INTEGER NOT NULL,
    boardType TEXT NOT NULL, parts INTEGER NOT NULL, wires INTEGER NOT NULL, boardHash TEXT NOT NULL, projectId TEXT,
    createdAt INTEGER NOT NULL, updatedAt INTEGER NOT NULL, publishedAt INTEGER, reviewedAt INTEGER, featuredAt INTEGER,
    note TEXT, flags TEXT NOT NULL, reports INTEGER NOT NULL DEFAULT 0,
    reactions TEXT NOT NULL DEFAULT '{}', reactionTotal INTEGER NOT NULL DEFAULT 0, seenReactions INTEGER NOT NULL DEFAULT 0,
    views INTEGER NOT NULL DEFAULT 0, opened INTEGER NOT NULL DEFAULT 0,
    photos TEXT NOT NULL, files TEXT NOT NULL, story TEXT NOT NULL, details TEXT NOT NULL
  )`,
  "CREATE INDEX IF NOT EXISTS postsNewest ON posts (status, hidden, publishedAt DESC)",
  "CREATE INDEX IF NOT EXISTS postsLoved ON posts (status, hidden, reactionTotal DESC, publishedAt DESC)",
  "CREATE INDEX IF NOT EXISTS postsByAuthor ON posts (authorId, createdAt DESC)",
  "CREATE INDEX IF NOT EXISTS postsByBoard ON posts (boardHash)",
  "CREATE TABLE IF NOT EXISTS postTags (tag TEXT NOT NULL, postId TEXT NOT NULL, PRIMARY KEY (tag, postId)) WITHOUT ROWID",
  "CREATE INDEX IF NOT EXISTS postTagsByPost ON postTags (postId)",
  // `visitor` counts a reader once: here the `sub` of their account (reactions.ts), for reports a code that can't be
  // followed from post to post (visitors.ts).
  `CREATE TABLE IF NOT EXISTS reactions (
    postId TEXT NOT NULL, visitor TEXT NOT NULL, kind TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (postId, visitor, kind)
  ) WITHOUT ROWID`,
  `CREATE TABLE IF NOT EXISTS reports (
    postId TEXT NOT NULL, visitor TEXT NOT NULL, reason TEXT NOT NULL, note TEXT, at INTEGER NOT NULL, closedAt INTEGER,
    PRIMARY KEY (postId, visitor)
  ) WITHOUT ROWID`,
  // Ids of deleted posts: their addresses say so for good (410), and are never given to another post.
  "CREATE TABLE IF NOT EXISTS gone (id TEXT PRIMARY KEY, at INTEGER NOT NULL) WITHOUT ROWID",
  "CREATE TABLE IF NOT EXISTS settings (name TEXT PRIMARY KEY, value TEXT NOT NULL) WITHOUT ROWID",
  "CREATE TABLE IF NOT EXISTS moderationLog (at INTEGER NOT NULL, who TEXT NOT NULL, action TEXT NOT NULL, postId TEXT, authorId TEXT, title TEXT, detail TEXT)",
  "CREATE INDEX IF NOT EXISTS moderationLogNewest ON moderationLog (at DESC)",
], [
  // A role can be granted before someone publishes their first build.
  "CREATE TABLE buildModerators (sub TEXT PRIMARY KEY) WITHOUT ROWID",
  // Older trusted submissions were marked reviewed on submission without a human decision.
  "UPDATE posts SET reviewedAt = NULL WHERE status = 'live' AND reviewedAt = updatedAt AND authorId IN (SELECT id FROM authors WHERE trusted = 1)",
], [
  // Every file in the bucket with its size, for the storage limit (files.ts).
  "CREATE TABLE storedFiles (postId TEXT NOT NULL, name TEXT NOT NULL, bytes INTEGER NOT NULL, PRIMARY KEY (postId, name)) WITHOUT ROWID",
], [
  // What people write under a post (comments.ts). Its writer is a row in `authors` too, published or not. `flags` is
  // JSON. `publishedAt`: when readers could first see it. `reviewedAt`: when a moderator last looked. `reports`: how
  // many are open.
  `CREATE TABLE comments (
    id TEXT PRIMARY KEY, postId TEXT NOT NULL, authorId TEXT NOT NULL, status TEXT NOT NULL, text TEXT NOT NULL, flags TEXT NOT NULL DEFAULT '[]',
    createdAt INTEGER NOT NULL, publishedAt INTEGER, reviewedAt INTEGER, reports INTEGER NOT NULL DEFAULT 0
  )`,
  "CREATE INDEX commentsByPost ON comments (postId, createdAt)",
  "CREATE INDEX commentsByAuthor ON comments (authorId, createdAt)",
  "CREATE INDEX commentsByStatus ON comments (status, createdAt)",
  `CREATE TABLE commentReports (
    commentId TEXT NOT NULL, visitor TEXT NOT NULL, reason TEXT NOT NULL, note TEXT, at INTEGER NOT NULL, closedAt INTEGER,
    PRIMARY KEY (commentId, visitor)
  ) WITHOUT ROWID`,
  // When an author last looked at what others wrote under their builds.
  "ALTER TABLE authors ADD COLUMN seenCommentsAt INTEGER NOT NULL DEFAULT 0",
], [
  "ALTER TABLE comments ADD COLUMN images TEXT NOT NULL DEFAULT '[]'",
  "ALTER TABLE comments ADD COLUMN imageHash TEXT NOT NULL DEFAULT ''",
], [
  // The old built flag stays readable by older clients. No other board was explicitly marked ready.
  "ALTER TABLE posts ADD COLUMN stage TEXT NOT NULL DEFAULT 'progress'",
  "ALTER TABLE posts ADD COLUMN feedback INTEGER NOT NULL DEFAULT 0",
  "UPDATE posts SET stage = 'built' WHERE built = 1",
], [
  "ALTER TABLE posts ADD COLUMN revision INTEGER NOT NULL DEFAULT 1",
  "ALTER TABLE posts ADD COLUMN revisionAt INTEGER",
  "ALTER TABLE posts ADD COLUMN revisionNote TEXT NOT NULL DEFAULT ''",
  `CREATE TABLE boardRevisions (
    postId TEXT NOT NULL, revision INTEGER NOT NULL, board TEXT NOT NULL, revisionAt INTEGER NOT NULL, revisionNote TEXT NOT NULL,
    PRIMARY KEY (postId, revision)
  ) WITHOUT ROWID`,
  "ALTER TABLE comments ADD COLUMN revision INTEGER NOT NULL DEFAULT 1",
  "ALTER TABLE comments ADD COLUMN fixedIn INTEGER",
  // Before versioning, a newer edit could already have replaced the board a comment referred to.
  "UPDATE comments SET revision = 0 WHERE createdAt < (SELECT updatedAt FROM posts WHERE posts.id = comments.postId)",
], [
  "ALTER TABLE posts ADD COLUMN question TEXT NOT NULL DEFAULT ''",
  "ALTER TABLE posts ADD COLUMN remixOf TEXT",
  "CREATE INDEX remixSource ON posts(remixOf)",
  "ALTER TABLE comments ADD COLUMN replyTo TEXT",
  "ALTER TABLE comments ADD COLUMN pin TEXT",
  "ALTER TABLE comments ADD COLUMN made INTEGER NOT NULL DEFAULT 0",
  "CREATE INDEX communityMakes ON comments(postId, made, status, authorId)",
  "CREATE UNIQUE INDEX oneMake ON comments(postId, authorId) WHERE made = 1 AND status != 'removed'",
  `CREATE TABLE follows (
    sub TEXT NOT NULL, kind TEXT NOT NULL, target TEXT NOT NULL, since INTEGER NOT NULL, seen INTEGER NOT NULL,
    PRIMARY KEY (sub, kind, target)
  ) WITHOUT ROWID`,
  "CREATE INDEX followsByTarget ON follows(kind, target)",
  `CREATE TABLE bookmarks (
    sub TEXT NOT NULL, postId TEXT NOT NULL, collection TEXT NOT NULL, added INTEGER NOT NULL,
    PRIMARY KEY (sub, postId)
  ) WITHOUT ROWID`,
  "CREATE INDEX bookmarksByPost ON bookmarks(postId)",
]];

export type SqlValue = string | number | null;
export type Statement = [sql: string, ...values: SqlValue[]];

const message = (err: unknown) => err instanceof Error ? err.message : String(err);

async function versionOf(db: D1Database): Promise<number> {
  const row = await db.prepare("SELECT max(version) AS version FROM schemaVersion").first<{version: number | null}>();
  return row?.version ?? 0;
}

// Brings the tables up to date. Two requests may do it at once: the one that comes second fails on what the
// first has done, and is content if that's all there was to do.
async function updateTables(db: D1Database): Promise<void> {
  await db.prepare("CREATE TABLE IF NOT EXISTS schemaVersion (version INTEGER PRIMARY KEY)").run();
  for (let version = await versionOf(db); version < VERSIONS.length; version++) {
    try {
      await db.batch([...VERSIONS[version].map(sql => db.prepare(sql)), db.prepare("INSERT INTO schemaVersion (version) VALUES (?)").bind(version + 1)]);
    } catch (err) {
      if (await versionOf(db) <= version) throw err;
    }
  }
}

// Asks the database, every value bound, never written into the SQL.
export class PostsDatabase {
  private readonly db: D1Database;

  constructor(env: BuildPostsOn) {
    this.db = env.BUILDS_DB;
  }

  first<T>(sql: string, ...values: SqlValue[]): Promise<T | null> {
    return this.ask(() => this.statement([sql, ...values]).first<T>());
  }

  async all<T>(sql: string, ...values: SqlValue[]): Promise<T[]> {
    return (await this.ask(() => this.statement([sql, ...values]).all<T>())).results;
  }

  // How many rows it changed.
  async run(sql: string, ...values: SqlValue[]): Promise<number> {
    return (await this.ask(() => this.statement([sql, ...values]).run())).meta.changes ?? 0;
  }

  // All of them or none.
  async batch(statements: Statement[]): Promise<number[]> {
    const results = await this.ask(() => this.db.batch(statements.map(statement => this.statement(statement))));
    return results.map(result => result.meta.changes ?? 0);
  }

  private statement([sql, ...values]: Statement): D1PreparedStatement {
    const statement = this.db.prepare(sql);
    return values.length ? statement.bind(...values) : statement;
  }

  private async ask<T>(question: () => Promise<T>): Promise<T> {
    try {
      return await question();
    } catch (err) {
      if (!/no such (table|column)|has no column|no such index/i.test(message(err))) throw err;
      await updateTables(this.db);
      return question();
    }
  }
}
