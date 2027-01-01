import {failure, json} from "../accounts/replies";
import {POST_ID} from "../editor";
import type {Posts} from "./posts";
import {html} from "./site/html";

type Item = {id: string; slug: string; title: string};
type Follow = Item & {seen: number; revision: number; revisionAt: number; reply: number};

// A private response. Build the inbox from visible events so removing a comment or hiding a
// build also removes its notification. The public page never contains a reader's account data.
async function library(posts: Posts, sub: string, compact: boolean) {
  const asOf = Date.now();
  const [saved, builds, authors] = await Promise.all([
    posts.db.all<Item & {collection: string}>(`SELECT p.id, p.slug, p.title, b.collection FROM bookmarks b
      JOIN posts p ON p.id = b.postId WHERE b.sub = ? AND p.hidden = 0 AND p.status != 'removed' ORDER BY b.added DESC`, sub),
    posts.db.all<Follow>(`SELECT p.id, p.slug, p.title, f.seen, p.revision, p.revisionAt,
      (SELECT max(c.publishedAt) FROM comments c WHERE c.postId = p.id AND c.authorId = p.authorId AND c.status = 'live') AS reply
      FROM follows f JOIN posts p ON p.id = f.target WHERE f.sub = ? AND f.kind = 'post'
      AND p.hidden = 0 AND p.status != 'removed' ORDER BY f.since DESC`, sub),
    posts.db.all<{handle: string; name: string; seen: number; latest: number}>(`SELECT a.handle, a.name, f.seen,
      (SELECT max(p.publishedAt) FROM posts p WHERE p.authorId = a.id AND p.hidden = 0 AND p.status = 'live') AS latest
      FROM follows f JOIN authors a ON a.id = f.target WHERE f.sub = ? AND f.kind = 'author'
      AND a.blocked = 0 AND a.banned = 0 ORDER BY f.since DESC`, sub),
  ]);
  const following = [
    ...builds.map(item => ({
      title: item.title, url: posts.url(item), target: item.id, kind: "post",
      update: [item.revisionAt > item.seen && "Version " + item.revision, item.reply > item.seen && "New author comment"].filter(Boolean).join(" · "),
    })),
    ...authors.map(a => ({title: a.name, url: posts.authorUrl(a.handle), target: a.handle, kind: "author", update: a.latest > a.seen ? "New build" : ""})),
  ];
  const unread = following.filter(item => item.update).length;
  const groups = new Map<string, typeof saved>();
  for (const item of saved) {
    if (!groups.has(item.collection)) groups.set(item.collection, []);
    groups.get(item.collection)!.push(item);
  }
  const state = {
    signedIn: true, asOf, unread, collections: [...groups.keys()],
    saved: Object.fromEntries(saved.map(item => [item.id, item.collection])),
    following: following.map(item => item.kind + ":" + item.target),
  };
  if (compact) return json(200, state);
  const panel = html`
    <h2>Following ${unread > 0 && html`<button class="text-button" data-read>Mark all as read</button>`}</h2>
    ${following.length ? following.map(item => html`<div class="library-row">
      <a href="${item.url}">${item.title}</a>
      ${item.update && html`<strong>${item.update}</strong>`}
      <button class="text-button" data-unfollow="${item.kind}" data-target="${item.target}">Unfollow</button></div>`)
      : html`<p>Follow a build for new versions and comments from its author. Follow a builder for new projects.</p>`}
    <h2>Saved builds</h2>
    ${groups.size ? [...groups].map(([name, items]) => html`<h3>${name}</h3>
      ${items.map(item => html`<div class="library-row">
        <a href="${posts.url(item)}">${item.title}</a><button class="text-button" data-edit-save="${item.id}">Move or remove</button>
      </div>`)}`) : html`<p>Use Save on any build to start a private collection.</p>`}`;
  return json(200, {...state, panel: panel.text});
}

export async function handleLibrary(posts: Posts, sub: string | undefined, action: string, body: Record<string, unknown>) {
  if (!sub) return action === "library" ? json(200, {signedIn: false}) : failure(401, "Sign in first.");
  const now = Date.now();
  if (action === "mark-read") {
    if (typeof body.asOf !== "number" || !Number.isSafeInteger(body.asOf)) return failure(400, "Invalid date.");
    await posts.db.run("UPDATE follows SET seen = max(seen, ?) WHERE sub = ?", Math.min(now, body.asOf), sub);
  } else if (action !== "library") {
    if (typeof body.on !== "boolean") return failure(400, "Choose whether to add or remove it.");
    const author = action === "follow" && body.kind === "author";
    const kind = author ? "author" : "post";
    let target = typeof body.target === "string" ? body.target : "";
    if (author) {
      const row = await posts.authorByHandle(target);
      if (!row || row.blocked || row.banned) return failure(404, "Builder unavailable.");
      if (row.sub === sub && body.on) return failure(400, "You’re already the builder.");
      target = row.id;
    } else {
      const row = POST_ID.test(target) && await posts.whereabouts(target);
      if (!row || row.hidden || row.status === "removed") return failure(404, "Build unavailable.");
    }
    if (action === "follow") {
      if (body.on) await posts.db.run("INSERT OR IGNORE INTO follows (sub, kind, target, since, seen) VALUES (?, ?, ?, ?, ?)", sub, kind, target, now, now);
      else await posts.db.run("DELETE FROM follows WHERE sub = ? AND kind = ? AND target = ?", sub, kind, target);
    } else if (!body.on) {
      await posts.db.run("DELETE FROM bookmarks WHERE sub = ? AND postId = ?", sub, target);
    } else {
      const name = typeof body.collection === "string" && body.collection.trim().replace(/\s+/g, " ") || "Saved";
      if (name.length > 40) return failure(400, "Keep collection names under 41 characters.");
      await posts.db.run(`INSERT INTO bookmarks (sub, postId, collection, added) VALUES (?, ?, ?, ?)
        ON CONFLICT(sub, postId) DO UPDATE SET collection = excluded.collection`, sub, target, name, now);
    }
  }
  return library(posts, sub, body.compact === true);
}
