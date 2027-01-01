// The local builds site these scenes are filmed on, and the made-up people on it: signing them in, publishing for
// them, their comments and reactions. Everything here talks to this computer only (local-site.cjs runs both servers),
// never to the real site. (Not a scene: make.cjs films only files named NN-name.cjs.)
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "../../../..");
const EDITOR = "http://localhost:3028";
const WORKER = "http://localhost:8797";
const SITE = `${WORKER}/builds`;
const PICTURES = path.join(ROOT, "demo/build/series/08/pictures");
const HERE = path.resolve(__dirname, "..");

const NAMES = { sam: "Sam", mira: "Mira", theo: "Theo", june: "June", oskar: "Oskar", lena: "Lena", priya: "Priya", tomas: "Tomas" };
const identity = (who) => ({ sub: `demo-${who}`, email: `${who}@example.test`, name: NAMES[who] ?? who });

const sessions = new Map();
/** Signs a made-up person in on the local Worker. Answers with their cookie. */
async function signIn(who) {
  if (!sessions.has(who)) {
    const credential = `demo.${Buffer.from(JSON.stringify(identity(who))).toString("base64")}`;
    const answer = await fetch(`${WORKER}/account/sign-in`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: EDITOR },
      body: JSON.stringify({ credential }),
    });
    if (!answer.ok) throw new Error(`Couldn't sign ${who} in: ${await answer.text()}`);
    const cookie = answer.headers.getSetCookie().find((c) => c.startsWith("pd_session="));
    sessions.set(who, cookie.split(";")[0]);
    // So the editor doesn't ask them about emails in the middle of a scene.
    if (NAMES[who]) await call(who, "PUT", "/account/emails", { news: false, deals: false, wording: "news-v1", source: "prompt" });
  }
  return sessions.get(who);
}

async function call(who, method, where, body) {
  const form = body instanceof FormData;
  const site = where.startsWith("/builds/");
  const answer = await fetch(WORKER + where, {
    method,
    headers: { Origin: site ? WORKER : EDITOR, Cookie: await signIn(who), ...(body && !form ? { "Content-Type": "application/json" } : {}) },
    body: body && (form ? body : JSON.stringify(body)),
  });
  const text = await answer.text();
  if (!answer.ok) throw new Error(`${method} ${where} as ${who}: ${answer.status} ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : undefined;
}

const project = (file) => JSON.parse(fs.readFileSync(path.join(file.startsWith("heart") ? HERE : path.join(ROOT, "examples"), `${file}.json`), "utf8"));

/** The 3D picture of a board, taken with the editor's own code and kept: [large, small] JPEGs. */
async function picture(page, file, pose) {
  const files = ["large", "small"].map((size) => path.join(PICTURES, `${file}-${size}.jpg`));
  if (!files.every((f) => fs.existsSync(f))) {
    fs.mkdirSync(PICTURES, { recursive: true });
    // Headless, a picture now and then misses a mesh (the holes' pads, say): the one of a few with most in it.
    const takes = [];
    for (let i = 0; i < 4; i++)
      takes.push(
        await page.evaluate(async ([board, pose]) => {
          const { boardPicture } = await import("/src/viewer-3d/turntable.ts");
          const { readProjectFile } = await import("/src/project-file/read-project-file.ts");
          const blob = await boardPicture(readProjectFile(board).project, { width: 1600, height: 1000, pose });
          const image = await createImageBitmap(blob);
          return [1600, 800].map((width) => {
            const canvas = document.createElement("canvas");
            [canvas.width, canvas.height] = [width, width * 0.625];
            const ctx = canvas.getContext("2d");
            ctx.imageSmoothingQuality = "high";
            ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
            return canvas.toDataURL("image/jpeg", 0.9).split(",")[1];
          });
        }, [project(file), pose])
      );
    const taken = takes.reduce((best, take) => (take[0].length > best[0].length ? take : best));
    taken.forEach((data, i) => fs.writeFileSync(files[i], Buffer.from(data, "base64")));
  }
  return files.map((f) => fs.readFileSync(f));
}

function form(post, board, photo) {
  const data = new FormData();
  data.set("post", JSON.stringify({ ...post, built: post.stage === "built", photos: photo ? [{ file: 0, render: true }] : (post.photos ?? []) }));
  if (board) data.set("board", new Blob([JSON.stringify(board)], { type: "application/json" }), "board.json");
  photo?.forEach((bytes, i) => data.set(i ? "small-0" : "photo-0", new Blob([bytes], { type: "image/jpeg" }), "photo.jpg"));
  return data;
}

/** Publishes a build for somebody. Answers with the post, as its author's list shows it. */
async function publish(page, who, file, words, { pose, projectId, remixOf } = {}) {
  const photo = await picture(page, file, pose);
  const post = { tags: [], story: "", question: "", feedback: false, stage: "built", author: NAMES[who], ...words, projectId, remixOf };
  return (await call(who, "POST", "/account/builds", form(post, project(file), photo))).post;
}

/** Changes the board of somebody's build: its next version. */
async function update(page, who, id, file, revisionNote, pose) {
  const { post } = await call(who, "GET", `/account/builds/${id}`);
  const photo = await picture(page, file, pose);
  const sent = { ...post, board: undefined, revisions: undefined, baseRevision: post.revision ?? 1, baseUpdatedAt: post.updatedAt, revisionNote };
  return (await call(who, "PUT", `/account/builds/${id}`, form(sent, project(file), photo))).post;
}

const own = async (who) => (await call(who, "GET", "/account/builds")).posts;
/** Takes somebody's builds of this name off the site. */
async function remove(who, title) {
  for (const post of await own(who)) if (post.title === title) await call(who, "DELETE", `/account/builds/${post.id}`);
}

const comment = (who, post, text, { pin, replyTo, revision = 1, made } = {}) =>
  call(who, "POST", "/builds/api/comment", { post, text, pin, replyTo, revision, made, name: NAMES[who] });
const react = (who, post, kind) => call(who, "POST", "/builds/api/react", { post, kind, on: true });

/** `likes`: how many of each, e.g. {nice: 9, clever: 4}, from made-up readers. */
async function reactions(post, likes) {
  const readers = Array.from({ length: Math.max(...Object.values(likes)) }, (_, i) => `reader${i + 1}`);
  await Promise.all(readers.map(signIn));
  for (const [kind, n] of Object.entries(likes)) for (const who of readers.slice(0, n)) await react(who, post, kind);
}

/** What the site's maintainer does once: builds and comments go live by themselves, and these authors' always. */
async function openSite() {
  await call("admin", "PUT", "/admin/build-settings", { open: true, approval: "flagged", reportLimit: 0, comments: "none" });
}
const approve = (ids) => call("admin", "POST", "/admin/builds", { ids, status: "live", trust: true });

/** Signs the scene's own browser in as somebody, or out. */
async function be(page, who) {
  const context = page.context();
  await context.clearCookies();
  if (!who) return;
  const [name, value] = (await signIn(who)).split(/=(.*)/s);
  await context.addCookies([{ name, value, domain: "localhost", path: "/", httpOnly: true, sameSite: "Lax" }]);
}

module.exports = { ROOT, HERE, EDITOR, WORKER, SITE, NAMES, identity, signIn, call, project, picture, publish, update, own, remove, comment, react, reactions, openSite, approve, be };

// ---- The video's own build: Sam's heart

const HEART = {
  title: "LED heart that beats",
  summary: "Eighteen LEDs and one timer chip, beating 100 times a minute.",
  question: "Would you change anything before I solder it?",
  story: "I wanted to give someone a present that isn't another mug.\n\n" +
    "The timer, U1, switches Q1 on and off, and Q1 switches all eighteen LEDs at once. R2 and C1 set how fast it beats.\n\n" +
    "**What went wrong:** my first layout had two LEDs in backwards. The board check found them before my soldering iron did.",
  tags: ["555 timer", "led", "heart", "gift"],
};
const ASK = "Could R2 be a knob? Then you could set the heart rate.";
const NOTE = "R2 is a knob now, so you can set the heart rate. Thanks, Mira!";
// Where the heart's pictures are taken from: nearly upright, so it reads as a heart.
const POSE = { polar: 0.5, azimuth: 0.05 };

/**
 * Sam's heart as it is at a point of the story, made anew: version 1, or 2 with the knob; `asked`: with Mira's
 * comment; `fixed`: marked as fixed; `likes` as for reactions().
 */
async function heart(page, { version = 1, asked = version > 1, fixed = false, likes, projectId = "demoheart1" } = {}) {
  await remove("june", "Green LED heart");
  await remove("sam", HEART.title);
  let post = await publish(page, "sam", "heart-v1", { ...HEART, stage: "ready", feedback: true }, { pose: POSE, projectId });
  await approve([post.id]);
  if (asked) {
    await comment("mira", post.id, ASK, { pin: "R2" });
    await comment("theo", post.id, "That's going on my desk. Nice clean solder side, too.");
  }
  if (version > 1) post = await update(page, "sam", post.id, "heart-v2", NOTE, POSE);
  if (fixed) {
    const { list } = await call("sam", "POST", "/builds/api/comments", { post: post.id });
    const id = new RegExp(`data-comment="([^"]+)"[^>]*data-name="Mira"`).exec(list)?.[1];
    await call("sam", "POST", "/builds/api/comment-resolve", { post: post.id, comment: id, revision: version, fixed: true });
  }
  if (likes) await reactions(post.id, likes);
  return post;
}

Object.assign(module.exports, { HEART, ASK, NOTE, POSE, heart });
