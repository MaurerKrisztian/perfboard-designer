import type { ConfigEnv, Plugin, UserConfig, ViteDevServer } from "vite";
import react from "@vitejs/plugin-react";
import { examplesPage } from "./tools/examples-page.mjs";

// Perfboard Designer's own OAuth client for Sign in with Google (docs/accounts.md), which only
// perfboarddesigner.com (and localhost) may use. Public: every page that signs in carries it.
const PUBLIC_GOOGLE_CLIENT_ID = "948437971111-tjjclq5gsaachbilim3gvvf0sp8jhdnp.apps.googleusercontent.com";

// The optional assistant's API: the local trial's in `--mode ai`, else PERFBOARD_AI_URL. Empty, the
// default, for an editor without the assistant.
const assistantUrl = ({command, mode}: ConfigEnv) => command === "serve" && mode === "ai"
  ? "http://127.0.0.1:8791/ai/v1" : process.env.PERFBOARD_AI_URL?.trim() ?? "";

// Without the assistant its chat is never opened, but the bundler would still read it and all it
// imports, mcp/ included. An empty module in its place keeps the editor independent of both.
const withoutAssistant = (): Plugin => ({
  name: "without-assistant",
  enforce: "pre",
  resolveId: (id, importer) => id === "./Chat" && importer?.includes("/src/ui/assistant/") ? "\0without-assistant" : undefined,
  load: id => id === "\0without-assistant" ? "export default undefined;" : undefined,
});

// Vite's own list of browsers, but for Safari 14 in place of 13, which has no BigInt: the video maker's MP4
// writer (mediabunny, src/build-video/) is written with it.
const BROWSERS = ["es2020", "edge88", "firefox78", "chrome87", "safari14"];

// Match the static host's directory redirect so relative video links resolve under /watch/.
function watchRedirect({middlewares}: Pick<ViteDevServer, "middlewares">) {
  middlewares.use((req, res, next) => {
    if (!req.url || !/^\/watch(?:\?|$)/.test(req.url)) return next();
    res.writeHead(302, {Location: req.url.replace("/watch", "/watch/")});
    res.end();
  });
}

const config = ({command, mode}: ConfigEnv): UserConfig => ({
  base: "",
  // The editor's UI is React (src/ui/); the other pages are static HTML.
  plugins: [react(), examplesPage(),
    {name: "watch-redirect", configureServer: watchRedirect, configurePreviewServer: watchRedirect}, ...(assistantUrl({command, mode}) ? [] : [withoutAssistant()])],
  publicDir: 'assets',
  server: {
    port: 3000,
    // Generated videos, Python environments and build output can exhaust Linux file
    // watchers when running the standalone editor and a trial side by side.
    watch: {ignored: ["**/demo/build/**", "**/dist/**"]},
  },
  // Bundled up front: found only when the 3D view is first opened, they'd make the dev server
  // reload the page then.
  optimizeDeps: {
    esbuildOptions: {target: BROWSERS},
    include: [...(assistantUrl({command, mode}) ? ["zod", "@resvg/resvg-wasm"] : []),
      "three", "three/examples/jsm/controls/OrbitControls.js", "three/examples/jsm/environments/RoomEnvironment.js",
      "three/examples/jsm/exporters/GLTFExporter.js", "mediabunny", "@mediabunny/aac-encoder",
      ...["autocomplete", "commands", "lang-cpp", "language", "lint", "search", "state", "view"].map(name => `@codemirror/${name}`), "@lezer/highlight"],
  },
  define: {
    // Optional HTTP client only. Normal builds and dev servers have no assistant.
    __PERFBOARD_AI_TRIAL__: JSON.stringify(command === "serve" && mode === "ai"),
    __PERFBOARD_AI_URL__: JSON.stringify(assistantUrl({command, mode})),
    // Where short links' projects are stored (src/features/project/project-storage.ts): the public
    // service unless PERFBOARD_PROJECTS_URL is set when the editor is built or run, e.g.
    // `PERFBOARD_PROJECTS_URL=http://localhost:8787 npm run start` with a local Worker
    // (`cd mcp && npm run worker:dev`), or `off` for an editor without short links.
    __PERFBOARD_PROJECTS_URL__: JSON.stringify(process.env.PERFBOARD_PROJECTS_URL ?? ""),
    // The OAuth client id for Sign in with Google (src/features/account/, docs/accounts.md), the same
    // as the Worker's GOOGLE_CLIENT_ID: the public one in a build, none on the dev server (whose
    // local Worker has no accounts) unless PERFBOARD_GOOGLE_CLIENT_ID says otherwise, and `off` for an
    // editor without accounts. They're offered only while the project storage is on too.
    __PERFBOARD_GOOGLE_CLIENT_ID__: JSON.stringify(process.env.PERFBOARD_GOOGLE_CLIENT_ID ?? (command === "build" ? PUBLIC_GOOGLE_CLIENT_ID : "")),
    // Where the builds people publish are shown (src/features/project/hosted-project.ts, docs/build-posts.md):
    // the public site unless PERFBOARD_BUILDS_URL is set, e.g. `http://localhost:8787/builds` with a local
    // Worker, or `off` for an editor that publishes none.
    __PERFBOARD_BUILDS_URL__: JSON.stringify(process.env.PERFBOARD_BUILDS_URL ?? ""),
    // Dev-only code (window.__perfboard, src/features/test-handle.ts) runs on the dev server only.
    __DEV_SERVER__: JSON.stringify(command === "serve"),
  },
  build: {
    target: BROWSERS,
    rollupOptions: {
      // Multi-page build: the landing page at the root, the designer at /app/ and the
      // standalone user guide (/guide/), learn articles (/learn/), example projects (/examples/, filled in by tools/examples-page.mjs), contributors
      // (/contributors/), MCP server (/mcp-server/), shared board (/view/), privacy (/privacy/) and demo
      // video (/watch/) pages, the 3D board other pages show in a frame (/embed/), the maintainers'
      // page for the builds people publish (/moderate/) and where those builds' readers sign in (/sign-in/).
      input: {
        main: "index.html",
        app: "app/index.html",
        guide: "guide/index.html",
        guideAudioProcessing: "guide/audio-processing/index.html",
        learn: "learn/index.html",
        learnChoosingABoard: "learn/choosing-a-prototyping-board/index.html",
        learnPerfboardLayout: "learn/perfboard-layout/index.html",
        learnPerfboardWiring: "learn/perfboard-wiring/index.html",
        learnStripboardLayout: "learn/stripboard-layout/index.html",
        learnSolderingTools: "learn/soldering-tools-and-safety/index.html",
        learnHowToSolder: "learn/how-to-solder/index.html",
        learnTestingYourBoard: "learn/testing-your-board/index.html",
        learnGlossary: "learn/glossary/index.html",
        learnBenchCard: "learn/bench-card/index.html",
        learn555LedBlinker: "learn/555-led-blinker/index.html",
        examples: "examples/index.html",
        contributors: "contributors/index.html",
        mcpServer: "mcp-server/index.html",
        view: "view/index.html",
        embed: "embed/index.html",
        moderate: "moderate/index.html",
        signIn: "sign-in/index.html",
        privacy: "privacy/index.html",
        terms: "terms/index.html",
        watch: "watch/index.html",
        circuitSimulatorVideo: "watch/circuit-simulator/index.html",
        microcontrollersVideo: "watch/microcontrollers/index.html",
        simulatorTourVideo: "watch/simulator-tour/index.html",
        multiBoardVideo: "watch/multi-board/index.html",
        breadboardsVideo: "watch/breadboards/index.html",
        schematicShowcase: "watch/schematic-editor/index.html",
        communityBuildsVideo: "watch/community-builds/index.html",
        shareYourBuildVideo: "watch/share-your-build/index.html",
      },
    },
  },
});

export default config;
