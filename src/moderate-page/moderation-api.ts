import {call} from "../features/account/account-api";
import {STORAGE_URL} from "../features/project/project-storage";
import type {
  BuildSettings, BuildStorage, CommentChange, CommentChanged, CommentList, ModeratedAuthor, ModeratedComments, ModeratedPost, ModeratedPosts, ModerationChange, ModerationCounts,
  ModerationList, ModerationLogEntry, ModerationResult, ModerationUndo,
} from "../project-file/build-post-moderation";

// The server's routes for looking after builds (docs/build-posts.md, "Moderation"), which answer only the site's
// maintainers (ADMIN_EMAILS).

const asked = (values: Record<string, string | number>) => new URLSearchParams(Object.entries(values).map(([name, value]) => [name, String(value)])).toString();

export const fetchBuilds = (list: ModerationList, q: string, offset: number) => call<ModeratedPosts>("GET", `/admin/builds?${asked({list, q, offset})}`);
export const sendChange = (change: ModerationChange) => call<ModerationResult>("POST", "/admin/builds", change);
export const sendUndo = (undo: ModerationUndo) => call<Omit<ModerationResult, "undo">>("POST", "/admin/builds/undo", undo);
export const deleteBuild = (id: string) => call<unknown>("DELETE", `/admin/builds/${id}`);

export const fetchComments = (list: CommentList, q: string, offset: number) => call<ModeratedComments>("GET", `/admin/build-comments?${asked({list, q, offset})}`);
export const sendCommentChange = (change: CommentChange) => call<CommentChanged>("POST", "/admin/build-comments", change);
export const deleteComment = (id: string) => call<{counts: ModerationCounts}>("DELETE", `/admin/build-comments/${id}`);

export const fetchAuthors = (q: string, offset: number) => call<{authors: ModeratedAuthor[]}>("GET", `/admin/build-authors?${asked({q, offset})}`).then(answer => answer.authors);
export const sendAuthorChange = (id: string, change: {trusted?: boolean; blocked?: boolean}) =>
  call<{author: ModeratedAuthor}>("POST", `/admin/build-authors/${id}`, change).then(answer => answer.author);

// `webhook`: whether the server tells a channel of new builds.
export const fetchSettings = () => call<{settings: BuildSettings; webhook: boolean; storage: BuildStorage}>("GET", "/admin/build-settings");
export const sendSettings = (settings: BuildSettings) => call<{settings: BuildSettings}>("PUT", "/admin/build-settings", settings).then(answer => answer.settings);

export const fetchLog = (offset: number) => call<{entries: ModerationLogEntry[]}>("GET", `/admin/build-log?${asked({offset})}`).then(answer => answer.entries);

// Whether readers can open a build: not once it's taken down, or its author is blocked.
export const isOnSite = (post: ModeratedPost) => post.status !== "removed" && !post.author.blocked && !post.author.banned;

// What an <img> needs to show one of a build's pictures. The site has none of a build that isn't on it, so those come
// from the server's own route for moderators, with the cookie.
export function pictureSource(post: ModeratedPost, url: string): {src: string; crossOrigin?: "use-credentials"} {
  if (isOnSite(post)) return {src: url};
  return privatePicture(post.id, url.slice(url.lastIndexOf("/") + 1));
}

export function privatePicture(id: string, name: string) {
  return {src: `${STORAGE_URL ?? ""}/admin/builds/${id}/files/${name}`, crossOrigin: "use-credentials" as const};
}
