import {makeHostedShareFragment} from "../../editor";
import {BuildPostsEnv, buildsUrl, editorUrl, sitePage} from "../env";
import type {PostCard} from "../posts";

// The builds site's addresses. Every link is written out whole: the site may be under a path (a local Worker),
// and its pages link to the main site's as much as to each other.

export class Site {
  readonly base: string;
  readonly editor: string;

  constructor(private readonly env: BuildPostsEnv) {
    this.base = buildsUrl(env);
    this.editor = editorUrl(env);
  }

  // A page of this site: "/top/".
  url = (path: string) => this.base + path;
  // A page of the main site: "learn/".
  page = (path: string) => sitePage(this.env, path);
  author = (handle: string) => this.url(`/by/${handle}/`);
  tag = (tag: string) => this.url(`/tag/${tag}/`);
  file = (post: {id: string}, name: string) => this.url(`/media/${post.id}/${name}`);
  board = (post: {id: string}) => this.url(`/boards/${post.id}.json`);
  asset = (name: keyof typeof SITE_ASSETS) => this.url(`/assets/${assetFile(name)}`);

  // The board of a post in the editor (as a copy of one's own), on the page for reading a board, building it from
  // there, and alone in 3D: share links naming its file.
  private fragment = (post: Pick<PostCard, "id" | "title">) => makeHostedShareFragment(this.board(post), post.title);
  openCopy = (post: Pick<PostCard, "id" | "title">) => `${this.editor}#${this.fragment(post)}`;
  buildGuide = (post: Pick<PostCard, "id" | "title">) => `${this.page("view/")}#${this.fragment(post)}&guide=1`;
  threeD = (post: Pick<PostCard, "id" | "title">) => `${this.page("embed/")}#${this.fragment(post)}`;
  revision = (post: Pick<PostCard, "id" | "title">, version: number) => {
    const file = this.url(`/boards/${post.id}/v${version}.json`);
    return this.page("view/") + "#" + makeHostedShareFragment(file, `${post.title} · Version ${version}`);
  };
  // Where a build is published from.
  publish = () => `${this.editor}#publish`;
  // Where readers sign in and out, to react and comment, as this site has no accounts of its own; and the page of it to
  // come back to.
  signIn = (from?: string) => this.page("sign-in/") + (from ? `#return=${encodeURIComponent(from)}` : "");
}

// An asset's name with its content's fingerprint in it, so a browser can keep it for good: "site-3f9a01bc.css".
export function assetFile(name: string): string {
  const dot = name.lastIndexOf(".");
  return `${name.slice(0, dot)}-${SITE_ASSETS[name].hash}${name.slice(dot)}`;
}
