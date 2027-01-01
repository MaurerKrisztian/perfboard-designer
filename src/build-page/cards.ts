import {makerMark} from "../board-render";
import {buildStage, type BuildLabels, FEEDBACK_LABEL, type PostPhoto, type PostStatus, REACTIONS, type ReactionCounts, STAGE_LABELS} from "../project-file/build-post";
import type {SolderedBoardType} from "../project-file/project-file";
import type {PictureKind} from "./board-details";
import {Html, html, raw} from "./html";
import {icon} from "./icons";

export type BoardType = SolderedBoardType | "breadboard";

export interface PageLinks {
  editor: string;
  url: (path: string) => string;
  tag: (tag: string) => string;
  author: (handle: string) => string;
  file: (post: {id: string}, name: string) => string;
  board: (post: {id: string}) => string;
  revision: (post: PostCard, version: number) => string;
  openCopy: (post: PostCard) => string;
  buildGuide: (post: PostCard) => string;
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
export interface PostCard extends BuildLabels {
  difficulty?: string;
  makes?: number;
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

export function labels(post: BuildLabels, linkToComments = false) {
  const stage = buildStage(post);
  const feedback = linkToComments
    ? html`<a class="badge label-feedback" href="#comments" title="Jump to comments">${FEEDBACK_LABEL}</a>`
    : html`<span class="badge label-feedback">${FEEDBACK_LABEL}</span>`;
  return html`<span class="badge label-${stage}">${STAGE_LABELS[stage]}</span>${post.feedback && feedback}`;
}


// Builds as cards, and the small things cards and a post's page both show.

export const BOARD_NAMES: Record<BoardType, string> = {perfboard: "Perfboard", stripboard: "Stripboard", breadboard: "Breadboard"};

export const plural = (count: number, one: string, many = `${one}s`) => `${count.toLocaleString("en")} ${count === 1 ? one : many}`;

const DATE = new Intl.DateTimeFormat("en-GB", {day: "numeric", month: "long", year: "numeric", timeZone: "UTC"});
export const date = (time: number) => html`<time datetime="${new Date(time).toISOString()}">${DATE.format(time)}</time>`;

// An author's picture.
export const avatar = (handle: string): Html => raw(makerMark(handle));

export const moderatorBadge = html`<small class="moderator-badge">Moderator</small>`;

export function reviewed(post: PostCard): Html {
  if (post.status !== "live" || !post.reviewedAt || post.reviewedAt < post.updatedAt) return html``;
  return html`<span class="badge is-reviewed" title="A moderator reviewed this post for community guidelines. The circuit has not been independently tested.">${icon("check")}Reviewed</span>`;
}

export function byline(site: PageLinks, post: Pick<PostCard, "authorName" | "authorHandle" | "authorModerator">, linked = true) {
  const name = html`${avatar(post.authorHandle)}<span>${post.authorName}</span>${post.authorModerator && moderatorBadge}`;
  return linked ? html`<a class="by" href="${site.author(post.authorHandle)}">${name}</a>` : html`<span class="by">${name}</span>`;
}

// The reactions a build has had, each an LED that's lit once somebody left it, and how many there are.
export function smallLeds(reactions: ReactionCounts, total: number): Html {
  if (!total) return html``;
  return html`<span class="mini-leds" title="${plural(total, "reaction")}">${REACTIONS.map(({id}) =>
    html`<i class="led-${id}${reactions[id] ? " is-lit" : ""}"></i>`)}<b>${total.toLocaleString("en")}</b><span class="sr"> ${total === 1 ? "reaction" : "reactions"}</span></span>`;
}

export const photoAlt = (photo: Pick<PostPhoto, "caption" | "render">, title: string) =>
  photo.caption ?? (photo.render ? `${title}, the board in 3D` : `${title}, photo of the build`);

export const srcset = (site: PageLinks, post: {id: string}, photo: PostPhoto) =>
  photo.smallWidth < photo.width
    ? `${site.file(post, photo.small)} ${photo.smallWidth}w, ${site.file(post, photo.name)} ${photo.width}w`
    : `${site.file(post, photo.name)} ${photo.width}w`;

// What stands for a build where there's room for one picture: its first photo, else its board.
function cover(site: PageLinks, post: PostCard, first: boolean): Html {
  const [photo] = post.photos;
  const loading = first ? raw('fetchpriority="high"') : raw('loading="lazy" decoding="async"');
  if (photo) {
    return html`<img src="${site.file(post, photo.small)}" width="${photo.smallWidth}" height="${photo.smallHeight}" alt="${photoAlt(photo, post.title)}" ${loading}>`;
  }
  const picture = post.files.pictures.find(item => item.kind === "top") ?? post.files.pictures[0];
  if (!picture) return html`<span class="no-cover">${icon("board")}</span>`;
  return html`<img class="is-board" src="${site.file(post, picture.name)}" width="${picture.width}" height="${picture.height}" alt="${`${post.title}, the board layout`}" ${loading}>`;
}

// `heading`: the level of its title, which depends on what's above it on the page. `first`: on show at once.
export function card(site: PageLinks, post: PostCard, {heading = 2, first = false}: {heading?: 2 | 3; first?: boolean} = {}): Html {
  const url = site.url(`/${post.slug}-${post.id}/`);
  const tag = raw(`h${heading}`);
  return html`<article class="card">
  <div class="card-picture" style="view-transition-name:build-${post.id}">${cover(site, post, first)}${reviewed(post)}<span class="card-board">${BOARD_NAMES[post.boardType]}</span><span class="card-labels">${labels(post)}</span></div>
  <div class="card-text">
    <${tag}><a href="${url}">${post.title}</a></${tag}>
    <p>${post.summary}</p>
    ${post.feedback && post.question && html`<p class="card-question">${post.question}</p>`}
    ${(post.difficulty || !!post.makes) && html`<div class="card-stats">${post.difficulty && html`<span>${post.difficulty}</span>`}${!!post.makes && html`<span>Built by ${post.makes} ${post.makes === 1 ? "reader" : "readers"}</span>`}</div>`}
    <div class="card-foot">${byline(site, post)}${smallLeds(post.reactions, post.reactionTotal)}</div>
  </div>
</article>`;
}

export const grid = (cards: Html[]) => html`<div class="grid">${cards}</div>`;
