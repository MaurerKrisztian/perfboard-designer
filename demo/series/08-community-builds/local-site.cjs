// The builds site and the editor this video is filmed on, both on this computer only:
//   node demo/series/08-community-builds/local-site.cjs [folder for the site's data]
// until Ctrl+C. Then seed.cjs fills the site. It runs the Worker as built (cd mcp && npm run build) in a copy
// whose sign-in also takes made-up people (scenes/site.cjs) and which has no daily limits. That copy stays in
// the git-ignored demo/build/ and mustn't be put anywhere else: anyone could sign in to it as anyone.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");

const ROOT = path.resolve(__dirname, "../../..");
const MCP = path.join(ROOT, "mcp");
const SITE = path.join(ROOT, "demo/build/series/08/site");
const DATA = path.resolve(process.argv[2] ?? path.join(os.tmpdir(), "perfboard-demo-builds"));
const [EDITOR, WORKER] = ["http://localhost:3028", "http://localhost:8797"];

/** Changes `text` where `what` is, which has to be there once. */
function patch(text, what, to) {
  const found = text.match(new RegExp(what.source, `${what.flags}g`)) ?? [];
  if (found.length !== 1) throw new Error(`The Worker has changed: ${what} is there ${found.length} times`);
  return text.replace(what, to);
}

function copySite() {
  fs.mkdirSync(path.join(SITE, "dist"), { recursive: true });
  let worker = fs.readFileSync(path.join(MCP, "dist/worker.js"), "utf8");
  worker = patch(worker, /postsPerDay: 5,/, "postsPerDay: 5000,");
  worker = patch(worker, /editsPerDay: 60,/, "editsPerDay: 6000,");
  worker = patch(worker, /perDay: 30\n/, "perDay: 3000\n");
  worker = patch(worker, /(async function verifyGoogleIdToken\([^)]*\) \{\n)/, '$1  if (token.startsWith("demo.")) return JSON.parse(atob(token.slice(5)));\n');
  fs.writeFileSync(path.join(SITE, "dist/worker.js"), worker);
  fs.copyFileSync(path.join(MCP, "dist/resvg.wasm"), path.join(SITE, "dist/resvg.wasm"));
  // Its settings, without its build, the addresses it's served at and the limit on what one reader may do in a minute.
  const settings = fs
    .readFileSync(path.join(MCP, "wrangler.toml"), "utf8")
    .replace(/^name = .*/m, 'name = "demo-builds-local"')
    .replace(/^routes = \[[\s\S]*?^\]\n/m, "")
    .replace(/^\[build\]\n(?:.+\n)+/m, "")
    .replace(/^SHARED_COOKIE_DOMAIN = .*\n/m, "")
    .replace(/^limit = \d+/m, "limit = 4000");
  fs.writeFileSync(path.join(SITE, "wrangler.toml"), settings);
}

function run(name, command, args, options) {
  const child = spawn(command, args, { stdio: ["ignore", "inherit", "inherit"], ...options });
  child.on("exit", (code) => {
    console.error(`${name} stopped (${code})`);
    process.exit(code ?? 1);
  });
  process.on("exit", () => child.kill());
}

copySite();
const vars = {
  PERFBOARD_PROJECTS_URL: WORKER,
  PERFBOARD_BUILDS_URL: `${WORKER}/builds`,
  PERFBOARD_EDITOR_URL: `${EDITOR}/app/`,
  ACCOUNT_ORIGINS: EDITOR,
  ADMIN_EMAILS: "admin@example.test",
  SESSION_SECRET: require("crypto").randomBytes(32).toString("hex"),
};
run(
  "The builds site",
  path.join(MCP, "node_modules/.bin/wrangler"),
  [
    ...["dev", "-c", "wrangler.toml", "--ip", "127.0.0.1", "--port", "8797", "--inspector-port", "9397"],
    ...["--local-upstream", "localhost:8797", "--persist-to", DATA],
    ...Object.entries(vars).flatMap(([name, value]) => ["--var", `${name}:${value}`]),
  ],
  { cwd: SITE, env: { ...process.env, WRANGLER_SEND_METRICS: "false" } }
);
run("The editor", path.join(ROOT, "node_modules/.bin/vite"), ["--port", "3028", "--strictPort"], {
  cwd: ROOT,
  env: {
    ...process.env,
    PERFBOARD_PROJECTS_URL: WORKER,
    PERFBOARD_BUILDS_URL: `${WORKER}/builds`,
    PERFBOARD_GOOGLE_CLIENT_ID: fs.readFileSync(path.join(MCP, "wrangler.toml"), "utf8").match(/^GOOGLE_CLIENT_ID = "(.*)"/m)[1],
  },
});
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => process.exit(0));
