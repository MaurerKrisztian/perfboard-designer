# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

PCB Perfboard Designer — a browser-based CAD tool (a React + TypeScript UI over an HTML5 Canvas board) for
laying out components and wires on a virtual perfboard grid. Built with Vite.

## Commands

```bash
npm install          # install deps
npm run start        # dev server (vite) — http://localhost:3000 (landing), /app/ is the editor
npm run build         # production build to dist/ (fails if learn/'s example links are stale)
npm run learn-links   # rewrite learn/'s example share links from examples/*.json
npm run part-art      # draw every part's 2D picture again (tools/part-art/ → assets/icons/components/)
npm run check-datasheets  # find datasheet links that have died (by hand, never in the build)
npm run serve         # preview the production build
npm run lint          # eslint ./src --ext .ts
npm run format         # prettier --write "./**"
npm run format:check   # prettier --check "./**"
npm run deploy         # build + publish dist/ to GitHub Pages (gh-pages)
```

`npm test` runs the tests of pure code in `tests/*.test.mjs` with Node's own runner; there is no other
test framework, and nothing tests the UI. **Do not introduce Playwright or any other automated test tooling** — the user
tests changes manually in the browser. To check a change yourself in a browser, follow
**docs/testing-with-agents.md**: boards opened by link, `data-editor-ready`, and on the dev server
`window.__perfboard` (`src/features/test-handle.ts`) to read the board, selection, nets, hole
positions and the schematic, with `settled()` to wait for a change. The one exception is `tools/demo-video/`, which
films the editor for demo and tutorial videos (not tests): scripted scenes played with a Playwright
already on the machine (never added to `package.json`) and saved as MP4s (`tools/demo-video/README.md`);
the narrated demo video in `demo/` is filmed with it, voiced by a local text-to-speech model (`demo/README.md`).

## Architecture

**Requirements**: each placed part has an `instanceId` (`src/project-file/component-ids.ts`;
version 7, but it never raises a file's version); never generate identities during serialization. Version
8's optional `requirements` is independent intended connectivity, never a second copy of actual
nets. `src/project-file/requirements.ts` owns its types, strict reader, inventory, net editing and
pure comparison. Stable component IDs plus numeric pins bind requirements; snapshots keep missing
parts/pins reportable. Unspecified pins are unchecked, not implicitly unused; only full coverage
without mismatches may report a match; turning checking off is a saved choice the reader and
writer must preserve. The editor holds them in `RequirementsState`; they're optional, edited in
the Nets panel's Required connections (`src/ui/nets/RequirementsCard.tsx`, folded away until
wanted): a net is added or changed by clicking its pins on the board with the `required-net` tool
(`src/features/tools/required-net-tool.ts`, Enter saves, Esc drops; `RequiredNetBar.tsx` over the
board), or the board's wiring is copied in (`createRequirements(project, true)`), and nets are
deleted there; `src/features/required-nets.ts` makes each change one undoable `set`. Pure net
editing (`setRequiredNet()`: a picked pin moves out of any other net) and the per-net report
(`requiredNetReports()`: ticked once the board joins its pins) live in `requirements.ts`; problems
other than a missing connection (unexpected joins, parts gone, with Forget) are listed above the
nets. The ratsnest draws each connection still missing as a dashed line from pin to pin
(`src/project-file/ratsnest.ts`: per required net a minimum spanning tree, pins the board already
joins counting as one; `src/features/ratsnest-view.ts` at every redraw, so it follows a part as it
moves, the selected parts' and lit net's lines bold; the Ratsnest switch atop Required connections
(`RatsnestSwitch` in `RequirementsCard.tsx`) or L, on by default and remembered as
`show_ratsnest`; `view.ratsnest`, `layers/ratsnest.ts`, left out of downloads). Autoroute, under
that switch, wires what's still missing in one click (or, with All beside it, every net again from
scratch), or one net from its row (Autorouter below). A two-lead part whose leads are alike (two
pins, neither named) goes in either way round: `alignedRequirements()` takes it the way the board
wires it (else the nearer way) for every check, the ratsnest and the autorouter, never changing
what's saved (`turnedParts()` settles them one after another, as a part's neighbours may be turned
too; an agent's `expectNets` go by it as well, but hold a connector to its pins). **Integrations** (importing a schematic from another program, KiCad today)
are a plug-in in three folders, never part of the core: `src/integrations/` (pure, over
`src/project-file/`, used through its `index.ts`) reads a netlist in whichever format it is
(`readNetlist()`; each program a `NetlistFormat`, `netlist-format.ts`, in a folder of its own,
`kicad/`, listed only in `formats.ts`) into a `SchematicNetlist`, matches each part to one here
(`matchParts()`: the format's `suggest()` by its own footprint and symbol names, else the shared
`fallbackSuggestion()`; `part-choices.ts` builds the choices), maps pads to pins (`mapPads()`) and
builds requirements (`importRequirements()`), each new part with what to place (version 14's
`RequiredPart`) and the nets with the schematic's names; a board part with the schematic's ref is
used as it is, if it could be the same part, its own entry its `RequiredPart` (`boardPartPlan()`),
so it goes back to To place if it's deleted. `src/features/integrations/netlist-import.ts` applies it
in one undoable `set`; `src/ui/integrations/` holds `NetlistImportDialog.tsx` and `import-netlist.ts`,
the ways in the rest of the UI calls (File › Import KiCad Netlist, Required connections, the empty
board's card, a `.net` dropped on the page). ESLint (`import/no-restricted-paths`) keeps the editor
and lower layers from importing any of it, the UI but through `src/ui/integrations/`, shared code
from naming a format, and formats from each other. A new format is a folder and a line in
`formats.ts` (ARCHITECTURE.md, Integrations). Imported parts wait in the Nets panel's To place
(`ToPlaceList.tsx`, above Autoroute; `partsToPlace()`), the core's own for any required part with a `part`:
`src/features/parts-to-place.ts` arms each placement tool with a `PlannedPlacement`
(`tools/planned-part.ts`), the part keeping its required ref, value and identity, and placing one
arms the next until Esc; Auto-place beside it places them all at once (Auto-placer below). Preserve multi-net
requirement highlights instead of following only one actual net. `placePart()` records a new
part's required inventory entry and the physical part in one history batch. Deleted parts remain
required until explicitly forgotten. New projects clear requirements; resizing/copying and MCP
edits preserve them. MCP validation checks saved requirements only when enabled and no `expectNets`
are given: `expectNets` given for a kept project are saved as its requirements (every other pin
required unused), replacing any before, and `[]` takes them out with them. Release the
frontend, MCP and hosted reader together for format-9 files, and for descriptions (version 10),
parts' own pin names (version 11), build orders (version 12), requirements' parts to place and
nets' names (version 14), both schematics and boards' own hole names (version 15), breadboards (version 16) and custom parts' datasheet links: files holding them still open in older readers, which skip them,
but the hosted Worker stores projects as its reader reads them, so an older Worker's snapshot links
would lose them. Versions 13 (parts off the board), 17 (several breadboards) and 18 (a corrected footprint whose pins moved) are refused by older
readers, the Worker too.

**Schematic** (version 15's optional `schematic`, never raising a file's version; a `schematic` of
another shape, from editors before it, is dropped by `read-schematic.ts`): the circuit drawn as
symbols, wires, net labels, power ports and grounds, beside the board. While a project has one, its
requirements are the schematic's connections (`schematicRequirements()`), so To place, the ratsnest,
the autorouter and every check work from it unchanged; never give those code of their own for
schematics. A symbol and its part are one part: the symbol's `id` is the part's `instanceId`, and a
ref, value, colour or pin names changed on either side change on both in one undoable step
(`part-facts.ts`, `schematic-document.ts`: a change to the schematic is a `set` of `schematic`
recorded with the requirements it makes; `schematic-sync.ts` follows board changes). Pure code in
`src/project-file/schematic/` (format, reader, `schematic-symbols.ts` the one place a symbol's pins
and body are worked out, `schematic-nets.ts` the one place its connections are, layout, checks,
`schematic-project.ts` for programs editing files) and `src/board-render/schematic/` (drawing,
`renderSchematicSvg()`); the editor in `src/features/schematic/` with `SchematicState`, the UI in
`src/ui/schematic/`. The header's `WorkspaceSwitch.tsx` shows the schematic, the breadboard or the
board, or Side by side the schematic beside whichever build is picked (`WorkspaceState`: `layout`,
and `focus`, the side in front, which takes the keys, the tool rail, the parts list and the right
panel; a part selected on one is selected on the other; the build is `LayoutState.active`); a
phone shows one at a time. A two-lead part whose leads are alike may go in either way round, so the
board's pins map to the schematic's through `turnedParts()` (requirements.ts), as the `view/` page
does to light nets. The MCP server draws one (`set_schematic`), places its parts by ref and reads it
(`get_schematic`).

**Breadboard** (version 16's optional `breadboard`, never raising a file's version): the circuit
built a second way, on a solderless breadboard, beside the project's own board (still the file's
`board`). `src/project-file/breadboard.ts` is the one place its sizes (half, full, mini), holes,
strips of five, rails and hole names ("a12", "top +3", read back by `breadboardPlaceNamed()`) are worked out. Each build is a layout
(`src/project-file/layouts.ts`): `layoutProject(project, "breadboard")` gives the breadboard as a
project file of its own (its board a `SavedBreadboard`, the project's circuit with it), so the nets
(`computeNets()` joins its strips and rails, nothing where it has no hole), the board checks (its own:
no hole, a crowded hole, a chip not across the channel, the supply on the other rail), the ratsnest,
To place, the autorouter (`fixedStrips`, `oneEach`: loose jumpers strip to strip, each end in an empty
hole, the supply along the rails) and the renderer (`board-looks/breadboard-look.ts`, the 3D board's
`buildBreadboard()`, the `view/` page's Breadboard picture, the PDF's section) read it unchanged:
never give them breadboard code beyond what breadboard.ts says. A part on both is one part (one
`instanceId`), its ref, value, colour and pin names the same on both (`withTwinsInStep()`; the
editor's `syncHeldParts()`, undo applying facts to twins), refs unique across both. The editor edits
one at a time (`LayoutState.active`): `src/features/layouts.ts` swaps their live objects in and out
of BoardState, Canvas, DotState, LineState and PartState (`switchLayout()`, each keeping its zoom), so
every tool works on it; `getSaveJson()` is the whole project, `boardSnapshot()` the layout open
(drawn, netted, checked); history entries carry their layout and undo opens it first. A breadboard's
places without a hole are `IDot.noHole`: pins refuse them (`pinsRefusal()`), and a wire put on a
taken hole goes into the nearest empty hole of its strip (`breadboard-holes.ts`). UI:
`BreadboardSection.tsx` (size: `setBreadboardSize()`, `resizedBreadboard()`), `EmptyBreadboardHint.tsx`,
`BuildOtherCircuitChoice.tsx` (`buildOtherCircuit()`: the other build's circuit as the requirements,
so you can start on either). No solder paths, cuts, solder side or build mode on it; a chip armed on
it comes turned to straddle the channel, and goes in at the nearest place its pins fit
(`breadboard-landing.ts`'s `landingPlace()`: each in a free hole on a strip of its own), as a fixed-pin
part and a dragged one do; with something in the way it shows where it would go, refused, those holes
ringed and named ("A:a14 is taken", `takenRefusal()`). The MCP server's tools work on either build
(`mcp/src/layout-source.ts`: `layout`, else the one with something on it), with a breadboard's holes by
their printed names both ways (MCP server below).

**Several breadboards** (version 17, written only with more than one, and then it raises the file's
version, as an older reader would drop all but the first): up to four of one size on one grid, each below
another or to the right of one. The breadboard entry's `arrangement` is a picture of them, a string per row
of boards (`["A", "B"]`: B below A; `["AB"]`: B to the right; `["AB", "C"]`), and `gap` the empty rows
between a board and the one below it, 0 to 12 (beside each other they touch). A letter is a board's name for
good: adding one takes the first free and moves no other, removing one closes up only an emptied row or
column of boards. breadboard.ts works all of it out (`breadboardBlocks()`, `breadboardAt()`, `freeSpots()`,
`withBreadboardAt()`, `breadboardBoard()` the one rule for what a file keeps), so what reads a layout's
project file needs no code for it. Each board has strips and rails of its own, so only jumpers join them;
hole names say whose they are ("A:a12", "B:top +5"); the gap, and a place without a board, has no holes, but
a jumper may bend over it. A dual-row module goes across a board and the one below it (never two beside
each other), its pins in A's row a and B's row j, when they're as far
apart as it needs (`bridgeGap()`: 2 rows for a 0.9″ one, 3 for 1.0″, on half and full size): every pin
then has four free holes, where one board leaves one or none, so one held by the gap goes across it or
nowhere. `breadboard-modules.ts` says which modules
those are, which parts are across (`partsAcross()`) and the gap that suits the project's (`suitedGap()`,
kept until it's set by hand). `resizedBreadboard()` changes size, arrangement and gap, each hole to its
namesake on the board of the same letter (a letter left out takes its board away; a dev board across two
stays in as the gap changes, its other pins further along their strips); the editor's
`setBreadboardSetup()` (`src/features/breadboard.ts`) makes that one undoable step, asking first when
anything would go. The UI: `BreadboardMap.tsx`, a small map of the boards (a tile each with ✕, a + in every
free place), in the Breadboard section with the gap (`BreadboardList.tsx`), the empty breadboard's card and
the New Project dialog; the + slots round the boards on the canvas (`AddBreadboardSlots.tsx`); and Span two
boards, offered over the board with a wide module in hand (`BreadboardBridge.tsx`, `wayToSpan()`: the gap
set for it, an empty board moved below another, or one added). Auto-place adds boards itself when a circuit
needs them, or moves an empty one below for a module to go across.

`ARCHITECTURE.md` (repo root) is the developer guide to all of this, for people: how each part
works and how to extend it. Keep it in step with this file: a change that makes a section of
either wrong fixes both.

**Layers** (enforced by ESLint, `.eslintrc.cjs`): each imports only the layers below it.
`src/parts/` (part definitions, catalog categories, value parsing and colour codes,
`rotate-offset.ts`, `ic-package.ts`, and `part-geometry.ts`) imports nothing outside itself →
`src/project-file/` imports it → `src/board-render/` imports both (and so does `src/integrations/`,
which only the editor's integration folders import) → the editor, `src/viewer-3d/` and `mcp/` on
top. Those bottom layers are pure (no DOM, no editor state; browser globals
like `document`/`Path2D` fail lint there), outside code imports the renderer only through
`src/board-render/index.ts`, the 3D viewer never imports the editor, and the editor never imports
`mcp/`. The editor is itself two layers: its core (`src/features/`, `src/state/`,
`src/interfaces/`, `src/utils/`) and the React UI on top (`src/ui/`); the core never imports
`src/ui/`. When lint stops an import, move the code to the right layer rather than silencing it.

**Pages** (Vite multi-page build, inputs listed in `vite.config.ts`). Served at
https://perfboarddesigner.com (GitHub Pages custom domain, kept across deploys by `assets/CNAME`).
Keep all in-site URLs relative — never `/...` — so it also works under the github.io subfolder
`/perfboard-designer/`. Absolute URLs belong only in SEO tags (canonical, og:*, sitemap). A page's own
stylesheet (one no other page uses) is linked before the shared ones (`landing.css`) in the build but
after them on the dev server, so a rule there changing a shared class names that class too.
- `index.html` — static SEO landing page, JS-free but for the consent banner (styles in `src/landing/`).
  Its Demo section (`#demo`) plays the demo video (the series' complete tour) from `assets/video/` and links to `watch/`.
  Its Community builds section (`#community-builds`) shows a published build and links to the builds site
  (Build posts below), another host, so by its whole address here, as in every page's header and footer.
- `watch/index.html` — the demo video's own page, where it's the main content so search can show it
  as a video: the video, its chapters, its transcript and its `VideoObject` (each chapter a `Clip`
  whose `?t=` link `src/watch/watch.ts`, the page's one script beside the consent banner, plays
  from). `node demo/make.cjs web --series 00` makes the site's copy of the video (`assets/video/`, with posters
  and captions) and writes what follows from it: between the `<!-- demo:… -->` markers the chapters,
  transcript, structured data, length and size (the landing's too), and the sitemap's video entry.
  The page's title, heading and lead are written by hand; the video's name and description come from them.
  `watch/simulator-tour/` (the simulator's tour, `demo/series/05-circuit-simulator`'s web copy, kept by hand) and
  `watch/circuit-simulator/` (its one-minute 555 demo) are pages like it.
  `watch/community-builds/` is the same kind of page for the short video on publishing a build, all of it
  (chapters, captions, structured data, sitemap entry) written by hand: no script makes it. `watch/share-your-build/`
  is the longer one on Community Builds (series 08, `node demo/make.cjs web --series 08`), which the Share dialog's
  Community tab links to.
- `app/index.html` — the editor itself (everything below). Static assets in `assets/` (the Vite
  publicDir) are served from the site root, so from the editor they're `../icons/...` etc.
- `guide/index.html` — static SEO user guide, JS-free but for the consent banner: how to use the editor, feature by feature
  (styles in `src/guide/`, on top of the landing's). Linked from the editor's Help menu. When a
  change alters how a feature is used (a tool, shortcut, menu or panel), update the guide too.
- `learn/index.html` and `learn/<article>/index.html` — static SEO articles, JS-free but for the consent
  banner: beginner guides to the craft rather than the editor (choosing a board, perfboard layout, wiring,
  stripboard, soldering tools and safety, soldering technique, testing), on the landing's and the guide's
  styles plus `src/learn/learn.css` (callouts, the series' cards and pager). Their diagrams are SVG
  files in `assets/images/learn/diagrams/`, each with its own patterns and dark background, shown
  with `<img>` and alt text so search engines index them (Google Images skips inline SVG). Each
  article has a visible byline and update date to match its structured data. Their example boards
  open on `view/` by share link: copies of `examples/*-555-blinker.json` that
  `tools/learn-share-links.mjs` (`npm run learn-links`) rewrites from those files, and `npm run
  build` refuses to build while one is stale. The series is a build-along: the 555 blinker is planned, wired,
  soldered and tested (with the readings to expect) across the articles, its parts list on the index,
  and all of it on one project page (`learn/555-led-blinker/`: the schematic, how it works, every
  part's job, both layouts, the build, the test and troubleshooting). Beside the series are a
  glossary (`learn/glossary/`) and a one-page bench card to print (`learn/bench-card/`: `learn.css`'s
  print styles, which keep it to one A4 or Letter page). Each page has its own link-preview picture
  in `assets/images/learn/og/`. Linked from the editor's Help menu. A new article: its folder, a
  `vite.config.ts` input, a sitemap entry, a card on the index, and the pager links of its neighbors.
  When a change alters a feature an article mentions (solder side, Nets panel, Cut tool, Export PDF),
  update the article too.
- `examples/index.html` — static page of the example projects, JS-free but for the consent banner, on the
  landing's, the guide's and the `learn/` styles plus `src/examples-page/`. Its cards, their pictures and its
  structured data are written by the Vite plugin `tools/examples-page.mjs` from the project files beside it, at each
  build and dev-server request: never by hand. A card opens its example in the editor by `#example=<file name>`
  (`&run=1`: running; `src/features/project/open-shared-link.ts`).
- `contributors/index.html` — standalone page (`src/contributors/`) listing contributors live from
  the GitHub API; imports nothing from the editor.
- `mcp-server/index.html` — how to connect AI agents (Claude Code, claude.ai, ChatGPT, Cursor…) to
  the hosted MCP server at `https://mcp.perfboarddesigner.com/mcp` (see MCP server below). Reuses
  the landing's styles plus `src/mcp-page/` (its own styles and copy buttons; imports nothing from
  the editor). Named `mcp-server/` because `mcp/` is the server's package. Keep its setup steps in
  step with `mcp/README.md`.
- `view/index.html` — a shared board for reading, `noindex`: the same share link fragment as the
  editor, shown by `src/view-page/` (on the landing's styles) as the board, its description, parts,
  wire lengths and nets (with their catalog icons, `partIcons()`), with buttons that open a copy in the editor,
  walk through building it (its Build it step by step, `build-guide.ts`: the board's build guide in
  place of its other sections, the picture drawn at each step), print the project PDF and open the
  3D view. It stores nothing but those build ticks (localStorage `view-build:<board fingerprint>`,
  the last 30 boards) and takes no editor state: ESLint
  lets it import only pure code and five leaf modules (`embedded-icons.ts`, `hosted-project.ts`,
  `project-storage.ts`, and for the PDF `project-document.ts` and `print-style.ts`); the 3D viewer
  loads when asked for. What a link says goes in as text, its picture is an `<img>`, in which an SVG
  can't run anything. The picture shows the top, the circuit view, the solder side or, for a
  project that has one, its schematic or its breadboard (`view-switch.ts`, `BoardPicture.views`) and opens full screen to zoom and pan (`board-zoom.ts`: the `<img>` sized, not
  scaled, so it stays sharp). Part names in the
  description, the parts list's refs and the nets and their pins light up on that picture
  (`board-picture.ts`: the board drawn again with `view.selected` and `view.highlight`, which the
  solder side draws too, the `<img>`s changed once it's decoded).
- `embed/index.html` — one board in 3D and nothing else, `noindex`, for a frame on another page: a published
  build's Spin it in 3D (`src/embed-page/`, `src/viewer-3d/turntable.ts`). The same fragment as the editor,
  but a `src=` board only from the builds site, as a frame can't ask first. ESLint keeps the editor out of it.
- `moderate/index.html` — looking after published builds, for the site's maintainers, `noindex`
  (`src/moderate-page/`, Build posts below). ESLint lets it import the editor's account, ask dialog and plain
  components, nothing that knows a board.
- `sign-in/index.html` — where the builds site's readers sign in, in a small window it opens, or sign out, `noindex`
  (`src/sign-in-page/`, Build posts below). It tells only the builds site, and goes back only there. ESLint keeps the
  editor out of it, but for the account API and Google's button.
- `privacy/index.html` — the privacy policy, JS-free but for the consent banner (on the landing's
  and the guide's styles), linked from every page's footer, the editor's Help menu and the Sign in
  dialog, and named in the Google sign-in's consent screen. When a change alters what the site
  keeps about people, where, or for how long (accounts, stored projects, published builds, analytics, a new service),
  update it and its date.
- `assets/consent.js` — Google Analytics behind a consent banner, for every page: each loads it
  with a plain script tag at the top of its head (copied as is, not bundled). GA loads, and sets
  cookies, only after the visitor accepts; the choice is localStorage `analytics_consent`, and a cookie of
  that name the builds site reads too, so nobody is asked twice (never asked in a frame on another page);
  anything with `data-consent-settings` (the footers' Cookie settings, the editor's Help ›
  Cookie Settings via `src/ui/lib/consent-settings.ts`) reopens the banner. It reports pages
  without their #fragment, where share links carry a board. A new page loads it too. The editor
  counts feature use through it with `reportUsage()` (`src/features/analytics.ts`, which lists
  every event): sent only while the visitor allows it, logged to the console instead on a dev
  server (localhost), and never saying what's on the board (no names, values, notes or links). A
  new event goes in that list; its parameters need registering in GA4 as custom dimensions.
- `assets/404.html` — GitHub Pages' not-found page, copied as-is (not a Vite input). It's served at
  whatever missing URL was requested, so it's fully self-contained (inline CSS/SVG) and is the one
  page that uses root-based links (`/app/`, `/`).

**Look**: the editor is made of a circuit board's materials. The colours are the tokens at the top
of `src/style.css` (`--ink-0..3` soldermask surfaces, `--line`, `--silk*` text, `--copper*` for
whatever is active or primary, `--danger`, `--warn`); use them, not new hex values (the 3D
viewer's stylesheet writes the same values out, as it reads nothing of the editor's). The typeface
is Barlow (loaded in `app/index.html`); labels are sentence case. Areas are full-height panels
separated by hairlines, not cards in cards.

**Tool rail, board toolbar, selection bar, icons**: the tool rail on the left
(`src/ui/sidebar/ToolRail.tsx`: Select, Erase, Note, Cut on a stripboard, Wire, Solder) picks what
a click does. The toolbar above the board (`src/ui/board/BoardToolbar.tsx`) has the status
(`StatusBadge.tsx`, its text from `status-text.ts`: what's selected or what the tool does, with
cancel/rotate while placing), undo/redo, zoom, Fit, the view picker (Layout, the normal view, Circuit view, Solder
side, 3D: one at a time, `shownBoardView()`/`showBoardView()` in `board-style.ts`, the one showing clicked again going back
to Layout), Build (build mode, below), Labels, Focus; the status's hints run along the
board's foot (`StatusHints`) beside the hover readout (`HoverReadout.tsx`). The header's Description
button is always there: Add description on a board without one, Description in copper on a board with
one, so whoever opens it sees there's something to read. An empty board shows how
to start (`EmptyBoardHint.tsx`: the board it's on, with Change to set it up there, then Start from
scratch, which puts the card away, the 555 blinker example, or Design it with AI, a link to the
`mcp-server/` page). A new project's card in the Projects dialog asks for its name and its
board (`BoardSetupFields.tsx`, the same fields as the empty board's Change; `src/features/project/new-board.ts` starts it
from the board picked last time). Actions on the selection live in `src/ui/board/selection-actions.ts`: the context
menu (`BoardMenus.tsx`; the core's `board-menus.ts` says which menu is open, where) and the
selection bar floating over the board (`SelectionBar.tsx`) show only the actions that apply
(`availableActions()`). On a phone the bar (`.item-bar`, the schematic's too) is one size whatever is
selected: what it is (`selectionStatus()`, so the status over the board stays away) and the close button,
then one row of actions that scrolls sideways (`ActionRow.tsx`), Delete staying put. Icons are `<Icon name="…"/>` (`src/ui/components/Icon.tsx`, one SVG sprite
that `App` renders); use them, not emoji.

**See through**: a chip's, module's or any part's body as glass, to work on what's under it: one by one
(the selection's See through / Make solid, `project-see-through:<id>` in localStorage) or all but
two-lead parts (the toolbar's See through, X; `SeeThroughState.all`, not remembered; in the phone's More
sheet). `src/features/see-through.ts` switches them, `part-see-through.ts` says which are (`isSeeThrough()`)
and that only their pins and edge take a click (`catchesClick()`, in `topPartAt()`); drawn from
`BoardView.seeThrough` (`drawGlass()`) and `viewer-3d/glass.ts`. A way of looking only: never in the file,
undo, 2D downloads or the 3D model export.

**Questions**: ask with `askText`/`askConfirm`, and tell with `tell` (`src/features/ask-dialog.ts`,
which holds the open question; `src/ui/dialogs/AskDialog.tsx` shows it), never
`prompt()`/`confirm()`/`alert()` (embedding pages may block them, and they freeze the page). Placing a part returns to Select with it selected; Shift-click
keeps the tool armed (`BoardClick.keepArmed`).

**Demo video**: guests can open it from the welcome card (`SignInDialog.tsx`, at most twice,
30 days apart). Without accounts a direct first visit opens `src/ui/dialogs/DemoVideoDialog.tsx`
(localStorage `demo_video_seen`), the site's demo video (`assets/video/perfboard-designer-demo.*`, the series' complete tour,
`node demo/make.cjs web --series 00`, which also writes the landing's and `watch/`'s copy of it).
Help › Demo Video opens it again.

**Discord invitation**: `src/ui/dialogs/DiscordInviteDialog.tsx` invites the visitor to the
community's Discord server once (localStorage `discord_invite_seen`): six minutes after the editor
opens, on any visit, once no other dialog or question is open; Help › Join the Discord stays. Its
`DISCORD_INVITE_URL` is the same invite every page links in its header and footer (and the
landing's and guide's FAQ): a new invite changes them all.

**Phone layout**: on a small or touch screen (one media query, in both the end of `src/style.css`
and `PHONE_QUERY` in `src/ui/hooks/use-media-query.ts`; keep them the same) the board fills the
screen, a bottom toolbar (`src/ui/mobile/MobileNav.tsx`: Select, Wire, Solder, Add, Nets, More)
opens slide-up sheets (Add and More are the left panel `#controls` with a `data-view`: Add the
parts, More the tool modes, wire and board; Nets is the right panel; which one is open is
`layoutStore`'s `sheet`, `src/ui/layout/layout-store.ts`), and the board toolbar, the status's hints
with it, floats over the board. Nothing may resize the board's area mid-gesture (the readout along
its foot keeps its line when empty), or the board jumps under the finger.

**UI and core**: the editor is a React app (`app/index.html` mounts `src/ui/main.tsx`) over a
framework-free core. The core (`src/features/`, `src/state/`) owns the editor's state and
behaviour, draws the board on its canvas and takes the board's input; the UI (`src/ui/`) renders
everything else from that state and calls core functions to act. No state-management library.
They meet in two places:
- `src/features/editor.ts`: `BoardCanvas` hands the core its canvas with `attachBoard(canvas,
  viewport)`, then `App` calls `startEditor()` once (shortcuts, the first grid, reopening the last
  project, opening a share link). The core attaches no listeners at import: a module that listens
  does it in an `attach…`/`start…`/`listenFor…`/`track…` function that `editor.ts` calls.
- `src/features/editor-events.ts`: the core calls `notifyEditorChanged()` after any change the UI
  may show (every `redrawCanvas()` does), and a component reads core state with
  `useEditor(select)` (`src/ui/hooks/use-editor.ts`), re-rendering only when what `select`
  returns changes. The core mutates its objects in place, so return primitives or an object the
  core replaces, or pass `shallowEqual` for a fresh array.
UI-only state (the open dialog, sidebars shown, focus mode, the phone's sheet) lives in small
stores (`src/ui/lib/store.ts`): `src/ui/dialogs/dialog-store.ts`, `src/ui/layout/layout-store.ts`.
Components are function components, one per file, grouped by area (`header/`, `sidebar/`,
`catalog/`, `board/`, `nets/`, `dialogs/`, `mobile/`); `components/` holds the shared ones
(`Modal`, `Icon`, `SegmentedControl`, `NumberField`, `BoardSetupFields`), `hooks/` and `lib/` the shared hooks and
helpers. They use the class names in `src/style.css` (no CSS-in-JS). A new feature is functions
in `src/features/` plus a component in `src/ui/` that calls them.

**State** (`src/state/`): plain classes used as static/global singletons (no instances are ever
created — `ClassName.staticField` is the "store"). E.g. `Canvas` (the board's canvas and scrolling viewport, handed over by
`attachBoard`, + 2D context + coordinate mapping), `GridConfig` (grid constants like dot spacing/radius), `DotState` /
`LineState` (the grid and wires, plus hover), `ViewState` (zoom, labels, the board style (the circuit view), solder side, the 3D
board, the hover text), `PartState` (every placed part, see below),
`BoardState` (perfboard or stripboard, see below), `HistoryState` (undo/redo stack). Two
discriminated unions keep things apart by construction: `SelectionState.current` (one selected
pad, wire *or* part, or `many` parts and wires, never a pad; set it with
`SelectionState.select()`, which makes one item a `part` or `line`, so `.part`/`.line` mean "the
one selected" and `.parts`/`.lines` give all of them) and `ToolState.active`
(what a click on the board does: a toolbar mode — select/eraser/note/cut — or a placement tool —
wire, solder path, IC, standard or advanced component — with its pending first click). Switch tools through
`setActiveTool()` (`src/features/active-tool.ts`); `resetInteraction()` clears the selection and
drops a placement tool back to Select. The UI's tool and catalog highlights are read from this
state as it renders.

**Tools** (`src/features/tools/`): each `ActiveTool` kind has a `ToolBehavior` —
`onPointerDown`, `drawPreview` (given the board's Painter), optional `preview` (the same as data, a
`ToolPreview`: parts it would place, a wire's route, a hole's ring, which the 3D board shows),
`statusText`, optional `stepBack` (Escape) — registered in
`tools/index.ts` and looked up with `behaviorOf(tool)`. Tools only change state; the caller
(`select.ts`, the board's input router, which also owns panning, the context menu and Escape)
redraws, and the UI follows. `select.ts` takes mouse and pen pointer events; fingers go
through `board-touch.ts`, which reuses its exports (tap = click when the finger lifts, one-finger
drag pans or moves a part, two-finger pinch zooms and pans, long press = context menu). A mouse
drag that starts on a hole in Select mode or with the wire tool draws a wire to the hole it ends on,
an L bending the way the pointer moved first (`wire-drag.ts`: `/` flips it, Shift straightens it;
a part's pins wire, its body moves it). A finger's drag never wires (it pans): it wires after a
long press (drag on, a second finger flipping the L, or the menu's Start Wire Here / Start Solder
Path Here, which arms that tool). On the selected wire's handles a finger's drag bends it, held
still first or not (the long press's menu closes as it moves on). The wire tool (`wire-tool.ts`) clicks a route: an empty hole bends the wire (`via`), a
hole it would connect to there (`connectsAt()` in `wire-merge.ts`: a pin, a wire, a stripboard's
strip) ends it, unless Shift-clicked (`BoardClick.bendOnly`: a bend running over it; the preview
drops its ring while `ViewState.shiftHeld`); the last hole again or Enter (`ToolBehavior.finish`)
ends it on an empty hole, Esc takes back a bend. The solder path tool (`solder`, <kbd>S</kbd>) is the same behaviour (`routeTool`
in `wire-tool.ts`; `RouteTool`/`isRouteTool()` name the pair, and a drag with it armed draws one)
placing solder paths: an `ILine` with `kind: "solder"`, no colour or width, joining every hole it
covers (Nets below); everything else treats it as a wire. A selected wire's handles (drawn by `layers/wires.ts`) bend it in Select mode
(`wire-reshape.ts`): drag a leg to pull out a bend, drag a bend or an end to move it, double-click
(double-tap) a bend to take it out, the selection bar's Straighten for all of them; the wire changes
live and its new route goes through the wire tool's `routeWire` (as placing does) as one undoable
`replace`, Escape puts it back. **Selecting several**: in Select mode Shift-click adds or removes a
part or wire, and a Shift-drag draws a box (`box-select.ts`) adding everything whose holes it
encloses, live; the selection bar's Select more (`SelectionState.adding`) does the same without
Shift, for a finger; Ctrl+A selects all. A press on one of several selected parts or wires drags
them all (`component-drag.ts`, one `batch` of `move`s; let go unmoved, only that one stays
selected), and the arrow keys move the selection one hole the same way (`nudge-selection.ts`);
Delete removes them in one `batch`. `clipboard.ts` copies (Ctrl+C), cuts, pastes (at
the pointer's hole) and duplicates (Ctrl+D, beside the original) as project-file entries, rebuilt
by `project/board-entries.ts` (shared with loading) and placed by `placeItems()` with new refs and
identities. A shortcut's optional `when` lets the key do its usual thing otherwise (Ctrl+C with page
text selected). Keep tool modules free of imports that lead back to
`draw-canvas.ts` (it imports the registry to draw previews), which is why a hole's note operations live in
`dot-notes.ts` and redraw with `requestRedraw()`.

**Features** (`src/features/`): modules of plain functions, each owning one concern (hover,
selection, wires, zoom, nets, shortcuts, project save/load, etc.). They read/
mutate the state classes and call `redrawCanvas()` (`src/features/draw-canvas.ts`) after any
change that affects what's on screen. `redrawCanvas` redraws everything from scratch each call
(immediate-mode style): it hands the board renderer a snapshot of the board (`getSaveJson()`) and
what the editor marks on it (`editorView()`), then draws the active tool's preview on top. See
Rendering below.

**Rendering** (`src/board-render/`): one renderer draws every 2D board — the editor's canvas, PNG
and SVG export, the project PDF (File › Export PDF, `project/project-document.ts`: its sections
picked in `ExportPdfDialog.tsx`, the board scaled to the page or, by `print-board.ts`, sized in mm
for true size, corrected by what its 50 mm bar measured on paper, `printScale()`, and drawn for a black and white printer with `BoardView.ink` "mono", `src/board-render/ink.ts`; printed from `print-frame.ts`'s hidden frame, in `print-style.ts`'s look),
Projects-dialog thumbnails, the catalog's chip icons, the MCP server's pictures —
as `drawBoard(painter, project, view)`: a project file in, shapes out onto a `Painter`
(`painter/painter.ts`: circle/arc/rect/line/polygon/path/text/image/group/stamp, each call carrying
its whole style). Two painters: `CanvasPainter` (`src/features/board-canvas/canvas-painter.ts`,
browser only: Path2D, hole sprites cached per zoom, the parts' pictures as pixels once drawn again
(`picture-cache.ts`), text snapped to device pixels) and
`SvgPainter` (`painter/svg-painter.ts`, a string, runs anywhere; lets only plain colour syntax
through, since colours come from files anyone can write). `BoardView` (`board-view.ts`) is what to
mark beyond the file — part labels, `holeLabels` (each column's and row's label printed round the
edge by the board's hole names, `layers/hole-labels.ts`; on in the editor and its downloads, off in MCP pictures), `selected`/`hovered` item lists (a part by ref, a wire by index, a
hole by position; a wire's handles only when it's the one thing selected), a placement's `startHole`, a net `highlight`, a build
guide step's `build` (what it still has to do outlined and its holes ringed, `layers/build-marks.ts`, those joints
left bare and ringed from below, the thing pointed at, `focus`, standing out with the rest faded, and chips not plugged
in yet drawn as their empty sockets), or `solderSide` (the board from
below for soldering, mirrored with a `flipX` group, every joint marked: `layers/solder-side.ts`,
a jumper broken by a gap round each joint it only passes over: `drawWiresFromBelow()`,
shown by `src/features/solder-view.ts` and edited there with Select, Erase, Cut, Wire and Solder: any
other tool turns it off, a jumper drawn goes on the solder side, `Canvas.toDrawingCoordinates` un-mirrors
the pointer (never mirror a point again after it) and parts behind the board can't be picked up,
`isWithinReach()`; the view's selection, hover, start hole, ratsnest and lit net are drawn over its joints), or `style: "circuit"` (the circuit view, for
checking what's connected: a flat board, every net in a colour of its own on its strips, solder
paths, wires and holes, and the parts as schematic symbols, each lead in its pin's net's colour,
drawn by `drawCircuitBoard()` stacked as the realistic board is; the colours from `net-colors.ts`:
rails red, blue, violet, other nets from a few colours kept apart where nets come within two holes,
grey for what joins nothing; each artist's `drawSymbol` (`artists/symbols/`): the symbol a
definition names (`symbol`, `src/parts/part-symbols.ts`: two-terminal ones between a part's two
leads or pins, a pot's or changeover switch's across three pins in a row), else a box with its name
and pin names, chips' with their notch; inside the realistic body, so hit tests don't change; a
custom part is a box with its own name; placement previews draw symbols too (`previewLook()`); the
view picker's Circuit view or V, `src/features/board-style.ts`, remembered, and downloaded as shown;
also the `view/` page's switch and the project PDF's Circuit view section, whose Nets table then
dots each net with its colour, `netColoring()`);
`PLAIN_VIEW` is none of it; the
editor builds its own in `src/features/board-canvas/editor-view.ts`, with `offBoardSpace` (the space
round the board for parts off it, drawn first). `draw-board.ts` alone fixes
the layer order: board look → under-board parts (chips; each layer's shadows before its parts) → holes (not those under a chip's body;
solder in each joint hole, from `solderJoints()`) → a DIP's feet over them (`drawOverHoles`) →
wires (the copper side's surface-mount parts faded with its jumpers, then the top's, and the
junction dots under a part's body, `PartArtist.covers`) → over-wires parts (the
wires and those dots again, faded, showing through them; a selected or hovered wire with its glow,
faded as one piece, `GroupOptions.isolate`) → pin marks (fixed-pin parts' pins, and two-lead
parts' leads their body covers, `drawPinMarks`) → the other junction dots → part labels →
part overlays (chip pin labels, a selected two-lead part's lead rings) → ratsnest → net highlight. Parts are drawn by one `PartArtist` per kind (`artists/`, registered in `artists/index.ts`; `draw` as they look, `drawSymbol` for the circuit view)
from their project-file entries. **Part artwork**: two-lead parts (`artists/lead-parts.ts`: resistor bands,
ceramic code, LED colour), chips (`artists/ic-package/`) and the user's own modules (`custom-board.ts`) are
drawn in code, shaded with `shading.ts` (see-through white and black over the part's colour, the light always
from the board's top left, turned into the part's frame) inside a group with `artwork: true`, which `ink.ts`
leaves in colour. Fixed-pin parts, modules and dev boards are SVG pictures in `assets/icons/components/`,
**generated by `npm run part-art`, never edited by hand**: `tools/part-art/` draws each in mm (`kit.mjs`), the
modules and dev boards from their 3D looks, and writes `artists/part-art.ts` with them (heights, shadow edges,
which show their own pins). No value is printed on a picture, and no SVG filters. Shadows and the outline
of a selected part follow the body's own edge (`shadow.ts`'s `Silhouette`). A pin whose name goes right on it is marked by a
tag holding the name (`drawNamedPinMark()`). Placed parts don't draw themselves
but hit-test with the same geometry as the drawing (`standardPartSpan`, `advancedPartGeometry`,
a chip's `chipBody()`), so clicking and drawing agree. A part may reach past the board's edges (a
jack's barrel, a pot's shaft): each artist's `extent()` says how far, `boardOverhang(project, view)`
(`board-overhang.ts`; mirrored on the solder side) adds them up, and every picture grows by that
much, including the board margins, with the grid's top-left corner still at (0, 0).
`renderBoardSvg` crops to the nominal outline for true-size pages (`crop: "board"`, dimensions
from `src/project-file/board-size.ts`) and to some of the holes for MCP pictures of an `area` (`crop: {from, to, room}`: `SvgPainter`'s
`window` leaves out what's wholly outside them, and `room` is canvas to cut off again, as resvg draws
nothing faded or clipped far outside its canvas). Icons are asked for by file name
(`getIconFile(def)`): the canvas side loads them (`board-canvas/browser-icons.ts`, redrawing when
one arrives; one-off drawings `await browserIcons.ready(iconsUsedBy(project))`), the SVG side is
handed their text. **`src/board-render/` is pure** (it may import only `src/project-file/` and
`src/parts/`), and outside code imports only its `index.ts`.

**Components catalog** (`src/ui/catalog/`): the left panel's Parts section — a
search box over a category tree. It only decides where parts are *listed*; placing them is still
done by the three systems below. `src/parts/catalog-categories.ts` declares the tree (one line per
category, `parentId` for nesting, array order = display order; `CategoryId` is derived from it so a
bad id fails to compile). Every part definition names one `category: CategoryId` plus optional
search `keywords`. `catalog-items.ts` merges all three systems into `CatalogItem`s whose
`activate`/`isArmed`/`remove` closures hide which system backs them (they set/read
`ToolState.active`); `catalog-search.ts` ranks by
match quality (exact > prefix > word prefix > substring > fuzzy) with kind (component >
subcategory > category) only as a tiebreak; `ComponentsSection.tsx` renders it (`CatalogTree`,
`CatalogResults`). The core tells it what's listed changed with `notifyCatalogChanged()`
(`src/features/catalog/catalog-events.ts`: custom parts added, edited, deleted or merged in, a part
placed for "Recently used…"); `catalogItems()` builds the items again only then. The armed
part's highlight follows `ToolState.active`. To add a part:
add a definition to the relevant system's definitions file with a `category`, and its picture's drawing
(a fixed-pin part's in `tools/part-art/`, a two-lead part's in `artists/lead-parts.ts`, then
`npm run part-art`; a chip needs none), and a fixed-pin part's or chip's real measurements in
`tests/fixtures/footprints/` — nothing else (a
`symbol`, if it has one, draws it as that in the circuit view; without one it's a box; a fixed-pin
part's `front`, if a side of it has to face out of the board (a jack's opening, a screw terminal's
wire openings, a shaft along the board), tells the MCP server's agents which way, and a screw
terminal's leads go in there). To add a category: one line in `catalog-categories.ts` (empty
categories are hidden).

**Board types**: a board is a perfboard (a separate pad per hole) or a stripboard (copper strips
along every row or column, which the user can cut at a hole). `BoardState.setup` holds the type
and strip direction; change it through `setBoardSetup()` (`src/features/board-type.ts`; the Board section's
switches, `src/ui/sidebar/BoardSection.tsx`, call its `switchBoard()`, and the Cut tool shows only
on a stripboard). Strip cuts live on the
dots (`IDot.cut`), so they survive a resize and are kept, hidden, while the board is a
perfboard. How each type is drawn is its *look*, one file each in `src/board-render/board-looks/`
(`perfboard-look.ts`, `stripboard-look.ts`, and `breadboard-look.ts` for a project's breadboard, a
layout of its own: Breadboard above) behind the `BoardLook` interface (`paintBoard` for
the bare board, strips and cuts, a `hole` stamp per plain hole); `boardLookFor(type)` picks one. Strip and cut
sizes live in `src/project-file/stripboard-geometry.ts`, shared with the 3D viewer so both draw
cuts the same way. A new board type
means a new look there plus a `BoardType` in the project file.

**Hole names** (`src/project-file/hole-names.ts`): a hole's name as printed round a real board's
edge, rows lettered from A at the top and columns numbered from 1 at the left ("A1" top left),
unless the board names its holes its own way (the board entry's `holeNames`, version 15: which
lines are lettered, which edge each count starts from and the first label there), for a board
lettered along the top or cut from a bigger one. `holeName(board, at)`, `columnLabel()` and
`rowLabel()` are the one place a hole gets its name, for everything that names one (the board's
edge in 2D and 3D, the build guide, the component list's `PartListRow.position`, the board checks'
`placeName()`, the selected pad): never name a hole anywhere else. `keptHoleNames()` is the one rule
for what a file keeps (only what differs from the usual names). In the editor `BoardState.holeNames`
holds them, set by the Board section's Hole names (`HoleNamesDialog.tsx`) through `setHoleNames()`
(`src/features/hole-names.ts`, one undoable `set` of `hole-names`; `openHoleName(at)` names a hole
of the open board). Names for people only: files and the MCP server's agents count `[col, row]`
from 0 as before, but for a breadboard's holes, which agents give and get by the names printed on it, and
`set_board` keeps them.

**Parts off the board** (`src/project-file/off-board.ts`): pots, jacks and switches on the case,
wired to the board. A board may keep space round it for them (the board entry's `offBoardSpace`,
holes on every side, version 13): places there are `[col, row]` just outside the board, with no
holes and no copper, so a wire end there joins only the pin it's on (the nets need nothing new);
parts and jumpers may go there, notes, cuts and solder paths may not. A part goes all on the board
or all off it (`straddlesEdge()`): placing (`placePart()` refuses, the tools draw `drawRefusal()`),
dragging, turning, Change Length and pasting keep to that (`src/features/off-board.ts`).
`resizedPlaces()` is the one rule for where things go when the board's size or space changes (what's
off the board keeps its distance from the edges it's past), used by the editor's `resizeBoard()` and
the MCP's `set_board`. In the editor `BoardState.offBoardSpace` holds it, set by the Board section's
Off-board parts and the holes box beside it (`setOffBoardSpace()`, a resize: it clears undo and asks before
dropping anything); `createDotGrid()` adds a dot per place there (`IDot.offBoard`), the canvas margin
takes the whole space, and `BoardView.offBoardSpace` draws it (`layers/off-board.ts`, editor only).
Pictures grow by what's placed off the board (`boardOverhang()`), solder joints stay in the board's
holes (`solderJoints()`, the 3D board's), the build guide puts those parts and their wires in a last
stage of their own (`offboard`), and the component list says "Off the board". **Leads**
(`src/project-file/wire-fittings.ts`): a wire running off the board (`isLead()`) hangs in the air
over it, so it crosses nothing (`layoutProjectWires()` leaves its legs out) and the 2D board draws it
over the parts (`drawLeads()` in `layers/wires.ts`). Its end on a connector's pin (a definition's
`connector`: "screw", "socket", "pin", "jst") is fastened, not soldered (`wireFittings()`): drawn
into a screw terminal's opening from straight in front of it (its definition's `front`: `facing`, `reach`), or out of the top
of a plug standing on the pin; the 3D board lays each lead after the wires on the board, in the air
from the height one end needs to the other's (`endRest()`/`leadHeights()` in `wire-stack.ts`: up
out of a plug's top and over, `outOfPlug()`; straight in at a screw terminal's opening, at its
height, `inAtOpening()`; low for its last few mm to a soldered end, under a part standing over its
pins) and `buildWire()` builds the plug or the bare end in the clamp; `solderedHoles()`
leaves those ends out of the joints and the build guide's rings, which say how it's fastened
(`fittingText()`). Nothing in the file or the nets changes.

**Two parallel component systems** — don't conflate them. Their definitions are pure data in
`src/parts/`; the placed-part classes live with their editor behaviour in `src/features/`:
- Standard components (`src/features/standard-components/`) — flexible-lead parts (resistor,
  capacitor, LED, diode…) defined by `ComponentDefinition` in `src/parts/component-definitions.ts`.
  Placed by picking a start and end dot; body is drawn between them. They have no angle: R turns
  one a quarter turn by moving its leads round its middle hole (`src/features/rotate-part.ts`,
  one undoable `move`); the context menu's Change Length (only there, `MENU_ONLY`) arms the
  `lead-length` tool (`src/features/lead-length.ts`), whose click moves one end to a new hole. Values (e.g. resistance) use
  SI-prefix parsing/formatting in `src/parts/component-value.ts` / `component-value-codes.ts`.
- Advanced components (`src/features/advanced-components/`) — fixed-pin-geometry parts
  (ICs-adjacent, pots, etc.) defined by `AdvancedComponentDefinition` in
  `src/parts/advanced-component-definitions.ts`. Placed via a single anchor dot + rotation;
  pin/shaded-hole/body-outline offsets (in grid units, relative to the anchor) are rotated
  (`rotate-offset.ts`) by the shared part geometry (below). **Custom modules** are fixed-pin parts
  the user makes (`src/parts/custom-parts.ts`: a `CustomPartSpec`, its size in holes, its pins'
  holes in order with optional names, a colour): a placed one has `definitionId: "custom"` and
  carries its whole spec in `custom`, which `customPartDefinition()` turns into an
  `AdvancedComponentDefinition` (`noIcon`: drawn as its colour with its name). A custom part with a
  `shape` (a built-in fixed-pin part's id, e.g. `"transistor"`) is that package renamed, with its
  own pin names: drawn, listed and modelled in 3D as the package (`modelIdFor()`), made in
  `src/ui/dialogs/CustomShapeDialog.tsx`; its `cols`/`rows`/pin holes are the package's, so readers
  without shapes still get the same pins. So look a placed
  fixed-pin part's definition up with `advancedDefinitionFor(part)`, never by its id alone. The
  creator is `src/ui/dialogs/CustomModuleDialog.tsx` (the parts list's one Custom part… entry opens
  `CustomPartDialog.tsx`, which picks between it, the IC editor and the package one), the catalog entries (Modules › Custom) the
  `CustomParts` store in `src/features/custom-parts.ts` (localStorage `custom_parts`, merged in
  from loaded boards and parts library files; placed parts keep their own copy, so editing or
  deleting an entry never changes a board, but for its datasheet's link).
- IC chips (`src/features/ic.ts`, `src/ui/dialogs/IcEditorDialog.tsx`) are a third, older placement concept
  (dual-row multi-pin part with labelled pins), separate from both of the above. It backs both
  DIP ICs and dual-row dev boards (Modules › Dev Boards); built-ins are data in
  `src/parts/ic-definitions.ts` (`dualRowPins()` builds DIP numbering from two top-to-bottom rows). Custom
  ones come from the IC editor (`saveCustomIc()`; IC or Module type → ICs › Custom / Modules › Custom) and persist
  in localStorage `custom_ics`. `Ic` is both the catalog entry and the placed chip; `Ic.id`
  identifies the catalog entry, and catalog entries are saved through `Ic.customIcEntries()`
  (project files also use `projectIcEntries()` in `project-file.ts`),
  which picks its fields (including `category`). Loading *merges* custom ICs into the catalog —
  never replace `Ic.IC_CONTAINER` wholesale, or built-ins added later go missing.
- File → Export / Import Custom Parts (`src/features/project/custom-parts-library.ts`) writes and
  reads a parts library file of the user's custom ICs and modules (`src/project-file/parts-library.ts`,
  format `perfboard-designer-parts`); importing adds what's new, never changing what's there.

**Surface-mount parts** (`src/parts/smd-packages.ts`, the one place their packages' sizes and pad
spacing are): SMD chips (1206 resistors, capacitors, LEDs; SOD-123 diodes) soldered flat on the
copper side across two holes' pads, `span` apart in a row or a column (`smdPadsFit()`). Each is a
standard (two-lead) definition of its own with `smd` (its package) and `throughHole` (the part it
stands for), in the catalog's "SMD (solder side)" category, generated by `SMD_VERSIONS` in
`component-definitions.ts`; no file-format change (the side follows from the definition, and an
older reader sees an unknown part, never a through-hole one), and nothing new in the nets. Faces:
`partPins()` gives one `side: "bottom"` and a real `body`; a through-hole pin is on both faces, a
component-side body on the top, an SMD part's pads and body on the copper side only, so
`checkBoard()` lets its pad share a hole with a lead or a wire's end. Two SMD parts sharing one pad
get a note (`smd-pad-shared`). Sharing both pads is a `parts-overlap` error. `smd-span` and `smd-no-pads` are
errors; `layoutWires()` counts its pads (`padHoles`) only for solder-side jumpers; the autorouter
keeps its body off the component side; it never plugs into a female header. Drawn by
`artists/smd-chip.ts` at its real size, with the copper side's things (`onCopperSide()`): faded from
the top unless selected, solid on the solder side without printing, lying on its joints
(`drawPadJoints()`, drawn first) so its polarity mark shows; in 3D under the board (`buildSmd()`),
picked only from below, and from above seen through the board, its pads ringed, while it's selected
or about to be placed. The tool's second click snaps to the pad its span away
toward the pointer; refused off the board and on a breadboard (`pinsRefusal(…, smd)`), dragged and
pasted only on the board, no Change Length, hit-tested last (`layer: "solder-side"`). On a
breadboard To place (and the MCP's `add_part` by ref) puts its `throughHole` part instead
(`planForLayout()` in `part-plans.ts`), still one part with its twin: when twins (or a symbol's plan) share facts, a two-lead part keeps its own
definition where theirs is the same part in another package (`factsFor()` in `part-facts.ts`, and
the reader's `matchBoardParts()`, by `samePartAnyPackage()`), and a placed part's plan never changes
the package its symbol or requirement is planned in: pass `placedPartPlan()` through
`planInPackage()` wherever it's written back to either. It's built at its own stage, `smd`, from the copper side after the links,
before the bridges and wiring.

**A placed part's own pin names**: any placed fixed-pin part can rename its pins (a JST whose pins
are +5V and GND), in `SavedAdvancedComponent.pinDescription`; `advancedDefinitionFor(part)` puts them
on the definition's labels (one per pin the part has), so the drawing, the nets and MCP all see
them, while `catalogDefinitionFor(part)` gives the unnamed definition. `src/parts/pin-names.ts`
merges the two, and its `keptPinNames()` is the one rule for which names a part keeps (only for
pins it has, at most 24 characters, only real overrides; a blank one shows the pin's number),
used by the reader, the editor and the MCP alike. A pin block's names move with its pins when it's
turned (`transposedPinNames()`). Rails and polarity go by a part's own marks (`pinMarks()` in
`rails.ts`), never by names the board gives its pins. Edited by the selection bar's Pin names
(`src/features/part-pin-names.ts`, `src/ui/dialogs/PinNamesDialog.tsx`, one undoable `set` of
`pin-names`) and by the MCP server's `update_part` `pinNames`. Only the placed part is renamed.

**Datasheets** (`src/parts/datasheets.ts`): a part's datasheet as a link to its maker's PDF. `datasheetFor()`
is the one place it's found: a custom part's own link, else the part number in its value or a custom part's
name (`datasheet-numbers.ts`, `datasheetByNumber()`: a maker's suffix is let by unless `not`/`only` says it's
another part; a value with a unit is never a number), else its catalog entry's (`datasheet-links.ts`, by id;
a placed chip's by its type's name). Each says who wrote it, the page its pins are on (`datasheetAddress()`
adds `#page=`) and, for a module, which chip it's `about`. Manufacturer PDFs open on their hosts in a new tab.
Generic entries in `datasheet-references.ts` use labelled examples or supplier drawings.
Verify the model in the PDF before listing it. Mark unverified layouts with `approximateFootprint`
and label them approximate in the catalog. Offered by the selection bar, the context menu, the schematic's selection
bar, the parts list and the `view/` page's parts (`src/project-file/part-datasheets.ts`), only where there is
one; `commonNumbers()` are the numbers offered where a transistor's or a diode's value is set. **A custom
part's own link** (`datasheet` on a `CustomPartSpec`, a chip, a `customIcs` entry and a required part's
`part`; optional, never raising a file's version) is all that's in the project file: read it only through
`keptDatasheetLink()`, as files come from anyone, and use `projectIcEntries()` for `customIcs` so only links
already on a placed or planned chip of the same name are exported. Edited in the three custom part dialogs
(`DatasheetField.tsx`), saved by `src/features/edit-custom-part.ts`, which also gives the new link to the open
project's copies, the one thing about an edit that reaches them. The MCP server keeps links but takes none
from agents, who'd make them up. A new part gets a line there if it has one (`tests/datasheets.test.mjs`);
`npm run check-datasheets` finds links that have died.

**Part geometry** is worked out once, in grid units, in `src/parts/part-geometry.ts`:
`advancedPartShape()` (a fixed-pin part's pins, covered holes, outline, icon anchor, body box),
`advancedPinOffsets()` (its pins before rotation) and `icPins()` (a chip's pins in DIP order, with
their side). Everything uses it — `src/project-file/pin-positions.ts` (nets, MCP),
`src/board-render/artists/advanced-geometry.ts` (the same in drawing px, for the drawing and
`PlacedAdvancedComponent`'s pins and hit test), `Ic.getRealPinPositions` and the 3D viewer — so
never work out pin positions anywhere else.

**Footprints held to real parts**: `tests/footprints.test.mjs` compares every fixed-pin part, chip and dev
board with its real measurements (mm, all four rotations, body edges, which way an opening faces) in
`tests/fixtures/footprints/` (KiCad's pads and pin names, makers' drawings, module sizes; `references.mjs`
says what each is held to, and `REPRESENTATIVE` which can't be, with why). A new part needs its numbers
there from its own source, never from the definition; never guess a dimension. Sources for people:
`docs/component-footprints.md`. **Corrected footprints** (`src/parts/footprint-corrections.ts`): where the
catalog was wrong, a placed part without `footprint: 2` keeps the old geometry (`was`), as its board may
be built, and gets a `footprint-outdated` error for pins or orientation, a warning for clearance; never change one unasked.
`advancedDefinitionFor()`/`catalogDefinitionFor()` give a placed part its own; for one not placed yet use
`plannedDefinitionFor()`/`plannedCatalogDefinitionFor()`, and spread `newFootprint()` into every new
placement. `correctFootprint()` (`src/project-file/footprint-fix.ts`) is the one fix, for the Nets panel's
Update footprint (`src/features/footprint-fix.ts`, one undoable `batch`) and the MCP server's
`update_footprint`: pins that move take their wires and female header along, every connection kept, or it
refuses. Old pictures are kept as `was-*.svg`, from `tools/part-art/` too.

All three placed-part classes implement `PlacedPart` (`src/interfaces/placed-part.interface.ts`):
hit-testing, pin/occupied positions, anchor dots, `serialize()` (its entry, which the renderer draws) and `ref`, the part's
reference designator (R1, U2…), unique on the board ignoring case. `placePart` gives a new part
the lowest free ref for its kind; the letters come from each definition's `refPrefix` (ICs are
"U"), via `src/project-file/part-refs.ts`. Board-level code
(drag, delete, undo, save, resize) goes through that interface — narrow on `part.kind` only for
kind-specific behavior. They live in one list, `PartState.parts`, kept grouped by kind (ICs →
standard → advanced) so stacking and the per-kind arrays in the save file stay stable; add/remove
via `src/features/placed-parts.ts` (`placePart`/`removePart` record history, `addToBoard`/
`takeOffBoard` don't).

**Undo/redo** (`src/features/project/undo-redo.ts` + `src/state/HistoryState.ts`): every mutation
that should be undoable calls `HistoryState.record(change)` with an `IChange`
(`src/interfaces/change.interface.ts`): `add`/`remove`/`replace` of a line (a placed wire splits
jumpers passing over its end holes to join them but joins nothing it only passes or bends over,
other wires' ends included, and started or ended at a wire's free end (same kind, and for jumpers
the same colour and width, nothing else in the hole) carries that wire on as one bent wire into one
it continues: `wire-merge.ts`; a solder path joins every hole it covers already, so it's never split; the
selection's Connect to Wire, `connect-wire.ts`, splits the jumpers passing over a hole holding a pin
or a jumper's end the same way, for a part placed after the wire), `add`/`remove`/`move`
of a part, `move` of a wire (its points; moved with a selection), `set` of a strip cut, of the
board setup, of its hole names, of the description or of a part's own pin names, or a `batch` of several as one step. `undo`/`redo` replay these and call `redrawCanvas()`. History is cleared whenever the
board is replaced (load, reset, resize) via `resetForNewBoard()`.

**Persistence**: the project file format lives in `src/project-file/` — pure code (no DOM, no
editor state) shared by the editor and the 3D viewer. `project-file.ts` defines the current format
(version 18 adds a placed fixed-pin part's `footprint: 2`, the catalog's corrected footprint (Corrected footprints above), raising a file's version only where that moved its pins; version 17 adds several breadboards, the breadboard's `arrangement` and `gap` (Several breadboards above), raising a file's version whenever there's more than one; version 16 adds the breadboard, `breadboard` (Breadboard above), skipped by older readers so it never raises a file's version, though a file whose own board is a breadboard, a layout's project file, is 16; version 15 adds the board's own hole names, the board entry's `holeNames` (Hole names above), and the optional `schematic` (Schematic above), both skipped by older readers so neither raises a file's version; version 14 adds what to place for a required part not on the board yet, a requirements component's `part`, and a required net's own `name`, which an imported KiCad netlist brings and older readers skip, so it never raises a file's version; version 13 adds parts and wires off the board, in the space the board's `offBoardSpace` keeps round it (Parts off the board above), raising a file's version only once something is there; version 12 adds the board's own build order, `build`, which older readers skip too, so it never raises a file's version either (Build guide above); version 11 adds a placed fixed-pin part's own pin names, `pinDescription`, which older readers skip too, so it never raises a file's version either; version 10 adds an optional `description`, which older readers skip, so it never raises a file's version: what the board is and how it works, in a small part of Markdown, `src/project-file/description.ts`, whose `descriptionHtml()` is the one place it becomes HTML, escaping everything since share links carry anyone's text, and which turns the board's part names in it (a ref as the board writes it, or a pin: `U1.8`, `D1.K`) into `part-ref` buttons when given `partMentions(project)`, `src/project-file/part-mentions.ts`; the editor holds it in `DescriptionState`, edited in `DescriptionDialog.tsx`, which keeps what was typed however it's closed, one undoable `set` from `src/features/project-description.ts`; version 9 adds a jumper's optional `side: "bottom"`, the solder side, which the editor sets with a selected wire's Move to Solder Side action and which only crosses wires on its own face (`wire-crossings.ts`); version 8 adds optional requirements; version 7 part identities; grid `[col, row]` positions, the board type with a stripboard's strip direction and
cuts, only holes with notes, wires with the corners they bend at (`via`) and their `kind` (absent:
a jumper, whose corners never join; `"solder"`: a solder path, which joins every hole it covers;
`wire-path.ts` gives a wire's points, legs and a solder path's holes), per-kind part arrays with
each part's `ref` (a custom module with its whole spec in `custom`), the user's custom ICs). A file
says the oldest version that holds it (`fileVersionFor()`: 18 with a part whose corrected footprint has other holes than before, else 17 with several breadboards, else 13 with a part or wire off the board, else 9 with a solder-side wire, else 8 with requirements, else 6 with a custom module, else 5 with a
solder path, else 4 if a wire bends, else 3), so boards without them
still open in older editors and the published MCP server. It's
written to be read by people and programs (e.g. the MCP server) as well as the editor: facts
only, nothing derivable (no nets, strip segments or resolved pin positions), every field
documented there. `read-project-file.ts` reads any version (v5: no custom modules; v4: no solder paths; v3: no bends; v2: no board type or refs; files
without `version` are v1: pixel coordinates, every hole, the whole IC catalog) into that shape,
validating everything and throwing `ProjectFileError` for non-projects before the board is
touched; bad entries are skipped and counted (a wire with a corner off the board too), and parts without a usable ref are numbered. `save-project.ts`'s `getSaveJson()` always writes the current format (each part's
`serialize()` returns its entry); `load-project.ts`'s `loadProject(raw)` reads and then rebuilds
the board, pinning wires and parts to the shared dot objects, and merges (never replaces) custom
ICs and custom modules into the catalog. Projects are also kept in the browser: `project-store.ts` is the
`localStorage` layout (keys per project, its file, `{name, updatedAt}` and the snapshot links made for
it, so tabs on different projects never write the same key), `current-project.ts` tracks which one is open
(`ProjectState.current`), opens/creates/imports/deletes them, and autosaves the open one shortly
after any redraw that changed it (via `onRedraw()` in `draw-canvas.ts` — every board change ends
in a redraw) and when the tab is hidden or closed. Its UI is the File menu
(`src/ui/header/AppHeader.tsx`), the header's project name and the Projects dialog
(`src/ui/dialogs/ProjectsDialog.tsx`, a `ProjectCard` per project); a project file dropped anywhere on the
page imports too (`src/ui/layout/ProjectFileDrop.tsx`), or into the 3D view when it's the one showing. **Share links** carry a whole project in the editor URL's
fragment (`#name=…&z=…`, or `json=`/`src=` for links written by people and programs such as AI
agents): the format is the pure `src/project-file/share-link.ts`, documented for outside writers in
`docs/share-links.md` (keep the two in step). `src/ui/dialogs/ShareDialog.tsx` is the Share dialog, whose link opens the editor or the `view/` page to read (`readingPageUrl()`);
`src/features/project/open-shared-link.ts` opens an incoming link as a new stored project (at
startup, after the last project is reopened, and on `hashchange`), then clears the fragment. **Snapshot links** (`#name=…&p=<id>`) name a copy kept on
Perfboard Designer's project storage (`STORED_PROJECTS_URL` in `share-link.ts`,
`https://projects.perfboarddesigner.com`): the Share dialog lists the ones made for the open project
(`src/features/project/short-links.ts`: kept beside the project, not in its file, each with a
fingerprint of the board it copied, to say when the board has changed since) and makes one for signed-in users through
`account-api.ts`. Guests can make full links. A `p=` link is fetched without asking through
`src/features/project/project-storage.ts`. The editor knows only that storage's HTTP API
(documented in `docs/share-links.md`), never the MCP server behind it. `PERFBOARD_PROJECTS_URL` when
building or running the editor (`vite.config.ts`'s `define`, `__PERFBOARD_PROJECTS_URL__`) points it
at another copy, e.g. a local Worker, or `off` builds it without snapshot links. **The project must
work without snapshot links, accounts, published builds and the Worker**: they're optional extras, contacted only when a
user makes or opens a snapshot link or has signed in on that browser, and the full link is always
offered beside them. No feature may need them. A format change means a new version number plus an upgrade path in the reader —
old files must keep opening. The two `examples/*-555-blinker.json` files (v9 and v3) are the MCP server's examples, the editor's
"Open an example" and the learn/ articles' worked examples, laid out, wired, soldered and tested
as those articles say, so keep them free of mistakes and tidy (no warnings, no unconnected pins),
and change the articles with them (`npm run learn-links` updates the articles' links to them).

**MCP server** (`mcp/`): a separate npm package (`perfboard-designer-mcp`, own `package.json`, Node
22+, stdio) that lets AI agents design boards. **It depends on the editor, never the other way
round**: the editor must not import anything from `mcp/` (an ESLint `no-restricted-imports` rule
enforces it) nor know the server exists (only the project storage's documented HTTP API, which the
Worker serves), and inside `mcp/` only `mcp/src/editor.ts` imports the
editor's source — every other server file takes editor code from it, so the whole dependency is
listed in one place. Layout: `create-server.ts` only wires things up, for two entry points:
`server.ts` (stdio) and `worker.ts` (Cloudflare Workers, stateless Streamable HTTP at `/mcp`,
`mcp/wrangler.toml`; `npm run worker:dev` / `worker:deploy`), so tool code must not use Node
APIs; the tools live in `mcp/src/tools/`
by group (`catalog-tools.ts`: list/get parts; `project-tools.ts`: new/edit/get project;
`board-tools.ts`: validate, nets, pin positions, render; `share-link-tools.ts`;
`show-board-tool.ts`), resources in
`resources.ts`; shared tool inputs (`projectId`/`project`, `expectNets`) in `project-source.ts`,
reply formatting in `reply.ts`, wording helpers (holes, plurals, lists) in `text.ts`.
It can: list parts, start a project (`new_project`, blank or
from an example), change it with small ops (`edit_project`, whose wire ends can be pins by name and
whose wires bend at `via` holes; a `path`'s corners are wire ends instead; `solder: true` makes a solder path;
`set_description` saves the project's description, and `make_share_link` then also returns `page`, the link to the `view/` page;
`set_schematic` draws the project's schematic from the parts and nets an agent gives (`mcp/src/schematic-spec.ts`, pins read as
`expectNets` reads them and by their symbol's names, laid out by the editor's `layoutSchematic()`) or `fromBoard`, `remove_schematic`
takes it out, `add_part` with the ref of a part drawn but not placed places it as drawn, and every edit keeps the schematic in step
(`schematicInStep()`); `get_schematic` reads it, `render_board`/`show_board` with `view: "schematic"` draw it;
`set_build_order` sets the board's own build order, which `get_build_steps` lists, or else the automatic one;
`set_board`'s `offBoardSpace` keeps space round the board for parts off it, where `add_part` and jumpers may go;
`add_part` can also make a part of the agent's own, `custom` (a custom module, or with `shape` a part in a
catalog package) or `chip` (into `customIcs`), checked by the editor's `readCustomPart()`),
build it on breadboards (`new_project` with type "breadboard", `set_breadboard`; every tool works on the
build with something on it unless `layout` says, `mcp/src/layout-source.ts`, and names a breadboard's
holes as they're printed, "B:a12", given and told, never `[col, row]` alone: `mcp/src/op-holes.ts` reads
them, pins and whole rails before an op is applied, `showPlace()` words them),
get pin positions, draw it as text (`render_board`, `mcp/src/render-board.ts`; `area` may be a breadboard's letter), list the board's
nets (`get_nets`), validate it, make and read share links, lay the planned parts out with the editor's
own auto-placer (`autoplace`, `mcp/src/tools/autoplace-tool.ts`: the breadboards it adds or moves go on as
`set_breadboard`, what it places as `edit_project`'s `add_part` by ref, and its cuts as `add_cuts`; `boards` says which breadboard
parts go on, `fromScratch` lays the whole build out again, `seed` gives another layout; its `effort` the server's own
default, `createServer()`'s `autoplaceEffort`, `"fast"` on the Worker), and wire it with the editor's own
autorouter (`autoroute`, `mcp/src/tools/autoroute-tool.ts`: the nets in `expectNets`, made into
required connections for the router with every other pin required unused, as `expectNets` means,
and saved in the project as them, else the project's saved ones; `settings` take `options.ts`'s
value lists, `fromScratch` the shared `from-scratch.ts`, `dryRun` changes nothing, `only` picks
nets; never routing logic in `mcp/`). `make_share_link` also returns `image`:
the Worker's `GET /render.svg?<a share link's fragment>` (`mcp/src/image-requests.ts`, `z=`/`json=`
only, never fetching `src=`), an SVG picture drawn by the editor's own board renderer with the part
icons `build.mjs` bakes in (`mcp/src/board-image.ts`); `GET /render.png?…` serves it as a PNG.
Claude and ChatGPT don't load Markdown images from links, so `show_board` shows the user that
picture in the chat as an MCP App: its tool `_meta.ui.resourceUri` names `ui://perfboard/board-view.html`
(`mcp/src/board-view/`, `view.ts` bundled for the browser into `view.html` by `build.mjs`), which
the client shows in a sandboxed frame and hands the result; the SVG travels in the result's
`_meta.board`, for the page and not the agent. `view.ts` speaks the few MCP Apps messages itself
(the ext-apps `App` class would make the page ~500 KB); the server side uses
`@modelcontextprotocol/ext-apps/server`.
The Worker checks snapshot existence before serving pictures from each data center’s
Cache API (`edgeCached()` in `worker.ts`, only answers that worked, for as long as their
`Cache-Control` says), so a repeat request isn't drawn again. It has Workers Logs on (`wrangler.toml`'s
`[observability]`: 7 days, query strings left out, visitors' IP addresses kept, as the privacy policy
says), and `mcp/src/request-log.ts` logs the tools each `/mcp` request calls, never their arguments: a
change to what's logged changes the privacy policy too. `render_board` with `format: "png"` returns that PNG for the
agent itself to look at (`mcp/src/board-png.ts`): rasterized by resvg-wasm with the Noto fonts in
`mcp/fonts/` baked in; `build.mjs` copies the wasm to `dist/resvg.wasm`, which `server.ts` reads and
the Worker is uploaded with (`wrangler.toml`'s rules), each handing it over via `setResvgWasm`.
Projects being worked on are kept under a
`projectId` (`mcp/src/project-handles.ts`, behind an async `ProjectStore`: in memory for stdio, a
Durable Object per project on the Worker, so a tool that changes a kept entry calls
`saveHeldProject`), only a cache of the project file:
`get_project` returns it, and every tool takes `projectId` or the whole file as `project`.
`edit_project`'s ops (schema in `mcp/src/edit-ops.ts`, one function per op in `edit-project.ts`) only change file entries, all or none, and refuse
a change the reader would drop (e.g. a part pushed off a shrunk board); its reply, like
`new_project`'s, checks the board as `validate_project` does and lists the nets once there are no
errors. `expectNets` given for a projectId is remembered for later checks and saved in the project as its required connections (`keepExpectNets()`/`withExpectedNets()` in `project-source.ts`, which every tool taking it goes through), so the user's editor shows them. Link base URL defaults
to `PERFBOARD_EDITOR_URL` (set in the client's MCP config), else the public site. **Stored
projects** (`mcp/src/stored-projects.ts`) are snapshots created by authenticated editor sessions
(`POST /projects`) or by anonymous MCP calls (`make_share_link` with `store` or `storeAs`). The Worker serves each at `GET /<id>.json|.png|.svg` from its own
`StoredProjectHolder`. Snapshots expire after a year unopened. An account can delete its own
snapshots through `/account/snapshots/<id>`. Older and MCP snapshots remain unowned.
Both MCP servers can read public
snapshot and live links. `make_share_link` always returns a self-contained link on success.
The stdio server sends snapshot requests through the hosted `/mcp` tool. It can disable
stored reads and writes or picture URLs with `PERFBOARD_PROJECTS_URL=off` or
`PERFBOARD_IMAGE_URL=off`. **Accounts** (optional, `docs/accounts.md`): the Worker
also serves Sign in with Google (`mcp/src/accounts/`: Google's ID token checked with WebCrypto, an
HttpOnly session cookie signed with `SESSION_SECRET`, an `AccountHolder` Durable Object per user
holding their projects with revisions and share keys, a `UserIndex` listing users for
`ADMIN_EMAILS` (a Worker secret, as is `SESSION_SECRET`), who can ban; `/account`, `/admin` for `ACCOUNT_ORIGINS` only, with credentialed
CORS, and `/live/<key>.json` for anyone, a `LiveLinkHolder` per key saying whose it is), off until `GOOGLE_CLIENT_ID` and
`SESSION_SECRET` are set. The editor offers it in a build (the public client id in `vite.config.ts`, or
`PERFBOARD_GOOGLE_CLIENT_ID`; `off` for none), not on the dev server unless that's set
(`src/features/account/`: `account-api.ts` the HTTP API, `account.ts` signing in and out and
sharing, `account-sync.ts` keeping the browser's linked projects (`project-store.ts`'s
`project-sync:<id>` records and `project-deleted:<id>` notes) in step with revisions, keeping both
versions of one changed on both sides; `AccountState`; the UI's `AccountButton.tsx`,
`AccountDialog.tsx`, `UsersDialog.tsx` (Overview: counts and their timeline, `SiteStats.tsx`
from `/admin/stats`; Users: the list and bans; Subscribers: who agreed to emails, as a CSV with
unsubscribe links), the Share dialog's live link, and
`src/ui/lib/google-sign-in.ts`, which loads Google's script only when its button is shown). The
browser's storage stays the working copy, and the editor contacts the account server only for
someone who has signed in on that browser. **Emails** need consent: one box, never ticked for
them and never needed to sign in (`src/features/account/email-consent.ts`: its wording and the
`version` the account keeps as proof, changed together and with the privacy policy), asked once
after signing in; the Worker keeps the record and serves each email's `/unsubscribe` page
(`mcp/src/accounts/email-consent.ts`). A live link is a `live=<key>` share link
(`share-link.ts`, `docs/share-links.md`), fetched from the storage without asking, as `p=` links
are, by the editor, `view/` and the MCP server's `read_share_link` (`ProjectStorage.loadLive`). The server's
`INSTRUCTIONS` must stay under about 2 KB, since clients cut off the rest: keep them to the
workflow and the rules, and put detail in the guide (both in `mcp/src/guide.ts`; the guide is
served as `perfboard://docs/guide`), keeping the two in step. Example projects
(`examples/perfboard-555-blinker.json`, `examples/stripboard-555-blinker.json`) are baked in by
`mcp/build.mjs` (described in `mcp/src/examples.ts`) and served as `perfboard://examples/...`
resources; keep them valid with their `expectNets`. Through `editor.ts` it uses the editor's pure
code (`src/parts/`, `src/project-file/`, `src/board-render/`),
which esbuild bundles with the SDK into
`mcp/dist/server.js` and `mcp/dist/worker.js` (`cd mcp && npm run build`; `npm run typecheck` uses its own newer TypeScript).
So those modules must stay free of DOM and editor state, and anything they import too. Facts the
server tells agents belong in the definitions (e.g. `leadLabels`, which lead of a polarized part is
which), not in `mcp/`. Pin positions from a project file (`src/project-file/pin-positions.ts`, shared with the nets)
come from the shared part geometry (`src/parts/part-geometry.ts`), like the editor's and the
renderer's. What's connected comes only from the shared `computeNets()` and `layoutProjectWires()`
(Nets and Wire crossings below): never write connectivity or crossing logic in `mcp/`; add what's
missing to those modules without reshaping their output, which the Nets panel and canvas use.
`get_nets` (`mcp/src/nets-report.ts`) names pins as agents write them, via `pinName()` in `nets.ts`
("U1.8 VCC", "D1.K", "C1.+", "R1.1"). Beyond the format (entries left out, version fields, refs
renamed: `mcp/src/validate.ts`), `validate_project` reports the board's problems as the shared
checker finds them (Board checks below), worded for agents by `mcp/src/problem-messages.ts`: never
write a board check in `mcp/`. Its optional `expectNets` (`mcp/src/expected-nets.ts`: the netlist the agent meant, as lists of
"REF.pin") reports every missing or extra connection as an error, treating the list as complete.
Check server changes with a throwaway script outside the repo that drives the built
`dist/server.js`. `.mcp.json` runs that file as the `perfboard` server, so rebuild after a change; a
running Claude session keeps the old build until it reconnects.

**Build posts** (optional, `docs/build-posts.md`: setup, moderating, rules, API, costs): a signed-in user
publishes what they built as a page with photos, its story and a copy of the board, on
`https://builds.perfboarddesigner.com`, for readers to react to and comment on and search engines to find. "Build post" in the
code, so it isn't mistaken for the build guide; "community build" or "build" on screen. What the editor and
the Worker agree on is pure, in `src/project-file/build-post.ts` (limits, `postProblem()`, `boardProblem()`, tags, addresses,
suggested words, `publicBoard()`, the shapes sent; tested by `tests/build-post.test.mjs`) and
`build-post-moderation.ts`: never check or word a rule anywhere else. **In the editor**
`src/features/build-posts/` holds the draft the Publish dialog edits (`BuildPostState.draft`; its words kept
beside the project, `project-post:<id>`, never in its file), draws photos again smaller (`photos.ts`, which
leaves their metadata behind), draws the picture for links (`link-picture.ts`) and sends it all
(`build-posts-api.ts`); the UI is `src/ui/posts/` (`PublishDialog.tsx`, `MyBuildsDialog.tsx`,
`open-from-address.ts` for the site's `#publish` and `#my-builds` links). One project is one build:
publishing again changes it, and its board on the site changes only then. `BUILDS_SITE`
(`hosted-project.ts`; `PERFBOARD_BUILDS_URL`, `off` for none) says where the site is; its boards are `src=`
links opened without asking (`isPublishedBoard()`). **The Worker** (`mcp/src/build-posts/`) keeps posts in D1
and files in R2 (`BUILDS_DB`, `BUILDS_FILES`; without both it's all off), makes its tables itself
(`database.ts`: a change to them is a new entry in `VERSIONS`, never an edit of a deployed one), draws a board's
pictures and works out what the page says of it once, when it's published (`board-details.ts`; raise
`DETAILS_VERSION` when that changes), and serves the site as whole HTML pages (`site/`: write HTML only with
`html.ts`'s `html`, which escapes; `raw()` only for what the server made), kept for 2 minutes
(`page-cache.ts`), under a strict Content-Security-Policy, with one script (`browser/site-page.ts`) that a page
can do without. All the files together stay under a storage limit
(`storageLimit()`, 8 GB, inside R2's free 10): store and delete them only through `files.ts`, which notes each one's
size in D1. Only live posts are in the gallery, the sitemap and search engines; waiting and unlisted ones
work by link, `noindex`; removed and deleted ones answer 410. A page nobody would search for (a tag with fewer
than 3 posts) stays `noindex`. **Moderating** is the `moderate/` page over `/admin/builds…` (`moderation.ts`),
for `ADMIN_EMAILS`: every post waits until it's approved, or, by its Settings, only those with something
suspicious (`flags.ts`); a trusted author's go live at once; every change can be undone. Readers report
without an account (`readers.ts`, `visitors.ts`: a hash that says nothing of who they are). **Reactions and comments** take
one: the site knows it by the identity cookie (`siteVisitor()`, good for that and nothing else), and whoever isn't signed
in gets the main site's `sign-in/` page in a small window. A reaction is one per account and kind (`reactions.ts`). A page is
the same for everyone, so its script asks which are the reader's. It has the comments as everyone
sees them and the script gets the list and form again for whoever's signed in (`comment-requests.ts`,
`site/comments-section.ts` making both). Comments go live at once (the Settings can
have suspicious ones or all of them wait), any moderator approves or takes down others' (`comment-moderation.ts`, `moderate/`'s Comments), and a build's
author sees how many are new in My Builds. Whoever comments has a row in `authors`, published or not. What a post
keeps about people is in the privacy policy: change the two together.

**Nets** (`src/project-file/nets.ts`): which pins the board connects, computed from a project file
and nothing else (`computeNets(project)`), so the editor and any program reading the file (the MCP
server) always agree. A jumper wire
joins only its two end holes; a solder path joins every hole it covers (but a cut one) and any
solder path it touches; things in one hole are joined; on a stripboard a strip joins its holes up
to the next cut, and a cut hole joins nothing. Nets are derived — never saved in the file.
The editor shows them live in the right panel above the shortcuts (`src/ui/nets/NetsPanel.tsx`),
kept by `src/features/board-nets.ts`, which works them out again from `getSaveJson()` shortly after
a redraw that changed the board. Each pin carries its part's catalog icon, and a Short / Detailed
switch (remembered, `nets_view`) shows pins as chips or as a line each with the part's name, value
and what the pin is ("cathode (K)", "pin 8 · VCC"): `src/ui/nets/part-info.ts` (from
`partList()`), drawn by `PinList.tsx`, which Required connections uses too; a rail's net has a
ground or supply icon. Unconnected pins
and wires connecting no pins are in folds above the nets (likely mistakes, kept in sight). Clicking a net, an unconnected pin or
such wires lights it up on the board until clicked again: `NetHighlightState` holds its holes and
wires, drawn by the renderer (`view.highlight`, `src/board-render/layers/net-highlight.ts`), and `board-nets.ts` moves it to whichever net holds most of its pins
after each change (most of its wires, for wires connecting no pins).

**Supply rails, shorts and polarity** (`src/project-file/rails.ts`, `src/project-file/shorted-parts.ts`, `src/project-file/polarity.ts`), from a
project file and its nets alone like the nets. A net is a rail when its pins are named after one
(the nets' rail names, `isPowerName()`: a chip's VCC/GND, a module's 5V), when it holds a power
source's terminal (a definition's `powerSource`: a battery holder's + is the positive supply, its −
ground) or when one of its holes has a rail's name as its note ("+9V"); `supplyRails()` says which
side each is (positive, ground, negative; VSS/VEE/V- is ground unless the board's ground is another
net), and `shortedRails()` the nets joining rails that can't be one. `shortedParts()` names
two-lead parts with both leads on one net (shorted out, by a wire or a strip, `byStrip`), leaving
out those on a net that joins rails, which only that short puts there. `polarityWarnings()` names
polarized parts the rails show to be the wrong way round: an LED, an electrolytic capacitor or a
part with + and − pins (a buzzer) with an end on the wrong rail, or a plain diode conducting
straight across the supply (one with its cathode on VCC is a flyback diode, not a mistake). Only
what the rails settle is reported: a part between two signals is never judged. All three are
board checks (below); the parts that look backwards have their own fold in the Nets panel
(`src/ui/nets/PolarityWarnings.tsx`): a click selects the part, and a two-lead part turns round from
there or with the selection's Turn round (`src/features/part-polarity.ts`: its leads swap holes, one
undoable `move`).

**Board checks** (`src/project-file/board-checks.ts`): every check of a board in one place,
`checkBoard(project, nets)`, from a project file and its nets alone like the nets, so the editor's
Nets panel, the project PDF's Checks and the MCP server's `validate_project` report the same
problems at the same level. An error makes the board wrong (two parts' pins in one hole, but for a
part plugged into female headers or a surface-mount part's pad; a part off the board or unknown; one on a
footprint the catalog had wrong; an
SMD part off its pads, two SMD parts sharing both pads); a warning is a likely mistake
(two parts' leads in one hole, overlapping bodies, duplicate wires, a wire end in an empty or cut
hole, a pin in a cut hole, two plugs on one pin, a part shorted out, supply rails shorted, a part in
backwards, IC pins and two-lead parts' leads connected to nothing, wires connecting no pins); a
note is worth a look but often meant (a wire passing or bending over a pin or a wire's end it
doesn't join, on a breadboard only one bending there, a strip joining a chip's own pins, wires crossing, two SMD parts' pads on one pad).
A wire ending under a part's body
isn't judged. Only the words differ: `problem-text.ts` for people (hole names, "the wire from A3 to
C3"), `mcp/src/problem-messages.ts` for agents ([col, row], `wires[i]`). The editor keeps them with
the nets (`board-nets.ts`) and shows them in the Nets panel (`src/ui/nets/BoardProblems.tsx`):
problems (errors red, warnings amber) open at the top, notes folded below as Worth a look, a click
lighting one up on the board as a net is (`toggleProblemHighlight()`, `NetHighlightState`'s
`problem`); parts in backwards, and pins and wires connected to nothing, show in the folds they had
before. A new check: a kind and its level in `board-checks.ts`, its words in both wordings.
`demo/fixtures/board-checks-perfboard.json` and `board-checks-stripboard.json` show every check the
editor can be given, one deliberate mistake of each kind, each labelled by a hole note and listed in
the board's description: keep them so when a check is added or changed.

**Parts plugged into female headers** (`src/project-file/plugged-parts.ts`): a part (a module, a dev
board, any part) with every pin in a female header's socket (a definition with `connector: "socket"`),
each socket holding only the header's pin and that one, is plugged into it (`pluggedParts()`), from
a project file alone like the nets: nothing saved, the nets unchanged. Only a whole part plugs in;
some pins out, or two parts' pins in a socket, is still two parts in a hole. The 3D board stands it
on the header (`FEMALE_HEADER_HEIGHT`: `board-model.ts`'s lift, `partLift()` for its pin tags,
`liftFor()` for a part about to be placed), the build guide plugs it in after the test (a `chip`
item with `into`, its headers soldered in with the sockets; `set_build_order` takes its ref or
`{chip}`), the MCP server's `validate_project` accepts its shared holes (and warns about a lead
plugged into its socket) and `render_board` lists it as plugged in. The 2D board draws as before.

**Build guide** (`src/project-file/build-order.ts`, `src/parts/build-stages.ts`): the steps to build
a board in, from a project file alone like the nets, so the editor's build mode, the `view/` page,
the project PDF's Build steps and the MCP server's `get_build_steps` all agree. Every placed part
goes in at a stage (`buildStageFor()`: its definition's `buildStage` where its part stands taller or
lower than its category's, else its category's): the parts first, lowest first, so the board rests
on the parts being soldered when it's turned over (cuts, resistors and diodes, sockets and headers,
small capacitors and transistors, LEDs/electrolytics/regulators, tall parts, modules), then the wires
(the component side's links, then from the copper side its surface-mount parts, then its bridges
and wiring, soldered onto the parts' joints), then the wires from one soldered board to another (`boards`), then the parts off the board and the wires to them, then a test before a DIP chip, whose socket went in with the sockets, plugs in (and a part plugged into female headers, which went in there too). Within a
stage the same part and value go together. A link goes in with a part only when it must
(`tieLinksToParts()`): one sharing a hole with a part's pin (or with such a link) goes in with that
part, the first of them, as the two go through the hole together and are soldered as one joint, and
one a part sits over (`partsOver()`: a chip's middle, a fixed-pin part's covered holes, across a
two-lead part's leads) goes in just before that part; `wireTips()` says so on its line (or, in an
order of the board's own, to leave its end unsoldered for a later part, or that it's too late). A board may have its own order
(version 12's `build`, read by `readBuildPlan()`): steps naming parts by `instanceId` (or ref),
chips, wires by their end holes, cuts and the test; whatever it doesn't name joins the biggest step
all of its stage, else a step of its own in stage order. `buildStepView()` is the board as it stands
at a step (a cut-down project file) with what the step still has to do as `BoardView.build` marks;
`describeBuildItem()` says each thing in words (a diode's band, a chip's pin 1, by hole name);
`buildTickKey()` is what a tick is kept by, the item as placed, so a part changed after it's ticked
comes back to do (but not one that moved with its whole board: `movedBuildTicks()`, `build-ticks.ts`). **Build mode** (the board bar's Build, G; `src/features/build-mode.ts`, state in
`BuildState`): the editor's board drawn at the step showing (`build-guide.ts`'s `buildModeDrawing()`,
which `draw-canvas.ts` draws instead of the board, the canvas keeping the whole board's margins; the
3D board shows the same, `buildMarks3d()`), read-only but a click or tap ticks
off what's there (from below too, mirrored), the last tick of a step moving on to the next, what the
pointer is on, on the board or by its line in the guide, standing out on the board and lit in the
guide (`setBuildHovered()`, `BuildState.hovered`, drawn as `build.focus`), and the
flat board turned over for copper-side steps; picking a tool leaves it. Its ticks, step and whether
it's on are this browser's (`project-store.ts`'s `project-build:<id>`), never in the file. The UI is
`src/ui/build/` (`BuildPanel.tsx` in the right panel in place of the Nets panel, the phone's Steps
sheet; `BuildBar.tsx` over the board; `BuildOrderEditor.tsx`, the panel's Edit order, where a click on
the board moves a part into the step picked and each part shows its step number); order edits are
`src/features/build-plan.ts`, each one undoable `set` of `build`. The MCP server sets the order with
`edit_project`'s `set_build_order`.

**Simulation** (Simulate, O; ARCHITECTURE.md, Simulation): the circuit running, from a project file alone,
of the side showing (board, breadboard, schematic, the 3D board). `src/simulation/` is the simulator, pure:
`engine/` (the solver) ← `netlist/` (the circuit, from `computeNets()` or `schematic-nets.ts`, never
connectivity of its own) ← `models/` (each catalog part, by definition id; a model knows only its own part) ←
`run/` (supplies, frames, `explain.ts`'s problems, test plans, sweeps, comparing). `src/simulation-view/`
(pure) draws it over the picture and says it in words, `src/simulation-player/` plays it on a page (worker,
canvases, scope, sound), shared by the editor's `src/features/simulation/` and `src/ui/simulation/` and by
`view/`'s See it run (`src/view-page/run/`, `run=1` in a link). Each is used through its `index.ts`, and only by
those and `mcp/` (the simulator only, its `simulate` tool, `mcp/src/tools/simulate-tool.ts`) and `src/build-video/`: ESLint holds it.
Nothing of it is in the file; settings are this browser's (`project-simulation:<id>`). It's loaded when it's
first asked for, so `simulate-mode.ts` and `simulation-state.ts` import only its types. The live 3D layer is
`src/viewer-3d/live-circuit.ts`, which knows nothing of simulation. An AVR or ESP32 dev board runs its sketch (Programs below); the other 32-bit ones' pins are set by hand. A new catalog part gets a model in
`models/` and a test. The circuits to try it on are the example projects (File › Open Example Project,
`ExampleProjectsDialog.tsx`; a card's Run opens one running): every `examples/*.json`, taken in by
`src/features/project/example-projects.ts` when they're asked for, so a new one is a file put there, with its
order, group, name and line in `examples/index.json` (else it's under More, by its file name). Those in `BUILT` (`tests/simulation-examples.test.mjs`) have a schematic, a board and a breadboard, wired the same and
drawn tidily by hand: keep them so.

**Programs** (Code, U; ARCHITECTURE.md, Programs): a microcontroller part holds an Arduino sketch, compiled in the
page and run inside the simulated circuit. Which parts take one, and their pins, is `src/parts/microcontrollers.ts`'s
alone to say. In the file it's the optional `programs` (`src/project-file/programs.ts`: code, more files, clock,
registry libraries, by the part's `instanceId`; requires version 20 when present). `src/arduino/` is the compiler: GCC,
its assembler and its linker built to WebAssembly (`assets/arduino/`, made only by `tools/arduino/`, never by hand;
GPL and LGPL, so `assets/arduino/README.txt` must go on saying where the sources are), with no server; `src/sketch-worker/` runs it
in a worker and keeps what it made. `src/emulator/` is the chips, pure: `avr/` (ATmega328P, 2560, 32U4, ATtiny) runs
sketches compiled for them; `rv32/` is one virtual RISC-V chip that stands for every ESP32. Its Arduino core is ours (`tools/arduino/rv32/`,
packs by `make-packs.mjs`'s `rv32` step): Espressif's names, versions 2 and 3, over calls numbered in `emulator/rv32/calls.ts` and
`rv32/chip/chip.h` (keep them the same). Its WiFi is simulated (any network name, no internet, nothing ever fetched for real), and the pages a sketch
serves open in the Web page tab (`simulation-player/network.ts`, `web-page/`): in a sandboxed frame inside another, as they're
anyone's, never with `allow-same-origin`. In the circuit (`src/simulation/models/programs.ts`,
`engine/quick.ts`) programs run ahead to the end of each solver step, each change on a pin at its own time: a model that
alters the circuit (`Pull.set`, `alter`) stops them for a step, so alter only what really changes. What a program talks
to is a model that watches the lines and pulls them (`models/buses.ts`; a byte on hardware SPI or I2C goes whole when
nobody unknown listens, `whole-bytes.ts`), and what displays show is `simulation-view/draw-screens.ts`. The UI is
`src/ui/program/` (lazy but for `ProgramDock.tsx` and `ProgramButton.tsx`), the starters and examples fitted to what's
wired `src/sketches/`, and the shared board page shows, runs and downloads sketches too (`src/view-page/sketches.ts`,
`run/run-programs.ts`, `run/run-parts.ts`). Not done: programs through MCP, the other 32-bit boards (Pico, STM32, ESP8266…: `canCompile()` false).

**Component list** (`src/project-file/part-list.ts`): the parts as a bill of materials, from a
project file alone like the nets: each part's ref, catalog name, value with its unit (an LED's
colour by name: the LED colours, names and paints, live in `src/parts/component-definitions.ts`),
type and pin 1's hole ("Off the board" for a part off it, `partPosition()`), or grouped by part and value, and either as CSV. The editor shows it in
File → Component List (`src/ui/dialogs/PartListDialog.tsx`, a click selects the part) and
downloads what it shows as CSV, or prints it, icons and all (`project/print-part-list.ts`, through
`print-frame.ts`'s hidden frame, where the browser's Save as PDF makes a PDF).

**Wire lengths** (`src/project-file/wire-lengths.ts`, `wire-list.ts`): the piece of wire to cut for
each wire and how much to strip off each end, from a project file alone like the nets, so it's cut
before it goes on. `wireLengths()` measures a wire along its route, hole to hole (2.54 mm, each bend
a corner), adds `HUMP_MM` for each rise over what it crosses (`layoutProjectWires()`'s hops and runs,
those close together once) and what each end takes by how it's fastened (`END_ALLOWANCES`: down
through the board to solder below, tacked onto a joint on the copper side, bare wire onto its joint,
a part's pin on the case, a screw terminal, a plug, a breadboard's contact): a solder bridge is only
solder, and a lead off the board is as drawn (`asDrawn`: cut longer, to reach the case, or for slack between two boards, `betweenBoards`). The build
guide's line for a wire says it (`describeWire()` in `build-order.ts`, `BuildItemText.length`), so
build mode, the `view/` page, the project PDF's Build steps and the MCP server's `get_build_steps`
all give it; `wireList()` is the cut list (each reel, a kind of wire in one colour, together, in
build order; totals, CSV, `wireListNote()` saying how they're measured): the Component List's Wire
lengths (a click selects the wire), the project PDF's Wire lengths section and the `view/` page's
(a wire's name lights it up); a selected wire's status gives its length too
(`src/features/board-wire-lengths.ts`). Never measure a wire anywhere else.

**Wire crossings** (`src/project-file/wire-crossings.ts`): jumper wires are insulated, so where
one runs across another wire, or over a hole holding a pin, a lead or another wire's end, it goes
*over* it (of two crossing wires, the later one in the list), and so does a bend sitting on such a
hole; where three or more things meet at a hole they're joined. Solder paths (on the copper side,
joining what they touch) play no part in it; the 2D renderer draws them under the jumpers as a
trail of solder with a bead on each hole, the 3D viewer flat along the bottom face. `layoutWires()` works this out leg
by leg (each hop says which `leg`) from wire ends, corners and pin holes, and
`layoutProjectWires()` from a project file: the 2D renderer draws it (`src/board-render/layers/wires.ts`:
each bend rounded off, a dark edge either side of a wire where it goes over something, a thin outline round a white or nearly white one, and a solder dot at each junction). The 3D board
lays jumpers out its own way (`src/viewer-3d/wire-stack.ts`): in the file's order, each lifted just
enough to clear the wires already laid as they are (their arches, the wires they ride on) and holes
holding a pin or a wire's end, then eased; so any stack works (three through one point, a wire along
another, shallow crossings). A wire's end slips under one passing over its hole; a wire doesn't rise
over the end of a later wire lying along it; two wires of one look ending alone in a hole are one
bend (`joined`); leads to parts off the board come last, in the air (Parts off the board above). In the editor, `ILine.via`
holds a wire's corners and `src/features/line-path.ts` its geometry (hit-testing, splitting a wire
at a hole it runs over or bends at).

**Autorouter** (`src/project-file/autoroute/`, pure): wires the requirements' nets (only those)
from a project file alone. `autoroute(project, options, request)` returns the wires to add (jumpers,
solder paths, leads to parts off the board) and a stripboard's cuts, a report per net (routed,
already, partial, failed or skipped, and why: `shorted`, `strip`, `pins`, `cut`, `no-room`,
`checks`) and the run's figures; it never changes or removes what's there. `options.ts` is what it
may lay and prefers (`AutorouteOptions`, each choice's values listed once for the MCP tool's schema
too; `readAutorouteOptions()` fills in whatever's missing or not understood, `routeCosts()` makes the
costs); `from-scratch.ts` is routing every net again (`withoutWiring()`, `connectionsLost()`), shared by
the editor's All and the MCP tool's `fromScratch`; `route-model.ts`'s `prepareRoute()` sees the board once:
what's in each hole and which net owns it (the requirements as `alignedRequirements()` takes them), each net as islands the board joins already, the other
required nets and pins required unused as owners to keep clear of (a pin no requirement names is
neutral), a net the board already joins to another `blocked`, parts' bodies (`covered`/`under`: a
top jumper goes under a part's body to that part's pin, under others only with the setting on) and
how many leads a plug-on connector's pin still takes (`plugRoom`); `router.ts` grows each net as a
tree by A* over (hole, layer, the way in) on four layers (top jumper, solder-side jumper, solder
path, strip copper), settling clashes by PathFinder's negotiated congestion, then rerouting strictly
what still clashes, rerouting each net around the rest, and letting a net that didn't fit push aside
the nets in its way (a breadboard's jumpers are loose: one may arch straight over a taken hole, `arch`,
never bend there, and ends in a hole a part stands over, `hidden`, only where its strip has no other:
those are counted, `stats.hidden` and `over`, as they go in before the part); `assemble.ts` makes the routes wires (`chainsOf()`, `wireOf()`), leads
(`leadsFor()`) and cuts (`planCuts()`); `autoroute.ts` tries several orders of the nets (thorough: up
to ten in about 3 s) and keeps the best, then checks it with the shared `computeNets()` and
`checkBoard()`: a net its wires would join to anything it mustn't, or that brings one of
`ROUTING_FAULTS`, is taken back out and reported (`checks`), never wired wrong; `withAdditions()` puts
the answer on the board with the file version that holds it. No checks of its own: a rule the result
must keep is a board check or a `ROUTING_FAULTS` kind. The MCP server's `autoroute` runs this same
code (MCP server above). In the editor
`src/features/autoroute.ts` runs it in a Web Worker (`autoroute-worker.ts`, Vite's `?worker` import,
typed by `src/worker-imports.d.ts`; kept between runs, Stop terminates it; with no worker the router
is imported then and runs on the page, out of the main bundle either way) from Required connections'
Autoroute (every net whose pins on the board the board doesn't join yet, its report's `islands`;
the panel counts the rest, waiting for their parts; with All beside it instead of Missing, `AutorouteState.fromScratch`,
not remembered, the board without its wires, and its cuts where it may cut, so every net, asking first
when that would drop connections no required net lists) or a net's Route
(`src/ui/nets/AutoroutePanel.tsx`), and adds the answer as one undoable `batch` (wires' `add`s, or from
scratch one `replace` of all the old wires by the new ones, so Undo puts them back in their order;
cuts' `set`s), unless the board changed meanwhile (then nothing, with Try again) or another project
opened. `AutorouteState` holds the settings
(`src/ui/dialogs/AutorouteDialog.tsx`, the panel's cog; localStorage `autoroute_settings`), the run's
progress and the last outcome (its summary hidden while undone, `shownAutorouteOutcome()`; cleared by
`resetForNewBoard()`). Jumpers take the Wire section's width, and its colour with one colour. Each
run reports the `autoroute` analytics event.

**Auto-placer** (`src/project-file/autoplace/`, pure): puts the parts still to place (`partsToPlace()`:
a schematic's symbols, an imported netlist's parts, the other build's) on the board from a project
file alone, never moving what's there. `autoplace(project, options, request)` returns the entries to
add (each with its required part's ref and identity), a stripboard's cuts, the parts it couldn't place
and why (`no-room`, `unknown`, `checks`, or `wont-plug-in` for one no breadboard takes) and the run's
figures; `withPlacement()` puts them on. The request may pick the parts (`ids`) and which of several
breadboards some go on (`boards`, by letter).
`options.ts` is what it's asked (`AutoplaceOptions`: `spacing` compact, normal (a free hole round
chips), roomy (round every part) or `auto`, connectors at the edges, decoupling capacitors by their
chips, `addBreadboards`, effort; each choice's values listed once for the MCP tool's schema too); `part-shapes.ts` every
way a part can lie, each from `partPins()` on the part at [0, 0] (never geometry of its own; a pin block
turns only as a single line of pins, which keeps their numbers), a
two-lead part's body boxed by its real size (axial, disc, can, LED flange) at its family's lead
spacings; `place-model.ts`'s `preparePlacement()` sees the board once: what's in each hole, the strips
(a stripboard's runs between cuts, a breadboard's strips of five), owners as the autorouter's (the
required nets as `alignedRequirements()` takes them, each unused or unnamed pin its own), supply nets
and decoupling ties; `placer.ts`'s `Placer` keeps a layout legal (pins in free holes, bodies apart by
the spacing's gap, a front at most a little past the edge, a strip holding one owner: on a stripboard
two need a free hole between them to cut, off the board only for a part with no room on it where the
board keeps space) and prices it in holes of wire (per net a minimum spanning tree, a strip run or a
breadboard's strip one node and its supply nets free to use the rails; a front's distance from the
edge it faces, other connectors' from any, a decoupling capacitor's from its chip's supply pins, lead
spacing, a gentle pull to the middle). Existing strip connections are protected. A move updates
the other nets on the strips it leaves and enters. `search.ts` starts with connected parts or packs
the most constrained parts first, anneals for a fixed number of steps for reproducibility, polishes
and recentres the layout, then tries to make room for leftovers by moving neighbours; on several
breadboards each chip starts on one with strips enough for its own parts too (`bestOnBoards()`).
`autoplace.ts` checks every layout with `computeNets()`, `checkBoard()` and `validateRequirements()`
before ranking it, rebuilding cuts after dropping any faulty parts. With `auto`, the fast autorouter
judges the checked layouts and tests nearby moves of parts on failed nets. Placing more parts takes
priority over wiring quality. On breadboards, with `addBreadboards` (the default), it finds the fewest
boards that take every part, all wired (`breadboardsToTry()`, `onEnoughBreadboards()`), another only where
it places or wires more or spares plugging wires in under a wide module, and boards still empty moved one
below another for a module to go across before one is added (`withLastBelowFirst()`); its answer's `board` says which,
and `withPlacement()` and the editor's step add them first. A rule a placement must keep
is a board check. In the editor `src/features/autoplace.ts` runs it in a worker (`autoplace-worker.ts`,
as the autorouter's) from To place's Auto-place or the empty board's card, adds the parts
(`placeNewParts()` in `placed-parts.ts`: twins' facts, planned refs, the requirements' inventory) and
cuts as one undoable `batch` unless the board changed meanwhile, then, with Wire it too on, runs the
autorouter as a step of its own. `AutoplaceState` holds the settings (`AutoplaceDialog.tsx`, To place's
cog; localStorage `autoplace_settings`), the run's progress and the last outcome
(`src/ui/nets/AutoplacePanel.tsx`: Undo, taking the wiring added straight after too, and Another
layout, the next seed); `resetForNewBoard()` and switching layouts clear it. It's optional: parts are
still placed by hand as before and nothing is placed unasked. The MCP server's `autoplace` runs the same
code. Each run reports the `autoplace` analytics event.

**3D board and viewer** (`src/viewer-3d/`): the board built in three.js from a project file, kept
separate from the editor on purpose: it reads project files (the shared `src/project-file/`
reader, laid out in pixels by its own `project-data.ts`) and only pure modules, never editor state,
and is lazy-loaded, so three.js stays out of the main bundle. Scene units are mm (50px grid =
2.54mm pitch). `board-model.ts` keeps the scene up to date piece by piece: a part is known by its
look (`partLook()`: its entry less its place and names), so an unchanged one is kept, a moved one
moved, anything else rebuilt; each jumper is one tube mesh (`tubeGeometry()` in `scene-kit.ts`) keyed
by its laid-out route; the board when its size, type or cuts change; the solder joints (instanced)
when the soldered holes do; what `SceneKit` shares is never disposed with a part (`isShared`). **The
parts' models** are code, no model files: each its real package at its real size, a builder in `parts/`
(two-lead parts picked in `build-standard-parts.ts`, chips and dev boards in `build-ics.ts`, fixed-pin
parts in `build-advanced-parts.ts` and `build-catalog-parts.ts`; modules and dev boards are an entry in
`BREAKOUT_LOOKS` of `breakout-module.ts` or `DEV_BOARD_LOOKS` of `dev-board.ts`, which the 2D pictures are
drawn from too: change one, run `npm run part-art`; sizes both share are in `src/parts/dev-boards.ts` and
`diode-packages.ts`), made of the solids in `shapes.ts` and `moulding.ts` (pure
geometry, edges chamfered and shaded round), the kit's materials (`paint()`/`ink()` take the colour as
seen and darken it for the stage's strong light, `metal()`; `leadMaterial` and `goldPinMaterial` only for
leads and pins, as `isPinMaterial()` tells a pin from a body by them) and what parts share
(`hardware.ts`, `packages.ts`, `pcb.ts`, `pcb-parts.ts`): use these, never bare boxes and raw colours.
`buildPart()` merges each part to one mesh per material (`merge-meshes.ts`), whose pieces of 5 mm and up
are what `glass.ts` outlines (`userData.outline = false` on a geometry that's all edges). Two
users: **the 3D board** (the view picker's 3D, or 3, or the header's 3D view, which reads Layout view while
in 3D; `ViewState.board3d`,
remembered as `board_3d`; it, the circuit view and the solder side take turns) is another view of
the same editor, edited the same way: `src/features/board-3d/board-3d.ts` loads
`board-editor-3d.ts` once and on every redraw (`onRedraw`, which hands listeners the snapshot; the
flat board isn't drawn meanwhile) gives it the board and what to mark (`board-3d-marks.ts`:
`editorView()`, the part under the pointer, the tool's `preview()`; drawn by `board-marks.ts` as
glows, rings drawn through everything, see-through ghosts, the route, ratsnest arcs, hole names)
and the names over it, HTML over the view (`board-labels.ts`): part labels, and the pins' names
(`pinFocus3d()`/`pinLabels3d()`: the pins of the part the pointer rests on, by its body or a pin,
from below by a joint, and of the selected part, a tag each on the face toward the camera, hung off
its pin away from the body, ones that would overlap left out, never the pin under the pointer's;
what's only under the pointer fades in once it has rested a moment and lingers a moment after, so
passing over parts shows nothing); `board-3d-input.ts` gives the 3D canvas the flat board's own input code
(select.ts's `boardMouseDown`, board-touch.ts, hover.ts) with `Canvas.pointerMapper` aiming each
event at what's seen (`BoardEditor3d.pick()`: a part's body to a point in its outline clear of its
pins, a lead or header pin to its hole, a wire to its middle, else the board's face; a dragged part
follows the level it was grabbed at; no part from below, and `findPartAt()` finds only the part seen
at a mapped point, `seenPartAt`, so an unseen part is never selected, erased or moved) and its own `BoardNavigation` (`src/features/board-navigation.ts`:
drag bare board or right-drag turns, middle-drag/Shift+right-drag/Space pans, wheel zooms to the
pointer, a right click opens the menu; one finger turns, two pinch/pan/twist, a finger moves a part
only once it's selected); seen from below (`onFaceChange` → `ViewState.board3dFromBelow`) a jumper
drawn goes on the solder side (`drawsOnSolderSide()` in `wire-tool.ts`, as in the solder side view; `connectsAt(dot, side)`
counts only jumpers on that face passing over a hole) and the marks lying on the board (routes,
rings, the box) go on the face being viewed; `src/ui/board/Board3dView.tsx` hosts it with the camera dock (Angled,
Top, Front, Bottom, mirrored like the Solder side; Picture; Model). **The read-only viewer**
(`viewer-3d.ts`, the View menu's 3D Viewer and the `view/` page; `src/features/open-3d-view.ts`
snapshots `getSaveJson()`) builds the same model with old two-wire bends joined (`build-scene.ts`).
Export 3D (`export-model.ts`) saves a copy of the board without the editor's marks (or a lens's far
wall, drawn only from inside, which glTF can't say) as a `.glb`,
scaled to metres (glTF's unit), with instanced meshes made plain, each part's group named as the
component list names it ("R1 Resistor 10kΩ"); the GLTFExporter is imported only when it's used.

**Build video** (`src/build-video/`; ARCHITECTURE.md, The build video): File › Make Video (or the 3D view's Video)
makes the open build into a video, upright and 15 to 30 s unless asked otherwise, all on the page, nothing uploaded: the bare 3D board,
everything going on in the build guide's order, the power coming on as simulated, a card with the project's name and the site's.
What it can be asked to be is `options.ts` (shape: upright, square or wide; text: all, the end card or none; length, camera, background, size, power,
sound, by), where each shape puts things is `picture.ts`'s `pictureOf()`: never write a size anywhere else. A circuit that can't be simulated whole isn't
powered on, and nothing says so, in the video or the dialog.
It reads a project file and nothing of the editor (ESLint), used through its `index.ts`, loaded when asked for with three.js, the simulator
and mediabunny, so keep static imports of it to types, `options.ts`, `picture.ts` and `storyboard.ts`. `storyboard.ts` is what happens when (pure, from `buildSteps()`, tested), `cast.ts` moves
one `BoardModel`'s pieces, `camera-path.ts` and `film.ts` film it, `take.ts` runs the circuit meanwhile and works a button or switch if it waits for one,
`titles.ts` the words, `soundtrack.ts` the sound, `record.ts` the file (WebCodecs; H.264 and AAC in an MP4, else WebM). A frame is drawn for a time, never by a clock.
Changing how parts or wires are modelled: `cast.ts` counts on `partObject()`, `wireObject()`, the "Solder joints" group's instances and `PLUGGED_IN`. The editor's side is
`src/features/build-video.ts`, `VideoDialog.tsx` and `VideoOptionsFields.tsx`.

**Canvas coordinates**: mouse events are mapped to canvas drawing-space coordinates via
`Canvas.toDrawingCoordinates(e)`, which accounts for CSS scaling of the canvas element (its
rendered size vs. its `width`/`height` attributes) and the solder side's mirroring, or while the 3D board shows asks it
(`Canvas.pointerMapper`) — always go through this helper rather than using `clientX`/`clientY`
directly, and `Canvas.drawingPerCssPx()` for how far a pointer's reach goes on the board. A drag
that moves the view goes through `board-navigation.ts` (the flat board's is `board-scroll.ts`). The canvas is bigger than the board by what parts reach past its
edges (`Canvas.margin`, set from `boardOverhang()` by `redrawCanvas`, but not during a drag). The
board's top-left corner stays drawing point (0, 0), so a point past the left or top edge is simply
negative. `Canvas.gridWidth`/`gridHeight` stay the board's own size, which saving, resizing and the
clipboard count holes from; `Canvas.drawingWidth`/`drawingHeight` are the whole canvas.

**Shortcuts**: keyboard shortcuts go into `ShortcutRegistry` (`src/features/shortcut-keys.ts`)
rather than ad hoc `keydown` listeners: the editor's are listed in
`src/features/keyboard-shortcuts.ts`, and a UI control adds its own while it's on screen with
`useShortcut()` (`src/ui/hooks/use-shortcut.ts`). A shortcut with a `scope` works only while that
side is in front (the schematic's, `src/features/schematic/schematic-shortcuts.ts`, take the board's
keys while it is). The shortcuts legend
(`src/ui/nets/ShortcutsLegend.tsx`) lists the registry's shortcuts in scope. Typing in a field never runs one (`isTextEntry()`; a
checkbox isn't a field). While a dialog is open no key reaches them
(`Modal` stops them), so the board's keys never act behind a dialog.

**DOM**: the page is React's. The core touches only the board's canvas and viewport (`Canvas`,
handed over by `attachBoard`) and short-lived elements it makes itself (download links, the colour
input in `pick-color.ts`). It never looks elements up with `document.getElementById`: give it
state for the UI to read instead.
