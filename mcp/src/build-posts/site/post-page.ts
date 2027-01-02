import {type BoardRevision, postArticle, POST_LIMITS, REPORT_REASONS, tagName} from "../../editor";
import type {PostComments} from "../comments";
import type {Post, PostCard} from "../posts";
import {BOARD_NAMES, card, grid, photoAlt, plural, srcset} from "./cards";
import {commentReportDialog, commentsSection} from "./comments-section";
import {wordCount} from "./feeds";
import {Html, html, raw, scriptJson} from "./html";
import {icon} from "./icons";
import {layout, type PagePicture} from "./layout";
import type {Site} from "./site";
import {articleData, breadcrumbs} from "./structured-data";

// A build's own page. All of it is in the HTML: its words, the board's pictures, the parts, the wires, the
// connections and the steps to build it in, for readers without scripts as for search engines. The page's script
// (browser/site-page.ts) finds what it brings to life by the data- attributes here.

export interface PostView {
  post: Post & {revisions?: BoardRevision[]; original?: PostCard};
  remixes?: PostCard[];
  related: PostCard[];
  // How many builds its author has on the site.
  authorPosts: number;
  // What readers wrote under it; undefined while nobody can and nobody has.
  comments?: PostComments;
}

// As wide as the page's middle.
const STAGE_SIZES = "(min-width: 1180px) 1132px, 100vw";

export function postPage(site: Site, {post, related, authorPosts, comments, remixes = []}: PostView): string {
  const {details} = post;
  // Older builds can still have a blank SVG on file after their details are refreshed.
  if (details.hasSchematic === false) {
    const pictures = post.files.pictures.filter(picture => picture.kind !== "schematic");
    post = {...post, files: {...post.files, pictures}};
  }
  const url = site.url(`/${post.slug}-${post.id}/`);
  const [first] = post.photos;
  const boardName = BOARD_NAMES[post.boardType];
  const preview: PagePicture | undefined = post.files.preview
    ? {url: site.file(post, post.files.preview), ...sizeOf(POST_LIMITS.preview), alt: `${post.title}, a ${boardName.toLowerCase()} build by ${post.authorName}`}
    : first && {url: site.file(post, first.name), width: first.width, height: first.height, alt: photoAlt(first, post.title)};
  const facts = `${plural(details.counts.parts, "part")} on ${boardName.toLowerCase()}, by ${post.authorName}.`;
  const body = html`
<article class="post" data-post="${post.id}" data-revision="${post.revision ?? 1}">
  ${notice(post)}
  ${postArticle(site, post, authorPosts, comments?.total)}
  ${comments && commentsSection(site, post, comments)}
  <footer class="post-foot">
    <p>Is something wrong with this build? <button type="button" class="text-button" data-report hidden>${icon("flag")}Report it</button></p>
  </footer>
</article>
${remixes.length > 0 && html`<section class="wrap more-builds"><h2 class="row-title">Remixes of this build</h2>${grid(remixes.map(other => card(site, other, {heading: 3})))}</section>`}
${related.length > 0 && html`<section class="wrap more-builds"><h2 class="row-title">More builds</h2>${grid(related.map(other => card(site, other, {heading: 3})))}</section>`}
${reportDialog()}
${comments && commentReportDialog()}
<script type="application/json" id="post-data">${scriptJson({
  versions: post.revisions?.map(item => item.revision), boxes: details.boxes, paths: details.paths, threeD: site.threeD(post), kinds: post.files.pictures.map(picture => picture.kind), title: post.title, text: post.summary,
})}</script>`;

  return layout(site, {
    title: pageTitle(post, boardName), heading: post.title, description: `${post.summary}${/[.!?…]$/.test(post.summary) ? "" : "."} ${facts}`,
    path: `/${post.slug}-${post.id}/`, noindex: post.status !== "live", ...(preview ? {picture: preview} : {}),
    article: {published: post.publishedAt ?? post.createdAt, updated: Math.max(post.updatedAt, post.publishedAt ?? 0),
      author: authorPosts ? site.author(post.authorHandle) : undefined, tags: post.tags.map(tagName)},
    ...(first ? {preload: {url: site.file(post, first.name), srcset: srcset(site, post, first), sizes: STAGE_SIZES}} : {}),
    data: post.status !== "live" ? [] : [
      articleData(site, post, url, post.files.preview && preview ? {url: preview.url, width: preview.width, height: preview.height} : undefined, wordCount(post), comments?.total ?? 0),
      breadcrumbs([{name: "Builds", url: site.url("/")}, {name: `${boardName} projects`, url: site.url(`/${post.boardType}/`)}, {name: post.title, url}]),
    ],
    body,
  });
}

const sizeOf = ({width, height}: {width: number; height: number}) => ({width, height});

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
