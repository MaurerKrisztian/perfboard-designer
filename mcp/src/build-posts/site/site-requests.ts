import {isBuildStage, COMMENT_ID, MAX_DESCRIPTION_LENGTH, POST_ID, postIdInPath, postTag, type ProjectFile, readProjectFile} from "../../editor";
import {boardDetails, DETAILS_VERSION} from "../board-details";
import {commentsOn} from "../comments";
import {BuildPostsEnv, buildPostsOn, BuildPostsOn, Later, sitePage, WhoIsHere} from "../env";
import {contentType, getFile, isFileName, readTextFile} from "../files";
import {keptPage, PAGE_SECONDS} from "../page-cache";
import {type BoardType, Post, type PostOrder, Posts} from "../posts";
import {handleReader} from "../readers";
import {feed, robots, sitemap} from "./feeds";
import {AUTHOR_WORTH_FINDING, authorPage, galleryPage, type ListPlace, missingPage, PAGE_SIZE, rulesPage, searchPage, TAG_WORTH_FINDING} from "./gallery-pages";
import {layout} from "./layout";
import {html} from "./html";
import {postPage} from "./post-page";
import {assetFile, Site} from "./site";

// The builds site (docs/build-posts.md): every request to its address comes here, and nothing else the Worker does
// is there. Its pages are whole HTML documents, made from the database and kept for a few minutes (page-cache.ts).
//   /  /top/  /stripboard/  /tag/<tag>/     lists of builds, each with /page/<n>/ after it
//   /<title>-<id>/                          a build
//   /by/<author>/  /search/?q=  /rules/
//   /media/<id>/<file>                      a build's photos and board pictures
//   /boards/<id>.json                       its board, as the editor opens it
//   /assets/<file>                          the site's own style, script and fonts
//   /sitemap.xml  /feed.xml  /robots.txt
//   /api/<action>                           what readers do (../readers.ts)

const HTML = "text/html; charset=utf-8";
const FOR_GOOD = "public, max-age=31536000, immutable";
const BOARDS: BoardType[] = ["perfboard", "stripboard", "breadboard"];
// The pages but a build's, whose slash was left out.
const PAGE = /^(?:\/(?:top|perfboard|stripboard|breadboard|tag\/[^/]+))?(?:\/page\/\d+)?$|^\/(?:by\/[^/]+|search|library|rules)$/;
// How long a browser may show a page without asking whether it's still the one.
const BROWSER_SECONDS = 30;
const PICTURE_SECONDS = 600;

export async function handleBuildsRequest(request: Request, env: BuildPostsEnv, path: string, later: Later, whoIsHere: WhoIsHere = async () => undefined): Promise<Response> {
  if (!buildPostsOn(env)) return plain(404, "Published builds are turned off on this server.");
  const get = request.method === "GET" || request.method === "HEAD";
  try {
    if (path.startsWith("/api/")) return await handleReader(request, env, path.slice("/api/".length), later, whoIsHere);
    if (request.method === "OPTIONS" && path.startsWith("/boards/")) return new Response(null, {status: 204, headers: ANY_SITE});
    if (!get) return plain(405, "Method not allowed.");
    const response = path.startsWith("/comment-images/") ? await commentPicture(env, path, whoIsHere) : await answer(request, env, path, later);
    return request.method === "HEAD" ? new Response(null, response) : response;
  } catch (err) {
    console.error(err);
    return plain(500, "Something went wrong on the server. Try again in a minute.");
  }
}

async function answer(request: Request, env: BuildPostsOn, path: string, later: Later): Promise<Response> {
  const site = new Site(env);
  if (path.startsWith("/assets/") || path === "/favicon.png" || path === "/favicon.ico") return asset(path);
  if (path.startsWith("/media/")) return kept(env, later, path, PICTURE_SECONDS, () => picture(env, path));
  if (path === "/robots.txt") return new Response(robots(site), {headers: {"Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600"}});
  // Archived layouts always recheck post visibility, even after moderation or deletion.
  if (path.startsWith("/boards/") && path.split("/").length > 3) return board(env, site, path);
  if (path.startsWith("/boards/")) return kept(env, later, path, PAGE_SECONDS, () => board(env, site, path));

  if (path === "/sitemap.xml") return kept(env, later, path, 600, async () => xml("application/xml", await sitemapText(env, site)));
  if (path === "/feed.xml") return kept(env, later, path, 600, async () => xml("application/rss+xml", feed(site, await new Posts(env).cards({}, 30))));

  // Every page has one address, which ends in a slash. (A build's own page goes on to its right one by itself.)
  const url = new URL(request.url);
  if (/\.\w{2,5}$/.test(path)) return plain(404, "There's no such file.");
  if (!path.endsWith("/") && PAGE.test(path)) return redirect(site.url(`${path}/`) + url.search);
  if (path === "/library/") return page(request, site, document(layout(site, {
    title: "My library | Community builds", heading: "My library", description: "Private collections and updates from the builds and makers you follow.", path, noindex: true,
    body: html`<section class="wrap library"><h1>My library</h1><p>Your collections and updates are private.</p>
      <div data-library-panel aria-live="polite">Loading your library…</div></section>`,
  })));
  if (path === "/search/") return page(request, site, await searchFor(env, site, url.searchParams.get("q")));
  // Only unfiltered pages share the path cache. A filter must never prime the default gallery.
  const filters = url.searchParams;
  const filtered = ["stage", "feedback", "board", "tag", "show"].some(key => filters.has(key));
  const response = filtered ? await makePage(env, site, path, later, filters)
    : await keptPage(env, later, path, PAGE_SECONDS, () => makePage(env, site, path, later));
  return response.headers.get("Content-Type") === HTML ? page(request, site, response) : response;
}

// ---- Pages

async function makePage(env: BuildPostsOn, site: Site, path: string, later: Later, filters?: URLSearchParams): Promise<Response> {
  const posts = new Posts(env);
  if (path === "/rules/") return document(rulesPage(site));

  const [, list, , number] = /^(\/|\/top\/|\/(?:perfboard|stripboard|breadboard)\/|\/tag\/[a-z0-9-]{2,24}\/)(page\/(\d{1,5})\/)?$/.exec(path) ?? [];
  if (list) {
    // The first page has no number.
    if (number && Number(number) < 2) return redirect(site.url(list));
    if (number?.startsWith("0")) return redirect(site.url(`${list}page/${Number(number)}/`));
    return await gallery(posts, site, list, number ? Number(number) : 1, filters) ?? missing(posts, site, false);
  }
  if (/^\/tag\/[^/]+\/$/.test(path)) {
    const tag = postTag(decoded(path.slice("/tag/".length, -1)));
    return tag.length > 1 ? redirect(site.tag(tag)) : missing(posts, site, false);
  }
  const [, handle] = /^\/by\/([a-z0-9-]{1,60})\/$/.exec(path) ?? [];
  if (handle) {
    const author = await posts.authorByHandle(handle);
    if (!author || author.blocked || author.banned) return missing(posts, site, false);
    const [cards, total, made, stats, discussions] = await Promise.all([
      posts.cards({author: author.id}, 100), posts.count({author: author.id}), posts.cards({madeBy: author.id}, 100),
      posts.db.first<{comments: number; followers: number}>(`SELECT count(*) AS comments,
        (SELECT count(*) FROM follows WHERE kind = 'author' AND target = ?1) AS followers
        FROM comments c JOIN posts p ON p.id = c.postId
        WHERE c.authorId = ?1 AND c.status = 'live' AND p.status = 'live' AND p.hidden = 0`, author.id),
      posts.db.all<{id: string; slug: string; title: string; at: number}>(`SELECT p.id, p.slug, p.title, max(c.publishedAt) AS at
        FROM comments c JOIN posts p ON p.id = c.postId
        WHERE c.authorId = ? AND c.status = 'live' AND c.made = 0 AND p.status = 'live' AND p.hidden = 0
        GROUP BY p.id ORDER BY at DESC LIMIT 5`, author.id),
    ]);
    return stats && (total || stats.comments) ? document(authorPage(site, author, cards, total, made, {...stats, discussions})) : missing(posts, site, false);
  }
  const id = postIdInPath(path);
  return id ? buildPage(env, posts, site, id, path, later) : missing(posts, site, false);
}

const decoded = (text: string) => {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
};

async function gallery(posts: Posts, site: Site, path: string, page: number, filters?: URLSearchParams): Promise<Response | undefined> {
  const board = BOARDS.find(name => path === `/${name}/`) ?? BOARDS.find(name => name === filters?.get("board"));
  const tag = /^\/tag\/(.+)\/$/.exec(path)?.[1] ?? (path === "/top/" ? postTag(filters?.get("tag") ?? "") : "");
  if (tag) {
    // A tag in its one spelling, and the boards have lists of their own.
    if (BOARDS.includes(tag as BoardType)) return redirect(site.url(`/${tag}/`));
    const normalized = postTag(tag);
    if (normalized.length < 2) return undefined;
    if (normalized !== tag) return redirect(site.tag(normalized));
  }
  const show = filters?.get("show");
  const order: PostOrder = path === "/top/" ? "loved" : show === "updated" || show === "unanswered" ? show : "new";
  const stage = filters?.get("stage");
  const feedback = filters?.get("feedback") === "1";
  const place: ListPlace = {order, board, tag: tag || undefined, stage: isBuildStage(stage) ? stage : undefined, feedback};
  const front = order === "new" && path === "/" && page === 1 && !place.stage && !feedback && !board;
  const [counts, cards, tags, boards, featured] = await Promise.all([
    posts.stageCounts(place), posts.cards(place, PAGE_SIZE, (page - 1) * PAGE_SIZE), posts.tags(2, 14), posts.boards(), front ? posts.featured(1) : [],
  ]);
  const total = counts[place.stage ?? "all"];
  if ((page > 1 || (tag && !board && !place.stage && !feedback && order === "new")) && !cards.length) return undefined;
  // The front page shows one large: a moderator's pick, else the newest, once there are enough to show others too.
  const large = cards.length > 1 ? featured[0] ?? (front && cards.length > 3 ? cards[0] : undefined) : undefined;
  return document(galleryPage(site, {
    place, path, page, total, counts, tags, boards: boards.map(({board}) => board), cards: cards.filter(card => card.id !== large?.id), ...(large ? {large: {post: large, picked: !!featured[0]}} : {}),
  }));
}

async function buildPage(env: BuildPostsOn, posts: Posts, site: Site, id: string, path: string, later: Later): Promise<Response> {
  const post = await posts.post(id);
  if (!post) return missing(posts, site, await posts.isGone(id));
  if (post.hidden || post.status === "removed") return missing(posts, site, true);
  const right = `/${post.slug}-${post.id}/`;
  if (path !== right) return redirect(site.url(right));
  await refreshDetails(env, posts, post, later);
  const [related, authorPosts, comments, settings, revisions, source, remixes] = await Promise.all([
    posts.related(post, 3), posts.count({author: post.authorId}), commentsOn(posts, post), posts.settings(), posts.revisions(post),
    post.remixOf ? posts.post(post.remixOf) : undefined, posts.cards({source: post.id}, 12),
  ]);
  const original = source && source.status === "live" && !source.hidden ? source : undefined;
  return document(postPage(site, {post: {...post, revisions, original}, remixes, related: related.filter(card => !remixes.some(other => other.id === card.id)), authorPosts, ...(comments.total || settings.comments !== "off" ? {comments} : {})}));
}

// What the page says of the board, worked out again when an older Worker did it.
async function refreshDetails(env: BuildPostsOn, posts: Posts, post: Post, later: Later): Promise<void> {
  if (post.details.version === DETAILS_VERSION) return;
  const text = await readTextFile(env, post.id, post.files.board);
  if (!text) return;
  post.details = boardDetails(readProjectFile(JSON.parse(text)).project, sitePage(env, ""));
  later(posts.db.run("UPDATE posts SET details = ? WHERE id = ? AND revision = ?", JSON.stringify(post.details), post.id, post.revision));
}

async function missing(posts: Posts, site: Site, gone: boolean): Promise<Response> {
  return document(missingPage(site, gone, await posts.cards({}, 3)), gone ? 410 : 404);
}

async function searchFor(env: BuildPostsOn, site: Site, asked: string | null): Promise<Response> {
  const query = (asked ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
  const posts = new Posts(env);
  const [cards, tags] = await Promise.all([query ? posts.cards({search: query, order: "loved"}, 48) : [], posts.tags(1, 30)]);
  return document(searchPage(site, query, cards, tags));
}

async function sitemapText(env: BuildPostsOn, site: Site): Promise<string> {
  const posts = new Posts(env);
  const [listed, tags, boards, authors] = await Promise.all([
    posts.listed(20_000), posts.tags(TAG_WORTH_FINDING, 1000), posts.boards(), posts.authors(AUTHOR_WORTH_FINDING, 5000),
  ]);
  return sitemap(site, {posts: listed, tags: tags.map(({tag}) => tag), boards: boards.map(({board}) => board), authors});
}

// ---- Files

const ANY_SITE = {"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS"};
// A picture opened on its own is still only a picture: nothing in an SVG may run or load.
const PICTURE_POLICY = "default-src 'none'; img-src data:; style-src 'unsafe-inline'";

// Never serve these from the public media cache. Moderation can change visibility at any time.
async function commentPicture(env: BuildPostsOn, path: string, whoIsHere: WhoIsHere): Promise<Response> {
  const [, , id, name] = path.split("/");
  const missing = () => plain(404, "There's no such picture.");
  if (!COMMENT_ID.test(id) || !isFileName(name) || !name.startsWith("comment-")) return missing();
  const row = await new Posts(env).db.first<{postId: string; sub: string; visible: number}>(
    `SELECT c.postId, a.sub, (c.status = 'live' AND a.blocked = 0 AND a.banned = 0) AS visible
      FROM comments c JOIN posts p ON p.id = c.postId JOIN authors a ON a.id = c.authorId
      WHERE c.id = ? AND p.hidden = 0 AND p.status != 'removed' AND ? IN (SELECT value FROM json_each(c.images))`, id, name);
  if (!row || (!row.visible && await whoIsHere() !== row.sub)) return missing();
  const file = await getFile(env, row.postId, name);
  return file ? new Response(file.body, {headers: {
    "Content-Type": contentType(name), "Cache-Control": "private, no-store", "Content-Security-Policy": PICTURE_POLICY, "X-Content-Type-Options": "nosniff",
  }}) : missing();
}

async function picture(env: BuildPostsOn, path: string): Promise<Response> {
  const [, , id, name] = path.split("/");
  if (!POST_ID.test(id) || !name || !isFileName(name) || name.startsWith("comment-") || name.endsWith(".json")) return plain(404, "There's no such picture.");
  const post = await new Posts(env).whereabouts(id);
  if (!post || post.hidden || post.status === "removed") return plain(post ? 410 : 404, "This picture isn't here any more.");
  const file = await getFile(env, id, name);
  if (!file) return plain(404, "There's no such picture.");
  return new Response(file.body, {
    headers: {
      "Content-Type": contentType(name), "Cache-Control": FOR_GOOD, "Content-Security-Policy": PICTURE_POLICY, "X-Content-Type-Options": "nosniff",
      // The moderation page and link previews on other sites show them.
      "Access-Control-Allow-Origin": "*", "Cross-Origin-Resource-Policy": "cross-origin",
    },
  });
}

// The board of a build as anyone opens it: its story and whose it is go with it as the project's description, so a
// copy still says where it came from.
async function board(env: BuildPostsOn, site: Site, path: string): Promise<Response> {
  const [, id, version] = /^\/boards\/([a-z0-9]{6})(?:\/v([1-9]\d{0,8}))?\.json$/.exec(path) ?? [];
  const posts = new Posts(env);
  const post = id && POST_ID.test(id) ? await posts.post(id) : undefined;
  if (!post || post.hidden || post.status === "removed") return new Response("There's no such board.\n", {status: post ? 410 : 404, headers: {...ANY_SITE, "Content-Type": "text/plain; charset=utf-8"}});
  const archived = version && await posts.db.first<{board: string; revisionNote: string}>(
    "SELECT board, revisionNote FROM boardRevisions WHERE postId = ? AND revision = ?", post.id, Number(version));
  const name = version ? archived && archived.board : post.files.board;
  const text = name && await readTextFile(env, post.id, name);
  if (!text) return new Response("There's no such board.\n", {status: 404, headers: ANY_SITE});
  const credit = `Copied from [${post.title.replace(/[[\]]/g, " ")}](${site.url(`/${post.slug}-${post.id}/`)}) by ${post.authorName}.`;
  const words = archived ? `Version ${version}${archived.revisionNote ? " · " + archived.revisionNote : ""}` : [post.story, post.summary].find(words => words && words.length + credit.length + 2 <= MAX_DESCRIPTION_LENGTH);
  const project: ProjectFile = {...JSON.parse(text) as ProjectFile, description: words ? `${words}\n\n${credit}` : credit};
  return new Response(JSON.stringify(project), {
    headers: {...ANY_SITE, "Content-Type": "application/json; charset=utf-8", "Cache-Control": version ? "no-store" : `public, max-age=${BROWSER_SECONDS}`, "X-Robots-Tag": "noindex", "X-Content-Type-Options": "nosniff"},
  });
}

function asset(path: string): Response {
  const asked = path === "/favicon.ico" ? "favicon.png" : path.slice(path.lastIndexOf("/") + 1);
  const name = asked.replace(/-[0-9a-f]{10}(?=\.\w+$)/, "");
  const found = Object.hasOwn(SITE_ASSETS, name) ? SITE_ASSETS[name] : undefined;
  if (!found) return plain(404, "There's no such file.");
  const body = found.text ?? Uint8Array.from(atob(found.base64 ?? ""), character => character.charCodeAt(0));
  return new Response(body, {
    headers: {
      "Content-Type": found.type, "X-Content-Type-Options": "nosniff", "Access-Control-Allow-Origin": "*",
      // An older page asking for the version before this one gets this one, but isn't to keep it under that name.
      "Cache-Control": asked === assetFile(name) ? FOR_GOOD : "public, max-age=300",
    },
  });
}

// ---- Answers

const plain = (status: number, message: string) => new Response(`${message}\n`, {status, headers: {"Content-Type": "text/plain; charset=utf-8", "X-Content-Type-Options": "nosniff"}});
const document = (html: string, status = 200) => new Response(html, {status, headers: {"Content-Type": HTML}});
const redirect = (url: string) => new Response(null, {status: 301, headers: {Location: url, "Cache-Control": "public, max-age=300"}});
const xml = (type: string, text: string) => new Response(text, {headers: {"Content-Type": `${type}; charset=utf-8`, "Cache-Control": "public, max-age=600"}});

async function kept(env: BuildPostsOn, later: Later, path: string, seconds: number, make: () => Promise<Response>): Promise<Response> {
  const response = await keptPage(env, later, path, seconds, make);
  // The copy kept here says how long it's kept here; a browser keeps a file, which never changes, for good.
  if (!path.startsWith("/media/") || response.status !== 200) return response;
  const file = new Response(response.body, response);
  file.headers.set("Cache-Control", FOR_GOOD);
  return file;
}

// A page as it leaves: with what it may load and do, and its fingerprint, so one that hasn't changed isn't sent again.
async function page(request: Request, site: Site, made: Response): Promise<Response> {
  const text = await made.text();
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
  const tag = `W/"${[...digest.subarray(0, 10)].map(byte => byte.toString(16).padStart(2, "0")).join("")}"`;
  const headers = new Headers({
    "Content-Type": HTML, "Cache-Control": `public, max-age=${made.status === 200 ? BROWSER_SECONDS : 0}`, ETag: tag,
    "Content-Security-Policy": policy(site), "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()", "Strict-Transport-Security": "max-age=31536000",
  });
  if (made.status === 200 && request.headers.get("If-None-Match") === tag) return new Response(null, {status: 304, headers});
  return new Response(text, {status: made.status, headers});
}

// Only the site's own script runs, and Google Analytics' once a visitor allows it (consent.js), whatever ends up in a
// page's text.
function policy(site: Site): string {
  const mainSite = new URL(site.editor).origin;
  return [
    "default-src 'none'",
    "script-src 'self' https://www.googletagmanager.com",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    `img-src 'self' blob: data: ${mainSite} https://www.googletagmanager.com https://*.google-analytics.com`,
    "connect-src 'self' https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com",
    `frame-src ${mainSite}`,
    "form-action 'self'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
  ].join("; ");
}
