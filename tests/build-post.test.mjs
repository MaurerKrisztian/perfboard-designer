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
const {boardDetails, boardPictures} = await vite.ssrLoadModule("/src/build-page/board-details.ts");
const {BoardPicture} = await vite.ssrLoadModule("/src/view-page/board-picture.ts");
const {emptySchematic} = await vite.ssrLoadModule("/src/project-file/schematic/schematic-file.ts");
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

test("a summary is enough without a photo or story", () => {
  const long = {...words, story: "It has run on my desk for a month. ".repeat(8)};
  assert.equal(post.postProblem(words, {photos: 0, parts: 9}), undefined);
  const short = {...words, story: "This needs another paragraph."};
  assert.equal(post.postChecks(short, {photos: 0, parts: 9}).find(check => check.needed && !check.done), undefined);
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

test("build posts and the shared viewer offer a schematic only when the sheet has content", () => {
  const board = example("perfboard-555-blinker");
  const icons = () => undefined;
  for (const [schematic, visible] of [
    [undefined, false], [emptySchematic(), false], [board.schematic, true],
    [{...emptySchematic(), wires: [{from: [0, 0], to: [3, 0]}]}, true],
  ]) {
    const project = {...board, schematic};
    assert.equal(boardDetails(project, "https://example.test/").hasSchematic, visible);
    assert.equal(boardPictures(project, icons).some(picture => picture.kind === "schematic"), visible);
    assert.equal(new BoardPicture(project, icons).views.includes("schematic"), visible);
  }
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
  const newer = {...published, updatedAt: 2000, title: "Another tab"};
  assert.equal(editDraft(newer, "original", {}, resumed).post.updatedAt, published.updatedAt, "switching projects must not rebase a stale draft");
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

test("private comparisons highlight added, removed and edited routes on the right boards", async () => {
  const {changesBetween} = await vite.ssrLoadModule("/src/build-page/comparison.ts");
  const {normalizedBoard} = await vite.ssrLoadModule("/src/features/build-posts/post-draft.ts");
  const board = normalizedBoard(published.board);
  const draft = structuredClone(board);
  draft.wires.pop();
  draft.wires[0].color = "#12abcd";
  draft.wires.push({from: [0, 0], to: [0, 1], kind: "solder"});
  const result = changesBetween(board, draft, () => undefined);
  assert.deepEqual(result.counts, {added: 1, removed: 1, changed: 1});
  assert.match(result.pictures[0].overlay, /class="removed"/);
  assert.match(result.pictures[1].overlay, /class="added"/);
  for (const picture of result.pictures) assert.match(picture.overlay, /class="changed"/);
  const same = normalizedBoard({...published.board, description: "Only in the editor"});
  assert.deepEqual(changesBetween(board, same, () => undefined).counts, {added: 0, removed: 0, changed: 0});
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
    place: {order: "new"}, path: "/", page: 1, total: 2, counts: {all: 2, progress: 2, ready: 0, built: 0, feedback: 0}, tags: [], boards: ["stripboard"],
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

test("a quick post shows its board facts once and links a feedback request to its discussion", () => {
  const view = {post: {...published, feedback: true}, related: [], authorPosts: 1};
  const page = postPage(site, {...view, comments: {total: 0, comments: []}});
  const article = page.match(/<article class="post".*?<\/article>/s)[0];
  assert.equal(article.split(published.summary).length, 2);
  assert.equal(article.match(/class="side-card facts"/g).length, 1);
  assert.match(article, /class="badge label-feedback" href="#comments"/);
  assert.doesNotMatch(postPage(site, view), /href="#comments"/);
});

test("restoring a published board reuses its project ID without overwriting local work or pending sync", async () => {
  const {createStoredProject, readStoredProjectFile} = await vite.ssrLoadModule("/src/features/project/project-store.ts");
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const files = new Map();
  Object.defineProperty(globalThis, "localStorage", {configurable: true, value: {
    getItem: key => files.get(key) ?? null, setItem: (key, value) => files.set(key, value), removeItem: key => files.delete(key),
  }});
  try {
    const id = "board123";
    const copy = createStoredProject("My copy", "copy");
    assert.equal(createStoredProject("Recovered", "published", id).id, id);
    assert.throws(() => createStoredProject("Duplicate", "other", id), /already exists/);
    assert.equal(readStoredProjectFile(id), "published");
    assert.equal(readStoredProjectFile(copy.id), "copy");
    for (const prefix of ["project-deleted:", "project-sync:", "project-meta:", "project:"]) {
      files.clear();
      files.set(prefix + id, "pending");
      assert.throws(() => createStoredProject("Recovered", "published", id), /still syncing/);
      assert.equal(files.get(prefix + id), "pending");
    }
  } finally {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else delete globalThis.localStorage;
  }
});

test("only opening a copy counts towards a build's copy total", () => {
  const live = postPage(site, {post: published, related: [], authorPosts: 1});
  assert.match(live, /href="\/app\/" data-opened/);
  assert.equal(live.match(/data-opened/g)?.length, 1);
  assert.match(live, /#open-build=[^"]+" data-original hidden/);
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

test("stage, feedback and legacy built claims are independent of moderation", () => {
  assert.equal(post.tidyPostText(words).stage, "progress");
  assert.equal(post.tidyPostText({...words, built: true}).stage, "built");
  assert.equal(post.tidyPostText({...words, stage: "live", feedback: "yes"}).feedback, false);
  for (const stage of post.BUILD_STAGES) {
    const clean = post.tidyPostText({...words, stage, built: true, feedback: true});
    assert.equal(clean.stage, stage);
    assert.equal(clean.built, stage === "built");
    assert.equal(clean.feedback, true);
    assert.equal(editDraft({...published, ...clean}, "another", {}).stage, stage);
    const page = postPage(site, {post: {...published, ...clean}, related: [], authorPosts: 1});
    assert.ok(page.includes(post.STAGE_LABELS[stage]));
    assert.ok(page.includes(post.FEEDBACK_LABEL));
  }
});

test("story blocks escape code and captions and only embed pictures attached to the post", () => {
  const page = postPage({...site, file: (_, name) => "/images/" + name}, {
    post: {...published, story: "## Build\n![photo 1]\n```\n<script>alert(1)</script>\n```\n![photo 2]",
      photos: [{name: "one.jpg", small: "small.jpg", width: 400, smallWidth: 200, height: 300, smallHeight: 150, caption: "<unsafe>"}]},
    related: [], authorPosts: 1,
  });
  assert.match(page, /<figure><img src="\/images\/one.jpg".*<figcaption>&lt;unsafe&gt;/);
  assert.match(page, /<pre><code>&lt;script&gt;alert\(1\)&lt;\/script&gt;<\/code><\/pre>/);
  assert.doesNotMatch(page, /<unsafe>|<script>alert/);
});

test("publishing without a story or photo, filtering, and updating the same snapshot", async () => {
  const {handleOwnBuilds} = await vite.ssrLoadModule("/mcp/src/build-posts/publish.ts");
  const {handleBuildsRequest} = await vite.ssrLoadModule("/mcp/src/build-posts/site/site-requests.ts");
  const {Posts} = await vite.ssrLoadModule("/mcp/src/build-posts/posts.ts");
  const {env, bucket} = storageOf({});
  const posts = new Posts(env);
  const queued = [];
  const later = work => queued.push(work);
  globalThis.SITE_ASSETS = new Proxy({}, {get: () => ({hash: "0"})});
  globalThis.COMPONENT_ICONS = {};
  const cached = new Map();
  globalThis.caches = {default: {
    match: async key => cached.get(key.url)?.clone(), put: async (key, page) => cached.set(key.url, page), delete: async key => cached.delete(key.url),
  }};
  const send = async (data, id) => {
    const form = new FormData();
    const base = id && await posts.post(id);
    form.set("post", JSON.stringify({...words, tags: ["555"], photos: [], baseRevision: base?.revision, baseUpdatedAt: base?.updatedAt, ...data}));
    if (!id) form.set("board", JSON.stringify(example("perfboard-555-blinker")));
    const request = new Request("https://example.test/account/builds" + (id ? "/" + id : ""), {method: id ? "PUT" : "POST", body: form});
    request.headers.set("Content-Length", String((await request.clone().arrayBuffer()).byteLength));
    const answer = await handleOwnBuilds(request, env, "author", later);
    await Promise.all(queued.splice(0));
    const body = await answer.json();
    assert.equal(answer.status, 200, JSON.stringify(body));
    return body.post;
  };
  const page = async path => {
    const url = new URL(path, post.BUILDS_URL);
    const response = await handleBuildsRequest(new Request(url), env, url.pathname, later);
    await Promise.all(queued.splice(0));
    assert.equal(response.status, 200);
    return response.text();
  };
  const first = await send({stage: "ready", feedback: true});
  assert.equal(first.stage, "ready");
  assert.equal(first.feedback, true);
  assert.equal(first.status, "live");
  const original = [...bucket.keys()];
  await send({built: false}, first.id);
  assert.equal((await posts.post(first.id)).stage, "ready", "omitted labels are preserved");
  assert.equal((await posts.post(first.id)).feedback, true);
  assert.deepEqual([...bucket.keys()], original);
  const other = await send({title: "Another blinker", stage: "progress", remixOf: first.id});
  assert.match(await page(other.url), /Remixed from/);
  assert.match(await page(first.url), /Remixes of this build/);
  assert.deepEqual(await posts.stageCounts({stage: "progress"}), {all: 2, ready: 1, progress: 1, built: 0, feedback: 0});
  assert.deepEqual(await posts.stageCounts({feedback: true}), {all: 1, ready: 1, progress: 0, built: 0, feedback: 1});
  assert.match(await page("/"), /Another blinker/);
  const filtered = await page("/?stage=ready&feedback=1");
  assert.doesNotMatch(filtered, /Another blinker/);
  assert.match(filtered, /perfboard\/\?stage=ready&amp;feedback=1/);
  assert.match(filtered, /Ready to build <span>1/);
  assert.match(await page("/tag/555/?board=perfboard&stage=ready&feedback=1"), /A blinker on perfboard/);
  assert.match(await page("/tag/555/?board=stripboard&stage=ready"), /No builds match/);
  assert.match(await page("/?stage=built"), /No builds match/);
  assert.match(await page("/"), /Another blinker/);
  const changed = await send({stage: "built", feedback: false}, first.id);
  assert.equal(changed.url, first.url);
  assert.equal(changed.id, first.id);
  assert.equal((await posts.post(first.id)).built, true);
  assert.equal((await posts.post(first.id)).feedback, false);
  assert.match(await page("/?stage=built"), /Built and working/);
  await posts.db.run("UPDATE posts SET hidden = 1 WHERE id = ?", other.id);
  assert.equal((await posts.stageCounts({})).all, 1);
  assert.doesNotMatch(await page(first.url + "?show=new"), /Remixes of this build/);
});

test("bringing an older gallery up to date keeps working builds and avoids guessing readiness", async () => {
  const {Posts} = await vite.ssrLoadModule("/mcp/src/build-posts/posts.ts");
  const {env} = storageOf({});
  const posts = new Posts(env);
  const {db} = posts;
  await db.run("INSERT INTO authors (id, sub, name, handle, createdAt) VALUES ('ada', 'a', 'Ada', 'ada', 1)");
  for (const table of ["bookmarks", "follows"]) await db.run("DROP TABLE " + table);
  for (const index of ["oneMake", "communityMakes", "remixSource"]) await db.run("DROP INDEX " + index);
  for (const field of ["question", "remixOf"]) await db.run("ALTER TABLE posts DROP COLUMN " + field);
  for (const field of ["replyTo", "pin", "made"]) await db.run("ALTER TABLE comments DROP COLUMN " + field);
  await db.run("DROP TABLE boardRevisions");
  for (const field of ["revision", "revisionAt", "revisionNote"]) await db.run("ALTER TABLE posts DROP COLUMN " + field);
  for (const field of ["revision", "fixedIn"]) await db.run("ALTER TABLE comments DROP COLUMN " + field);
  await db.run("ALTER TABLE posts DROP COLUMN stage");
  await db.run("ALTER TABLE posts DROP COLUMN feedback");
  await db.run("DELETE FROM schemaVersion WHERE version > 5");
  for (const built of [0, 1]) {
    await db.run(`INSERT INTO posts (id, authorId, slug, status, title, summary, tags, built, boardType, parts, wires, boardHash, createdAt, updatedAt, publishedAt, flags, photos, files, story, details)
      VALUES (?, 'ada', 'blinker', 'live', 'Blinker', 'My board', '[]', ?, 'perfboard', 9, 2, 'hash', 1, 1, 1, '[]', '[]', '{}', '', '{}')`, "old" + built, built);
  }
  await db.run("UPDATE posts SET updatedAt = 3 WHERE id = 'old0'");
  for (const id of ["old0", "old1"]) {
    await db.run("INSERT INTO comments (id, postId, authorId, status, text, createdAt) VALUES (?, ?, 'ada', 'live', 'Hello', 2)", id, id);
  }
  assert.deepEqual(await posts.stageCounts({}), {all: 2, progress: 1, ready: 0, built: 1, feedback: 0});
  assert.equal((await db.first("SELECT revision FROM comments WHERE id = 'old0'")).revision, 0, "don't guess which board an early comment meant");
  assert.equal((await db.first("SELECT revision FROM comments WHERE id = 'old1'")).revision, 1);
  assert.equal((await posts.post("old1")).stage, "built");
  assert.equal((await posts.post("old0")).stage, "progress");
});

test("paging the most loved filter keeps the board, tag, project stage and feedback toggle", async () => {
  const {listing} = await vite.ssrLoadModule("/mcp/src/build-posts/site/gallery-pages.ts");
  const place = {order: "loved", tag: "audio", board: "stripboard", stage: "ready", feedback: true};
  assert.equal(listing(place, 2), "/top/page/2/?board=stripboard&tag=audio&stage=ready&feedback=1");
  assert.equal(listing({...place, order: "new", feedback: false}), "/tag/audio/?board=stripboard&stage=ready");
});

test("board revisions preserve the original circuit, feedback and fix, even after more edits", async () => {
  const {handleOwnBuilds} = await vite.ssrLoadModule("/mcp/src/build-posts/publish.ts");
  const {handleBuildsRequest} = await vite.ssrLoadModule("/mcp/src/build-posts/site/site-requests.ts");
  const {Posts} = await vite.ssrLoadModule("/mcp/src/build-posts/posts.ts");
  const {env, bucket} = storageOf({});
  const posts = new Posts(env);
  const queued = [];
  const later = work => queued.push(work);
  globalThis.SITE_ASSETS = new Proxy({}, {get: () => ({hash: "0"})});
  globalThis.COMPONENT_ICONS = {};
  globalThis.caches = {default: {match: async () => undefined, put: async () => {}, delete: async () => {}}};
  const done = async response => {
    await Promise.all(queued.splice(0));
    return response;
  };
  let id;
  const author = async (method, board, changes = {}, status = 200) => {
    const form = new FormData();
    const base = method === "PUT" ? await posts.post(id) : undefined;
    form.set("post", JSON.stringify({...words, feedback: true, photos: [], baseRevision: base?.revision, baseUpdatedAt: base?.updatedAt, ...changes}));
    if (board) form.set("board", JSON.stringify(board));
    const request = new Request("https://example.test/account/builds" + (id ? "/" + id : ""), {
      method, body: ["POST", "PUT"].includes(method) ? form : undefined,
    });
    if (request.body) request.headers.set("Content-Length", String((await request.clone().arrayBuffer()).byteLength));
    const response = await done(await handleOwnBuilds(request, env, "author", later));
    const data = await response.json();
    assert.equal(response.status, status, JSON.stringify(data));
    return data.post;
  };
  const site = async (path, sub, data) => {
    const request = new Request(post.BUILDS_URL + path, data ? {
      method: "POST", headers: {Origin: post.BUILDS_URL, "Content-Type": "application/json"}, body: JSON.stringify({post: id, ...data}),
    } : undefined);
    return done(await handleBuildsRequest(request, env, path, later, async () => sub));
  };
  const board = example("perfboard-555-blinker");
  const first = await author("POST", board, {question: "Can I move R1 <here>?"});
  assert.match(await (await site(new URL(first.url).pathname)).text(), /Can I move R1 &lt;here&gt;\?/);
  id = first.id;
  const path = new URL(first.url).pathname;
  const original = "/boards/" + id + "/v1.json";
  const feedback = {name: "Bo", text: "Check the value of R1.", revision: 1};
  assert.equal(first.revision, 1);
  assert.equal((await site("/api/comment", "reader", feedback)).status, 200);
  const {comment} = await posts.db.first("SELECT id AS comment FROM comments WHERE postId = ?", id);
  const resolve = (who, fixed, revision) => site("/api/comment-resolve", who, {comment, revision, fixed});
  assert.equal((await resolve("author", true, 1)).status, 409);
  assert.equal((await author("PUT", undefined, {stage: "built", story: "New story."})).revision, 1);
  assert.equal((await author("PUT", {...board, description: "Private notes"})).revision, 1);
  const resistor = file => file.placedStandardComponents.find(part => part.ref === "R1");
  const initial = resistor(board).value;
  resistor(board).value = "2kΩ";
  const second = await author("PUT", board, {baseRevision: 1, revisionNote: "Changed R1 <test>"});
  assert.equal(second.revision, 2);
  const compared = await (await site("/api/compare", undefined, {from: 1, to: 2})).json();
  assert.match(compared.list, /R1 Resistor.*2kΩ/);
  assert.match(compared.pictures[0].overlay, /rect class="changed"/);
  assert.match(compared.pictures[1].svg, /<svg/);
  assert.equal((await site("/api/compare", undefined, {from: 1, to: 3})).status, 400);
  assert.equal(first.url, second.url);
  await author("PUT", board, {baseRevision: 1}, 409);
  assert.equal((await site("/api/comment", "reader", feedback)).status, 409, "a stale tab can't post against a new board");
  assert.equal((await site("/api/comment", "reader", {text: "From an old page"})).status, 409);
  const page = await (await site(path)).text();
  assert.match(page, /Version history/);
  assert.match(page, /<details [^>]*id="versions"/);
  assert.match(page, /View version 1/);
  assert.match(page, /On version 1/);
  assert.match(page, /Changed R1 &lt;test&gt;/);
  assert.doesNotMatch(page.match(/<div class="comment-text">.*?<\/div>/s)[0], /data-ref/);
  assert.doesNotMatch(page, /data-resolve/);
  const earlier = await site(original);
  assert.equal(earlier.headers.get("Cache-Control"), "no-store");
  assert.equal(resistor(await earlier.json()).value, initial);
  assert.equal(resistor(await (await site("/boards/" + id + ".json")).json()).value, "2kΩ");
  assert.equal((await resolve("reader", true, 2)).status, 403);
  const owner = await (await site("/api/comments", "author", {revision: 2})).json();
  assert.match(owner.list, /Mark fixed in version 2/);
  assert.equal((await resolve("author", true, 2)).status, 200);
  assert.match(await (await site(path)).text(), /Fixed in version 2/);
  assert.equal((await resolve("author", false, 2)).status, 200);
  assert.doesNotMatch(await (await site(path)).text(), /Fixed in version/);
  await resolve("author", true, 2);
  const repeated = await (await site("/api/comment", "reader", {...feedback, revision: 2})).json();
  assert.equal(repeated.count, 2, "same text on a different board is new feedback");
  assert.match(repeated.list, /data-ref="R1"/);
  assert.equal((await author("PUT", undefined, {title: "Renamed blinker", revisionNote: "Ignored"})).revision, 2);
  board.wires.pop();
  const third = await author("PUT", board);
  assert.equal(third.revision, 3);
  const routes = await (await site("/api/compare", undefined, {from: 2, to: 3})).json();
  assert.deepEqual(routes.counts, {added: 0, removed: 1, changed: 0});
  assert.match(routes.pictures[0].overlay, /polyline class="removed"/);
  assert.doesNotMatch(routes.pictures[1].overlay, /polyline/);
  assert.match(await (await site(path)).text(), /Fixed in version 2/);
  const saved = await author("GET");
  assert.deepEqual(saved.revisions.map(item => item.revision), [3, 2, 1]);
  assert.equal(saved.revisions[1].revisionNote, "Changed R1 <test>");
  assert.equal((await site(original)).status, 200);
  await posts.db.run("UPDATE posts SET hidden = 1 WHERE id = ?", id);
  assert.equal((await site(original)).status, 410);
  assert.equal((await site("/api/compare", undefined, {from: 1, to: 2})).status, 404);
  await author("DELETE");
  assert.equal((await site(original)).status, 404);
  assert.equal((await posts.db.first("SELECT count(*) AS n FROM boardRevisions")).n, 0);
  assert.equal(bucket.size, 0);
});

test("a stale publish or edit cannot replace another tab’s work, including text-only changes", async () => {
  const {handleOwnBuilds} = await vite.ssrLoadModule("/mcp/src/build-posts/publish.ts");
  const {Posts} = await vite.ssrLoadModule("/mcp/src/build-posts/posts.ts");
  const {env, bucket} = storageOf({});
  const posts = new Posts(env);
  globalThis.COMPONENT_ICONS = {};
  globalThis.caches = {default: {delete: async () => true}};
  const projectId = "shared123";
  const original = example("perfboard-555-blinker");
  const changed = structuredClone(original);
  changed.placedStandardComponents.find(part => part.ref === "R1").value = "42kΩ";
  const send = async (id, board, fields, status) => {
    const form = new FormData();
    form.set("post", JSON.stringify({...words, projectId, feedback: true, photos: [], ...fields}));
    if (board) form.set("board", JSON.stringify(board));
    const request = new Request("https://example.test/account/builds" + (id ? "/" + id : ""), {method: id ? "PUT" : "POST", body: form});
    request.headers.set("Content-Length", String((await request.clone().arrayBuffer()).byteLength));
    const queue = [];
    const result = await handleOwnBuilds(request, env, "author", work => queue.push(work));
    await Promise.all(queue);
    const data = await result.json();
    assert.equal(result.status, status, JSON.stringify(data));
    if (status === 409) assert.equal(data.conflictId, id || first.id);
    return data.post;
  };
  const base = post => ({baseUpdatedAt: post.updatedAt, baseRevision: post.revision});
  // Pause one writer during upload, after it has already read and validated the original.
  const pauseUpload = () => {
    const files = env.BUILDS_FILES;
    const upload = files.put;
    const started = Promise.withResolvers(), resume = Promise.withResolvers();
    files.put = async (...args) => {
      started.resolve();
      await resume.promise;
      return upload(...args);
    };
    void started.promise.then(() => { files.put = upload; });
    return {started: started.promise, resume: resume.resolve};
  };
  await posts.db.run("INSERT INTO authors (id, sub, name, handle, createdAt) VALUES ('ada', 'author', 'Ada', 'ada', 1)");
  const pending = pauseUpload();
  const lateCreate = send(null, changed, {tags: ["late"], author: "Old name"}, 409);
  await pending.started;
  const first = await send(null, original, {stage: "ready", tags: ["initial"]}, 200);
  pending.resume();
  await lateCreate;
  const {id} = first;
  assert.equal(await posts.count({}), 1);
  assert.equal((await posts.author("author")).name, "Ada");
  assert.deepEqual((await posts.db.all("SELECT tag FROM postTags")).map(row => row.tag), ["initial"]);
  assert.ok([...bucket.keys()].every(key => key.startsWith(id + "/")));

  const upload = pauseUpload();
  const lateEdit = send(id, changed, {...base(first), tags: ["late"], author: "Old name"}, 409);
  await upload.started;
  const second = await send(id, changed, {...base(first), tags: ["new"], title: "Updated board", stage: "built", author: "Ada B"}, 200);
  const stored = [...bucket.keys()].filter(key => key.startsWith(id + "/"));
  upload.resume();
  await lateEdit;
  assert.equal(second.revision, 2);
  assert.equal((await posts.author("author")).name, "Ada B");
  assert.deepEqual((await posts.post(id)).tags, ["new"]);
  assert.deepEqual([...bucket.keys()], stored);
  assert.equal((await posts.db.first("SELECT count(*) AS n FROM boardRevisions")).n, 1);

  await send(null, original, {stage: "progress"}, 409);
  await send(id, original, {}, 409);
  await send(id, original, {baseRevision: second.revision}, 409);
  await send(id, original, {...base(second), baseRevision: 1}, 409);
  const edited = await send(id, undefined, {...base(second), title: "Latest", stage: "built", question: "Keep R1 here?", tags: ["latest"]}, 200);
  assert.equal(edited.revision, second.revision);
  assert.ok(edited.updatedAt > second.updatedAt);
  await send(id, undefined, {...base(second), title: "Out of date", stage: "progress", question: "Old question"}, 409);
  await send(id, original, base(second), 409);
  const saved = await posts.post(id);
  assert.equal(saved.title, "Latest");
  assert.equal(saved.question, "Keep R1 here?");
  assert.equal(saved.stage, "built");
  assert.deepEqual(saved.tags, ["latest"]);
  assert.equal(saved.revision, 2);
  assert.equal(saved.updatedAt, edited.updatedAt);
  assert.deepEqual([...bucket.keys()], stored);
  assert.equal((await send(id, original, base(edited), 200)).revision, 3, "a fresh edit can still publish");
});
