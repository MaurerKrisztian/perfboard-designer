// The code is layered, each layer importing only the ones below it (ARCHITECTURE.md, "Map of the
// code"):
//   src/parts/         part definitions and geometry: imports nothing outside itself
//   src/project-file/  the file format, pins, nets: imports src/parts
//   src/board-render/  draws a board from a project file: imports both of the above
//   src/integrations/  schematics from other programs, as requirements: imports src/parts and
//                      src/project-file, and only the editor's integration folders import it
//   src/emulator/      runs a microcontroller's program: imports nothing outside itself
//   src/arduino/       compiles Arduino sketches: imports src/parts, src/project-file and what the
//                      emulator runs
//   src/simulation/    runs a circuit from a project file: imports src/parts, src/project-file and
//                      src/emulator, and only its own folders in the editor, src/simulation-view/ and
//                      mcp/ import it
//   src/simulation-view/  draws a running circuit over a picture of it: imports the simulator
//   src/sketches/      writes sketches for a circuit, and has ready-made ones: imports src/parts and
//                      what the simulator reads of a circuit
//   src/sketch-worker/  compiles sketches on a page, in a worker: imports src/arduino
//   src/simulation-player/  runs a circuit on a page (its worker, scope, sound, programs): imports all
//                      of the above
//   src/build-video/   makes a video of a board being built: imports the 3D viewer and all of the
//                      above, including the schematic renderer
//   the editor core (src/features, src/state…), src/viewer-3d/ and mcp/ on top
//   src/ui/            the editor's React UI: the only layer above the editor core
// All but the last six are pure (no DOM, no editor state; src/simulation-view/ is handed the canvas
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
// board's page and the build video (src/build-video/) load them when asked to; each through its index.ts, and never the other way round.
// Inside the simulator, each part imports only the ones before it: engine/ (numbers only: nothing of
// parts or boards), netlist/ (a circuit from a project file), models/ (what each part is,
// electrically), run/ (all of it together).
const SIMULATION_RULE = "See ARCHITECTURE.md, Simulation.";
const SIMULATION_ZONES = [
  ...["./src/!(simulation|simulation-view|simulation-player|sketches|build-video|features|ui|view-page)/**", "./src/{features,ui}/*", "./src/{features,ui}/!(simulation)/**"].map(target => ({
    target, from: "./src/{simulation,simulation-view,simulation-player}/**",
    message: `The editor and the layers under it never depend on the simulator: they reach it only through src/features/simulation/ and src/ui/simulation/. ${SIMULATION_RULE}`,
  })),
  ...["./src/{simulation-view,simulation-player,sketches,build-video}/**", "./src/{features,ui}/simulation/**", "./src/view-page/**"].map(target => ({
    target, from: "./src/simulation", except: ["./index.ts"],
    message: `Import the simulator from src/simulation (its index.ts), not its files. ${SIMULATION_RULE}`,
  })),
  ...["./src/{simulation-player,build-video}/**", "./src/{features,ui}/simulation/**", "./src/view-page/**"].map(target => ({
    target, from: "./src/simulation-view", except: ["./index.ts"],
    message: `Import the drawing of a running circuit from src/simulation-view (its index.ts), not its files. ${SIMULATION_RULE}`,
  })),
  ...["./src/build-video/**", "./src/{features,ui}/simulation/**", "./src/view-page/**"].map(target => ({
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

// Programs in microcontrollers (src/parts/microcontrollers.ts says which, src/project-file/programs.ts how
// they're kept): src/emulator/ runs them, for the simulator; src/arduino/ compiles them, for the page
// (src/sketch-worker/), the tests and the MCP server; src/sketches/ writes them. The editor reaches the
// compiler from its program editor (src/ui/program/) and what runs a circuit. Each through its index.ts.
const PROGRAM_RULE = "See ARCHITECTURE.md, Programs.";
const PROGRAM_ZONES = [
  {target: "./src/emulator/**", from: "./src/!(emulator)/**", message: `The emulator knows only programs, pins and time. ${PROGRAM_RULE}`},
  {target: "./src/arduino/**", from: "./src/!(arduino|emulator|parts|project-file)/**", message: `The compiler knows nothing of circuits, pages or the editor. ${PROGRAM_RULE}`},
  {target: "./src/sketch-worker/**", from: "./src/!(sketch-worker|arduino)/**", message: `The page's compiler knows nothing of the page it's on. ${PROGRAM_RULE}`},
  {target: "./src/sketches/**", from: "./src/!(sketches|parts|simulation)/**", message: `Sketches are written from a circuit alone. ${PROGRAM_RULE}`},
  {target: "./src/!(sketches|ui)/**", from: "./src/sketches/**", message: `Only the program editor offers sketches. ${PROGRAM_RULE}`},
  {target: "./src/ui/!(program)/**", from: "./src/sketches/**", message: `Only the program editor offers sketches. ${PROGRAM_RULE}`},
  ...["emulator", "arduino", "sketch-worker", "sketches"].map(folder => ({
    target: `./src/!(${folder})/**`, from: `./src/${folder}`, except: ["./index.ts"], message: `Import src/${folder} through its index.ts, not its files. ${PROGRAM_RULE}`,
  })),
  {target: "./src/!(emulator|arduino|simulation)/**", from: "./src/emulator/**", message: `Only the simulator runs programs. ${PROGRAM_RULE}`},
  ...["./src/!(arduino|sketch-worker|simulation-player|view-page|features|ui)/**", "./src/{features,ui}/*", "./src/features/!(simulation)/**", "./src/ui/!(simulation|program)/**"].map(target => ({
    target, from: "./src/{arduino,sketch-worker}/**", message: `The editor reaches the compiler only from src/ui/program/ and what runs a circuit, so nothing else brings it along. ${PROGRAM_RULE}`,
  })),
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
    "import/no-restricted-paths": ["error", {basePath: __dirname, zones: [...INTEGRATION_ZONES, ...SIMULATION_ZONES, ...PROGRAM_ZONES]}],
  },
  overrides: [
    {files: ["src/parts/**"], rules: {"no-restricted-imports": imports(EDITOR, RENDERER, PROJECT_FILE), "no-restricted-globals": ["error", ...BROWSER_GLOBALS]}},
    {files: ["src/project-file/**"], rules: {"no-restricted-imports": imports(EDITOR, RENDERER), "no-restricted-globals": ["error", ...BROWSER_GLOBALS]}},
    // Integrations are pure too: the MCP server could import a schematic as the editor does.
    {files: ["src/integrations/**"], rules: {"no-restricted-imports": imports(EDITOR, RENDERER), "no-restricted-globals": ["error", ...BROWSER_GLOBALS]}},
    // Programs are compiled and run in workers and in the MCP server.
    {files: ["src/emulator/**", "src/arduino/**", "src/sketches/**"], rules: {"no-restricted-imports": imports(EDITOR, RENDERER), "no-restricted-globals": ["error", ...BROWSER_GLOBALS]}},
    {files: ["src/sketch-worker/**"], rules: {"no-restricted-imports": imports({
      group: [...EDITOR.group, "**/view-page/**"], message: "The page's compiler knows nothing of the editor or the page it's on.",
    })}},
    // The simulator runs in a worker and in the MCP server; its drawing is handed the canvas it draws on.
    {files: ["src/simulation/**"], rules: {"no-restricted-imports": imports(EDITOR, RENDERER), "no-restricted-globals": ["error", ...BROWSER_GLOBALS]}},
    {files: ["src/simulation-view/**"], rules: {"no-restricted-imports": imports(EDITOR), "no-restricted-globals": ["error", ...BROWSER_GLOBALS]}},
    // What runs a circuit on a page uses the browser, but knows of no page: not the editor, not the shared board's.
    {files: ["src/simulation-player/**"], rules: {"no-restricted-imports": imports({
      group: [...EDITOR.group, "**/view-page/**"], message: "The simulation player knows nothing of the editor or the page it's on: hand it what it needs.",
    })}},
    {files: ["src/board-render/**", "src/build-page/**"], rules: {"no-restricted-imports": imports(EDITOR), "no-restricted-globals": ["error", ...BROWSER_GLOBALS]}},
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
    // A project's build video: the 3D viewer and the simulator, from a project file.
    {files: ["src/build-video/**"], rules: {"no-restricted-imports": imports({
      group: EDITOR.group.filter(path => path !== "**/viewer-3d/**"),
      message: "The build video must not import the editor: it reads project files only.",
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
    // Signing in for the builds site: the account server's API and Google's button.
    {files: ["src/sign-in-page/**"], rules: {"no-restricted-imports": imports({
      group: [
        ...EDITOR.group,
        "!**/features/account",
        "**/features/account/*",
        "!**/features/account/account-api",
        "!**/features/project",
        "**/features/project/*",
        "!**/features/project/hosted-project",
        "!**/ui/lib",
        "**/ui/lib/*",
        "!**/ui/lib/google-sign-in",
      ],
      message: "The sign-in page must not import the editor: move what it needs to a module without editor state.",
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
