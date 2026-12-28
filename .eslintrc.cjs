// The code is layered, each layer importing only the ones below it (ARCHITECTURE.md, "Map of the
// code"):
//   src/parts/         part definitions and geometry: imports nothing outside itself
//   src/project-file/  the file format, pins, nets: imports src/parts
//   src/board-render/  draws a board from a project file: imports both of the above
//   src/integrations/  schematics from other programs, as requirements: imports src/parts and
//                      src/project-file, and only the editor's integration folders import it
//   src/simulation/    runs a circuit from a project file: imports src/parts and src/project-file,
//                      and only its own folders in the editor, src/simulation-view/ and mcp/ import it
//   src/simulation-view/  draws a running circuit over a picture of it: imports the simulator
//   src/simulation-player/  runs one on a page (its worker, scope, sound): imports the two above
//   the editor core (src/features, src/state…), src/viewer-3d/ and mcp/ on top
//   src/ui/            the editor's React UI: the only layer above the editor core
// All but the last three are pure (no DOM, no editor state; src/simulation-view/ is handed the canvas
// it draws on), since the MCP server and its Worker run them too. The rules below keep it that way.

const MCP = {group: ["**/mcp", "**/mcp/**"], message: "The editor must not depend on the MCP server (mcp/)."};
const RENDERER_INSIDES = {
  group: ["**/board-render/*"],
  message: "Import the board renderer from src/board-render (its index.ts), not its files.",
};
const EDITOR = {
  group: ["**/features/**", "**/state/**", "**/interfaces/**", "**/utils/**", "**/viewer-3d/**", "**/ui/**"],
  message: "Pure code (src/parts, src/project-file, src/board-render, src/integrations, src/simulation) must not import the editor or the 3D viewer.",
};
const RENDERER = {group: ["**/board-render", "**/board-render/**"], message: "Lower layers must not import the board renderer."};
const UI = {
  group: ["**/ui", "**/ui/**"],
  message: "The editor core must not import the React UI (src/ui/): the UI reads the core, never the other way round.",
};
const PROJECT_FILE = {group: ["**/project-file/**"], message: "src/parts is the bottom layer: it imports nothing outside itself."};

const imports = (...patterns) => ["error", {patterns: [MCP, RENDERER_INSIDES, ...patterns]}];

// Integrations (src/integrations): schematics from other programs brought in as a board's required
// connections. Pure, on top of src/project-file, and a plug-in to the editor rather than part of
// it: the editor's core and every other layer never import it, and the editor reaches it only
// through src/features/integrations/ (the import's logic) and src/ui/integrations/ (its dialog and
// the ways in, which the rest of the UI calls), through its index.ts. Inside, each format (a
// program: kicad/…) is a folder of its own that no other format and none of the shared code imports,
// but for formats.ts, the list of them. These paths are resolved (eslint-plugin-import), not matched
// as written, so a relative import can't slip past.
const fs = require("fs");
const INTEGRATION_RULE = "See ARCHITECTURE.md, Integrations.";
const NETLIST_FORMATS = fs.readdirSync(`${__dirname}/src/integrations`, {withFileTypes: true})
  .filter(entry => entry.isDirectory()).map(entry => entry.name);
const INTEGRATION_ZONES = [
  ...["./src/!(integrations|features|ui)/**", "./src/{features,ui}/*", "./src/{features,ui}/!(integrations)/**"].map(target => ({
    target,
    from: "./src/{integrations,features/integrations}/**",
    message: `The editor and the layers under it never depend on the integrations: the UI reaches them only through src/ui/integrations/. ${INTEGRATION_RULE}`,
  })),
  {
    target: "./src/{features,ui}/integrations/**", from: "./src/integrations", except: ["./index.ts"],
    message: `Import the integrations from src/integrations (its index.ts), not its files. ${INTEGRATION_RULE}`,
  },
  {
    target: "./src/integrations/!(formats).ts", from: "./src/integrations/*/**",
    message: `Shared integration code works for every format: only formats.ts names them. ${INTEGRATION_RULE}`,
  },
  ...NETLIST_FORMATS.map(format => ({
    target: `./src/integrations/${format}`, from: `./src/integrations/{!(${format})/**,formats.ts,index.ts}`,
    message: `A format imports only the shared integration modules, never another format or the list of them. ${INTEGRATION_RULE}`,
  })),
];

// The simulator (src/simulation) is a plug-in too: it runs a project file, and nothing it's made from
// knows about it. src/simulation-view/ draws what it does and src/simulation-player/ runs it on a page,
// each knowing only the ones before it. The editor reaches them only through src/features/simulation/
// (running it) and src/ui/simulation/ (its panel), which the rest of the editor calls, and the shared
// board's page loads them when asked to; each through its index.ts, and never the other way round.
// Inside the simulator, each part imports only the ones before it: engine/ (numbers only: nothing of
// parts or boards), netlist/ (a circuit from a project file), models/ (what each part is,
// electrically), run/ (all of it together).
const SIMULATION_RULE = "See ARCHITECTURE.md, Simulation.";
const SIMULATION_ZONES = [
  ...["./src/!(simulation|simulation-view|simulation-player|features|ui|view-page)/**", "./src/{features,ui}/*", "./src/{features,ui}/!(simulation)/**"].map(target => ({
    target, from: "./src/{simulation,simulation-view,simulation-player}/**",
    message: `The editor and the layers under it never depend on the simulator: they reach it only through src/features/simulation/ and src/ui/simulation/. ${SIMULATION_RULE}`,
  })),
  ...["./src/{simulation-view,simulation-player}/**", "./src/{features,ui}/simulation/**", "./src/view-page/**"].map(target => ({
    target, from: "./src/simulation", except: ["./index.ts"],
    message: `Import the simulator from src/simulation (its index.ts), not its files. ${SIMULATION_RULE}`,
  })),
  ...["./src/simulation-player/**", "./src/{features,ui}/simulation/**", "./src/view-page/**"].map(target => ({
    target, from: "./src/simulation-view", except: ["./index.ts"],
    message: `Import the drawing of a running circuit from src/simulation-view (its index.ts), not its files. ${SIMULATION_RULE}`,
  })),
  ...["./src/{features,ui}/simulation/**", "./src/view-page/**"].map(target => ({
    target, from: "./src/simulation-player", except: ["./index.ts"],
    message: `Import what runs a circuit on a page from src/simulation-player (its index.ts), not its files. ${SIMULATION_RULE}`,
  })),
  {target: "./src/simulation/**", from: "./src/{simulation-view,simulation-player}/**", message: `The simulator doesn't know how it's drawn or played. ${SIMULATION_RULE}`},
  {target: "./src/simulation-view/**", from: "./src/simulation-player/**", message: `The drawing of a running circuit doesn't know what runs it. ${SIMULATION_RULE}`},
  {
    target: "./src/simulation/engine/**", from: "./src/{parts,project-file,simulation/netlist,simulation/models,simulation/run}/**",
    message: `The engine knows only nodes and numbers, nothing of parts or boards. ${SIMULATION_RULE}`,
  },
  {
    target: "./src/simulation/netlist/**", from: "./src/simulation/{engine,models,run}/**",
    message: `The circuit is read from a project file alone, whatever is made of it. ${SIMULATION_RULE}`,
  },
  {target: "./src/simulation/models/**", from: "./src/simulation/run/**", message: `A model knows its own part, not the circuit it's in. ${SIMULATION_RULE}`},
];

// The browser, which pure code can't count on (the MCP server runs it on Node and Workers).
const BROWSER_GLOBALS = [
  "document", "window", "navigator", "location", "localStorage", "sessionStorage", "Image", "Path2D",
  "requestAnimationFrame", "matchMedia", "getComputedStyle", "devicePixelRatio", "alert", "confirm", "prompt",
].map(name => ({name, message: "Pure code must not use the browser: keep it in the editor (e.g. src/features/board-canvas/)."}));

module.exports = {
  root: true,
  parser: "@typescript-eslint/parser",
  plugins: ["@typescript-eslint", "react-hooks", "import"],
  extends: ["eslint:recommended", "plugin:@typescript-eslint/recommended", "plugin:react-hooks/recommended"],
  parserOptions: {
    ecmaVersion: 2018,
    project: "./tsconfig.json",
    sourceType: "module",
  },
  env: {
    browser: true,
  },
  ignorePatterns: ["*.cjs"],
  settings: {
    "import/resolver": {typescript: {project: `${__dirname}/tsconfig.json`}},
  },
  rules: {
    "no-restricted-imports": imports(),
    "import/no-restricted-paths": ["error", {basePath: __dirname, zones: [...INTEGRATION_ZONES, ...SIMULATION_ZONES]}],
  },
  overrides: [
    {files: ["src/parts/**"], rules: {"no-restricted-imports": imports(EDITOR, RENDERER, PROJECT_FILE), "no-restricted-globals": ["error", ...BROWSER_GLOBALS]}},
    {files: ["src/project-file/**"], rules: {"no-restricted-imports": imports(EDITOR, RENDERER), "no-restricted-globals": ["error", ...BROWSER_GLOBALS]}},
    // Integrations are pure too: the MCP server could import a schematic as the editor does.
    {files: ["src/integrations/**"], rules: {"no-restricted-imports": imports(EDITOR, RENDERER), "no-restricted-globals": ["error", ...BROWSER_GLOBALS]}},
    // The simulator runs in a worker and in the MCP server; its drawing is handed the canvas it draws on.
    {files: ["src/simulation/**"], rules: {"no-restricted-imports": imports(EDITOR, RENDERER), "no-restricted-globals": ["error", ...BROWSER_GLOBALS]}},
    {files: ["src/simulation-view/**"], rules: {"no-restricted-imports": imports(EDITOR), "no-restricted-globals": ["error", ...BROWSER_GLOBALS]}},
    // What runs a circuit on a page uses the browser, but knows of no page: not the editor, not the shared board's.
    {files: ["src/simulation-player/**"], rules: {"no-restricted-imports": imports({
      group: [...EDITOR.group, "**/view-page/**"], message: "The simulation player knows nothing of the editor or the page it's on: hand it what it needs.",
    })}},
    {files: ["src/board-render/**"], rules: {"no-restricted-imports": imports(EDITOR), "no-restricted-globals": ["error", ...BROWSER_GLOBALS]}},
    // The editor core works without React: the UI drives it, not the other way round.
    {files: ["src/features/**", "src/state/**", "src/interfaces/**", "src/utils/**"], rules: {"no-restricted-imports": imports(UI)}},
    // The 3D viewer reads project files only, never the editor's state.
    {files: ["src/viewer-3d/**"], rules: {"no-restricted-imports": imports({...EDITOR, message: "The 3D viewer must not import the editor: it reads project files only."})}},
    // The shared board's page shows a project file, without the editor: only these leaf modules of
    // it, which hold no editor state. (As in .gitignore, a later "!" lets a path through, but only
    // once its folder is let through.)
    {files: ["src/view-page/**"], rules: {"no-restricted-imports": imports({
      group: [
        ...EDITOR.group,
        "!**/features/project",
        "**/features/project/*",
        "!**/features/project/embedded-icons",
        "!**/features/project/hosted-project",
        "!**/features/project/project-storage",
        // The project PDF, made from a project file alone and printed from a frame of its own.
        "!**/features/project/project-document",
        "!**/features/project/print-style",
      ],
      message: "The shared board's page must not import the editor: move what it needs to a module without editor state.",
    })}},
    // The 3D board other sites show in a frame: the viewer, and the project storage's address.
    {files: ["src/embed-page/**"], rules: {"no-restricted-imports": imports({
      group: [
        ...EDITOR.group.filter(path => path !== "**/viewer-3d/**"),
        "!**/features/project",
        "**/features/project/*",
        "!**/features/project/hosted-project",
        "!**/features/project/project-storage",
      ],
      message: "The embedded 3D board must not import the editor: move what it needs to a module without editor state.",
    })}},
    // The moderation page borrows the editor's account and its plain components, nothing that knows a board.
    {files: ["src/moderate-page/**"], rules: {"no-restricted-imports": imports({
      group: [
        ...EDITOR.group,
        "!**/features/ask-dialog",
        "!**/features/account",
        "**/features/account/*",
        "!**/features/account/account-api",
        "!**/features/project",
        "**/features/project/*",
        "!**/features/project/hosted-project",
        "!**/features/project/project-storage",
        "!**/ui/components",
        "!**/ui/lib",
        "!**/ui/lib/**",
        "**/ui/components/*",
        "!**/ui/components/Icon",
        "!**/ui/components/Modal",
        "!**/ui/dialogs",
        "**/ui/dialogs/*",
        "!**/ui/dialogs/AskDialog",
      ],
      message: "The moderation page must not import the editor: move what it needs to a module without editor state.",
    })}},
  ],
};
