import type {PostCard} from "./posts";
import {BuildPostsEnv, buildsUrl, Later} from "./env";
import {postPath} from "../editor";

// The site's pages, kept for a few minutes in each data centre, so a post many people read is made from the
// database once and not for each of them. What's changed here is forgotten here at once, for the author and the
// moderator who changed it; elsewhere it's PAGE_SECONDS old at most.

export const PAGE_SECONDS = 120;

const keyOf = (env: BuildPostsEnv, path: string) => new Request(buildsUrl(env) + path);

// The answer to a page's request: the one kept, or `make`'s, kept for `seconds` if it worked.
export async function keptPage(env: BuildPostsEnv, later: Later, path: string, seconds: number, make: () => Promise<Response>): Promise<Response> {
  const key = keyOf(env, path);
  const kept = await caches.default.match(key);
  if (kept) return kept;
  const page = await make();
  if (page.status !== 200) return page;
  const copy = new Response(page.clone().body, page);
  copy.headers.set("Cache-Control", `public, max-age=${seconds}`);
  later(caches.default.put(key, copy));
  return page;
}

// After something under a post was changed: its page alone.
export function forgetPostPage(env: BuildPostsEnv, later: Later, ...posts: Pick<PostCard, "id" | "slug">[]): void {
  later(Promise.all(posts.map(post => caches.default.delete(keyOf(env, postPath(post))))));
}

// After a post was changed: its page and the lists it's in.
export function forgetPages(env: BuildPostsEnv, later: Later, ...posts: Pick<PostCard, "id" | "slug" | "tags" | "boardType" | "authorHandle">[]): void {
  const paths = new Set(["/", "/top/", "/feed.xml", "/sitemap.xml"]);
  for (const post of posts) {
    paths.add(postPath(post)).add(`/by/${post.authorHandle}/`).add(`/${post.boardType}/`).add(`/boards/${post.id}.json`);
    for (const tag of post.tags) paths.add(`/tag/${tag}/`);
  }
  later(Promise.all([...paths].map(path => caches.default.delete(keyOf(env, path)))));
}
