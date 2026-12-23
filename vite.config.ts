import type { ConfigEnv, UserConfig } from "vite";
import react from "@vitejs/plugin-react";

// Perfboard Designer's own OAuth client for Sign in with Google (docs/accounts.md), which only
// perfboarddesigner.com (and localhost) may use. Public: every page that signs in carries it.
const PUBLIC_GOOGLE_CLIENT_ID = "948437971111-tjjclq5gsaachbilim3gvvf0sp8jhdnp.apps.googleusercontent.com";

const config = ({command}: ConfigEnv): UserConfig => ({
  base: "",
  // The editor's UI is React (src/ui/); the other pages are static HTML.
  plugins: [react()],
  publicDir: 'assets',
  server: {
    port: 3000,
  },
  // Bundled up front: found only when the 3D view is first opened, they'd make the dev server
  // reload the page then.
  optimizeDeps: {
    include: ["three", "three/examples/jsm/controls/OrbitControls.js", "three/examples/jsm/environments/RoomEnvironment.js",
      "three/examples/jsm/geometries/RoundedBoxGeometry.js"],
  },
  define: {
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
    rollupOptions: {
      // Multi-page build: the landing page at the root, the designer at /app/ and the
      // standalone user guide (/guide/), learn articles (/learn/), contributors
      // (/contributors/), MCP server (/mcp-server/), shared board (/view/), privacy (/privacy/) and demo
      // video (/watch/) pages, the 3D board other pages show in a frame (/embed/) and the maintainers'
      // page for the builds people publish (/moderate/).
      input: {
        main: "index.html",
        app: "app/index.html",
        guide: "guide/index.html",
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
        contributors: "contributors/index.html",
        mcpServer: "mcp-server/index.html",
        view: "view/index.html",
        embed: "embed/index.html",
        moderate: "moderate/index.html",
        privacy: "privacy/index.html",
        watch: "watch/index.html",
        schematicShowcase: "watch/schematic-editor/index.html",
        enclosureWalkthrough: "watch/3d-enclosure-designer/index.html",
      },
    },
  },
});

export default config;
