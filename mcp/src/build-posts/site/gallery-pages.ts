import {tagName} from "../../editor";
import type {BoardType, PostCard, PostOrder} from "../posts";
import {BOARD_NAMES, avatar, card, date, grid, moderatorBadge, plural} from "./cards";
import {Html, html, raw} from "./html";
import {icon, type SiteIcon} from "./icons";
import {layout, type Page} from "./layout";
import type {Site} from "./site";
import {breadcrumbs, listData, profileData} from "./structured-data";

// The site's lists of builds: everything, the most loved, by kind of board, by tag, by author, what a search
// finds; and its few pages of words.

export const PAGE_SIZE = 24;
// With fewer builds than this a tag or an author has a page, but one that isn't offered to search engines: it says
// too little that the builds don't.
export const TAG_WORTH_FINDING = 3;
export const AUTHOR_WORTH_FINDING = 2;

export interface TagCount {
  tag: string;
  posts: number;
}

// What a list is of, for its links: the chips and the paging keep to it.
export interface ListPlace {
  order: PostOrder;
  board?: BoardType;
  tag?: string;
}

// ---- The gallery

export interface GalleryView {
  place: ListPlace;
  // The page's own path without its number: "/", "/top/", "/stripboard/", "/tag/555/".
  path: string;
  page: number;
  total: number;
  cards: PostCard[];
  // What there is to pick from: tags, and what builds are made on.
  tags: TagCount[];
  boards: BoardType[];
  // On the front page, one shown large: a moderator's pick, or the newest.
  large?: {post: PostCard; picked: boolean};
}

const BOARD_WORDS: Record<BoardType, string> = {
  perfboard: "Circuits soldered on perfboard (protoboard), hole by hole.",
  stripboard: "Circuits soldered on stripboard (Veroboard), with their strips and cuts.",
  breadboard: "Circuits plugged together on a solderless breadboard.",
};

function galleryWords({place, page}: GalleryView): {title: string; heading: string; lead: string} {
  const after = page > 1 ? `, page ${page}` : "";
  if (place.tag) {
    const name = tagName(place.tag);
    return {
      title: `${name} projects on perfboard and stripboard${after}`, heading: `${name} projects`,
      lead: `Builds with the tag “${name}”, each with its board layout, parts list and wiring to open, change and build.`,
    };
  }
  if (place.board) {
    const name = BOARD_NAMES[place.board];
    return {title: `${name} projects with layouts and parts lists${after}`, heading: `${name} projects`, lead: `${BOARD_WORDS[place.board]} Open any of them in the designer, change it and build it.`};
  }
  if (place.order === "loved") {
    return {title: `Most loved perfboard and stripboard builds${after}`, heading: "Most loved builds", lead: "The boards readers lit up the most. Open any of them in the designer, change it and build it."};
  }
  return {
    title: `Perfboard and stripboard projects with layouts to copy${after}`, heading: "Perfboard and stripboard projects, made by people like you",
    lead: "Real circuits, written up by the people who made them. Every one has its layout, parts list and wiring, and opens in the designer with one click.",
  };
}

const pagePath = (path: string, page: number) => page > 1 ? `${path}page/${page}/` : path;

function chips(site: Site, {place, tags, boards}: GalleryView): Html {
  const here = raw(' aria-current="page"');
  // Where one is stands among them even when there's too little of it to be offered.
  const kinds = place.board && !boards.includes(place.board) ? [...boards, place.board] : boards;
  const {tag: picked} = place;
  const named = picked && !tags.some(({tag}) => tag === picked) ? [{tag: picked, posts: undefined}, ...tags] : tags;
  const chip = (name: string, url: string, current: boolean, count?: number) =>
    html`<a class="chip" href="${url}"${current && here}>${name}${count !== undefined && html` <span>${count}</span>`}</a>`;
  return html`<nav class="chips" aria-label="Kinds of builds">
    ${chip("All", site.url("/"), !place.tag && !place.board)}
    ${kinds.map(board => chip(BOARD_NAMES[board], site.url(`/${board}/`), place.board === board))}
    ${named.map(({tag, posts}) => chip(tagName(tag), site.tag(tag), picked === tag, posts))}
  </nav>`;
}

const searchBox = (site: Site, query = "") => html`<form class="search" action="${site.url("/search/")}" role="search">
    ${icon("search")}<input type="search" name="q" value="${query}" placeholder="Search builds" aria-label="Search builds" maxlength="80">
  </form>`;

function paging(site: Site, path: string, page: number, total: number): Html {
  const pages = Math.ceil(total / PAGE_SIZE);
  if (pages < 2) return html``;
  const near = [...new Set([1, page - 1, page, page + 1, pages])].filter(number => number >= 1 && number <= pages);
  return html`<nav class="paging" aria-label="Pages">
    ${page > 1 && html`<a class="button" rel="prev" href="${site.url(pagePath(path, page - 1))}">${icon("left")}Newer</a>`}
    ${near.map((number, i) => html`${i > 0 && number - near[i - 1] > 1 && html`<span class="paging-gap">…</span>`}${number === page
      ? html`<span class="paging-here" aria-current="page">${number}</span>` : html`<a class="paging-number" href="${site.url(pagePath(path, number))}">${number}</a>`}`)}
    ${page < pages && html`<a class="button" rel="next" href="${site.url(pagePath(path, page + 1))}">Older${icon("right")}</a>`}
  </nav>`;
}

// LEDs coming on and going off over the holes behind the front page's words.
const lights = html`<div class="hero-lights" aria-hidden="true">${Array.from({length: 14}, (_, i) => html`<i class="led-${["nice", "clean", "clever", "want"][i % 4]}"></i>`)}</div>`;

const steps: [SiteIcon, string, string][] = [
  ["board", "Open your board", "Any board you made in the designer will do. Finished ones get the most love."],
  ["camera", "Add a photo and its story", "What it does, what went wrong, what you'd do differently. The parts list, the pictures of the board and the build steps are made for you."],
  ["bolt", "Publish it", "It gets a page of its own to share. Readers light up its LEDs, and can open a copy to build it themselves."],
];

const callToPublish = (site: Site) => html`<section class="call">
    <div class="call-text">
      <h2>Made something? Show it off</h2>
      <p>It takes about five minutes, and it's free.</p>
      <a class="button primary" href="${site.publish()}">${icon("plus")}Publish your build</a>
    </div>
    <ol class="call-steps">${steps.map(([name, title, text]) => html`<li>${icon(name)}<div><h3>${title}</h3><p>${text}</p></div></li>`)}</ol>
  </section>`;

// What asks for a build comes right after it.
const nothingYet = (view: GalleryView) => html`<div class="empty">
    <div class="empty-board" aria-hidden="true">${lights}</div>
    <h2>${view.place.tag || view.place.board ? "Nothing here yet" : "The first spot is still free"}</h2>
    <p>Yours could be the first one people see. Open your board in the designer, add a photo, and publish it from Share.</p>
  </div>`;

export function galleryPage(site: Site, view: GalleryView): string {
  const {title, heading, lead} = galleryWords(view);
  const {place, path, page, total, cards} = view;
  const front = path === "/" && page === 1;
  const {large} = view;
  const pages = Math.ceil(total / PAGE_SIZE);
  const here = pagePath(path, page);
  const body = html`
<section class="hero${front ? " is-front" : ""}">
  ${front && lights}
  <div class="hero-inner">
    <div class="hero-words">
      ${front ? html`<p class="eyebrow"><i class="led-clean is-lit"></i>Community builds</p>` : html`<p class="crumbs"><a href="${site.url("/")}">Builds</a></p>`}
      <h1>${heading}</h1>
      <p class="lead">${lead}</p>
      ${front && html`<p class="hero-actions"><a class="button primary" href="${site.publish()}">${icon("plus")}Publish your build</a><a class="button" href="${site.editor}">Open the designer</a></p>`}
      ${!front && total > 0 && html`<p class="count">${plural(total, "build")}</p>`}
    </div>
    ${large && html`<div class="hero-pick"><p class="pick-label">${icon(large.picked ? "star" : "bolt")}${large.picked ? "Our pick" : "Just in"}</p>${card(site, large.post, {first: true})}</div>`}
  </div>
</section>
<div class="wrap">
  ${view.boards.length > 0 && html`<div class="bar">${chips(site, view)}${searchBox(site)}</div>`}
  ${cards.length ? grid(cards.map((post, i) => card(site, post, {first: !large && i < 2}))) : nothingYet(view)}
  ${paging(site, path, page, total)}
  ${callToPublish(site)}
</div>`;
  const words: Page = {
    title: `${title} | Perfboard Designer`, heading: title, description: lead, path: here,
    noindex: !cards.length || (!!place.tag && total < TAG_WORTH_FINDING),
    section: place.order === "loved" ? "top" : path === "/" ? "builds" : undefined,
    ...(page > 1 ? {previous: site.url(pagePath(path, page - 1))} : {}), ...(page < pages ? {next: site.url(pagePath(path, page + 1))} : {}),
    data: [
      ...(front ? [{"@type": "WebSite", name: "Perfboard Designer builds", url: site.url("/")}] : [breadcrumbs([{name: "Builds", url: site.url("/")}, {name: heading, url: site.url(path)}])]),
      listData(site, site.url(here), heading, lead, large ? [large.post, ...cards] : cards),
    ],
    body,
  };
  return layout(site, words);
}

// ---- An author

export function authorPage(site: Site, author: {name: string; handle: string; createdAt: number}, cards: PostCard[], total: number): string {
  const reactions = cards.reduce((sum, post) => sum + post.reactionTotal, 0);
  const first = cards.at(-1);
  const body = html`
<section class="hero">
  <div class="hero-inner">
    <div class="hero-words author-head">
      ${avatar(author.handle)}
      <div>
        <p class="crumbs"><a href="${site.url("/")}">Builds</a></p>
        <h1>${author.name} ${cards[0]?.authorModerator && moderatorBadge}</h1>
        <p class="count">${plural(total, "build")}${reactions > 0 && html` · ${plural(reactions, "reaction")}`}${first && html` · here since ${date(first.publishedAt ?? first.createdAt)}`}</p>
      </div>
    </div>
  </div>
</section>
<div class="wrap">${grid(cards.map((post, i) => card(site, post, {first: i < 2})))}${callToPublish(site)}</div>`;
  return layout(site, {
    title: `${author.name}'s perfboard and stripboard builds | Perfboard Designer`, heading: `Builds by ${author.name}`,
    description: `${plural(total, "board")} designed, built and written up by ${author.name}: ${cards.slice(0, 3).map(post => post.title).join(", ")}.`.slice(0, 170),
    path: `/by/${author.handle}/`, noindex: total < AUTHOR_WORTH_FINDING, body,
    data: [profileData(site, author.handle, author.name, author.createdAt, total, reactions), breadcrumbs([{name: "Builds", url: site.url("/")}, {name: author.name, url: site.author(author.handle)}])],
  });
}

// ---- Searching

export function searchPage(site: Site, query: string, cards: PostCard[], tags: TagCount[]): string {
  const body = html`
<section class="hero">
  <div class="hero-inner"><div class="hero-words">
    <p class="crumbs"><a href="${site.url("/")}">Builds</a></p>
    <h1>${query ? html`Builds matching “${query}”` : "Search builds"}</h1>
    ${searchBox(site, query)}
  </div></div>
</section>
<div class="wrap">
  ${cards.length ? grid(cards.map((post, i) => card(site, post, {first: i < 2}))) : query && html`<div class="empty"><h2>No build has that yet</h2><p>Try a part's name, such as 555 or ESP32, or look through the tags.</p></div>`}
  <nav class="chips" aria-label="Tags">${tags.map(({tag, posts}) => html`<a class="chip" href="${site.tag(tag)}">${tagName(tag)} <span>${posts}</span></a>`)}</nav>
</div>`;
  return layout(site, {title: `${query ? `“${query}”` : "Search"} | Perfboard Designer builds`, heading: "Search builds", description: "Search the community's builds.", path: "/search/", noindex: true, body});
}

// ---- Words

export function rulesPage(site: Site): string {
  const body = html`
<article class="wrap words">
  <p class="crumbs"><a href="${site.url("/")}">Builds</a></p>
  <h1>What belongs here</h1>
  <p class="lead">This is a place to show circuits you made, and to learn from each other's. Any board counts: a first blinker is as welcome as a synth.</p>
  <h2>A good post</h2>
  <ul>
    <li><strong>Is about a board you made.</strong> If it's based on someone else's circuit, say whose and link to it.</li>
    <li><strong>Has a photo of the real thing.</strong> If you haven't built it yet, say what it does and how it works instead.</li>
    <li><strong>Says what went wrong, too.</strong> That's the part people learn the most from.</li>
  </ul>
  <h2>What isn't</h2>
  <ul>
    <li>Advertising, and links that are only there to be clicked.</li>
    <li>Photos or words that aren't yours to share.</li>
    <li>Anything rude, hateful or illegal, or personal details of other people.</li>
    <li>Circuits meant to hurt someone.</li>
  </ul>
  <h2>Mains voltage</h2>
  <p>Perfboard and stripboard aren't made for mains voltage. If your build has any, say so at the top, and say how it's kept away from fingers. Builds that could hurt whoever copies them come down.</p>
  <h2>How it works</h2>
  <p>You can share a new build's link right away. Most builds appear in the gallery immediately. If a build needs review, anyone with the link can still see it while it waits.</p>
  <p><strong>Reviewed</strong> means a moderator checked the current post against the community guidelines. It doesn't guarantee the circuit works. <strong>Built and working</strong> is the author's own assessment.</p>
  <p>Anyone can report a build at the end of its page.</p>
  <h2>Comments</h2>
  <p>Ask how it works, say what you'd do differently, or show how yours turned out. Be kind: somebody made this and is showing it to you. What doesn't belong in a build doesn't belong in a comment either, and nor does advice that could hurt somebody.</p>
  <p>You comment with your Perfboard Designer account, under a name you choose, and can delete yours whenever you like. If a moderator has to look at one first, it says so under it. Anyone can report a comment, and moderators take down what doesn't belong.</p>
  <h2>Whose it is</h2>
  <p>Your build stays yours. By publishing it you say that it's yours to share, and that others may open a copy, change it and build it. A copy carries your name and a link back. You can change your build or take it down whenever you like: open <strong>My builds</strong> in the designer.</p>
  <p><a class="button primary" href="${site.publish()}">${icon("plus")}Publish your build</a></p>
</article>`;
  return layout(site, {
    title: "What belongs here | Perfboard Designer builds", heading: "What belongs here", path: "/rules/", body,
    description: "What to publish among the community's perfboard and stripboard builds, what not to, how builds and comments are looked after, and whose a published build is.",
  });
}

// ---- What isn't there

export function missingPage(site: Site, gone: boolean, latest: PostCard[]): string {
  const body = html`
<section class="hero"><div class="hero-inner"><div class="hero-words">
  <p class="crumbs"><a href="${site.url("/")}">Builds</a></p>
  <h1>${gone ? "This build was taken down" : "There's no build here"}</h1>
  <p class="lead">${gone ? "Its author or a maintainer removed it." : "The address may be mistyped. Search for it, or look at what's new."}</p>
  ${searchBox(site)}
</div></div></section>
<div class="wrap">${latest.length > 0 && html`<h2 class="row-title">New builds</h2>${grid(latest.map(post => card(site, post, {heading: 3})))}`}</div>`;
  return layout(site, {title: `${gone ? "Taken down" : "Not found"} | Perfboard Designer builds`, heading: "Not found", description: "There's no build at this address.", noindex: true, body});
}
