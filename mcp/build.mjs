// Bundles the server (stdio, and the Cloudflare Worker), the editor's shared project-file code and the MCP SDK into one file each with
// no runtime dependencies, so `npx perfboard-designer-mcp` starts fast. The docs and example
// projects it serves as resources, and the part icons and fonts its board pictures embed, are read
// from the repo now and baked in, as are the builds site's style, script and fonts. resvg's
// WebAssembly, which draws the PNG pictures, is copied next to them as dist/resvg.wasm.
import {build, transform} from "esbuild";
import {createHash} from "node:crypto";
import {copyFileSync, readdirSync, readFileSync} from "node:fs";
import {join} from "node:path";
import {fileURLToPath} from "node:url";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
// A release builds against a temporary manifest so its version is baked into the
// bundle without changing the working tree or the normal development build.
const root = fileURLToPath(new URL(".", import.meta.url));
const output = process.argv[2] === "--release-dir" ? process.argv[3] : root;
const {version} = JSON.parse(readFileSync(join(output, "package.json"), "utf8"));
// The example projects it serves (src/server.ts describes them), by id.
const EXAMPLES = {
  "555-led-blinker": "perfboard-555-blinker.json",
  "555-led-blinker-stripboard": "stripboard-555-blinker.json",
};

// The part icons, by file name, minus their <metadata> (provenance manifests no renderer reads,
// about half of their size).
const ICON_DIR = "../assets/icons/components/";
const COMPONENT_ICONS = Object.fromEntries(readdirSync(new URL(ICON_DIR, import.meta.url))
  .filter(file => file.endsWith(".svg"))
  .map(file => [file, read(ICON_DIR + file).replace(/<metadata>[\s\S]*?<\/metadata>/g, "")]));

// The fonts PNG pictures draw text with (fonts/README.md), base64.
const FONT_DIR = "./fonts/";
const PNG_FONTS = readdirSync(new URL(FONT_DIR, import.meta.url))
  .filter(file => file.endsWith(".ttf"))
  .sort()
  .map(file => readFileSync(new URL(FONT_DIR + file, import.meta.url)).toString("base64"));

// show_board's page (src/board-view/): view.ts, which runs in the MCP App host's frame, bundled
// for the browser into view.html.
const {outputFiles: [viewScript]} = await build({
  entryPoints: ["src/board-view/view.ts"],
  absWorkingDir: root,
  bundle: true,
  write: false,
  minify: true,
  format: "esm",
  platform: "browser",
  target: "es2022",
  define: {SERVER_VERSION: JSON.stringify(version)},
  logLevel: "warning",
});
// As a function, so $ patterns in the script aren't read as replacement patterns.
const BOARD_VIEW_HTML = read("./src/board-view/view.html").replace("/*VIEW_SCRIPT*/", () => viewScript.text.replaceAll("</script", "<\\/script"));

// The builds site's own files (src/build-posts/site/), which the Worker serves under /assets/, each with a
// fingerprint of what's in it, so a browser may keep it for good and still get the next version.
const {outputFiles: [siteScript]} = await build({
  entryPoints: ["src/build-posts/site/browser/site-page.ts"],
  absWorkingDir: root,
  bundle: true,
  write: false,
  minify: true,
  format: "esm",
  platform: "browser",
  target: "es2022",
  logLevel: "warning",
});
const {code: siteStyle} = await transform(read("../src/build-page/site.css"), {loader: "css", minify: true, target: ["chrome111", "safari16.4", "firefox113"]});
const {code: consentScript} = await transform(read("../assets/consent.js"), {loader: "js", minify: true, target: "es2020"});
const SITE_FONT_DIR = "../src/build-page/fonts/";
const fingerprint = content => createHash("sha256").update(content).digest("hex").slice(0, 10);
const textAsset = (type, text) => ({hash: fingerprint(text), type: `${type}; charset=utf-8`, text});
const fileAsset = (type, path) => {
  const bytes = readFileSync(new URL(path, import.meta.url));
  return {hash: fingerprint(bytes), type, base64: bytes.toString("base64")};
};
const SITE_ASSETS = {
  "site.css": textAsset("text/css", siteStyle),
  "site.js": textAsset("text/javascript", siteScript.text),
  // The main site's analytics consent (assets/consent.js), from the builds site itself as its pages only run their own.
  "consent.js": textAsset("text/javascript", consentScript),
  "favicon.png": fileAsset("image/png", "../assets/favicon.png"),
  ...Object.fromEntries(readdirSync(new URL(SITE_FONT_DIR, import.meta.url)).filter(file => file.endsWith(".woff2"))
    .map(file => [file, fileAsset("font/woff2", SITE_FONT_DIR + file)])),
};

const shared = {
  absWorkingDir: root,
  bundle: true,
  format: "esm",
  define: {
    SHARE_LINKS_DOC: JSON.stringify(read("../docs/share-links.md")),
    PROJECT_FILE_SOURCE: JSON.stringify([
      read("../src/project-file/project-file.ts"),
      read("../src/project-file/board-appearance.ts").split("export const BOARD_COLORS")[0],
      read("../src/project-file/requirements.ts").split("type Inventory")[0],
      read("../src/project-file/schematic/schematic-file.ts").split("// The sheet's grid step")[0],
    ].join("\n")),
    SERVER_VERSION: JSON.stringify(version),
    EXAMPLE_PROJECTS: JSON.stringify(Object.fromEntries(Object.entries(EXAMPLES).map(([id, file]) => [id, read(`../examples/${file}`)]))),
    COMPONENT_ICONS: JSON.stringify(COMPONENT_ICONS),
    PNG_FONTS: JSON.stringify(PNG_FONTS),
    BOARD_VIEW_HTML: JSON.stringify(BOARD_VIEW_HTML),
  },
  logLevel: "info",
};

// The stdio server, for `node dist/server.js` / npx.
await build({
  ...shared,
  entryPoints: ["src/server.ts"],
  outfile: join(output, "dist/server.js"),
  platform: "node",
  target: "node22",
  // Bundled CommonJS dependencies may still `require` Node built-ins.
  banner: {js: '#!/usr/bin/env node\nimport {createRequire} from "node:module";\nconst require = createRequire(import.meta.url);'},
});

// The Cloudflare Worker (wrangler.toml uploads it as is).
await build({
  ...shared,
  // Only the Worker serves the builds site.
  define: {...shared.define, SITE_ASSETS: JSON.stringify(SITE_ASSETS)},
  entryPoints: ["src/worker.ts"],
  outfile: join(output, "dist/worker.js"),
  platform: "neutral",
  target: "es2022",
  mainFields: ["module", "main"],
  conditions: ["workerd", "worker", "browser"],
  // resvg.wasm is uploaded beside it (wrangler.toml's rules).
  external: ["cloudflare:*", "*.wasm"],
});

copyFileSync(new URL("./node_modules/@resvg/resvg-wasm/index_bg.wasm", import.meta.url), join(output, "dist/resvg.wasm"));
