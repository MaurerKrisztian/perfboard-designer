import {type BoardRevision, type PostPhoto, REACTIONS, tagName} from "../project-file/build-post";
import type {BoardDetails, PictureKind} from "./board-details";
import {avatar, BOARD_NAMES, byline, date, labels, type PageLinks as Site, photoAlt, plural, type PostCard, reviewed, srcset} from "./cards";
import {Html, html, raw} from "./html";
import {icon, type SiteIcon} from "./icons";
import {storyHtml} from "./written";

// Only public fields belong in the render model. The same template runs on the site and in a private draft.
export interface Article extends PostCard {
  story: string;
  revisions?: BoardRevision[];
  original?: PostCard;
  details: BoardDetails;
}

const updatedLater = (post: Article) => post.updatedAt - (post.publishedAt ?? post.createdAt) > 24 * 60 * 60 * 1000;

export function postArticle(site: Site, post: Article, authorPosts: number, comments?: number): Html {
  const boardName = BOARD_NAMES[post.boardType];
  const {details} = post;
  const about = html`
      ${factList(post)}
      ${authorPosts > 0 && html`<a class="author-card" href="${site.author(post.authorHandle)}">${avatar(post.authorHandle)}<span><b>${post.authorName}</b><span>${authorPosts > 1 ? `See all ${authorPosts} builds` : "View profile"}</span></span>${icon("right")}</a>`}`;
  return html`
  <header class="post-head">
    <p class="crumbs"><a href="${site.url("/")}">Builds</a><span aria-hidden="true">/</span><a href="${site.url(`/${post.boardType}/`)}">${boardName}</a></p>
    <h1>${post.title}</h1>
    <p class="lead">${post.summary}</p>
    <div class="post-by">${byline(site, post, authorPosts > 0)}<span class="dot-list">${date(post.publishedAt ?? post.createdAt)}${updatedLater(post) && html`<span>updated ${date(post.updatedAt)}</span>`}${comments !== undefined && html`<span><a href="#comments" data-comment-link>${comments ? plural(comments, "comment") : "Add a comment"}</a></span>`}</span>
      ${reviewed(post)}
      ${labels(post, comments !== undefined)}</div>
    ${post.original && html`<p class="remix-credit">Remixed from <a href="${site.url(`/${post.original.slug}-${post.original.id}/`)}">${post.original.title}</a> by ${post.original.authorName}</p>`}
    <div class="build-tools">
      ${details.difficulty && html`<span title="Estimated from part count, solder joints, wire routes and board density">${details.difficulty} · estimated</span>`}
      <button class="button" type="button" data-follow-post>Follow build</button>
      <button class="button" type="button" data-save-post>Save</button>
      ${comments !== undefined && html`<a class="button" href="#comments" data-made>I built this${!!post.makes && html` · ${post.makes}`}</a>`}
    </div>
    ${historyOf(site, post)}
  </header>
  ${stage(site, post)}
  <div class="post-body">
    <div class="post-main">
      ${post.story ? html`<div class="story">${storyHtml(post.story, details, post.photos.map(photo =>
        html`<figure><img src="${site.file(post, photo.name)}" alt="${photoAlt(photo, post.title)}" loading="lazy">${photo.caption && html`<figcaption>${photo.caption}</figcaption>`}</figure>`))}</div>` : html`<div class="post-overview">${about}</div>`}
      ${post.tags.length > 0 && html`<nav class="chips post-tags" aria-label="Tags">${post.tags.map(tag => post.status === "live"
        ? html`<a class="chip" href="${site.tag(tag)}">${tagName(tag)}</a>` : html`<span class="chip">${tagName(tag)}</span>`)}</nav>`}
    </div>
    <aside class="post-side">
      ${reactions(post)}
      <div class="side-card">
        <a class="button primary wide" href="${site.editor}#open-build=${post.id}" data-original hidden>${icon("open")}Open original project</a>
        <a class="button primary wide" href="${site.openCopy(post)}" data-opened>${icon("open")}Open a copy in the designer</a>
        <a class="button wide" href="${site.buildGuide(post)}">${icon("steps")}Build it step by step</a>
        <p class="side-links"><button type="button" class="text-button" data-share hidden>${icon("share")}Share</button><a class="text-button" href="${site.board(post)}" download="${post.slug}.json">${icon("download")}Project file</a></p>
        <p class="side-links"><span data-owner-prompt>Your build?</span> <a href="${site.editor}#edit-build=${post.id}">Update board or edit post</a></p>
      </div>
      ${post.story && about}
    </aside>
  </div>
  ${boardSection(site, post, comments !== undefined)}
  ${post.feedback && post.question && html`<aside class="feedback-question wrap">
    <strong>${post.authorName} asks</strong><p>${post.question}</p>
    ${comments !== undefined && html`<a href="#comments">Join the discussion ↓</a>`}</aside>`}`;
}

function historyOf(site: Site, post: Article): Html | false {
  const [current, ...older] = post.revisions ?? [];
  if (!current || current.revision === 1) return false;
  return html`<details class="revision-history" id="versions">
    <summary><strong>Version ${current.revision}</strong>
      ${current.revisionNote && html`<span>${current.revisionNote}</span>`}<b>Version history</b></summary>
    ${older.length > 0 && html`<button class="button small" data-compare type="button">Compare versions</button>`}
    <ol>${[current, ...older].map(item => html`<li>
      ${item === current ? html`<strong>Version ${item.revision} · Current</strong>`
        : html`<a href="${site.revision(post, item.revision)}" target="_blank" rel="noopener">View version ${item.revision} ↗</a>`}
      ${date(item.revisionAt)}
      ${item.revisionNote && html`<p>${item.revisionNote}</p>`}
    </li>`)}
    </ol>
  </details>`;
}

// ---- The pictures at the top

function stage(site: Site, post: Article): Html {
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

const STAGE_SIZES = "(min-width: 1180px) 1132px, 100vw";

const slideImage = (site: Site, post: Article, photo: PostPhoto, first: boolean) => html`<img src="${site.file(post, photo.name)}" srcset="${srcset(site, post, photo)}" sizes="${STAGE_SIZES}"
        width="${photo.width}" height="${photo.height}" alt="${photoAlt(photo, post.title)}" ${first ? raw('fetchpriority="high"') : raw('loading="lazy" decoding="async"')}>`;

// ---- Beside the story

// LEDs on a board of their own: a reader's reaction lights one.
function reactions(post: Article): Html {
  return html`<div class="leds" data-leds>
      <p class="leds-title">Light one up</p>
      <div class="leds-row">${REACTIONS.map(({id, label}) => html`<button type="button" class="led led-${id}" data-react="${id}" aria-pressed="false">
        <span class="bulb" aria-hidden="true"></span><span class="led-label">${label}</span><span class="led-count" data-count>${(post.reactions[id] ?? 0).toLocaleString("en")}</span></button>`)}</div>
    </div>`;
}

function factList(post: Article): Html {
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

function boardSection(site: Site, post: Article, hasCommentsSection: boolean): Html {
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
          ${hasCommentsSection && html`<div class="pin-tools" hidden data-pin-tools>
            <button type="button" class="button" data-pick aria-pressed="false">Pin feedback</button>
            <select aria-label="Choose a part or wire to comment on" data-pin-options><option value="">Part or wire…</option></select>
            <span data-pick-tip hidden>Pick a part or wire on the layout.</span>
          </div>`}
          ${pictures.map(({kind, name, width, height}, i) => html`<figure class="view${kind === "schematic" ? " is-paper" : ""}" id="view-${kind}" data-kind="${kind}"${pictures.length > 1 && html` role="tabpanel" aria-labelledby="tab-${kind}"`}>
            <a href="${site.file(post, name)}" data-zoom><span class="view-frame"><img src="${site.file(post, name)}" width="${width}" height="${height}" alt="${`${post.title}: ${VIEW_ALTS[kind]}`}" loading="lazy" decoding="async">${i === 0 && html`<span class="spot" data-spot hidden></span>`}</span></a>
            <figcaption>${VIEW_NAMES[kind]}</figcaption></figure>`)}
        </div>
        <div class="board-parts">
          <div class="parts-heading">
            <h3 id="parts-heading">Parts <span>${details.counts.parts}</span></h3>
            ${hasCommentsSection && html`<a class="text-button" href="#comments">Jump to comments</a>`}
          </div>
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
  return html`<div class="scroller" role="region" aria-labelledby="parts-heading" tabindex="0"><table class="parts">
    <thead><tr><th scope="col">Part</th><th scope="col">Value</th><th scope="col">Qty</th><th scope="col">Name</th></tr></thead>
    <tbody>${details.parts.map(part => html`<tr>
      <td><span class="part-name">${part.icon ? html`<img src="${part.icon}" width="24" height="24" alt="" loading="lazy" decoding="async">` : html`<span class="part-blank"></span>`}<span>${part.name}</span></span></td>
      <td>${part.value ?? ""}</td><td>${part.refs.length}</td>
      <td class="refs">${part.refs.map(ref => details.boxes[ref] ? html`<button type="button" class="ref" data-ref="${ref}">${ref}</button>` : html`<span class="ref">${ref}</span>`)}</td></tr>`)}</tbody>
  </table></div>${rest(details.more?.parts, "kind of part")}`;
}

// Open from the start only while it's short: a big board has a hundred lines of it.
const SHORT_STEPS = 16;

function stepsFold(site: Site, post: Article): Html | false {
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
