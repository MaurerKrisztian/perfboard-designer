import assert from "node:assert/strict";
import {after, test} from "node:test";
import {createServer} from "vite";
import {storageOf} from "./fixtures/builds-storage.mjs";

// Readers' reactions and comments on published builds (docs/build-posts.md): what they may leave and see, and what
// moderators do with it, over the routes the site's pages and the moderation page call.
const vite = await createServer({
  configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true},
});
after(() => vite.close());
const {commentProblem, keptComment, COMMENT_LIMITS, COMMENT_ID} = await vite.ssrLoadModule("/src/project-file/build-post.ts");
const {handleBuildsRequest} = await vite.ssrLoadModule("/mcp/src/build-posts/site/site-requests.ts");
const {handleModeration} = await vite.ssrLoadModule("/mcp/src/build-posts/moderation.ts");
const {deleteAuthor, handleOwnBuilds, setAuthorBanned} = await vite.ssrLoadModule("/mcp/src/build-posts/publish.ts");
const {Posts} = await vite.ssrLoadModule("/mcp/src/build-posts/posts.ts");
const {DETAILS_VERSION} = await vite.ssrLoadModule("/mcp/src/build-posts/board-details.ts");

const SITE = "https://builds.perfboarddesigner.com", PAGE = "/blinker-z2w6em/";
// What the Worker's build puts there.
globalThis.SITE_ASSETS = new Proxy({}, {get: () => ({hash: "0"})});

// The site with one build on it, by Ada.
async function server(vars = {}) {
  const {env, bucket} = storageOf(vars);
  const kept = new Map(), sent = [];
  globalThis.caches = {default: {
    match: async ({url}) => kept.get(url)?.clone(), put: async ({url}, page) => void kept.set(url, page), delete: async ({url}) => kept.delete(url),
  }};
  globalThis.fetch = async (url, {body}) => {
    sent.push(JSON.parse(body).content);
    return new Response();
  };
  const waiting = [];
  const later = work => void waiting.push(work);
  const done = async response => {
    await Promise.all(waiting.splice(0));
    return {status: response.status, data: await response.json()};
  };
  const db = new Posts(env).db;
  await db.run("INSERT INTO authors (id, sub, name, handle, createdAt) VALUES ('ada', 'sub-ada', 'Ada', 'ada', 1)");
  await db.run(`INSERT INTO posts (id, authorId, slug, status, title, summary, tags, built, boardType, parts, wires, boardHash, createdAt, updatedAt, publishedAt, reviewedAt, flags, photos, files, story, details)
    VALUES ('z2w6em', 'ada', 'blinker', 'live', 'A blinker', 'It blinks.', '[]', 1, 'perfboard', 9, 2, 'hash', 1, 1, 1, 1, '[]', '[]', '{"board":"board-aaaaaaaaaa.json","pictures":[]}', '', ?)`,
    JSON.stringify({version: DETAILS_VERSION, counts: {parts: 9, wires: 2, solderPaths: 0, joints: 0, nets: 0}, parts: [{name: "Resistor", refs: ["R1"]}], boxes: {R1: [1, 2, 3, 4]}, wires: [], nets: [], steps: []}));
  const moderate = async (method, path, body, sub) => done(await handleModeration(new Request(`https://projects.perfboarddesigner.com/admin/${path}`, {method, body: body && JSON.stringify(body)}),
    env, sub ?? "admin", sub ? {admin: false, sub} : {admin: true, emailsOf: async subs => Object.fromEntries(subs.map(sub => [sub, `${sub}@example.test`]))}, later));
  return {
    env, db, kept, sent, bucket,
    image: (path, sub) => handleBuildsRequest(new Request(SITE + path), env, path, later, async () => sub),
    // Something a reader does on the build's page, signed in as `sub`.
    read: async (sub, action, body = {}, ip = "1.2.3.4") => done(await handleBuildsRequest(new Request(`${SITE}/api/${action}`, {
      method: "POST", body: JSON.stringify({post: "z2w6em", ...body}), headers: {Origin: SITE, "Content-Type": "application/json", "CF-Connecting-IP": ip},
    }), env, `/api/${action}`, later, async () => sub)),
    page: async () => {
      const page = await handleBuildsRequest(new Request(SITE + PAGE), env, PAGE, later);
      await Promise.all(waiting.splice(0));
      return page.text();
    },
    // What the moderation page asks: as an admin, or as the moderator whose account is `sub`.
    moderate,
    // Which comments wait (CommentRule).
    rule: comments => moderate("PUT", "build-settings", {open: true, approval: "flagged", reportLimit: 3, comments}),
    own: async (sub, path = "", method = "GET") => done(await handleOwnBuilds(new Request(`https://projects.perfboarddesigner.com/account/builds${path}`, {method}), env, sub, later)),
    ban: (sub, banned) => setAuthorBanned(env, sub, banned, later), forget: sub => deleteAuthor(env, sub, later),
  };
}
const say = (text, name = "Bo") => ({text, name});
const idOf = async ({db}, text) => (await db.first("SELECT id FROM comments WHERE text = ?", text)).id;

test("refreshing an older build hides a stored blank schematic without losing the board view", async () => {
  const site = await server();
  const files = {board: "board-aaaaaaaaaa.json", pictures: [
    {kind: "top", name: "top-aaaaaaaaaa.svg", width: 400, height: 300},
    {kind: "circuit", name: "circuit-aaaaaaaaaa.svg", width: 400, height: 300},
    {kind: "schematic", name: "schematic-aaaaaaaaaa.svg", width: 480, height: 320},
  ]};
  site.bucket.set("z2w6em/" + files.board, JSON.stringify({
    version: 9, board: {type: "perfboard", cols: 10, rows: 10}, pads: [], wires: [],
    placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: [], customIcs: [],
    schematic: {symbols: [], wires: [], labels: [], noConnects: [], texts: []},
  }));
  await site.db.run("UPDATE posts SET files = ?, details = json_set(details, '$.version', 2) WHERE id = 'z2w6em'", JSON.stringify(files));
  for (let visit = 0; visit < 2; visit++) {
    site.kept.clear();
    const page = await site.page();
    assert.match(page, /id="tab-top"/);
    assert.doesNotMatch(page, /tab-schematic|schematic-aaaaaaaaaa.svg/);
    assert.match(page, /"kinds":\["top","circuit"\]/);
  }
});

test("only somebody signed in reacts, once for each kind, wherever they are", async () => {
  const site = await server();
  const guest = await site.read(undefined, "react", {kind: "nice", on: true, visitor: "a-key-an-older-page-made-up"});
  assert.equal(guest.status, 401);
  assert.deepEqual((await site.read(undefined, "reactions")).data, {reactions: {}, mine: [], signedIn: false});

  assert.equal((await site.read("sub-ada", "reactions")).data.owner, true);
  assert.equal((await site.read("sub-bo", "reactions")).data.owner, undefined);
  const nice = {reactions: {nice: 1}, mine: ["nice"], signedIn: true};
  assert.deepEqual((await site.read("sub-bo", "react", {kind: "nice", on: true})).data, nice);
  assert.deepEqual((await site.read("sub-bo", "react", {kind: "nice", on: true}, "9.9.9.9")).data, nice, "another device is the same person");
  await site.read("sub-bo", "react", {kind: "clean", on: true});
  assert.deepEqual((await site.read("sub-cy", "react", {kind: "nice", on: true})).data, {reactions: {nice: 2, clean: 1}, mine: ["nice"], signedIn: true});
  assert.deepEqual((await site.read(undefined, "reactions")).data.mine, [], "nobody hears whose they are");
  assert.deepEqual((await site.read("sub-bo", "react", {kind: "nice", on: false})).data, {reactions: {nice: 1, clean: 1}, mine: ["clean"], signedIn: true});
  assert.equal((await site.read("sub-bo", "react", {kind: "nope", on: true})).status, 400);
});

test("an account that's deleted takes its reactions along, and those from before accounts stay", async () => {
  const site = await server();
  await site.db.run("INSERT INTO reactions (postId, visitor, kind, at) VALUES ('z2w6em', '0123456789abcdef0123456789abcdef', 'nice', 1)");
  await site.read("sub-bo", "react", {kind: "nice", on: true});
  await site.read("sub-bo", "react", {kind: "want", on: true});
  assert.equal((await site.own("sub-ada")).data.posts[0].newReactions, 3);
  await site.own("sub-ada", "/seen", "POST");
  await site.forget("sub-bo");
  assert.deepEqual((await site.read(undefined, "reactions")).data.reactions, {nice: 1});
  await site.read("sub-cy", "react", {kind: "clever", on: true});
  assert.equal((await site.own("sub-ada")).data.posts[0].newReactions, 1, "one that's gone isn't among those seen");
});

test("a comment has something in it, isn't endless, and hides nothing", () => {
  assert.equal(keptComment("  One\r\nTwo\u202e\n\n\n\n\nThree\u200b "), "One\nTwo\n\n\nThree");
  assert.equal(keptComment(12), "");
  assert.ok(commentProblem(""));
  assert.ok(commentProblem("**"));
  assert.equal(commentProblem("Ok"), undefined);
  assert.equal(commentProblem("a".repeat(COMMENT_LIMITS.text.max)), undefined);
  assert.match(commentProblem("a".repeat(COMMENT_LIMITS.text.max + 1)), /2,001 characters/);
});

test("only somebody signed in writes a comment, which is on the page at once", async () => {
  const site = await server();
  assert.match(await site.page(), /Nobody has said anything yet/);
  const guest = await site.read(undefined, "comments");
  assert.equal(guest.data.count, 0);
  assert.match(guest.data.form, /Sign in to comment/);
  assert.match(guest.data.form, /href="https:\/\/perfboarddesigner\.com\/sign-in\/#return=https%3A%2F%2Fbuilds\.perfboarddesigner\.com%2Fblinker-z2w6em%2F%23comments"/);
  assert.equal((await site.read(undefined, "comment", say("Hello there"))).status, 401);

  assert.match((await site.read("sub-bo", "comments")).data.form, /name="name"/);
  assert.match((await site.read("sub-bo", "comment", say("Hello there", " "))).data.error, /name/);
  assert.equal((await site.read("sub-bo", "comment", say("  "))).status, 400);
  assert.equal((await site.read("sub-bo", "comment", {...say("Hello there"), post: "aaaaaa"})).status, 404);

  const text = "Nice! Is R1 <script>alert(1)</script> enough?\n\n# Loud\n\n[bad](javascript:alert(1))";
  const {status, data} = await site.read("sub-bo", "comment", say(text));
  assert.equal(status, 200);
  assert.equal(data.status, "live");
  assert.equal(data.count, 1);
  assert.match(data.list, /data-delete-comment/);
  assert.match(data.form, /Commenting as <b>Bo<\/b>/);
  assert.match(await idOf(site, text), COMMENT_ID);
  const page = await site.page();
  for (const shown of [data.list, page]) {
    assert.match(shown, /&#60;script&#62;alert/);
    assert.doesNotMatch(shown, /<script>alert|href="javascript|<h\d[^>]*>Loud/);
    assert.match(shown, /data-ref="R1"/);
  }
  assert.doesNotMatch(page, /data-delete-comment/, "a page is kept for everyone");
  assert.match(page, /"commentCount":1/);
  // Somebody else can report it and not delete it.
  const other = await site.read("sub-cy", "comments");
  assert.match(other.data.list, /data-report-comment/);
  assert.doesNotMatch(other.data.list, /data-delete-comment/);
});

test("concurrent first comments are posted once and later comments cannot rename the author", async () => {
  const site = await server({BUILDS_WEBHOOK_URL: "https://discord.example/hook"});
  assert.match(await site.page(), /data-react="nice"[^]*?>Nice work<\/span>/);
  await site.rule("all");
  const send = () => site.read("sub-bo", "comment", say("Hello"));
  const replies = await Promise.all([send(), send()]);
  assert.deepEqual(replies.map(reply => reply.data.status), ["waiting", "waiting"]);
  assert.equal(site.sent.length, 1);
  assert.equal((await site.db.first("SELECT count(*) AS n FROM comments")).n, 1);
  const next = await site.read("sub-bo", "comment", say("Another", "Admin"));
  assert.match(next.data.form, /Commenting as <b>Bo<\/b>/);
  assert.doesNotMatch(next.data.list, /Admin/);
});

test("the same comment sent twice is there once, and a day has room for only so many", async () => {
  const site = await server();
  await site.read("sub-bo", "comment", say("Once"));
  const again = await site.read("sub-bo", "comment", say("Once"));
  assert.equal(again.data.count, 1);
  assert.equal(again.data.status, "live");
  for (let i = 1; i < COMMENT_LIMITS.perDay - 1; i++) assert.equal((await site.read("sub-bo", "comment", say(`Number ${i}`))).status, 200);
  const last = await Promise.all(["Last", "One more"].map(text => site.read("sub-bo", "comment", say(text))));
  assert.deepEqual(last.map(reply => reply.status).sort(), [200, 429]);
  assert.equal((await site.read("sub-cy", "comment", say("Mine", "Cy"))).status, 200);
});

test("whoever has builds comments under the name on them", async () => {
  const site = await server();
  assert.match((await site.read("sub-ada", "comments")).data.form, /Commenting as <b>Ada<\/b>/);
  const {data} = await site.read("sub-ada", "comment", say("Thank you", "Somebody else"));
  assert.match(data.list, /href="[^"]*\/by\/ada\/"><b>Ada<\/b><\/a><small class="builder-badge">/);
  assert.equal((await site.db.first("SELECT name FROM authors WHERE id = 'ada'")).name, "Ada");
});

test("every comment shows at once unless the settings say otherwise, with what's odd about it marked", async () => {
  const site = await server();
  const {data} = await site.read("sub-bo", "comment", say("CHEAP PARTS AT https://parts.example/now"));
  assert.equal(data.status, "live");
  assert.match(await site.page(), /CHEAP PARTS/);
  assert.equal((await site.moderate("GET", "build-comments")).data.total, 0);
  const [comment] = (await site.moderate("GET", "build-comments?list=live")).data.comments;
  assert.ok(comment.flags.some(({kind}) => kind === "links"));
});

test("a suspicious comment can wait for a moderator, and only its writer sees it", async () => {
  const site = await server({BUILDS_WEBHOOK_URL: "https://discord.example/hook"});
  await site.rule("flagged");
  const text = "Cheap parts at https://parts.example/now";
  const {data} = await site.read("sub-bo", "comment", say(text));
  assert.equal(data.status, "waiting");
  assert.equal(data.count, 0);
  assert.match(data.list, /Only you see this for now/);
  assert.match(site.sent[0], /waiting for you on "A blinker" by Bo[^]*#comment-[a-z0-9]{8}\nModerate: https:\/\/perfboarddesigner\.com\/moderate\/#comments$/);
  assert.doesNotMatch((await site.read("sub-cy", "comments")).data.list, /Cheap parts/);
  assert.doesNotMatch(await site.page(), /Cheap parts/);

  const queue = (await site.moderate("GET", "build-comments?list=queue")).data;
  assert.equal(queue.total, 1);
  assert.equal(queue.counts.comments, 1);
  const [comment] = queue.comments;
  assert.deepEqual(comment.flags, [{kind: "links", detail: "parts.example"}]);
  assert.equal(comment.post.url, `${SITE}${PAGE}#comment-${comment.id}`);
  assert.equal(comment.author.email, "sub-bo@example.test");
  assert.equal(comment.author.comments, 1);

  const approved = (await site.moderate("POST", "build-comments", {ids: [comment.id], status: "live"})).data;
  assert.equal(approved.comments[0].status, "live");
  assert.equal(approved.counts.comments, 0);
  assert.match(await site.page(), /Cheap parts/, "the page kept from before is forgotten");
  const removed = (await site.moderate("POST", "build-comments", {ids: [comment.id], status: "removed"})).data;
  assert.equal(removed.comments[0].status, "removed");
  assert.doesNotMatch(await site.page(), /Cheap parts/);
  assert.match((await site.read("sub-bo", "comments")).data.list, /A moderator took this down/);
  const entries = (await site.moderate("GET", "build-log")).data.entries.filter(({action}) => action !== "Settings changed");
  assert.deepEqual(entries.map(entry => entry.action).sort(), ["Comment approved", "Comment taken down"]);
  assert.ok(entries.every(entry => entry.title === "A blinker" && !JSON.stringify(entry).includes("Cheap")));
});

test("a moderator who isn't an admin looks after others' comments, not their own", async () => {
  const site = await server();
  await site.db.run("INSERT INTO buildModerators (sub) VALUES ('sub-mo')");
  await site.read("sub-mo", "comment", say("Mine", "Mo"));
  await site.read("sub-bo", "comment", say("Theirs"));
  assert.match((await site.read("sub-bo", "comments")).data.list, /moderator-badge/);
  const {comments, total} = (await site.moderate("GET", "build-comments?list=all", undefined, "sub-mo")).data;
  assert.equal(total, 1);
  assert.equal(comments[0].text, "Theirs");
  assert.equal(comments[0].author.email, undefined, "emails are for admins");
  const mine = await idOf(site, "Mine"), theirs = comments[0].id;
  assert.equal((await site.moderate("POST", "build-comments", {ids: [mine, theirs], status: "removed"}, "sub-mo")).status, 403);
  assert.equal((await site.moderate("POST", "build-comments", {ids: [theirs], status: "removed"}, "sub-mo")).status, 200);
  assert.equal((await site.moderate("DELETE", `build-comments/${theirs}`, undefined, "sub-mo")).status, 403);
  assert.equal((await site.moderate("DELETE", `build-comments/${theirs}`)).status, 200);
  assert.equal((await site.moderate("DELETE", `build-comments/${theirs}`)).status, 404);
  assert.equal((await site.moderate("GET", "build-comments?list=all&q=mi%25")).data.total, 0, "a search has no wildcards");
  assert.equal((await site.moderate("GET", "build-comments?list=all&q=mine+blinker")).data.total, 1);
  for (const change of [{}, {ids: [], status: "live"}, {ids: ["x"], status: "live"}, {ids: [mine], status: "waiting"}]) {
    assert.equal((await site.moderate("POST", "build-comments", change)).status, 400);
  }
});

test("enough reports take a comment off the page until a moderator has looked, once", async () => {
  const site = await server({BUILDS_WEBHOOK_URL: "https://discord.example/hook"});
  await site.read("sub-bo", "comment", say("Use 230 V straight from the wall"));
  const id = await idOf(site, "Use 230 V straight from the wall");
  const report = (ip, body = {}) => site.read(undefined, "comment-report", {comment: id, reason: "unsafe", ...body}, ip);
  assert.equal((await report("1.1.1.1", {reason: "copied"})).status, 400);
  assert.equal((await report("1.1.1.1", {comment: "aaaaaaaa"})).status, 404);
  site.sent.length = 0;
  await report("1.1.1.1", {note: "Don't"});
  await report("1.1.1.1", {note: "Really don't"});
  assert.equal(site.sent.length, 1, "one reader counts, and is told of, once");
  await report("1.1.1.2");
  let [comment] = (await site.moderate("GET", "build-comments")).data.comments;
  assert.equal(comment.status, "live");
  assert.deepEqual(comment.reports.map(({reason, note}) => `${reason}: ${note}`).sort(), ["unsafe: Really don't", "unsafe: undefined"]);
  await report("1.1.1.3");
  [comment] = (await site.moderate("GET", "build-comments")).data.comments;
  assert.equal(comment.status, "waiting");
  assert.doesNotMatch(await site.page(), /230 V/);

  await site.moderate("POST", "build-comments", {ids: [id], status: "live"});
  assert.equal((await site.moderate("GET", "build-comments")).data.total, 0);
  await Promise.all(["1.1.1.1", "1.1.1.4", "1.1.1.5", "1.1.1.6"].map(ip => report(ip)));
  [comment] = (await site.moderate("GET", "build-comments")).data.comments;
  assert.equal(comment.status, "live", "a moderator found nothing wrong with it");
  assert.equal(comment.reports.length, 3, "a report that was answered stays answered");
});

test("comments wait, or close, as the settings say", async () => {
  const site = await server();
  const set = site.rule;
  assert.equal((await set("all")).data.settings.comments, "all");
  assert.equal((await set(undefined)).data.settings.comments, "all", "an older page changes nothing about them");
  assert.equal((await site.read("sub-bo", "comment", say("First"))).data.status, "waiting");
  await site.db.run("UPDATE authors SET trusted = 1 WHERE sub = 'sub-bo'");
  assert.equal((await site.read("sub-bo", "comment", say("Second"))).data.status, "live");
  await set("off");
  assert.equal((await site.read("sub-bo", "comment", say("Third"))).status, 503);
  const {data} = await site.read("sub-bo", "comments");
  assert.match(data.form, /Comments are closed/);
  assert.match(await site.page(), /Second/, "what's there stays");
  await site.read("sub-bo", "comment-delete", {comment: await idOf(site, "Second")});
  assert.doesNotMatch(await site.page(), /data-comments/, "and nothing is shown where there's nothing");
});

test("a comment goes with its writer, its build, or when it's taken back", async () => {
  const site = await server();
  const left = async () => (await site.db.first("SELECT count(*) AS n FROM comments")).n;
  await site.read("sub-bo", "comment", say("One"));
  await site.read("sub-bo", "comment", say("Two"));
  await site.read("sub-cy", "comment", say("Three", "Cy"));
  const one = await idOf(site, "One");
  await site.read(undefined, "comment-report", {comment: one, reason: "spam"});
  await site.read("sub-cy", "comment-delete", {comment: one});
  assert.equal(await left(), 3, "not by somebody else");
  await site.read("sub-bo", "comment-delete", {comment: one});
  assert.equal(await left(), 2);
  assert.equal((await site.db.first("SELECT count(*) AS n FROM commentReports")).n, 0);

  // Blocked or banned, theirs are off the page, and come back with them.
  const bo = (await site.db.first("SELECT id FROM authors WHERE sub = 'sub-bo'")).id;
  assert.match(await site.page(), /Two/);
  await site.moderate("POST", `build-authors/${bo}`, {blocked: true});
  assert.doesNotMatch(await site.page(), /Two/);
  assert.equal((await site.read("sub-bo", "comment", say("Four"))).status, 403);
  assert.match((await site.read("sub-bo", "comments")).data.form, /can't comment any more/);
  await site.moderate("POST", `build-authors/${bo}`, {blocked: false});
  assert.match(await site.page(), /Two/);
  await site.ban("sub-bo", true);
  assert.equal((await site.read(undefined, "comments")).data.count, 1);

  await site.forget("sub-bo");
  assert.equal(await left(), 1);
  assert.equal((await site.own("sub-ada", "/z2w6em", "DELETE")).status, 200);
  assert.equal(await left(), 0);
});

test("a build's author hears of what others wrote since they last looked", async () => {
  const site = await server();
  const counts = async () => {
    const [{comments, newComments}] = (await site.own("sub-ada")).data.posts;
    return [comments, newComments];
  };
  assert.deepEqual(await counts(), [0, 0]);
  await site.rule("flagged");
  await site.read("sub-ada", "comment", say("Ask me anything"));
  await site.read("sub-bo", "comment", say("How bright is it?"));
  await site.read("sub-bo", "comment", say("See https://parts.example/led"));
  assert.deepEqual(await counts(), [1, 1], "neither their own nor one that waits");
  await site.own("sub-ada", "/seen", "POST");
  assert.deepEqual(await counts(), [1, 0]);
  await new Promise(resolve => setTimeout(resolve, 5));
  await site.moderate("POST", "build-comments", {ids: [await idOf(site, "See https://parts.example/led")], status: "live"});
  assert.deepEqual(await counts(), [2, 1], "news once it's approved");
});

const pixel = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";

test("attached photos follow comment visibility and cannot escape through the public media cache", async () => {
  const site = await server();
  await site.rule("flagged");
  const body = {...say("My board"), images: [pixel, pixel, pixel]};
  const {data} = await site.read("sub-bo", "comment", body);
  assert.equal(data.status, "waiting");
  assert.match(data.list, /data-zoom/);
  await site.read("sub-bo", "comment", body);
  assert.equal(site.bucket.size, 3);
  const [comment] = (await site.moderate("GET", "build-comments")).data.comments;
  assert.equal(comment.images.length, 3);
  const image = comment.images[0];
  const path = `/comment-images/${comment.id}/${image}`;
  assert.equal((await site.image(path)).status, 404);
  assert.equal((await site.image(path, "sub-cy")).status, 404);
  assert.equal((await site.image(path, "sub-bo")).status, 200);
  assert.equal((await site.image(`/media/z2w6em/${image}`)).status, 404);
  await site.moderate("POST", "build-comments", {ids: [comment.id], status: "live"});
  const photo = await site.image(path);
  assert.equal(photo.headers.get("Content-Type"), "image/png");
  assert.match(photo.headers.get("Cache-Control"), /no-store/);
  assert.equal(Buffer.from(await photo.arrayBuffer()).toString("base64"), pixel);
  assert.ok((await site.page()).includes(path));
  await site.moderate("POST", "build-comments", {ids: [comment.id], status: "removed"});
  assert.equal((await site.image(path)).status, 404);
  await site.moderate("DELETE", `build-comments/${comment.id}`);
  assert.equal(site.bucket.size, 0);
  assert.equal((await site.db.first("SELECT count(*) AS n FROM storedFiles")).n, 0);
});

test("comment uploads enforce image and storage limits, and are deleted with comments, accounts and builds", async () => {
  const site = await server();
  for (const images of [[pixel, pixel, pixel, pixel], ["!!!"], [btoa("<svg/>")], ["A".repeat(540000)], {}]) {
    assert.equal((await site.read("sub-bo", "comment", {...say("Invalid"), images})).status, 400);
  }
  assert.equal(site.bucket.size, 0);
  const body = {...say("My board"), images: [pixel]};
  await site.read("sub-bo", "comment", body);
  await site.read("sub-bo", "comment-delete", {comment: await idOf(site, "My board")});
  assert.equal(site.bucket.size, 0);
  await site.read("sub-bo", "comment", body);
  await site.forget("sub-bo");
  assert.equal(site.bucket.size, 0);
  await site.read("sub-cy", "comment", body);
  await site.own("sub-ada", "/z2w6em", "DELETE");
  assert.equal(site.bucket.size, 0);
  const exact = await server({BUILDS_STORAGE_GB: String(Buffer.from(pixel, "base64").length / 1e9)});
  assert.equal((await exact.read("sub-bo", "comment", body)).status, 200);
  assert.equal((await exact.read("sub-bo", "comment", body)).status, 200, "a retry needs no extra storage");
  const full = await server({BUILDS_STORAGE_GB: "0"});
  assert.equal((await full.read("sub-bo", "comment", body)).status, 507);
  assert.equal(full.bucket.size, 0);
});

test("saves and follows are private, updates are readable and deletion removes the library", async () => {
  const site = await server();
  const target = "z2w6em";
  const bo = (action, body) => site.read("sub-bo", action, body);
  assert.equal((await site.read(undefined, "bookmark", {target, on: true})).status, 401);
  assert.equal((await bo("follow", {target: "xxxxxx", on: true})).status, 404);
  const added = await bo("bookmark", {target, on: true, collection: "Try <later>"});
  assert.equal(added.data.saved[target], "Try <later>");
  assert.match(added.data.panel, /Try &lt;later&gt;/);
  assert.deepEqual((await site.read("sub-cy", "library")).data.saved, {});
  assert.doesNotMatch(await (await site.image("/library/")).text(), /Try &lt;later&gt;/);
  await bo("follow", {target, on: true});
  await bo("follow", {kind: "author", target: "ada", on: true});
  assert.equal((await bo("library")).data.unread, 0);
  await site.db.run("UPDATE follows SET seen = 2");
  await site.db.run("UPDATE posts SET revision = 2, revisionAt = 3");
  const inbox = (await bo("library")).data;
  assert.equal(inbox.unread, 1);
  assert.match(inbox.panel, /Version 2/);
  assert.equal((await bo("mark-read", {asOf: inbox.asOf})).data.unread, 0);
  await site.db.run("UPDATE follows SET seen = 4");
  await site.read("sub-ada", "comment", {text: "Updated the schematic.", revision: 2});
  assert.match((await bo("library")).data.panel, /New author comment/);
  await site.db.run("UPDATE posts SET hidden = 1");
  assert.doesNotMatch((await bo("library")).data.panel, /A blinker/);
  await site.forget("sub-bo");
  assert.deepEqual((await bo("library")).data.following, []);
  assert.equal((await site.db.first("SELECT count(*) AS n FROM bookmarks")).n, 0);
});

test("feedback pins, replies, confirmations and discovery follow visible reader comments", async () => {
  const site = await server();
  const bo = body => site.read("sub-bo", "comment", {...say("Check this part."), ...body});
  await site.db.run("UPDATE posts SET feedback = 1, question = 'Check R1?'");
  const view = async show => (await handleBuildsRequest(new Request(SITE + "/?show=" + show), site.env, "/", () => {})).text();
  assert.match(await view("unanswered"), /A blinker/);
  assert.equal((await bo({pin: "R2"})).status, 400);
  assert.equal((await bo({pin: "wire:22"})).status, 400);
  assert.equal((await bo({replyTo: "zzzzzzzz"})).status, 400);
  assert.match((await bo({pin: "R1"})).data.list, /data-pin-link="R1"/);
  assert.doesNotMatch(await view("unanswered"), /A blinker/);
  const replyTo = await idOf(site, "Check this part.");
  const answer = await site.read("sub-ada", "comment", {replyTo, text: "Thanks, I will."});
  assert.match(answer.data.list, /Reply to Bo/);
  assert.equal((await site.read("sub-ada", "comment", {made: true})).status, 400);
  const confirmed = await bo({made: true, text: ""});
  assert.match(confirmed.data.list, /I built this and it works/);
  assert.equal((await bo({made: true, text: "Another!"})).status, 409);
  const confirmation = await idOf(site, "I built this and it works.");
  await site.moderate("POST", "build-comments", {ids: [confirmation], status: "removed"});
  assert.equal((await bo({made: true, text: "Built and tested!"})).status, 200);
  assert.equal((await site.moderate("POST", "build-comments", {ids: [confirmation], status: "live"})).status, 200);
  assert.equal((await site.db.first("SELECT count(*) AS n FROM comments WHERE made = 1")).n, 1);
  const {handle} = await site.db.first("SELECT handle FROM authors WHERE sub = 'sub-bo'");
  assert.match(await (await site.image("/by/" + handle + "/")).text(), /Built successfully by Bo/);
  await site.db.run("UPDATE posts SET revision = 2, revisionAt = 100");
  assert.match(await view("unanswered"), /A blinker/);
  assert.match(await view("updated"), /A blinker/);
  assert.doesNotMatch((await site.read("sub-bo", "comments", {revision: 2})).data.list, /data-pin-link/);
});
