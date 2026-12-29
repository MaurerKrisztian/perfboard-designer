import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {after, test} from "node:test";
import {createServer} from "vite";
import {storageOf} from "./fixtures/builds-storage.mjs";

// The rules of a published build, which the editor and the server share, and how the builds site writes what people
// send it (docs/build-posts.md).
const vite = await createServer({
  configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true},
});
after(() => vite.close());
const post = await vite.ssrLoadModule("/src/project-file/build-post.ts");
const {readProjectFile} = await vite.ssrLoadModule("/src/project-file/read-project-file.ts");
const {html, scriptJson} = await vite.ssrLoadModule("/mcp/src/build-posts/site/html.ts");
const example = (name, folder = "examples") => readProjectFile(JSON.parse(readFileSync(new URL(`../${folder}/${name}.json`, import.meta.url), "utf8"))).project;
const words = {title: "A blinker on perfboard", summary: "One LED, one 555 and seven other parts.", story: "", tags: [], author: "Ada", built: false};

test("a post's address keeps its id whatever its title becomes", () => {
  const slug = post.postSlug("Stereo TDA2030A amplifier that doesn't hum!");
  assert.equal(slug, "stereo-tda2030a-amplifier-that-doesnt-hum");
  assert.equal(post.postPath({id: "z2w6em", slug}), `/${slug}-z2w6em/`);
  assert.equal(post.postIdInPath(`/${slug}-z2w6em/`), "z2w6em");
  assert.equal(post.postIdInPath("/another-title-z2w6em"), "z2w6em");
  assert.equal(post.postIdInPath("/tag/audio/"), undefined);
  assert.equal(post.postSlug("Чайник"), "build");
});

test("tags are kept one way however they're written", () => {
  assert.deepEqual(post.keptTags(["Power supply", "power-supply", "LM386", "", 7, "x"]), ["power-supply", "lm386"]);
  assert.equal(post.keptTags(Array.from({length: 20}, (_, i) => `tag ${i}`)).length, post.POST_LIMITS.tags);
  assert.equal(post.tagName("power-supply"), "Power supply");
  assert.equal(post.tagName("lm386"), "LM386");
  assert.equal(post.tagName("555"), "555 timer");
});

test("a build needs a photo of it or a few sentences about it", () => {
  const long = {...words, story: "It has run on my desk for a month. ".repeat(8)};
  assert.ok(post.postProblem(words, {photos: 0, parts: 9}));
  const short = {...words, story: "This needs another paragraph."};
  assert.equal(post.postChecks(short, {photos: 0, parts: 9}).find(check => check.needed && !check.done).field, "story");
  assert.equal(post.postProblem(words, {photos: 1, parts: 9}), undefined);
  assert.equal(post.postProblem(long, {photos: 0, parts: 9}), undefined);
  assert.ok(post.postProblem(long, {photos: 0, parts: 1}));
  assert.ok(post.postProblem({...long, author: ""}, {photos: 1, parts: 9}));
});

test("a board nobody could solder is too big to publish", () => {
  const board = example("greenhouse-controller", "demo/fixtures");
  assert.equal(post.boardProblem(board), undefined);
  assert.equal(post.boardProblem({...board, board: {...board.board, cols: 200, rows: 200}}), undefined);
  assert.ok(post.boardProblem({...board, board: {...board.board, cols: 201, rows: 200}}));
  assert.ok(post.boardProblem({...board, wires: Array(1001).fill(board.wires[0])}));
  assert.ok(post.boardProblem({...board, placedStandardComponents: Array(1001).fill(board.placedStandardComponents[0])}));
  const both = example("perfboard-555-blinker");
  assert.ok(post.boardProblem({...both, breadboard: {...both.breadboard, wires: Array(1001).fill(both.breadboard.wires[0])}}));
});

test("what's sent is tidied: one line where one belongs, nothing hidden in it", () => {
  const kept = post.tidyPostText({title: " A\nblinker \u202e on\u200b perfboard ", summary: 5, story: "One\r\n\r\ntwo", tags: "audio", author: "Ada\tL", built: "yes"});
  assert.equal(kept.title, "A blinker on perfboard");
  assert.equal(kept.summary, "");
  assert.equal(kept.story, "One\n\ntwo");
  assert.deepEqual(kept.tags, []);
  assert.equal(kept.author, "Ada L");
  assert.equal(kept.built, false);
});

test("the project suggests the words to start from", () => {
  const amplifier = example("lm386-amp-off-board", "demo/fixtures"), {description} = amplifier;
  assert.equal(post.suggestedTitle("", description), "LM386 mini amplifier, with the parts on its case");
  assert.equal(post.suggestedTitle("Bench amp", description), "Bench amp");
  assert.ok(post.suggestedStory(description).startsWith("A small speaker amplifier on a perfboard"));
  assert.equal(post.suggestedSummary(description), "A small speaker amplifier on a perfboard, shown with everything that goes on its case around it.");
  assert.equal(post.suggestedSummary(example("perfboard-555-blinker").description),
    "An NE555 timer flashes a red LED about once a second from a 9 V battery, laid out the way the Learn guides suggest.");
  assert.equal(post.suggestedSummary("Runs from 9.5 V. See https://example.com/a.b for more."), "Runs from 9.5 V.");
  assert.deepEqual(post.suggestedTags(amplifier), ["audio", "lm386"]);
  assert.deepEqual(post.suggestedTags(example("perfboard-555-blinker")), ["555", "led"]);
});

test("the same board counts as the same however it's named", () => {
  const board = example("perfboard-555-blinker"), other = structuredClone(board);
  other.description = "Mine now";
  assert.equal(post.boardLikeness(other), post.boardLikeness(board));
  other.wires.pop();
  assert.notEqual(post.boardLikeness(other), post.boardLikeness(board));
});

test("nothing anybody writes can become markup", () => {
  const nasty = `"><script>alert('1')</script>`;
  assert.equal(html`<a title="${nasty}">${[nasty, false, undefined, 3]}</a>`.text,
    `<a title="&quot;&gt;&lt;script&gt;alert(&#39;1&#39;)&lt;/script&gt;">&quot;&gt;&lt;script&gt;alert(&#39;1&#39;)&lt;/script&gt;3</a>`);
  assert.ok(!scriptJson({name: "</script><b>"}).text.includes("<"));
});

const {editDraft, draftBoard, sendsBoard} = await vite.ssrLoadModule("/src/features/build-posts/post-draft.ts");
const {robots, sitemap} = await vite.ssrLoadModule("/mcp/src/build-posts/site/feeds.ts");
const {galleryPage, searchPage} = await vite.ssrLoadModule("/mcp/src/build-posts/site/gallery-pages.ts");
const {postPage} = await vite.ssrLoadModule("/mcp/src/build-posts/site/post-page.ts");

const published = {
  ...words, id: "z2w6em", slug: "blinker", projectId: "original", board: example("stripboard-555-blinker"),
  boardType: "stripboard", authorName: "Ada", authorHandle: "ada", status: "live", createdAt: 1000, updatedAt: 1000, publishedAt: 2000,
  photos: [], files: {pictures: []}, reactions: {}, reactionTotal: 0,
  details: {counts: {parts: 9, wires: 2}, parts: [], wires: [], nets: [], steps: [], boxes: {}},
};

test("editing another project keeps its snapshot and never attaches a different draft's photo", () => {
  const current = example("perfboard-555-blinker");
  const open = {...words, projectId: "another", photos: [{key: "private"}]};
  const draft = editDraft(published, "another", {draft: {...words, title: "Not for sharing"}}, open);
  assert.deepEqual(draft.photos, []);
  assert.equal(draft.title, published.title);
  assert.equal(draftBoard(draft, current), published.board);
  const resumed = editDraft(published, "original", {}, {...draft, title: "My change"});
  assert.equal(resumed.title, "My change");
  assert.equal(draftBoard(resumed, current), current);
  assert.equal(draftBoard({...resumed, updateBoard: false}, current), published.board);
  assert.deepEqual(editDraft(published, "original", {}, {...open, projectId: "original"}).photos, open.photos);
});

test("updating from a copy requires opt-in and keeps the post and project separate", () => {
  const copy = example("perfboard-555-blinker");
  const draft = editDraft(published, "copy", {});
  assert.equal(sendsBoard(draft, copy), false);
  const selected = {...draft, updateBoard: true};
  assert.equal(draftBoard(selected, copy), copy);
  assert.equal(sendsBoard(selected, copy), true);
  assert.equal(selected.projectId, undefined);
  assert.equal(selected.post.id, published.id);
  assert.equal(editDraft(published, "other", {}, selected).updateBoard, false);
});

test("board updates compare against the published snapshot and ignore private descriptions", () => {
  const board = post.publicBoard(published.board);
  const draft = editDraft({...published, board}, "original", {});
  assert.equal(sendsBoard(draft, {...board, description: "Private"}), false);
  const changed = {...board, wires: []};
  assert.equal(sendsBoard(draft, changed), true);
  assert.equal(sendsBoard({...draft, updateBoard: false}, changed), false);
});

// Only the Worker bundle has the asset fingerprints. Use predictable URLs in rendered HTML.
const site = {
  editor: "/app/", url: path => "https://builds.example" + path, page: path => "https://example/" + path, signIn: () => "https://editor.example/sign-in/",
  asset: name => "/assets/" + name, author: name => "/by/" + name + "/", tag: name => "/tag/" + name + "/",
  publish: () => "/app/#publish", openCopy: () => "/app/", board: () => "/boards/", threeD: () => "/embed/", buildGuide: () => "/view/",
};
const graph = page => JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])["@graph"];

test("search can be crawled to see noindex and the empty gallery isn't in the sitemap", () => {
  assert.doesNotMatch(robots(site), /Disallow: .*search/);
  assert.match(searchPage(site, "test", [], []), /content="noindex, follow"/);
  const empty = {tags: [], authors: [], boards: [], posts: []};
  assert.doesNotMatch(sitemap(site, empty), /<loc>https:\/\/builds.example\/<\/loc>/);
  assert.match(sitemap(site, {...empty, posts: [published]}), /<loc>https:\/\/builds.example\/blinker-z2w6em\/<\/loc>/);
});

test("the collection includes the featured card and every other card once", () => {
  const page = galleryPage(site, {
    place: {order: "new"}, path: "/", page: 1, total: 2, tags: [], boards: ["stripboard"],
    cards: [{...published, id: "q2dwgf"}], large: {post: published, picked: true},
  });
  const list = graph(page).find(item => item["@type"] === "CollectionPage").mainEntity.itemListElement;
  assert.deepEqual(list.map(item => item.url), ["https://builds.example/blinker-z2w6em/", "https://builds.example/blinker-q2dwgf/"]);
});

test("first submission links to its author only when they have a gallery page", () => {
  const pending = postPage(site, {post: {...published, status: "waiting", publishedAt: null}, related: [], authorPosts: 0});
  assert.match(pending, /noindex, follow/);
  assert.doesNotMatch(pending, /\/by\/ada\//);
  const live = postPage(site, {post: published, related: [], authorPosts: 1});
  assert.ok(live.includes('href="/app/#edit-build=z2w6em"'));
  assert.match(live, /href="\/by\/ada\/"/);
  assert.match(live, /article:modified_time" content="1970-01-01T00:00:02.000Z"/);
  assert.equal(graph(live)[0]["@type"], "BlogPosting");
});

test("readers can skip the parts list whenever the build has a comments section", () => {
  const view = {post: published, related: [], authorPosts: 1};
  const page = postPage(site, {...view, comments: {total: 0, comments: []}});
  assert.match(page, /<h3 id="parts-heading">Parts .*href="#comments">Jump to comments<\/a>.*<table class="parts">.*id="comments"/s);
  assert.doesNotMatch(postPage(site, view), /href="#comments"/);
});

test("only opening a copy counts towards a build's copy total", () => {
  const live = postPage(site, {post: published, related: [], authorPosts: 1});
  assert.match(live, /href="\/app\/" data-opened/);
  assert.equal(live.match(/data-opened/g)?.length, 1);
});

test("files are stored until the site's limit, and deleting some makes room", async () => {
  const {deleteAllFiles, deleteFiles, putFiles, storedBytes} = await vite.ssrLoadModule("/mcp/src/build-posts/files.ts");
  const {storageLimit} = await vite.ssrLoadModule("/mcp/src/build-posts/env.ts");
  const {env, bucket} = storageOf({BUILDS_STORAGE_GB: "0.000001"});
  const file = (name, bytes) => ({name, data: new Uint8Array(bytes)});

  assert.equal(storageLimit({}), 8e9);
  assert.equal(storageLimit({BUILDS_STORAGE_GB: "lots"}), 8e9);
  assert.equal(await putFiles(env, "aaaaaa", [file("one", 400), {name: "two", data: "é".repeat(100)}]), true);
  assert.equal(await storedBytes(env), 600);
  assert.equal(await putFiles(env, "bbbbbb", [file("one", 300), file("two", 101)]), false);
  assert.deepEqual([...bucket.keys()], ["aaaaaa/one", "aaaaaa/two"]);
  // Two at once that would fit only one by one.
  assert.deepEqual((await Promise.all(["cccccc", "dddddd"].map(id => putFiles(env, id, [file("one", 300)])))).sort(), [false, true]);
  assert.equal(await storedBytes(env), 900);

  await deleteFiles(env, "aaaaaa", ["one"]);
  assert.equal(await storedBytes(env), 500);
  await deleteAllFiles(env, "aaaaaa");
  assert.equal(await storedBytes(env), 300);
  assert.equal(await putFiles(env, "bbbbbb", [file("one", 700)]), true);
  assert.equal(await putFiles(env, "bbbbbb", []), true);

  // An upload that fails leaves neither files nor their sizes behind.
  await deleteAllFiles(env, "bbbbbb");
  await assert.rejects(putFiles(env, "eeeeee", [file("one", 10), file("broken", 10)]));
  assert.equal(await storedBytes(env), 300);
  assert.equal([...bucket.keys()].filter(key => key.startsWith("eeeeee")).length, 0);
});
