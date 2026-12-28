import {descriptionHtml, POST_LIMITS, type PostPhoto, REACTIONS, REPORT_REASONS, tagName} from "../../editor";
import type {BoardDetails, PictureKind} from "../board-details";
import type {Post, PostCard} from "../posts";
import {avatar, BOARD_NAMES, byline, card, date, grid, photoAlt, plural, reviewed, srcset} from "./cards";
import {wordCount} from "./feeds";
import {Html, html, raw, scriptJson} from "./html";
import {icon, type SiteIcon} from "./icons";
import {layout, type PagePicture} from "./layout";
import type {Site} from "./site";
import {articleData, breadcrumbs} from "./structured-data";

// A build's own page. All of it is in the HTML: its words, the board's pictures, the parts, the wires, the
// connections and the steps to build it in, for readers without scripts as for search engines. The page's script
// (browser/site-page.ts) finds what it brings to life by the data- attributes here.

export interface PostView {
  post: Post;
  related: PostCard[];
  // How many builds its author has on the site.
  authorPosts: number;
}

// As wide as the page's middle.
const STAGE_SIZES = "(min-width: 1180px) 1132px, 100vw";

export function postPage(site: Site, {post, related, authorPosts}: PostView): string {
  const {details} = post;
  const url = site.url(`/${post.slug}-${post.id}/`);
  const [first] = post.photos;
  const boardName = BOARD_NAMES[post.boardType];
  const preview: PagePicture | undefined = post.files.preview
    ? {url: site.file(post, post.files.preview), ...sizeOf(POST_LIMITS.preview), alt: `${post.title}, a ${boardName.toLowerCase()} build by ${post.authorName}`}
    : first && {url: site.file(post, first.name), width: first.width, height: first.height, alt: photoAlt(first, post.title)};
  const facts = `${plural(details.counts.parts, "part")} on ${boardName.toLowerCase()}, by ${post.authorName}.`;
  const body = html`
<article class="post" data-post="${post.id}">
  ${notice(post)}
  <header class="post-head">
    <p class="crumbs"><a href="${site.url("/")}">Builds</a><span aria-hidden="true">/</span><a href="${site.url(`/${post.boardType}/`)}">${boardName}</a></p>
    <h1>${post.title}</h1>
    <p class="lead">${post.summary}</p>
    <div class="post-by">${byline(site, post, authorPosts > 0)}<span class="dot-list">${date(post.publishedAt ?? post.createdAt)}${updatedLater(post) && html`<span>updated ${date(post.updatedAt)}</span>`}</span>
      ${reviewed(post)}
      ${post.built ? html`<span class="badge is-built"><i class="led-clean is-lit"></i>Built and working</span>` : html`<span class="badge">Design, not built yet</span>`}</div>
  </header>
  ${stage(site, post)}
  <div class="post-body">
    <div class="post-main">
      <div class="story">${post.story ? storyHtml(post.story, details) : html`<p>${post.summary}</p>`}</div>
      ${post.tags.length > 0 && html`<nav class="chips post-tags" aria-label="Tags">${post.tags.map(tag => post.status === "live"
        ? html`<a class="chip" href="${site.tag(tag)}">${tagName(tag)}</a>` : html`<span class="chip">${tagName(tag)}</span>`)}</nav>`}
    </div>
    <aside class="post-side">
      ${reactions(post)}
      <div class="side-card">
        <a class="button primary wide" href="${site.openCopy(post)}" data-opened>${icon("open")}Open a copy in the designer</a>
        <a class="button wide" href="${site.buildGuide(post)}">${icon("steps")}Build it step by step</a>
        <p class="side-links"><button type="button" class="text-button" data-share hidden>${icon("share")}Share</button><a class="text-button" href="${site.board(post)}" download="${post.slug}.json">${icon("download")}Project file</a></p>
      </div>
      ${factList(post)}
      ${authorPosts > 0 && html`<a class="author-card" href="${site.author(post.authorHandle)}">${avatar(post.authorHandle)}<span><b>${post.authorName}</b><span>${authorPosts > 1 ? `See all ${authorPosts} builds` : "View profile"}</span></span>${icon("right")}</a>`}
    </aside>
  </div>
  ${boardSection(site, post)}
  <footer class="post-foot">
    <p>Is something wrong with this build? <button type="button" class="text-button" data-report hidden>${icon("flag")}Report it</button></p>
    <p>Is it yours? <a href="${site.editor}#my-builds">Change it in My builds</a></p>
  </footer>
</article>
${related.length > 0 && html`<section class="wrap more-builds"><h2 class="row-title">More builds</h2>${grid(related.map(other => card(site, other, {heading: 3})))}</section>`}
${reportDialog()}
<script type="application/json" id="post-data">${scriptJson({
  boxes: details.boxes, threeD: site.threeD(post), kinds: post.files.pictures.map(picture => picture.kind), title: post.title, text: post.summary,
})}</script>`;

  return layout(site, {
    title: pageTitle(post, boardName), heading: post.title, description: `${post.summary}${/[.!?…]$/.test(post.summary) ? "" : "."} ${facts}`,
    path: `/${post.slug}-${post.id}/`, noindex: post.status !== "live", ...(preview ? {picture: preview} : {}),
    article: {published: post.publishedAt ?? post.createdAt, updated: Math.max(post.updatedAt, post.publishedAt ?? 0),
      author: authorPosts ? site.author(post.authorHandle) : undefined, tags: post.tags.map(tagName)},
    ...(first ? {preload: {url: site.file(post, first.name), srcset: srcset(site, post, first), sizes: STAGE_SIZES}} : {}),
    data: post.status !== "live" ? [] : [
      articleData(site, post, url, post.files.preview && preview ? {url: preview.url, width: preview.width, height: preview.height} : undefined, wordCount(post)),
      breadcrumbs([{name: "Builds", url: site.url("/")}, {name: `${boardName} projects`, url: site.url(`/${post.boardType}/`)}, {name: post.title, url}]),
    ],
    body,
  });
}

const sizeOf = ({width, height}: {width: number; height: number}) => ({width, height});
const updatedLater = (post: Post) => post.updatedAt - (post.publishedAt ?? post.createdAt) > 24 * 60 * 60 * 1000;

// What someone searching for a circuit types, after the title when there's room for both.
function pageTitle(post: Post, boardName: string): string {
  const more = `: ${boardName.toLowerCase()} layout, parts and wiring`;
  return post.title.length + more.length <= 68 ? `${post.title}${more}` : `${post.title} | Perfboard Designer`;
}

function notice(post: Post): Html | false {
  if (post.status === "live") return false;
  const text = post.status === "waiting"
    ? "Only people with the link see this build for now. It joins the gallery once a maintainer has looked at it."
    : "This build is kept to its link: it isn't in the gallery or in search engines.";
  return html`<p class="notice">${icon(post.status === "waiting" ? "clock" : "link")}<span>${text}</span></p>`;
}

// The story, its headings going down a level at a time from <h2> however their writer numbered them, as the build's title
// is the page's <h1>. Everything written is escaped, so the only tags in it are descriptionHtml()'s.
function storyHtml(story: string, details: BoardDetails): Html {
  const text = descriptionHtml(story, mentions(details));
  const used = ["h2", "h3", "h4"].filter(tag => text.includes(`<${tag}>`));
  return raw(text.replace(/(<\/?)(h[2-4])>/g, (_, open: string, tag: string) => `${open}h${used.indexOf(tag) + 2}>`));
}

// The board's parts in the story, by name, for the script to find on the picture. A pin ("U1.8", "D1.K") finds its part.
const PIN = /^(?:\d{1,2}|[A-Z0-9+\-_/]{1,12})$/;
function mentions(details: BoardDetails) {
  const titles = new Map(details.parts.flatMap(part => part.refs.map(ref => [ref, part.value ? `${part.name} ${part.value}` : part.name] as const)));
  return (ref: string, pin?: string) => {
    const title = titles.get(ref);
    if (title === undefined || !details.boxes[ref]) return undefined;
    if (pin === undefined) return {ref, title};
    return PIN.test(pin) ? {ref, title: `${title}, pin ${pin}`} : undefined;
  };
}

// ---- The pictures at the top

function stage(site: Site, post: Post): Html {
  const {photos} = post;
  const board = post.files.pictures[0];
  const slides = photos.map((photo, i) => html`<figure class="slide" id="photo-${i + 1}" data-slide style="--blur:url('${site.file(post, photo.small)}')">
      <a href="${site.file(post, photo.name)}" data-zoom>${slideImage(site, post, photo, i === 0)}</a>${photo.caption && html`<figcaption>${photo.caption}</figcaption>`}</figure>`);
  if (!photos.length && board) {
    slides.push(html`<figure class="slide is-board" data-slide><img src="${site.file(post, board.name)}" width="${board.width}" height="${board.height}" alt="${`${post.title}, the board layout`}" fetchpriority="high"></figure>`);
  }
  return html`<section class="stage" aria-label="Pictures" data-stage>
    <div class="stage-screen" style="view-transition-name:build-${post.id}">
      <div class="slides" data-slides tabindex="0">${slides}</div>
      <div class="three-d" data-three-d hidden></div>
      <button type="button" class="stage-arrow is-left" data-step="-1" aria-label="Previous picture" hidden>${icon("left")}</button>
      <button type="button" class="stage-arrow is-right" data-step="1" aria-label="Next picture" hidden>${icon("right")}</button>
      <button type="button" class="button stage-3d" data-open-3d hidden>${icon("cube")}<span>Spin it in 3D</span></button>
    </div>
    ${photos.length > 1 && html`<div class="thumbs">${photos.map((photo, i) => html`<a href="#photo-${i + 1}" data-thumb="${i}"${i === 0 && raw(' aria-current="true"')}><img src="${site.file(post, photo.small)}" width="${photo.smallWidth}" height="${photo.smallHeight}" alt="Picture ${i + 1}" loading="lazy" decoding="async"></a>`)}</div>`}
  </section>`;
}

const slideImage = (site: Site, post: Post, photo: PostPhoto, first: boolean) => html`<img src="${site.file(post, photo.name)}" srcset="${srcset(site, post, photo)}" sizes="${STAGE_SIZES}"
        width="${photo.width}" height="${photo.height}" alt="${photoAlt(photo, post.title)}" ${first ? raw('fetchpriority="high"') : raw('loading="lazy" decoding="async"')}>`;

// ---- Beside the story

// LEDs on a board of their own: a reader's reaction lights one.
function reactions(post: Post): Html {
  return html`<div class="leds" data-leds>
      <p class="leds-title">Light one up</p>
      <div class="leds-row">${REACTIONS.map(({id, label}) => html`<button type="button" class="led led-${id}" data-react="${id}" aria-pressed="false">
        <span class="bulb" aria-hidden="true"></span><span class="led-label">${label}</span><span class="led-count" data-count>${(post.reactions[id] ?? 0).toLocaleString("en")}</span></button>`)}</div>
    </div>`;
}

function factList(post: Post): Html {
  const {details} = post;
  const {counts} = details;
  const facts: [SiteIcon, string, string | number][] = [
    ["board", "Board", details.board], ...(details.size ? [["ruler", "Size", details.size] as [SiteIcon, string, string]] : []),
    ["chip", "Parts", counts.parts], ["wire", "Wires", counts.wires], ...(counts.joints ? [["iron", "Solder joints", counts.joints] as [SiteIcon, string, number]] : []),
    // Once or twice may be its author looking.
    ...(post.opened > 2 ? [["eye", "Copies opened", post.opened] as [SiteIcon, string, number]] : []),
  ];
  return html`<dl class="side-card facts">${facts.map(([name, label, value]) => html`<div>${icon(name)}<dt>${label}</dt><dd>${typeof value === "number" ? value.toLocaleString("en") : value}</dd></div>`)}</dl>`;
}

// ---- The board

const VIEW_NAMES: Record<PictureKind, string> = {top: "Layout", circuit: "Circuit", bottom: "Solder side", schematic: "Schematic", breadboard: "Breadboard"};
const VIEW_ALTS: Record<PictureKind, string> = {
  top: "the board layout from above", circuit: "the circuit view, each connection in its own colour", bottom: "the solder side, seen from below",
  schematic: "the schematic", breadboard: "the breadboard layout",
};

function boardSection(site: Site, post: Post): Html {
  const {details} = post;
  const {pictures} = post.files;
  return html`<section class="board" id="board">
    <div class="board-inner">
      <h2>The board</h2>
      <p class="board-note">Every picture here is drawn from the project itself, so it matches what opens in the designer.</p>
      <div class="board-columns">
        <div class="board-pictures" data-views>
          ${pictures.length > 1 && html`<div class="views" role="tablist" aria-label="How to show the board">${pictures.map(({kind}, i) =>
            html`<button type="button" role="tab" id="tab-${kind}" aria-controls="view-${kind}" aria-selected="${i === 0 ? "true" : "false"}"${i > 0 && raw(' tabindex="-1"')} data-view="${kind}">${VIEW_NAMES[kind]}</button>`)}</div>`}
          ${pictures.map(({kind, name, width, height}, i) => html`<figure class="view${kind === "schematic" ? " is-paper" : ""}" id="view-${kind}" data-kind="${kind}"${pictures.length > 1 && html` role="tabpanel" aria-labelledby="tab-${kind}"`}>
            <a href="${site.file(post, name)}" data-zoom><span class="view-frame"><img src="${site.file(post, name)}" width="${width}" height="${height}" alt="${`${post.title}: ${VIEW_ALTS[kind]}`}" loading="lazy" decoding="async">${i === 0 && html`<span class="spot" data-spot hidden></span>`}</span></a>
            <figcaption>${VIEW_NAMES[kind]}</figcaption></figure>`)}
        </div>
        <div class="board-parts">
          <h3>Parts <span>${details.counts.parts}</span></h3>
          ${partsTable(details)}
        </div>
      </div>
      <div class="folds">
        ${stepsFold(site, post)}
        ${wiresFold(details)}
        ${netsFold(details)}
      </div>
    </div>
  </section>`;
}

const rest = (count: number | undefined, what: string) => count ? html`<p class="more">and ${plural(count, `more ${what}`)} in the project itself.</p>` : "";

function partsTable(details: BoardDetails): Html {
  return html`<div class="scroller"><table class="parts">
    <thead><tr><th scope="col">Part</th><th scope="col">Value</th><th scope="col">Qty</th><th scope="col">Name</th></tr></thead>
    <tbody>${details.parts.map(part => html`<tr>
      <td><span class="part-name">${part.icon ? html`<img src="${part.icon}" width="24" height="24" alt="" loading="lazy" decoding="async">` : html`<span class="part-blank"></span>`}<span>${part.name}</span></span></td>
      <td>${part.value ?? ""}</td><td>${part.refs.length}</td>
      <td class="refs">${part.refs.map(ref => details.boxes[ref] ? html`<button type="button" class="ref" data-ref="${ref}">${ref}</button>` : html`<span class="ref">${ref}</span>`)}</td></tr>`)}</tbody>
  </table></div>${rest(details.more?.parts, "kind of part")}`;
}

// Open from the start only while it's short: a big board has a hundred lines of it.
const SHORT_STEPS = 16;

function stepsFold(site: Site, post: Post): Html | false {
  const {steps, more} = post.details;
  if (!steps.length) return false;
  const lines = steps.reduce((sum, step) => sum + step.items.length, 0);
  return html`<details class="fold"${lines <= SHORT_STEPS && raw(" open")}><summary>${icon("steps")}How to build it <span>${plural(steps.length, "step")}</span></summary>
    <p class="fold-note">Work through it with ticks and pictures in the <a href="${site.buildGuide(post)}">step-by-step guide</a>.</p>
    <ol class="steps">${steps.map(step => html`<li><h3>${step.title}${step.copperSide && html`<span class="side-tag">Copper side up</span>`}</h3>${step.note && html`<p>${step.note}</p>`}
      <ul>${step.items.map(item => html`<li><b>${item.name}</b> ${item.what}${item.where && html`<span>${item.where}</span>`}${item.tip && html`<em>${item.tip}</em>`}</li>`)}</ul></li>`)}</ol>${rest(more?.steps, "line")}</details>`;
}

function wiresFold(details: BoardDetails): Html | false {
  if (!details.wires.length) return false;
  return html`<details class="fold"><summary>${icon("wire")}Wires to cut <span>${plural(details.counts.wires, "wire")}</span></summary>
    ${details.wireNote && html`<p class="fold-note">${details.wireNote}</p>`}
    <div class="scroller"><table><thead><tr><th scope="col">Wire</th><th scope="col">What</th><th scope="col">Colour</th><th scope="col">Cut</th><th scope="col">Strip</th></tr></thead>
    <tbody>${details.wires.map(wire => html`<tr><td><b>${wire.name}</b></td><td>${wire.what}</td><td><span class="swatch"${wire.swatch && html` style="--wire:${wire.swatch}"`}></span>${wire.color}</td><td class="number">${wire.cut}</td><td>${wire.strip ?? ""}</td></tr>`)}</tbody></table></div>${rest(details.more?.wires, "wire")}</details>`;
}

function netsFold(details: BoardDetails): Html | false {
  if (!details.nets.length) return false;
  return html`<details class="fold"><summary>${icon("nets")}What's connected to what <span>${plural(details.counts.nets, "net")}</span></summary>
    <p class="fold-note">Each line is one net: pins the board joins together.</p>
    <ul class="nets">${details.nets.map(net => html`<li><b>${net.rail && icon(net.rail === "ground" ? "ground" : "bolt")}${net.name}</b><span>${net.pins.map(pin => html`<code>${pin}</code>`)}</span></li>`)}</ul>${rest(details.more?.nets, "net")}</details>`;
}

// ---- Reporting

const reportDialog = () => html`<dialog class="report" data-report-dialog aria-labelledby="report-title">
  <form method="dialog">
    <h2 id="report-title">What's wrong with this build?</h2>
    ${REPORT_REASONS.map(({id, label}, i) => html`<label><input type="radio" name="reason" value="${id}"${i === 0 && raw(" checked")}>${label}</label>`)}
    <label class="report-note">Anything a maintainer should know<textarea name="note" rows="3" maxlength="500"></textarea></label>
    <p class="report-result" role="status"></p>
    <p class="report-actions"><button type="submit" class="button" value="cancel" formnovalidate>Cancel</button><button type="button" class="button primary" data-send-report>Send</button></p>
  </form>
</dialog>`;
