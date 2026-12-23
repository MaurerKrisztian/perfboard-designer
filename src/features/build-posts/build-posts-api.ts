import type {EditablePost, OwnPost, OwnPosts, SentPost} from "../../project-file/build-post";
import {call, sendForm} from "../account/account-api";

// The builds an account has published, over the account's HTTP API (docs/build-posts.md, "The API").

export interface PostFiles {
  // The project file, as text.
  board?: string;
  // The picture shown where the post's link is pasted.
  preview?: Blob;
  // Each new photo's two copies: `SentPhoto.file` is its place in this list.
  photos: {file: Blob; small: Blob}[];
}

export interface PublishedPost {
  post: OwnPost;
  author: {name: string; url: string};
}

export const fetchOwnPosts = () => call<OwnPosts>("GET", "/account/builds");
export const fetchOwnPost = (id: string) => call<{post: EditablePost}>("GET", `/account/builds/${encodeURIComponent(id)}`).then(answer => answer.post);
export const deleteOwnPost = (id: string) => call<unknown>("DELETE", `/account/builds/${encodeURIComponent(id)}`);
export const markReactionsSeen = () => call<unknown>("POST", "/account/builds/seen");

// Publishes a post, or with an `id` changes that one.
export function sendPost(post: SentPost, files: PostFiles, {id, ...sending}: {id?: string; onProgress?: (sent: number) => void; signal?: AbortSignal} = {}): Promise<PublishedPost> {
  const form = new FormData();
  form.set("post", JSON.stringify(post));
  if (files.board !== undefined) form.set("board", new Blob([files.board], {type: "application/json"}), "board.json");
  if (files.preview) form.set("preview", files.preview, "preview.jpg");
  files.photos.forEach(({file, small}, i) => {
    form.set(`photo-${i}`, file, `photo-${i}`);
    form.set(`small-${i}`, small, `small-${i}`);
  });
  return id
    ? sendForm<PublishedPost>("PUT", `/account/builds/${encodeURIComponent(id)}`, form, sending)
    : sendForm<PublishedPost>("POST", "/account/builds", form, sending);
}
