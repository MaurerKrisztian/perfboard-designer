import {PostsDatabase} from "./database";
import {BuildPostsOn, Later} from "./env";
import {forgetPages} from "./page-cache";
import {Posts} from "./posts";

// Roles follow the signed-in account, independently of the public name or whether it has published.
export async function isModerator(env: BuildPostsOn, sub: string): Promise<boolean> {
  return !!await new PostsDatabase(env).first("SELECT 1 FROM buildModerators WHERE sub = ?", sub);
}

// The admin's user list is paged in groups of at most 100 (D1's bind limit).
export async function moderatorsOnPage(env: BuildPostsOn, users: {sub: string}[]): Promise<Set<string>> {
  if (!users.length) return new Set();
  const rows = await new PostsDatabase(env).all<{sub: string}>(
    `SELECT sub FROM buildModerators WHERE sub IN (${users.map(() => "?").join(",")})`, ...users.map(user => user.sub));
  return new Set(rows.map(row => row.sub));
}

export async function setModerator(env: BuildPostsOn, who: string, sub: string, email: string, enabled: boolean, later: Later) {
  const posts = new Posts(env);
  const author = await posts.author(sub);
  await posts.db.batch([
    [enabled ? "INSERT OR IGNORE INTO buildModerators (sub) VALUES (?)" : "DELETE FROM buildModerators WHERE sub = ?", sub],
    ["INSERT INTO moderationLog (at, who, action, authorId, detail) VALUES (?, ?, ?, ?, ?)",
      Date.now(), who, enabled ? "Moderator added" : "Moderator removed", author?.id ?? null, email],
  ]);
  if (author) forgetPages(env, later, ...await posts.posts("p.authorId = ?", [author.id], "p.createdAt", 1000));
}
