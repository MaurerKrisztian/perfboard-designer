# Architecture

How Perfboard Designer is put together, and how to extend it. This is the guide for people working
on the code; `CLAUDE.md` is the shorter brief for AI agents and links here. When a change makes a
section wrong, fix the section in the same change.

## Multiple soldered boards

Version 19 keeps one soldered layout, schematic, set of part IDs and requirements. A
`board.panels` array describes the physical boards on a shared grid. The outer perfboard
records only the grid bounds and optional off-board space. Parts, pads, wire paths and build
steps use workspace coordinates. Each panel keeps local cuts, appearance and printed labels.
`src/project-file/panels.ts` owns coordinate conversion, bounds and clearance checks.
`board-holes.ts` excludes gaps. `nets.ts` stops strips at board edges and cuts. Only jumpers
can connect boards. The placer and router use `panelGrid` for hole ownership and unbroken
strips. Make cuts explicitly on assemblies before routing.

The editor and MCP's `set_panel` both call `editPanels` in `src/project-file/edit-panels.ts`.
Moving and turning a board remaps attached items and build steps in one transaction.
The reader and edits share `panelProblem` to catch stranded pins and solder crossing gaps.
`src/features/panels.ts` puts a whole edit in one undo step. Removing an empty board
when two remain restores the single-board format, dropping the remaining board's letter
and optional name and shifting its top-left hole to the origin. A single board still saves
at the oldest version its contents need. Release browser and MCP reader support together
before sharing version 19 files with older clients.

For agent edits, prefer hole addresses like `B:A1`. The letter identifies the board and
the rest follows its printing, including after a turn. `panelPlaceNamed` in `hole-names.ts`
is the inverse of `holeName` for these addresses. See `mcp/src/guide.ts` for the workflow
and `docs/share-links.md` for a file example.

`panelTitle()` is a board's name wherever it's shown ("A · Timer", or "Board A" without one).
Wires from one board to another (`betweenBoards()` in `wire-fittings.ts`) hang in the air as
leads to the case do, but have a build stage (`boards`), a reel and words of their own.

## Requirements

Version 7 adds an optional `instanceId` to each placed part
(`src/project-file/component-ids.ts`). It never raises a file's version: older readers skip it,
and identities only matter to requirements, which are version 8. The reader gives legacy parts deterministic IDs; new
browser/MCP parts receive UUIDs. Constructors give duplicates fresh IDs, loading restores IDs,
and serialization preserves them. IDs are project-scoped. A top-level `schematic` field of another
shape, written by editors from before version 15, is dropped on load (The schematic, below).

Version 9 adds a jumper's optional `side: "bottom"` (the solder side; absent is the top), the
only thing that raises a file to 9 on its own. Version 8 adds optional independent `requirements`, defined and checked by
`src/project-file/requirements.ts`. Required nets and explicitly unused pins reference stable
component IDs plus numeric pins. Component/pin snapshots retain missing-item diagnostics;
board edits never overwrite intended connections. The reader rejects malformed/overlapping
assignments rather than silently discarding constraints. An unassigned terminal is unchecked,
not implicitly disconnected. Only complete coverage with no mismatches reports a match.

The editor keeps the open project's requirements in `RequirementsState`. They're optional: a
project has none until the user adds a net, copies in the board's wiring, or they come from a
project file, share link or MCP edit. The Nets panel's Required connections
(`src/ui/nets/RequirementsCard.tsx`) is folded away until wanted. It lists each required net
from `requiredNetReports()`, ticked once the board joins its pins, with the shared comparator's
other problems (unexpected joins, parts gone from the board, which Forget drops) above them.
Adding or changing a net arms the `required-net` tool (`src/features/tools/required-net-tool.ts`):
clicking a pin picks it or takes it back out, the picked pins light up on the board
(`editor-view.ts`), Enter or the bar over the board (`RequiredNetBar.tsx`) saves them through
`setRequiredNet()` (a pin picked from another net moves out of it), and Escape drops them.
`src/features/required-nets.ts` makes every change, a deleted net or the whole list removed
too, one undoable `set`. The ratsnest shows what's still to wire: `ratsnest()`
(`src/project-file/ratsnest.ts`, pure) joins each required net's pins on the board by a minimum
spanning tree, counting pins the board already connects (`computeNets()`) as one, and returns
the lines still missing. `src/features/ratsnest-view.ts` works it out at every redraw from the
same snapshot the board is drawn from, so it follows parts while they're dragged, nudged or
turned, and marks the selected parts' lines and the lit net's `strong`. Autoroute, under the
Ratsnest switch, wires what's missing in one click (or every net again from scratch, with All
beside it), or one net from its row (section 9,
Autorouter). `requirementPinName()` names pins as nets do ("D1.K"), so the
comparator's messages match the chips.
`RequirementsCard.tsx` renders the shared comparator in the Nets sidebar, and
`requirement-highlight.ts` gives multi-net diagnostics stable-identity highlights. Physical board
wiring remains authoritative for actual connectivity, including strip copper. `placePart()`
extends an existing requirement inventory and records the part plus requirement change as one
undoable batch. Deletion retains requirements for missing-item reports and undo. New projects
clear requirements; resize and copies preserve them. MCP edits retain constraints and extend
inventory; validation compares saved requirements only when enabled and no `expectNets` are given.
The MCP server saves the `expectNets` an agent gives for a kept project as its requirements
(`mcp/src/project-source.ts`'s `withExpectedNets()`: each listed net a required net, every other
pin required unused, checking left as it was), replacing any before, so the editor lists the nets
the agent meant; `[]` forgets them and takes them out. The browser, MCP and hosted reader must be released with version-8
support together.

A part whose two leads are alike (two pins, neither named: a resistor, a ceramic capacitor) goes in
either way round, so the checks don't hold a required net to one lead: `alignedRequirements()`
takes each such part on the board the way round the board wires it (or, wired neither way, the way
its leads lie nearer the pins they're to join), swapping its two pins in the requirements that
`validateRequirements()`, `requiredNetReports()` and `ratsnest()` compare against and the
autorouter's `prepareRoute()` routes by. The saved requirements are left as they are.
`turnedParts()` works out which those are, one part after another, since a part's neighbours may be
turned too: parts joined to ones that go in one way only first, then their neighbours, and in a
group with none of those, one part tried both ways round and the better fit kept. The MCP server's
`expectNets` take such a part either way round too (`checkExpectedNets()` in
`mcp/src/expected-nets.ts`), but hold a two-pin connector to its pins (`fixedConnectors`).

**Integrations: importing a schematic.** A circuit drawn in another program (KiCad today) comes
in as the board's requirements: each of its parts a required part to place, each of its nets a
required net. That's all an import gives the editor, so nothing past it knows where they came from,
and the editor works the same without it. Version 14 adds what that needs, two optional fields older
readers skip, so they never raise a file's version: a required component's `part`, a `RequiredPart`
(what to place for it while it isn't on the board: a two-lead part's definition, value and colour, a
fixed-pin part's with a pin block's size, its own pin names or a custom spec, or a whole chip), and
a required net's `name`. The reader checks a `part` as strictly as a placed part's entry
(`readRequiredPart()` in `read-project-file.ts`, which `readRequirements()` is handed) and drops one
it can't place.

The import is a plug-in in three folders, and ESLint (`import/no-restricted-paths` in
`.eslintrc.cjs`) keeps it one: the editor's core and every other layer never import them, and the
rest of the UI reaches them only through `src/ui/integrations/`.

- **`src/integrations/`** (pure, on top of `src/project-file/`; outside code imports only its
  `index.ts`) does the work, from a netlist to requirements, for every program alike:
  - `netlist.ts`: a schematic's netlist whichever program drew it (`SchematicNetlist`: parts with
    ref, value, footprint and symbol with their libraries, properties and the symbol's pins; nets
    of `{ref, pad, name, noConnect}` nodes), and `NetlistImportError`, whose message the user sees.
  - `netlist-format.ts`: `NetlistFormat`, all a program brings: its name and file extensions,
    `sniff()` and `read()` its files, `suggest()` what a part is by its own names for footprints
    and symbols, `footprintPins()`, `netName()` (its made-up net names dropped) and
    `polarizedPads` (which pad of an unnamed diode or electrolytic is K or +).
  - `formats.ts`: `NETLIST_FORMATS`, the only module that names the formats, and `readNetlist()`,
    which reads a file in whichever format it is (the one it sniffs as, else the one its extension
    says, which says why it can't read it).
  - `part-choices.ts`: what a part can become (`PartChoice`: a catalog part, a chip or a custom
    part made from its pads, a pin block, or left out), the builders a format's `suggest()` answers
    with, recognisers that need no program's names (`catalogChip()`: a chip by value and pin
    count, families such as TLC555 or 74LS as the catalog's NE555 or 74HC; `regulator()`), and
    `fallbackSuggestion()` for what a format leaves (a chip its value names, its ref's letters, its
    pads in a row), marking guesses `sure: false`.
  - `match-parts.ts`: `matchParts()` gathers each part's pads and matches it (the format's rules,
    then the fallback), using a board part with its ref as it is if it could be the same part (same
    kind and pin count). `importBoard()` looks across both layouts and counts each identity once.
    A custom part with that ref can match across kinds when each pad maps to
    a distinct pin. If it has spare pins, reuse is an explicit choice. `partChoices()` includes
    compatible entries from the user's library. `customSuggestion()` offers a single name match
    or, for a guess, a single exact pin count match. `matchingFootprintPicks()` applies a choice
    to other undecided refs with the same footprint, using each one's own pad mapping.
    `rememberedPicks()` preselects a saved choice
    only while it still fits, giving placed parts and exclusions priority.
  - `part-pins.ts`: `requiredPartPins()` and `mapPads()`, a part's pads to its pins: by name where
    every pad's name is one of the part's, by the format's `polarizedPads`, by a leading number in
    the pin's name (a relay's "4 COM"), else by number; a 6 mm tactile switch drawn as two pins
    takes diagonally opposite legs. For a custom module or chip with numbered pads,
    `customPadMap()` uses the saved pin order regardless of labels or geometry. Nonnumeric
    pads use unique labels. Reimporting a turned header follows `transposedPinNumber()`.
  - `netlist-requirements.ts`: `importRequirements()` builds the requirements with the parts as
    picked: each net of two or more pins a required net named as the format says, each pin alone or
    marked no-connect an unused pin, a new part's ref the schematic's unless the project has it
    (the dialog reads the final ref from `padMaps`), a reused part given its own entry as what to place (`placedPartPlan()`), so it goes
    back to To place if it's deleted as a placed part does, and the pads that couldn't come through
    (`lost`).
  - `kicad/`: KiCad's format (`KICAD` in `index.ts`). `kicad-netlist.ts` reads KiCad's own netlist
    (Schematic Editor, File › Export › Netlist, an S-expression; KiCad 5 to 10 write the same
    data), names unescaped (`{slash}`, KiCad's `~{RST}` overbar as `/RST`, KiCad 8's `name_pad`
    suffix dropped), and tells a file of another kind (a schematic, a board, the XML netlist, a
    project) what to export instead. `kicad-parts.ts` knows KiCad's libraries: footprints by
    library or name (`Resistor_THT`, `CP_Radial_D6.3mm`, `DIP-8_W7.62mm`, `TO-92`,
    `PinHeader_2x05`, terminal blocks…) then symbols, an unknown TO-92 or TO-220 as a custom part in
    that package (`shapedPartSpec()`) with KiCad's names, and what has nothing to place (mounting
    holes, fiducials, test points, net ties, solder jumpers) left out.
- **`src/features/integrations/netlist-import.ts`** is the editor's side: read a file and match it
  against the board, preview the result for picks, and apply it as one undoable `set` of the
  requirements (`replaceRequirements()`), asking first when it replaces required connections and
  turning the ratsnest on. After a successful import it saves opted-in custom choices in
  localStorage by format and full footprint name. The `import_netlist` analytics event says which format.
- **`src/ui/integrations/`**: `NetlistImportDialog.tsx` (searchable list of matches and alternatives,
  guesses first in amber), `NetlistPinMap.tsx` (the preview's actual pad assignments, nets and
  custom module pin locations), and `import-netlist.ts`,
  the ways in that the rest of the UI calls (File › Import … Netlist, Required connections, the
  empty board's card, a netlist file dropped on the page in `ProjectFileDrop.tsx`), worded from the
  formats there are (`importSources()`: "KiCad").

**A new format** (EasyEDA, Fritzing…) is a folder in `src/integrations/` with its reader and its
matching rules, exporting one `NetlistFormat`, and a line in `formats.ts`. It imports only the
shared modules there, `src/project-file/` and `src/parts/`, never another format (lint stops it),
and gets the dialog, the file picker, dropping, the To place list and the ratsnest for nothing.
Check it with a throwaway script outside the repo that reads its sample files through
`src/integrations` (`readNetlist`, `matchParts`, `importRequirements`), and keep a sample of each
format's files in `examples/<format>/`. **Another kind of integration** (exporting to a program, say)
goes in the same three folders under the same rules: pure work in `src/integrations/`, the editor's
side in `src/features/integrations/`, its UI in `src/ui/integrations/`.

**To place** is the editor's own, for any required part with a `part`, not part of the import:
- `partsToPlace()` lists the required parts with a `part` not on the board, the
  biggest first, and `src/ui/nets/ToPlaceList.tsx` shows them atop Required connections (a deleted
  part comes back to it; its ✕ is `forgetRequiredComponent()`). `src/features/parts-to-place.ts`
  arms the placement tool with a `PlannedPlacement` (`ToolState`): the three placement tools give the
  new part the required component's identity, value, colour, size and pin names
  (`tools/planned-part.ts`, which imports nothing leading back to `draw-canvas.ts`), `placePart()`
  gives it the required part's ref when it's free, and placing it arms the next part to place, until Esc or the
  last. A pin block turned before it's placed (R swaps its rows and columns) turns its plan and
  required pins with it (`transposePlannedBlock()`). While any part waits, a missing one isn't a
  problem: `validateRequirements()` reports it as `unplaced-component`, which the panel leaves to
  To place, and the empty board's card offers to place them, stepping aside while they're placed.
- **Auto-place**, beside To place's By hand (and first on the empty board's card), places them all at
  once with the auto-placer (section 9, Auto-placer): each near what it's wired to, then, with Wire it
  too on, the autorouter wires them.

**Shared circuit and physical layouts.** `CircuitRequirements` carries logical component IDs,
pin numbers, nets and unused pins. `src/project-file/circuit.ts` defines the `CircuitLayout`
interface. A physical layout supplies its placed IDs, groups of connected pins and pin mapping.
`boardLayout()` adapts perfboard and stripboard geometry, including passives mounted in reverse.
A breadboard adapter can supply groups that include the board's built-in conductors.
`circuitFromLayout()` traces actual connections only on explicit import. `boardProgress()`
counts correctly connected nets, excluding any involved in conflicts. The saved project still
uses the original board fields, optional requirements and optional schematic.

**The schematic** (version 15's optional `schematic`, which never raises a file's version: older
readers skip it, and the board and its requirements are the same without it). It's the circuit
drawn as symbols, wires, net labels, power ports and grounds, beside the board that builds it, and
it's the board's intended connectivity in the form people draw: while a project has one, its
requirements are the schematic's connections. So the board is checked against what's drawn, its
parts wait in To place until they're on the board, and the ratsnest and the autorouter wire what
it says; nothing in the checks, the ratsnest or the autorouter knows schematics exist. A symbol and
the part placed for it are one part: the symbol's `id` is the board part's `instanceId` (and its
required component's id), and its ref, value, colour and pin names are the board part's.
- **The pure core, `src/project-file/schematic/`**: `schematic-file.ts` the format (symbols with a
  `RequiredPart`, the same plan an imported netlist's parts have; straight wires; labels; marks of
  pins not connected; words), every field documented there; `read-schematic.ts` reads it as
  strictly as the board (a `schematic` of another shape has none of its entries and is dropped);
  `schematic-symbols.ts` is the one place a symbol's pins and body are worked out (two-lead parts
  by their definition's `symbol`, a pot, a changeover switch, transistors and MOSFETs by `variant`,
  regulators, push buttons, else a box with the pins' names), as `part-geometry.ts` is for the
  board; `schematic-nets.ts` what it connects (ends meeting join, an end on a wire joins it,
  crossings don't, labels of one name are one net), which everything reads connections from;
  `schematic-requirements.ts` the connections as requirements (`schematicRequirements()`,
  `sameConnections()`); `schematic-checks.ts` its likely mistakes, for the editor's panel and the
  MCP server; `schematic-edit.ts` pure changes (moving a symbol drags the wires on its pins);
  `schematic-routing.ts` routes around bodies and existing contacts. Geometry edits compare the
  resulting pin and label groups with the originals before accepting a move. `schematic-layout.ts`
  uses `layout-parts.ts` and `layout-wires.ts` for guided placement, routing and label placement.
  The editor and MCP both use this code. Position locks persist on symbols. Layout groups
  are input to a layout operation and their headings become ordinary text. `schematic-sources.ts` supplies the
  things it lays out (the board as wired, the requirements); `schematic-project.ts` keeps a project
  file and its schematic in step for a program that edits files (`withSchematic()`,
  `schematicInStep()`). `src/project-file/part-plans.ts` is what to place for a part and the plan of
  a placed one (`placedPartPlan()`), shared with To place.
- **Drawing**: `src/board-render/schematic/` (`drawSchematic()` on any Painter, a dark or paper
  palette, `symbol-art.ts` for the bodies; `renderSchematicSvg()` for pictures). The editor draws it
  on a canvas of its own; downloads, the project PDF's Schematic section, the shared board's page
  (its picture's Schematic view, which lights what the page names: a part's symbol, a net's wires
  and labels, the board's pins taken through `turnedParts()`, so a resistor in the other way round
  lights the right net) and the MCP server's pictures draw the same.
- **The editor**: `SchematicState` (the schematic, its tool, selection, view) and `WorkspaceState`
  (which side shows: schematic, board, or both side by side, and which is in front, taking the keys,
  the tool rail, the parts list and the right panel). `src/features/schematic/`:
  `schematic-document.ts` changes it as one undoable `set` of `schematic` that records the
  requirements it makes in the same `batch`, opens it with a project and notices when a file's
  requirements say otherwise (`outOfStep`, which the panel offers to settle either way);
  `schematic-sync.ts` follows every redraw: the schematic drawn again, its selection mirrored on the
  board while both show, and shortly after a board change the symbols in step with their parts
  (`part-facts.ts`: a ref, value, colour or pin names changed on either side change on both, in one
  step); `schematic-view.ts` the canvas, zoom and pan (an endless sheet, fitted again as its pane
  changes size while it was fitted); `schematic-input.ts` the pointer (a drag from a pin's end
  wires, a drag on bare sheet pans, Shift a box); `schematic-tools.ts` the tools and
  `schematic-preview.ts` what they'd put down; `schematic-hit.ts` what's where;
  `schematic-actions.ts` what's done to the selection and going between a symbol and its part
  (`Place on board` arms that part's placement on the board); `schematic-parts.ts` the parts list's
  parts as the schematic places them; `schematic-shortcuts.ts` its keys (`ShortcutRegistry`'s
  `scope: "schematic"`, live while it's in front); `schematic-export.ts` its SVG and PNG;
  `workspace.ts` switching sides. The UI is `src/ui/schematic/` (`SchematicWorkspace.tsx`, its
  canvas, toolbar, tool rail, selection bar and status; `SymbolPalette.tsx`, the toolbar's supplies,
  net labels and marks; `SchematicPanel.tsx`, the right panel: its problems, how far the board has got with To
  place, the board's parts it lacks, its nets; `SymbolDialog.tsx`, a symbol's value, ref, type and
  pinout; `SchematicEmptyState.tsx`, the ways to start one) and the header's `WorkspaceSwitch.tsx`.
- **The MCP server** starts a circuit with `create_circuit`. `mcp/src/edit-schematic.ts` changes the
  drawing incrementally by part identity or reference in an `edit_project` batch. An agent can
  also supply a whole drawing (`set_schematic`, `mcp/src/schematic-spec.ts`:
  parts not on the board, nets of pins by name, unused pins, laid out by `layoutSchematic()`), or
  from the board, keeps it in step after every edit, places a drawn part by its ref alone
  (`add_part`), reads it (`get_schematic`) and draws it (`render_board`/`show_board` with
  `view: "schematic"`). Section 12.

**The breadboard** (version 16's optional `breadboard`, which never raises a file's version: older
readers skip it, and the board is the same without it). It's the circuit built a second way, on a
solderless breadboard, to try it before it's soldered: the same parts, checked against the same
schematic or required connections, beside the project's own board (the perfboard or stripboard,
still the file's `board`). So a project goes schematic, breadboard, board in whichever order its
maker likes.
- **The pure core**: `src/project-file/breadboard.ts` is the one place a breadboard's shape is worked
  out: its sizes (half, 400 holes; full, 830; mini, 170 with no rails), laid on the 2.54 mm grid
  lengthways with column 1 at grid column 1, rows j to f, the channel, e to a, and the rails beyond
  (+ then − above, + then − below, their holes in groups of five from column 2 on every size); which
  places have a hole (`breadboardHole()`), the groups its contacts join (`breadboardStrips()`,
  `breadboardStripAt()`) and its holes' names ("a12", "top +3", "the channel at 7"), which
  `breadboardPlaceNamed()` reads back, a whole rail's ("top +") too.
  `breadboard-size.ts`'s `resizedBreadboard()` moves a circuit to another size (or arrangement or gap,
  below), each hole to the hole of the same name. `breadboard-landing.ts`'s `landingPlace()` says
  where a part held over it goes in: the nearest place where each pin has a free hole on a strip of
  its own, so a chip clicks into place across the channel; with something in its way everywhere near, the
  place it would go but for that. `board-holes.ts` (`hasHole()`, `boardHoles()`) says where any board has
  holes. `src/project-file/layouts.ts` makes a project's two builds layouts: `layoutProject(project,
  "breadboard")` is the breadboard as a project file of its own (its board a `SavedBreadboard`, its
  wires and parts in the file's places, the project's circuit with it, no build order), `withLayout()`
  puts a changed one back, `withTwinsInStep()` gives the other build's twins (the same `instanceId`)
  the facts one has, and `projectParts()` is every part of the project. Everything that reads a board
  reads that file: `computeNets()` joins a breadboard's strips and rails and nothing where it has no
  hole (as a cut hole), `checkBoard()` adds its checks (a pin or wire end with no hole and a hole
  holding two things, errors; a chip's or block's own pins in one strip, a warning; the supply on the
  rail marked for the other side, a note) and words `shortedParts()`' strip shorts for it, the
  autorouter models its strips as fixed copper (`RouteModel.fixedStrips`, `copper`: only the terminal
  strips; `oneEach`: a jumper ends only in an empty hole and never branches in mid-air, though it may
  arch straight over a taken one, as its jumpers are loose) and gives the
  supply nets the rails (an empty rail is one more island of theirs), and hole names come from it.
  The reader takes the breadboard's entries as strictly as the board's and matches its parts to the
  board's by identity (`matchBoardParts()`: a twin takes the board part's ref and facts; any other
  part gets an identity and a ref no board part has).
- **Several breadboards** (version 17). A circuit too big for one breadboard, or with a dev board too
  wide to leave free holes on one, goes on two to four of one size, each below another or to the right
  of one. The breadboard's `arrangement` is a picture of how they stand, a string for each row of boards:
  `["A", "B"]` has B below A, `["AB"]` to the right of it, `["AB", "C"]` both. A letter is a board's name
  and it keeps it: another goes in one of the `freeSpots()` under the first letter free
  (`withBreadboardAt()`), and one taken away (`withoutBreadboard()`) leaves the rest where they are,
  closing up only a row or column of boards with none left. `gap` is the empty rows between a board and
  the one below it (0 to 12); beside each other they touch, short end to short end, as real ones do.
  `breadboardBoard()` is the one rule for what a file keeps: an arrangement only with more than one board,
  a gap only with more than one row of them, and then the file says version 17, as an older reader would
  drop everything past the first.
  They share one grid: `breadboardBlocks()` gives each board's letter, first column and row, strips and
  rails, and `breadboardAt()` the board a place is on, and everything above goes by them
  (`breadboardHole()`, the strips, the names: "A:a12", "B:top +5", "the space between boards"), so what
  reads a layout's project file needed no code for several: the nets, the checks, the ratsnest, the
  autorouter, the build guide, the cut list. Nothing joins the boards but jumpers, their rails neither.
  There's no contact in the gap or in a place without a board, though a wire may bend over it and a body
  stand over it.
  `breadboard-modules.ts` works out the dev boards: a dual-row module goes across a board and the one
  below it (never two beside each other: its rows run along them), its pins in A's row a and B's row j,
  where those are as far apart as its rows (`bridgeGap()`: a gap of 2 for a
  0.9″ one and 3 for 1.0″ on half and full size, 6 and 7 on mini), and then every pin has four free
  holes; on one board it covers all but one, or all, on one side (`freeOnOneBoard()`), so
  `landingPlace()` takes one held by the gap across it or nowhere. `suitedGap()` is the gap the
  project's modules need, which the boards get and keep in step with until it's set by hand, and
  `partsAcross()` the parts that reach across. `resizedBreadboard()` goes by the letters too: what's on a
  board stays on it wherever it stands now, and a letter left out takes its board away. A dev board across
  two stays where it is on the upper one as the gap changes, its other row of pins further along the strips
  it was in, if nothing's in the way there. A part or wire that loses a hole goes whole, and a wire's bends
  stay as near as there's room.
- **Drawing**: `board-looks/breadboard-look.ts` (off-white plastic, square holes, the channel, a red
  line beside each + rail and a blue beside each −, its print, each of several boards with its letter), the circuit view's strips tinted per
  net, the hole layer's strip glow under the pointer and no solder in its holes, and the 3D board's
  `buildBreadboard()` (a thick block, no solder joints). The `view/` page has a Breadboard picture
  and the project PDF a Breadboard section, for a project with something on it.
- **The editor**: one build is edited at a time, `LayoutState.active`. `src/features/layouts.ts`
  keeps the other one's live objects in `LayoutState.held` and swaps them in (`switchLayout()`:
  BoardState, Canvas's grid, DotState, LineState and PartState, the selected parts carried by
  identity, each build's zoom and scroll kept), so every tool, drag, the nets, the checks, the
  ratsnest, To place and the autorouter work on whichever it is. `save-project.ts`'s `getSaveJson()`
  is the whole project (the board's layout, live or held, as the file's own; the breadboard's as
  `breadboard` when it has anything or isn't the default size) and `boardSnapshot()` the build open,
  which is what's drawn and checked. `HistoryState` tags each change to a layout's own things with
  that layout, and undo or redo opens it before applying the change; a part's facts (ref, value,
  colour, pin names) follow on its twin (`syncHeldParts()` after each redraw; undo of `part-facts`
  and `pin-names` applies to both). `placePart()`'s refs are unique across both, and a part placed
  while there are requirements but no schematic is required with its plan, so the other build lists
  it to place. A breadboard's places without a hole are dots marked `noHole`: `pinsRefusal()`
  refuses a part's pin there (placing, dragging, turning, Change Length), and wire ends go through
  `breadboard-holes.ts`'s `wireEndHole()`: none where there's no hole, and on a hole something's in
  already, the nearest empty hole of its strip. A chip, a module or a fixed-pin part being placed, and any
  part being dragged, goes in at `landingDot()`, `landingPlace()` on the live board; where it can't,
  `takenRefusal()` names the holes in its way ("A:a14 is taken") and the tools ring them
  (`holesInTheWay()`, `drawRefusal()`, `ToolPreview.inTheWay` on the 3D board). The checker counts local contacts on each strip
  before merging nets. The router trims dangling branches from proposed jumpers before validation.
  `replaceLayout()` preserves the old and new grids for undo, including references from earlier
  edits. `src/features/breadboard.ts` changes the size, the arrangement and the gap
  (`setBreadboardSetup()`, one undoable step, a module in hand staying there), asking first when anything
  would be lost, says how a dev board can get two boards to go across (`wayToSpan()`: by the gap between
  those there are, by moving an empty one below, else by adding one), and has the other
  build as a file (`otherLayoutProject()`) and its progress, and `buildOtherCircuit()`, the other
  build's parts and connections as the requirements (`circuitFromBoard()`), for an empty build of a
  project with no circuit yet. A chip armed on a breadboard comes turned to straddle the channel
  (`facingBreadboard()` in `active-tool.ts`). No solder path, cut, solder side or build mode there.
- **The UI**: the header's `WorkspaceSwitch.tsx` (Schematic, Breadboard, Perfboard or Stripboard,
  and Side by side, the schematic beside the build picked), the View menu's sides,
  `src/ui/sidebar/BreadboardSection.tsx` in the Board section's place (the size, the boards, the gap and
  which dev boards it fits). `BreadboardMap.tsx` draws the boards as a small map of how they stand, a tile
  each with its letter and ✕ and a + in every free place; the section (`BreadboardList.tsx`), the empty
  breadboard's card and the New Project dialog share it, and what the pointer is on in the section's
  lights up on the canvas (`pointed-breadboard.ts`). On the canvas a slot stands in every free place
  (`AddBreadboardSlots.tsx`, placed by `board-inset.ts`; on a phone those to the right are in the map
  only), and `BreadboardBridge.tsx` is the bar offering Span two boards while a wide module is in hand.
  `EmptyBreadboardHint.tsx`
  and `BuildOtherCircuitChoice.tsx` (on either build's empty card), the schematic's empty card
  drawing from either build and its panel showing both builds' progress (`otherLayoutProgress()`).
  `NewProjectDialog.tsx` creates an empty project in the chosen workspace. `initialLayout()`
  selects the populated build for the editor, project previews, the share page and PDF summaries.
- **The MCP server**: `mcp/src/layout-source.ts` says which build a tool works on: its `layout` input
  ("board" or "breadboard"; `view` on render_board and show_board), else the one with something on it, as
  the editor opens (`layoutFor()`), or the one an edit's ops can only be for (`layoutOfOps()`:
  `set_breadboard`; `set_board`, cuts, solder). A reply about a project with both names it. Each tool works
  on `layoutProject()` and puts changes back with `withLayoutView()`, and a project with no circuit of its
  own, built one way, is laid out and wired the other way from what's there (`layoutToBuild()`, as the
  editor's `buildOtherCircuit()`). Agents give a breadboard's holes as they're printed and get them back
  so: `op-holes.ts` reads every hole in an op, by name or as `[col, row]`, before it's applied (a wire's
  end or a lead may be a pin or a whole rail too, and goes in the nearest empty hole of its strip), so
  `edit-project.ts` sees only `[col, row]`, and `text.ts`'s `showPlace()` names holes in every reply.
  `edit-project.ts` treats the other build's parts as planned (add_part by ref places the same part), turns
  a part to fit when `rotation` is left out (a chip lies across the channel, `at` its pin 1's hole),
  refuses pins and wire ends with no hole and solder on a breadboard, and has `set_breadboard` (`size`,
  `arrangement`, `gap`: left out, the gap suits the project's dev boards). `new_project` with type
  "breadboard" starts on them. What to know of several, and which two a dev board goes across, is
  `project-summary.ts`'s, for the replies and `render_board`, whose `area` may be one board's letter.

> **Extend: another breadboard, or another way of laying several.** A size is a line in breadboard.ts's
> `SHAPES`. Where a board stands is `breadboardBlocks()`'s and `breadboardAt()`'s alone: another way (a
> gap for each row of boards, one turned on its side) changes those and `resizedBreadboard()`, a field of
> the breadboard's entry for it, and what `breadboard-modules.ts` says goes across.

Contents:

1. [Overview](#1-overview)
2. [Map of the code](#2-map-of-the-code)
3. [Editor runtime](#3-editor-runtime)
4. [Tools](#4-tools)
5. [Parts and the catalog](#5-parts-and-the-catalog)
6. [Board types](#6-board-types)
7. [Undo and redo](#7-undo-and-redo)
8. [Project file and persistence](#8-project-file-and-persistence)
9. [Connectivity: nets and wire crossings](#9-connectivity-nets-and-wire-crossings)
10. [Rendering](#10-rendering)
11. [3D board and viewer](#11-3d-board-and-viewer)
12. [MCP server](#12-mcp-server)
13. [Conventions](#13-conventions)

---

## 1. Overview

Perfboard Designer is a browser CAD tool for laying out parts and wires on a perfboard or
stripboard. It's TypeScript: a React UI over an editor core that draws the board on an HTML5
canvas, with no state library. It's built
with Vite as a multi-page site (inputs listed in `vite.config.ts`) and published to GitHub Pages
at https://perfboarddesigner.com.

| Page | Source | What it is |
| --- | --- | --- |
| `/` | `index.html`, `src/landing/` | Static landing page (SEO), JS-free but for the consent banner. Its Demo section plays the demo video and links to `/watch/`. |
| `/app/` | `app/index.html`, `src/ui/main.tsx` | The editor: everything below. |
| `/guide/` | `guide/index.html`, `src/guide/` | Static user guide (SEO), JS-free but for the consent banner: how to use the editor, feature by feature. Reuses the landing's styles. Keep it in step with the editor when a feature changes how it's used. Linked from the editor's Help menu. |
| `/learn/` | `learn/index.html`, `learn/*/index.html`, `src/learn/` | Static articles (SEO), JS-free but for the consent banner: a series of beginner guides to the craft, not the editor (choosing a board, layout, wiring, stripboard, soldering tools and safety, soldering technique, testing), with an index page. Reuses the landing's and the guide's styles; `learn.css` adds callouts and the series' cards. The diagrams are SVG files in `assets/images/learn/diagrams/`, each with its own patterns and dark background, shown with `<img>` and alt text so search engines index them (Google Images skips inline SVG). Each article has a visible byline and update date to match its structured data. Each article links into the editor where it helps, and its example boards open on `/view/` by share link. The series is a build-along: the 555 blinker is planned, wired, soldered and tested (with the readings to expect) across the articles, its parts list on the index, and all of it on one project page (`learn/555-led-blinker/`: the schematic, how it works, every part's job, both layouts, the build, the test and troubleshooting). Beside the series are a glossary (`learn/glossary/`) and a one-page bench card to print (`learn/bench-card/`, kept to one A4 or Letter page by `learn.css`'s print styles). Each page has its own link-preview picture in `assets/images/learn/og/`. A new article is a new folder, a `vite.config.ts` input, a sitemap entry, and a card on the index and in the pager of its neighbors. Linked from the editor's Help menu. |
| `/contributors/` | `contributors/index.html`, `src/contributors/` | Contributors, live from the GitHub API. Imports nothing from the editor. |
| `/mcp-server/` | `mcp-server/index.html`, `src/mcp-page/` | How to connect AI agents to the hosted MCP server. Keep its steps in step with `mcp/README.md`. |
| `/view/` | `view/index.html`, `src/view-page/` | A shared board for reading: a share link's board (and its schematic, if it has one) with its description, parts, wire lengths and nets, and a way into the editor for a copy. Takes the same fragment as the editor. `noindex`, as what it shows is in the fragment. |
| `/watch/` | `watch/index.html`, `src/watch/` | Video gallery and full designer demo with chapters, its transcript and its `VideoObject`, each chapter a `Clip` whose `?t=` link `watch.ts` plays from (the page's one script beside the consent banner; without it the links just open the page). `node demo/make.cjs web --series 00` (the series' complete tour, `demo/series/`) writes everything that follows from the video: between the page's `<!-- demo:… -->` markers the chapters, transcript, structured data, length and size (the landing page's length and size too), and the sitemap's video entry. The title, heading and lead are written by hand, and the video's name and description are taken from them. |
| `/watch/simulator-tour/` | `watch/simulator-tour/index.html`, `src/watch/` | The three-and-a-half-minute tour of the circuit simulator (`assets/video/circuit-simulator-tour.*`, the web copy of `demo/series/05-circuit-simulator.mp4`), beside the one-minute 555 demo at `/watch/circuit-simulator/`. Both pages, their captions and sitemap entries are maintained by hand. The notice shown before a simulation starts (`src/simulation-notice.ts`) links to the tour. |
| `/watch/multi-board/` | `watch/multi-board/index.html`, `src/watch/` | The 57-second multi-board tour links to the two-board blinker. Keep `assets/video/multi-board.*`, the transcript and the sitemap in sync with `demo/multi-board-demo.mp4` and its captions. |
| `/watch/breadboards/` | `watch/breadboards/index.html`, `src/watch/` | The 25-second breadboard demo (`assets/video/breadboards.*`) links to the LED chaser shown in the video. The page, captions and sitemap entry are maintained by hand. |
| `/watch/share-your-build/` | `watch/share-your-build/index.html`, `src/watch/` | The four-minute Community Builds story (`assets/video/share-your-build.*`, the web copy of `demo/series/08-community-builds.mp4`), opened from the Share dialog's Community tab too. `node demo/make.cjs web --series 08` writes what follows from the video, as for `/watch/`; `SITE_VIDEOS` in `demo/make.cjs` lists the series' videos that have a page. |
| `/watch/community-builds/` | `watch/community-builds/index.html`, `src/watch/` | The short video on publishing a build (`assets/video/community-builds.*`), on the same styles and script. Written by hand, its chapters, captions, structured data and sitemap entry too: `demo/make.cjs` doesn't make it. |
| `/moderate/` | `moderate/index.html`, `src/moderate-page/` | Looking after the builds people publish, for the site's maintainers (Build posts, section 8). `noindex`; the server refuses anyone else. A small React page that borrows the editor's account, plain components and look, and knows nothing of a board. |
| `/sign-in/` | `sign-in/index.html`, `src/sign-in-page/` | Where the builds site's readers sign in to react and comment, in a small window it opens, or sign out. `noindex`. It tells only the builds site, and goes back only there. |
| `/embed/` | `embed/index.html`, `src/embed-page/` | One board in 3D and nothing else, for a frame on another page: a published build's *Spin it in 3D*. `noindex`. Takes the same fragment as the editor, but a `src=` board only from the builds site, since a frame can't ask. |
| `/privacy/` | `privacy/index.html` | The privacy policy, JS-free but for the consent banner, on the landing's and the guide's styles. Linked from every page's footer, the editor's Help menu and the Sign in dialog, and from the Google sign-in's consent screen. Update it (and its date) when what the site keeps about people changes. |
| 404 | `assets/404.html` | GitHub Pages' not-found page, fully self-contained. |

The builds people publish are a site of their own, `https://builds.perfboarddesigner.com`, made by the Worker
and not by this build (Build posts, section 8). As it's another host, the pages here link to it with its
whole address, in the header, the footer, and the landing's and the guide's sections about it.

A page's own stylesheet (one no other page uses, like `src/watch/watch.css`) goes into its entry's CSS,
which the build links *before* the shared stylesheets (`landing.css`, `guide.css`), while the dev
server keeps the order the page lists them in. So a rule there that changes a shared class, at the
same specificity, wins on the dev server and loses in the build: name the shared class too
(`.hero-shot.watch-video`), and check such a page with `vite preview`.

Every page loads `assets/consent.js` with a plain script tag at the top of its head (`/consent.js`
on the 404 page): Google Analytics behind a consent banner. Nothing loads from Google, and no
cookie is set, until the visitor accepts (Consent Mode's basic setup); the choice is kept in
localStorage (`analytics_consent`), and in a cookie of the same name that the builds site, whose storage is
its own, reads too, so nobody is asked twice. In a frame on another page nothing is asked. Anything with a `data-consent-settings`
attribute reopens the banner: the footers' Cookie settings, and the editor's Help › Cookie
Settings (`src/ui/lib/consent-settings.ts`). It reports each page without its `#fragment`, where
the editor's share links carry a whole board. A new page loads it too.

The editor counts which features get used (exports, sharing, custom parts, parts placed, the
demo video…) as GA4 events, through the banner's `window.perfboardConsent.event()`: call
`reportUsage()` from `src/features/analytics.ts`, which lists every event and its parameters.
An event is sent only while the visitor allows analytics, so nothing done before accepting or
after declining is ever sent; on a dev server (localhost, `*.localhost`, `*.test`) nothing loads
from Google and events are logged to the console instead, to check what a change sends. Events
say which feature, never what's on the board: no project, part or file names, values, notes or
links, as the banner promises. To add one, add it to `UsageEvent` and call `reportUsage()` where
the action happens; to see a new parameter in GA4's reports, register it there as an
event-scoped custom dimension of the same name. The 3D viewer doesn't import the editor, so it
reports its downloads through the `onDownload` hook `openViewer3d()` is given.

`assets/` is Vite's publicDir: served from the site root, so from the editor the part icons are
`../icons/components/…`. **Keep in-site URLs relative** (never `/…`), so the site also works under
the github.io subfolder `/perfboard-designer/`. Only SEO tags (canonical, og:*, sitemap) and the
404 page use absolute or root-based URLs.

```bash
npm install          # dependencies
npm run start        # dev server: http://localhost:3000 (landing), /app/ is the editor
npm run build        # production build to dist/ (stops if learn/'s example links are stale)
npm run learn-links  # rewrite learn/'s example share links from examples/*.json
npm run part-art     # draw every part's 2D picture again (tools/part-art/)
npm run check-datasheets  # find datasheet links that have died (src/parts/datasheet-*.ts)
npm run lint         # eslint ./src
npm test             # regression tests of pure code: footprints, Auto-place, Autoroute, build posts…
npm run format       # prettier
npm run deploy       # build + publish to GitHub Pages
```

Also check changes by hand in the browser (section 13).

## 2. Map of the code

```
src/
  ui/                  the editor's React UI (section 3): every panel, menu and dialog
    main.tsx, App.tsx  the entrypoint and the page's layout
    header/, sidebar/, catalog/, board/, nets/, dialogs/, mobile/   components by area
    components/, hooks/, lib/   shared components (Modal, Icon…), hooks (useEditor…), helpers
    integrations/      the schematic import's dialog and its ways in, for the rest of the UI
    schematic/         the schematic editor's UI: its workspace, panel, palette and dialogs
    simulation/        Simulate mode's UI: its button, what lies over the picture, its panel
    posts/             publishing a build, live previews and My builds
  state/               the editor core's state, as static fields on plain classes (the "stores")
  interfaces/          shared editor types: dots, lines, placed parts, undo changes
  features/            the editor core: one concern per module, as plain functions
    editor.ts          the core's entry points: attachBoard(), startEditor()
    integrations/      the editor's side of importing schematics (not the core: nothing in it imports this)
    schematic/         the schematic editor: its document, canvas, input, tools, sync with the board
    simulation/        Simulate mode: running the circuit of the side showing, on its picture
    test-handle.ts     window.__perfboard on the dev server: the board's state, for testing in a browser
    tools/             what a click on the board does, one behaviour per tool
    standard-components/, advanced-components/   the placed-part classes of the two part systems
    catalog/           recently used parts, catalog keys, "the catalog changed"
    project/           save/load, local projects, share links, export, undo/redo
    board-canvas/      the editor's side of drawing: canvas painter, icons, what to mark
    board-3d/          the 3D board: showing it, aiming its input at the board, what to mark on it
    account/           signing in and keeping projects in step with an account
    build-posts/       publishing a build: its draft, photos, link picture and the HTTP API
  parts/               PURE: part definitions, categories, values, and where a placed part's pins and body are
  project-file/        PURE: the project file format, its reader, pins, nets, rails and polarity, crossings, share links,
                       the auto-placer (autoplace/), the autorouter (autoroute/),
                       the schematic (schematic/: format, symbols, connections, layout),
                       what a published build has to be (build-post.ts, build-post-moderation.ts)
  board-render/        PURE: draws a board (and a schematic, schematic/) from a project file onto any Painter
  integrations/        PURE: schematics from other programs (kicad/…) as a board's requirements
  simulation/          PURE: the circuit simulator: a project file's circuit, run through time
  simulation-view/     PURE: draws a running circuit over its picture, and says it in words
  simulation-player/   runs a circuit on a page: its worker, canvases, scope, sound (the editor's and view/'s)
  viewer-3d/           three.js views of a project file (lazy-loaded): the 3D board the editor edits on, and the read-only viewer
  build-video/         a project as a short video, made on the page (lazy-loaded): built in 3D, then run by the simulator
  landing/, contributors/, mcp-page/, view-page/, embed-page/, moderate-page/, sign-in-page/   the other pages' own code
mcp/                   separate npm package: the MCP server (stdio and Cloudflare Worker), whose Worker also has
                       accounts (src/accounts/) and the builds site (src/build-posts/)
docs/                  share-links.md (the link format for outside writers), accounts.md, build-posts.md,
                       testing-with-agents.md, component-footprints.md
tests/                 tests of pure code, for Node's own runner (npm test)
examples/              project files; double as compatibility fixtures and MCP examples
assets/                static files served from the site root (icons, 404 page, CNAME…)
```

**Pure** means: no DOM, no editor state, nothing imported that has either. Pure code is shared by
the editor, the 3D viewer and the MCP server (which runs it on Node and Cloudflare Workers), which
is why the rule is strict.

The code is in layers, and each imports only the layers below it:

```
┌───────────────────────────────────────────────────────────────────────────────┐
│  src/ui/              the editor's React UI                                   │  UI
├───────────────────────────────────────────────────────────────────────────────┤
│  editor core (src/features, src/state…)  src/viewer-3d/  mcp/ (via editor.ts) │  apps
├───────────────────────────────────────────────────────────────────────────────┤
│  src/board-render/    draws a board        src/integrations/  other programs' │  pure
│                       from a project file  schematics, as requirements        │
├───────────────────────────────────────────────────────────────────────────────┤
│  src/project-file/    the file: format, reader, pins, nets, crossings, links  │  pure
├───────────────────────────────────────────────────────────────────────────────┤
│  src/parts/           part definitions, categories, values, part geometry     │  pure
└───────────────────────────────────────────────────────────────────────────────┘
```

- **`src/parts/`** imports nothing outside itself: the definitions of every part
  (`component-definitions.ts`, `advanced-component-definitions.ts`, `ic-definitions.ts`), the
  catalog's categories, value parsing and colour codes, `rotate-offset.ts`, `ic-package.ts` (chip
  or dev board?), and **`part-geometry.ts`**: where a placed part's pins, covered holes and body
  are, in grid units. That one module is the only place this is worked out (section 5).
- **`src/project-file/`** imports `src/parts/`.
- **`src/board-render/`** imports both, and outside code uses it through its `index.ts` only.
- **`src/integrations/`** imports both too, through its `index.ts` only as well, and only the
  editor's integration folders (`src/features/integrations/`, `src/ui/integrations/`) import it:
  it plugs into the editor, which never depends on it (Integrations, under Requirements above).
- **`src/simulation/`** imports the file and the parts; **`src/simulation-view/`** draws on top of it, and
  **`src/simulation-player/`** plays both on a page. Each is used through its `index.ts`, and only by the
  editor's `simulation/` folders, `src/view-page/`, `src/build-video/` and (the simulator alone) `mcp/`
  (Simulation, below).
- **The 3D viewer** reads project files and the pure layers, never the editor's state: the editor
  hands the 3D board a project file and what to mark on it, and the 3D board answers in the board's
  terms (drawing px, refs, wire indexes).
- **`src/build-video/`** is on top of the 3D viewer and the simulator, and reads a project file and nothing of
  the editor (The build video, section 11).
- **The editor never imports from `mcp/`**, and doesn't know it exists.
- **The editor core never imports `src/ui/`**: the UI reads the core and calls it, never the
  other way round, so the core works (and could be driven) without React.

ESLint enforces all of this (`.eslintrc.cjs`). An import that crosses a layer the wrong way, or a
browser global (`document`, `Path2D`…) in a pure layer, fails `npm run lint` with a message saying
which rule it broke.

## 3. Editor runtime

The editor is two layers: a **core** (`src/features/`, `src/state/`), which owns the editor's
state and behaviour, draws the board on its canvas and takes the board's input, and a **React UI**
(`src/ui/`) that renders everything else from that state and calls the core to act.

**Startup.** `app/index.html` is just a `#root` element; `src/ui/main.tsx` renders `<App/>` into
it. `BoardCanvas` hands the core its canvas and scrolling viewport with `attachBoard()`, then
`App` calls `startEditor()` (both in `src/features/editor.ts`) once: the keyboard shortcuts, the
first grid, reopening the last project, opening a share link the page came with. Then it marks the
page `data-editor-ready`, and on the dev server installs `window.__perfboard`
(`test-handle.ts`, left out of builds by the `__DEV_SERVER__` constant; see
docs/testing-with-agents.md). Nothing in the core attaches a listener at import: a module that
listens does it in an `attach…`, `start…`, `listenFor…` or `track…` function that `editor.ts` calls.

**How the UI follows the core.** The core calls `notifyEditorChanged()`
(`src/features/editor-events.ts`) after any change the UI may show; every `redrawCanvas()` does,
and so do the few changes that don't redraw (a question asked, a project renamed). A component
reads core state with `useEditor(select)` (`src/ui/hooks/use-editor.ts`, on React's
`useSyncExternalStore`): `select` runs again after each change, and the component re-renders only
when what it returns differs. The core changes its objects in place, so `select` returns a
primitive, an object the core replaces when it changes (`ToolState.active`, `BoardState.setup`),
or a fresh array compared with `shallowEqual`:

```tsx
const tool = useEditor(() => ToolState.active.kind);           // re-renders when the tool changes
const actions = useEditor(availableActions, shallowEqual);       // a new array each time: compare items
```

To act, a component calls a core function (`setActiveTool()`, `undo()`, `switchBoard()`…), which
changes the state and redraws; the UI follows by itself.

**UI-only state**, which the core has no business knowing (the open dialog, which sidebars show,
focus mode, the phone's open sheet), lives in small stores (`createStore`/`useStore`,
`src/ui/lib/store.ts`): `src/ui/dialogs/dialog-store.ts` and `src/ui/layout/layout-store.ts`.

**The UI's layout.** Function components, one per file, grouped by where they sit: `header/`
(menus, the project name), `sidebar/` (the tool rail, and the left panel's Wire and Board
sections; the tool modes as a row for the phone), `catalog/` (the left panel's Parts section),
`board/` (the board's toolbar, canvas, selection bar, menus, the status and its text, the hover
readout, the empty board's start card), `nets/` (nets, requirements, shortcuts legend), `dialogs/`,
`mobile/`. `components/` holds the shared pieces (`Modal`, `Icon`,
`SegmentedControl`, `NumberField`, `BoardSetupFields`), `hooks/` the shared hooks, `lib/` small helpers. Components
use the class names in `src/style.css`; there's no CSS-in-JS.

**The look.** The editor is made of a circuit board's materials: soldermask green-black surfaces
(`--ink-0` the page and the board's stage, `--ink-1` panels, `--ink-2`/`--ink-3` controls), hairlines
(`--line`), silkscreen-white text (`--silk`, `--silk-dim`, `--silk-faint`), and copper for whatever
is active or primary (`--copper`, `--copper-hi`, `--copper-wash`), all tokens at the top of
`src/style.css`. The typeface is Barlow. The page is full-height panels separated by hairlines: the
tool rail, the left panel (Parts, Wire, Board), the board's stage (toolbar, the board on a dotted
bench, the foot with the status's hints and the hover readout) and the nets panel; each scrolls on
its own, and below 960px wide the page scrolls instead, the nets under the board.

> **Extend: add a feature.** Write what it does as functions in `src/features/` (state in
> `src/state/` if it needs some), ending in `redrawCanvas()` when it changes what's on screen. Then
> a component in `src/ui/` that reads what it needs with `useEditor` and calls those functions. A
> keyboard shortcut goes in `src/features/keyboard-shortcuts.ts`, or `useShortcut()` for one that
> belongs to a control. A dialog is a `Modal` and an `OpenDialog` kind in `dialog-store.ts`.

**State** (`src/state/`) is plain classes used as singletons: `ClassName.staticField` *is* the
store, and no instances are made.

| Class | Holds |
| --- | --- |
| `Canvas` | the board's canvas and scrolling viewport (from `attachBoard`), its 2D context, the board's size and the `margin` round it for parts past its edges, `toDrawingCoordinates(e)` |
| `GridConfig` | grid constants (hole pitch 50 px, hit radii) |
| `DotState`, `LineState` | every hole (`IDot`) and wire (`ILine`), plus what's hovered |
| `PartState` | every placed part, in one list grouped by kind (section 5) |
| `BoardState` | perfboard or stripboard, and the strip direction |
| `SelectionState` | the selected hole, wire *or* part, or several parts and wires (a discriminated union), and whether Select more is on |
| `ToolState` | the active tool: a toolbar mode or a placement tool (a discriminated union) |
| `ViewState` | zoom and Fit, labels on/off, the board style (the circuit view), the solder side, what's under the pointer |
| `NetHighlightState`, `HistoryState`, `ProjectState`, `DragState` | the lit-up net, undo stack, open project, drag in progress |

The two unions keep things apart by construction: one tool, and one selection, which is a single
hole, wire or part, or else `many` parts and wires (never a hole among them).
`SelectionState.select(parts, lines)` keeps that so: one item comes out as `part` or `line`, so
code that acts on one wire or part (`SelectionState.line`, `.part`) never sees a set, and
`.parts`/`.lines` give every selected one either way.

**Questions.** The editor asks for text (a value, a note) and yes/no (a resize that drops parts),
and tells the user things (a link that wouldn't open), with its own dialog: `askText`/`askConfirm`/
`tell` in `src/features/ask-dialog.ts` (which holds the open question; `src/ui/dialogs/AskDialog.tsx`
shows it and answers it), never the browser's `prompt()`/`confirm()`/`alert()`, which some embedding
pages block and which freeze the page until answered. Modules that draw-canvas reaches through
the tool registry redraw with `requestRedraw()` (`redraw-request.ts`) instead of importing it.

**Placing a part** drops back to Select with the new part selected; Shift-click keeps the
placement tool armed (`BoardClick.keepArmed`).

**Tool rail, board toolbar and selection bar.** The tool rail (`src/ui/sidebar/ToolRail.tsx`)
picks what a click on the board does: Select, Erase, Note (Cut on a stripboard), then Wire and
Solder. Above the board, `src/ui/board/BoardToolbar.tsx` holds the status (`StatusBadge.tsx`, its
text from `status-text.ts`, "what [hint • hint]": the toolbar shows what's selected or what the
tool does, in copper while something waits to be placed, and `StatusHints` the hints along the
board's foot; with a cancel button, and a rotate one for chips and fixed-pin parts, while a
placement tool is armed), undo/redo (greyed out when `canUndo()`/
`canRedo()` say there's nothing to do), zoom, Fit, the view picker and Labels, See through and Focus. The picker shows the board's
views one at a time: Layout (the normal view you design in), Circuit view, Solder side and 3D (`shownBoardView()` and
`showBoardView()` in `src/features/board-style.ts`); the one showing, clicked again, goes back to Layout, and V, B and
3 turn their own view on and off. The ratsnest's switch isn't here but in the Nets panel, at the top of Required
connections, beside the nets it draws. Icons are
`<Icon name="…"/>` (`src/ui/components/Icon.tsx`: one SVG sprite, rendered by `App`). What can be
done to the selection lives in `src/ui/board/selection-actions.ts`: the context menu
(`BoardMenus.tsx`, opened by the board's input through the core's `board-menus.ts`) and the
selection bar over the board's bottom edge (`SelectionBar.tsx`) show only the actions
`availableActions()` lists.

On a phone the selection bar is the same size whatever is selected, so it covers little of the board and
Delete and the close button are always in the same place. It says what's selected as the status would (a
wire's gauge and length, `selectionStatus()` in `status-text.ts`), and the status over the board stays
away meanwhile. Its actions are one row that scrolls sideways, with an arrow when there are more
(`src/ui/components/ActionRow.tsx`). The schematic's bar is laid out the same way (`.item-bar`); wider
screens show every action in the bar.

**See through.** A large part can be shown as glass, to look and work under it:
`src/features/see-through.ts` has the switches (the selection's See through and Make solid, kept per
project in this browser as `project-see-through:<id>`; the toolbar's See through or <kbd>X</kbd>, for
every part but two-lead ones, never remembered), `SeeThroughState` what they hold.
`part-see-through.ts` says which parts are see-through (none in build mode; never a pin block or a part
under the board) and where one is still clicked: its pins and edge (`catchesClick()`, asked by
`topPartAt()`), so every tool reaches what's under the rest; the edge reaches further in on a board
shown small, and lights up under the pointer (`SeeThroughState.hovered`). Its name and pin names stay
at full strength (`PartArtist.drawGlassText`). The renderer draws them from
`BoardView.seeThrough` (`drawGlass()` in `draw-board.ts`), the 3D board from the same list
(`viewer-3d/glass.ts` swaps their materials; `BoardEditor3d.pick()` hits only pins and edges, and a
model export is solid). Nothing goes into the file, undo or 2D downloads.

**Phone layout.** On a small or touch screen (one media query, shared by the end of `src/style.css`
and `PHONE_QUERY` in `src/ui/hooks/use-media-query.ts`) the board fills the screen and a toolbar
along the bottom (`src/ui/mobile/MobileNav.tsx`) holds Select, Wire, Solder, a round Add, Nets and
More. Add and More are both the left panel as a sheet that slides up (`#controls[data-view]`:
Add shows only the parts, More the tool modes, wire and board), Nets is the right panel;
`layoutStore` says which is open. Nothing may resize the board's area while a finger is on it: the
readout along the board's foot keeps its line when empty, or the board would jump under the
finger. Picking a tool or part in a sheet closes it. The board toolbar
moves over the board (undo/redo top left, Fit and the view switches top right, the hint under them only while
a tool other than Select is active). The board is shown whole whenever one of a different size
opens.
Phones are slow to redraw a big canvas and refuse one over about 16.7M pixels (iOS Safari), so on
a touch screen `canvas-sizing.ts` keeps the board's canvas under 12M pixels (drawing it a little
softer past that), and a pinch scales the board as a picture, redrawing it once when the fingers lift.

**Parts past the board's edge.** A jack's barrel or a pot's shaft can reach past the board, so the
canvas is bigger than the board by what they reach (`Canvas.margin`, from `boardOverhang()`). The
board's top-left corner stays drawing point (0, 0): the context's transform carries the offset and
`Canvas.toDrawingCoordinates` takes it off, so a point past the left or top edge is simply negative
and no other code needs to know. `Canvas.gridWidth`/`gridHeight` stay the board's own size (saving,
resizing and the clipboard count holes from them); `drawingWidth`/`drawingHeight` are the whole
canvas. `redrawCanvas` sets the margin (`fitMarginToParts()`), keeping the board where it was on
screen and telling `onBoardMarginChange` listeners, which is how Fit stays fitted (until the user
zooms by hand: the wheel, the buttons and a pinch go through `applyZoomAnchored()`, which leaves
fit mode, so a part growing the canvas then doesn't pull the view back out). It waits while a
part is being dragged, so the canvas doesn't move under the pointer, and a drop redraws. The board's
shadow is its own element (`.board-shadow` in `BoardCanvas.tsx`), as the canvas's edge is no longer
the board's.

**Redraw.** Any change that affects the screen ends with `redrawCanvas()`
(`src/features/draw-canvas.ts`), which redraws everything from scratch (section 10).
`onRedraw(listener)` runs after every redraw, with the snapshot of the board it drew. That's how
autosave, the nets, the solder joint count and the 3D board notice changes without each edit having
to report itself; the UI hears of them through `notifyEditorChanged()`, which every redraw ends
with. While the 3D board shows (`ViewState.board3d`, section 11) the flat board isn't drawn at all:
the redraw takes the snapshot and hands it on.

## 4. Tools

`ToolState.active` decides what a left click on the board does: a toolbar mode (`select`,
`eraser`, `note`, `cut`) or a placement tool (`wire`, `solder`, `ic`, `standard-component`,
`advanced-component`) with its pending first click (`start`).

Each kind has a `ToolBehavior` (`src/features/tools/tool.ts`):

- `onPointerDown(tool, click)`: what a click does. Return `false` to fall back to plain selection.
- `drawPreview(tool, hoverDot, painter)`: optional; drawn over the board while the pointer is over a hole.
- `preview(tool, hoverDot)`: optional; the same preview as data (`ToolPreview`: the parts it
  would place, the wire it would draw, the hole it would act on), which the 3D board shows.
- `statusText(tool)`: the status badge.
- `stepBack(tool)`: optional; what Escape does inside the tool.

Behaviours are registered in `src/features/tools/index.ts` and found with `behaviorOf(tool)`.
**Tools only change state.** `src/features/select.ts` is the board's input router (it also owns
panning, the context menu and Escape). It calls the tool, then redraws and refreshes the status.
It listens for pointer events from a mouse or pen. Fingers go through `src/features/board-touch.ts`,
which reuses its exported pieces (`clickBoard`, `pressBoard`, the pan, `openContextMenuAt`). A finger
acts when it lifts, so a second finger can still turn the touch into a pinch: a tap clicks, one finger
dragged pans (or moves the part it landed on in Select mode), two fingers pinch-zoom and pan, and a
long press opens the context menu. In Select mode and with the wire tool, a mouse press on a hole
that starts to move draws a wire instead, dashed until it's let go on another hole
(`src/features/wire-drag.ts`, using the wire tool's `placeWire`; with the solder path tool armed
it draws a solder path); a part's pin holes wire too, its body still moves it. The dragged wire is an L with one bend, going first the way the pointer
moved first and straight when the holes line up; `/` flips it (caught in the capture phase, since
`/` is also the components search) and Shift straightens it. A finger's drag always pans (zoomed
in, most of the board is holes): it draws a wire only after a long press, by dragging on once the
context menu is up (a second finger's tap flips the L), or through the menu's Start Wire Here
or Start Solder Path Here (also the selection bar's Wire and Solder for a selected hole), which arms
that tool with that hole as its start.

The wire tool builds a route click by click (`ActiveTool`'s `start` and `via`): a click on an empty
hole adds a bend; a click on a hole the wire would connect to there (`connectsAt()` in
`wire-merge.ts`: a pin, a wire running over or ending in it, or on a stripboard its strip) places
the wire and starts the next one from there, unless it's a Shift-click (`BoardClick.bendOnly`),
which bends the wire there, running over what's in the hole; while Shift is held
(`ViewState.shiftHeld`, tracked by `select.ts`) the preview drops the ring that says a click
connects. Clicking the last hole again, or Enter
(`ToolBehavior.finish`, called by `select.ts`), ends the wire on an empty hole; Escape
(`stepBack`) takes back a bend, then ends the run.

The solder path tool (`solder`, button beside the wire tool, <kbd>S</kbd>) is the same behaviour
(`routeTool` in `wire-tool.ts`, registered as both `wireTool` and `solderTool`; `RouteTool` and
`isRouteTool()` in `ToolState.ts` name the pair), placing solder paths instead: an `ILine` with
`kind: "solder"`, a trail of solder on the copper side that joins every hole it covers (see
Connectivity). It has no colour or width, so the colour picker and gauge leave a selected one
alone, and the selection bar offers no Color for it. Selecting, reshaping, erasing and undo treat
it like any wire.

A selected wire can be bent by its handles in Select mode (`src/features/wire-reshape.ts`; the
renderer draws a handle on each bend and a dot mid-leg on the selected wire). `wireGripAt()` finds
the handle under a press (an end, a bend, else a leg), and select.ts and board-touch.ts give it
priority over drawing a new wire or panning: dragging a leg pulls out a new bend, dragging a bend
or an end moves it, and `hover.ts` moves it with the pointer (`reshapeTo()`). The wire changes
live; letting go puts it back as it was and sends the new route through the wire tool's
`routeWire()`, the same pipeline placing a wire uses, as one undoable `replace` that keeps the
wire's place in the drawing order. Only a moved end splits wires it lands on or carries on a wire
there. Double-click (or double-tap) on a bend removes it, and the selection bar's Straighten
removes them all. Escape mid-drag puts the wire back. A finger has no hover, so it calls `hoverAt()` (`hover.ts`)
where it lands. A finger held still on a handle opens the context menu as anywhere else, and moving
on from there still bends the wire (board-touch.ts keeps the handle's wire through the menu, which
selects the hole under the finger).
**Selecting several.** In Select mode a press with Shift held is held back in `select.ts`
(`pendingBox`): let go, it's a Shift-click that adds the part or wire there to the selection or
takes it out (`toggleAt()` in `board-selection.ts`); moved, it draws a selection box
(`src/features/box-select.ts`), and everything whose holes all lie inside it (a part's pins and
the holes it covers, a wire's ends and corners: `selectInBox()`) joins what was selected before,
live as the box grows. The redraw draws the box over the board; Escape puts the selection back.
A finger has no Shift, so the selection bar's Select more (`SelectionState.adding`,
`toggleSelectMore()`) makes clicks and taps do the same, and a mouse drag box; picking another
tool, Escape and Deselect turn it off. <kbd>Ctrl</kbd>+<kbd>A</kbd> selects every part and wire.
A press on one of several selected parts (or between the holes of one of their wires,
`selectedLineAt()`) picks them all up: `component-drag.ts` moves every part and wire in
`DragState` by the same step, refusing a step that would push anything off the board, and records
one `batch` of `move`s (a wire's `move` holds its points before and after); the arrow keys take the
same step one hole at a time (`nudge-selection.ts`, through `shiftItems()`/`moveChange()`, one undo
step a press, in Select mode). Let go without moving,
just that item stays selected, as a click on it would leave it. Wires that aren't selected stay
where they are, as with one part. Delete takes them all off as one `batch`
(`deleteItems()` in `delete-selection.ts`). `src/features/clipboard.ts` copies, cuts, pastes and
duplicates the selected parts and wires: a copy is their project-file entries counted from its
top-left hole, rebuilt by `partFromEntry()`/`lineFromWire()` (`src/features/project/board-entries.ts`,
which loading uses too) and placed by `placeItems()` (`placed-parts.ts`) as new parts with the
lowest free refs and new identities, in one step. A paste goes at the hole under the pointer,
moved back onto the board if it would hang off; Duplicate goes beside the original where there's
room. Keyboard shortcuts may carry `when` (`IShortcut`): Ctrl+C copies the page's selected text, not
the board's selection, when there is some.

Switch tools with `setActiveTool()` (`src/features/active-tool.ts`). `resetInteraction()` clears
the selection (and Select more) and drops a placement tool back to Select.

Keep tool modules free of imports that lead back to `draw-canvas.ts`, which imports the registry
to draw previews. That's why the note prompt lives in `dot-notes.ts`.

> **Extend: add a tool.**
> 1. Add its variant to `ActiveTool` in `src/state/ToolState.ts`, plus `ToolMode` and
>    `isPlacementTool` if it's a toolbar mode.
> 2. Write its `ToolBehavior` in `src/features/tools/<name>-tool.ts`. Draw its preview with the
>    painter it's given (`drawStartMarker` and `drawPart` from `src/board-render` help).
> 3. Add it to `BEHAVIORS` in `src/features/tools/index.ts`. TypeScript insists on every kind.
> 4. Arm it from a button or shortcut with `setActiveTool({kind: …})`.

## 5. Parts and the catalog

There are **three placement systems**. Don't conflate them:

| System | Definitions | Placed by | Examples |
| --- | --- | --- | --- |
| Standard components | `ComponentDefinition` in `src/parts/component-definitions.ts` | two holes, start and end; the body sits between the leads | resistor, capacitor, LED, diode |
| Advanced components | `AdvancedComponentDefinition` in `src/parts/advanced-component-definitions.ts` | one anchor hole + rotation; pin offsets in grid units, rotated with `rotate-offset.ts` | pots, transistors, switches, header pins |
| ICs | `IC_DEFINITIONS` in `src/parts/ic-definitions.ts`; custom ones from `IcEditorDialog.tsx` | top-left pin + rotation | DIP chips, dual-row dev boards |

The placed-part classes live with their editor behaviour: `PlacedStandardComponent` and
`PlacedAdvancedComponent` in `src/features/standard-components/` and `src/features/advanced-components/`,
and `Ic` (`src/features/ic.ts`), which is both a catalog entry and a placed chip. Custom ICs are kept in
`localStorage` (`custom_ics`), and loading a project **merges** its custom ICs into the catalog,
never replacing `Ic.IC_CONTAINER`.

Every placed part rotates (R, or the selection's Rotate: `src/features/rotate-part.ts`). A chip or
fixed-pin part turns by its angle, an undoable `rotate`. A two-lead part has no angle, so its leads
turn a quarter turn round its middle hole (slid back onto the board if that takes one off), an
undoable `move`, as Turn round is.

A two-lead part's length changes from the context menu only (Change Length, not on the selection
bar: `MENU_ONLY` in `selection-actions.ts`): `src/features/lead-length.ts` arms the `lead-length`
tool (`tools/lead-length-tool.ts`) with the end nearer the hole the menu was opened on as the one
that moves. The other end is the tool's `start`, marked as a placement's first click; the part
moved to its new hole shows as a see-through preview, and the click on a hole is one undoable
`move` that keeps the part's value, ref, identity and lead order. Escape changes nothing.

**Custom modules** are the user's own fixed-pin parts, with pins anywhere on a body of any size
(a sensor breakout, a relay board, a connector with an odd layout):

- `src/parts/custom-parts.ts` defines one, a `CustomPartSpec`: name, ref letters, size in holes,
  its pins' holes in order (pin 1 is the anchor it's placed by) with optional names, a colour.
  `customPartDefinition()` turns it into an `AdvancedComponentDefinition` (the body's other holes
  covered, `noIcon` and `bodyColor`: drawn in its colour with its name on it), so it's placed,
  drawn, hit-tested and connected as an advanced component.
- A placed one has `definitionId: "custom"` and carries its whole spec in `custom`, so a board
  with one draws and connects the same anywhere. Look a placed fixed-pin part's definition up
  with `advancedDefinitionFor(part)`, never by its id alone.
- A custom part can instead take a built-in fixed-pin part's package (`shape`, the built-in's id:
  a BC337 is a `"transistor"` with its own name and pin names). `customPartDefinition()` then
  gives the package's definition renamed (its artwork via `iconFile`, its category, so it's listed
  beside it), and the 3D viewer models the package (`modelIdFor(part)`). The spec still holds the
  package's `cols`, `rows` and pin holes (`shapedPartSpec()`; the reader rebuilds them from the
  package), so a reader that doesn't know the shape draws a plain module with the same pins. Any
  fixed-pin part but the sized ones (header pins) can be a shape (`CUSTOM_PART_SHAPES`).
- The parts list has one entry for all of these, Custom part…, which opens
  `src/ui/dialogs/CustomPartDialog.tsx`: pick the kind (IC chip, dev board, module, part in a
  package) and its editor opens with `fromChooser`, which gives it a Back button to the choice.
- `src/ui/dialogs/CustomModuleDialog.tsx` is the creator (click holes to add pins, name them), and
  `src/ui/dialogs/CustomShapeDialog.tsx` the one for a part in a package (pick it, name the pins;
  `src/features/custom-part-preview.ts` draws the part on a scrap of board as it's made);
  `src/features/custom-parts.ts` is the catalog's store (Modules › Custom, or beside the package;
  localStorage `custom_parts`). Loading a board merges its modules in; placed parts keep their own copy, so
  editing or deleting an entry never changes a board, but for its datasheet's link (Datasheets below).
- AI agents make them too, through the MCP server: `edit_project`'s `add_part` takes a `custom` spec
  (a module, or a package via `shape`) or a `chip` (added to the file's `customIcs`), checked with
  the editor's own `readCustomPart()`, and places more of one by its name. The editor picks them up
  into its parts list when it opens the board, like any board's custom parts.
- File → Export / Import Custom Parts (`src/features/project/custom-parts-library.ts`) moves custom
  ICs and modules between browsers as a parts library file (`src/project-file/parts-library.ts`).
  Importing adds what's new and changes nothing already there.

**A placed part's own pin names.** Any placed fixed-pin part (not only a custom one) can name its
pins: a JST connector whose pins carry +5V and GND, a header whose pins are RS and EN. The names
live on the placed part, `SavedAdvancedComponent.pinDescription` (`{"1": "+5V", "2": "GND"}`), and
`advancedDefinitionFor(part)` puts them on top of the definition's own labels, one per pin the
part has, so everything that goes through it — the drawing, `pin-positions.ts` and so the nets and
the MCP server — sees them. `catalogDefinitionFor(part)` gives the definition without them (what the
catalog calls the pins). `src/parts/pin-names.ts` merges the two, and its `keptPinNames()` is the
one rule for which names a part keeps, used by the file reader, the editor and the MCP server alike:
only for pins the part has (so a hostile pin number in a link can't make every drawing build a huge
list), each at most 24 characters, and only where it differs from the catalog's, so a name typed
back to the catalog's own stops being one. A blank name shows a pin the catalog names by its
number. Turning a pin block transposes it, which renumbers its pins row by row, so its names move
with them (`transposedPinNames()`, from `part-geometry.ts`'s `transposedPinNumber()`). Rails and
polarity go by what a part marks its pins as itself (`pinMarks()` in `rails.ts`: a battery's + and
−), never by a name the board gives a pin. Only the placed part is renamed, never the catalog entry or another copy. The editor edits them in the selection bar's
**Pin names** (or the context menu's Pin Names…), which opens
`src/ui/dialogs/PinNamesDialog.tsx`; `src/features/part-pin-names.ts` makes each save one undoable
`set` of `pin-names`. The MCP server writes them with `edit_project`'s `pinNames` on `update_part`.

**Datasheets.** `src/parts/datasheets.ts` says where a part's datasheet is: `datasheetFor(part)` takes a
placed or a planned part and answers with the first of these it has.

1. A link of its own, on a custom part (`datasheet` on the chip or in the `CustomPartSpec`).
2. The part number it's given (`datasheet-numbers.ts`): the value of a transistor, or the name of a custom
   part. A number matches with whatever its maker adds to it (a BC547B is a BC547), unless what follows
   makes it a different part (`not`, `only`: an LM317L isn't an LM317). A value that's a quantity is never
   read as a number (`takesPartNumber()`: a capacitor's "4n25" isn't the 4N25).
3. Its catalog entry's (`datasheet-links.ts`), by the part's id, or a chip's by its type's name, as a placed
   chip keeps no catalog id.
4. A labelled example or drawing from `datasheet-references.ts` for a generic catalog part.
   An `example` names the representative model. A `drawing` identifies a supplier's dimensional
   drawing for an example package. Where there is no suitable reference, the part definition
   uses `approximateFootprint` and the catalog name tells builders the dimensions are approximate.

Each `Datasheet` records the source (`from`), optionally the page with the pins (`page`, opened with
`#page=`) and the chip a module's PDF covers (`about`). The board, schematic, parts list and shared
view use the same labels and titles. External PDFs open directly in a new tab. Manufacturer files
stay on their hosts. MCP `get_part` reuses this lookup for catalog ids, a single id with a value,
or a project ref. It returns typed URLs when available and flags approximate footprints.
`list_parts` stays compact. `commonNumbers()` provides suggestions for parts sold under many numbers.

Only a custom part's own link is in the project file (optional, skipped by older readers). It comes from
files anyone can write, so it goes through `keptDatasheetLink()` wherever it's read: an `http(s)` address
with no sign-in in it, up to 500 characters. A project file carries all of the browser's custom chips, but
a catalog link is included only if a placed or planned chip already has that name and URL
(`projectIcEntries()` in `project-file.ts`). An edited link reaches the copies in
the open project (`src/features/edit-custom-part.ts`), which nothing else about an edit does. A published
build's links are pointed out to the moderator (`flags.ts`).

To add one: a line in `datasheet-links.ts` for a catalog part or in `datasheet-numbers.ts` for a part
number, once you've seen that the PDF covers that very part. `tests/datasheets.test.mjs` checks the matching;
`npm run check-datasheets` (`tools/check-datasheets.mjs`) lists links that have died. That one is run by
hand, never by the build, so a maker's site being down can't stop a deploy.

**Mounting hardware** uses the advanced part system with an empty `pinOffsets` list.
The mounting hole is the anchor and one of the covered holes in `shadedOffsets`. Supply an
explicit `iconOffset` and `bodyOutline`. The board, parts list and build guide include the
hardware. It has no electrical pins, schematic symbol, required connections or solder joints.
The M3 spacer variants share a footprint, with `spacerHeightMm` setting the 3D body height.

**Part geometry** is worked out in one place, `src/parts/part-geometry.ts`, in grid units:

- `advancedPartShape(def, placement)`: a fixed-pin part's pins, covered holes, outline, icon
  anchor and body box;
- `advancedPinOffsets(def, rows, cols)`: its pins before rotation (a header block's lattice);
- `icPins(placement)`: a chip's pins in DIP order, with the side of the chip each is on.

Every consumer uses it:

- the nets and the MCP server, through `src/project-file/pin-positions.ts`;
- the renderer and the editor's hit tests, through `src/board-render/artists/advanced-geometry.ts`, which converts to drawing pixels;
- `Ic`, for its pin positions;
- the 3D viewer, for chip pins and solder joints.

Change a footprint rule there and everything follows.

**Footprints are held to real parts.** `tests/footprints.test.mjs` compares every fixed-pin part, chip and
dev board with what it measures, in mm and in all four rotations: pins in order, the body's edges, which
way an opening faces. The numbers are in `tests/fixtures/footprints/`: `kicad.json` (pads and outlines from
KiCad's library), `chip-pins.json` (pin names from KiCad's symbols), and `references.mjs`, which says what
each part is compared with, how far its leads may be bent, and which parts can't be held to one source
(`REPRESENTATIVE`, with why). A part in none of its lists fails. `docs/component-footprints.md` gives the
sources for people.

**A footprint the catalog had wrong** is corrected without touching boards already laid out, which may be
built. The definition gets the right footprint, and `src/parts/footprint-corrections.ts` keeps what it was
(`was`), what was wrong (`problem`), where the right one is from (`source`), whether pins moved (`wrong`)
and whether + and − swapped (`polarity`):

- A part placed now is saved with `footprint: 2` (`newFootprint()` in `custom-parts.ts`); one without it is
  from before. `advancedDefinitionFor(part)` and `catalogDefinitionFor(part)` give each its own, so nothing
  else asks. For a part not placed yet (a plan, a tool's preview, the catalog) use
  `plannedDefinitionFor()` or `plannedCatalogDefinitionFor()`.
- The board check `footprint-outdated` flags pin and orientation errors and warns about clearance. The Nets panel's Update footprint
  (`src/features/footprint-fix.ts`, one undoable `batch`) and the MCP server's `update_footprint` both use
  `correctFootprint()` in `src/project-file/footprint-fix.ts`. Where pins move, each keeps its number, and
  the wires and female header on it go along, to the nearest place that joins and breaks nothing. Without
  one, with a note on a hole it leaves, or with pin names of its own on a part whose + and − swapped, it
  refuses and changes nothing.
- The old picture is kept as `was-<id>.svg`, drawn by `tools/part-art/` like the others.

> **Extend: correct a footprint.** Find the drawing first; never guess. Change the definition, its picture and
> its 3D model, add the entry with the old values and the source, give the part its real numbers in
> `references.mjs` (the test checks that the old footprint fails them) and add it to the tables in
> `docs/component-footprints.md`. A footprint can be corrected once this way: a second time needs a
> `footprint: 3`.

All placed parts implement `PlacedPart` (`src/interfaces/placed-part.interface.ts`): hit-testing,
pin and occupied positions, anchor dots, `layer`, `ref` and `serialize()` (its project-file
entry). Drawing isn't on it: the renderer draws every part from its `serialize()` entry
(section 10). Board-level code (drag, delete, undo, save, resize) only uses this interface and
narrows on `part.kind` only for kind-specific behaviour.

- **Refs** (R1, U2…): unique ignoring case. `placePart` gives a new part the lowest free one, from
  its definition's `refPrefix` (ICs are U), via `src/project-file/part-refs.ts`.
- **`PartState.parts`** stays grouped by kind (ICs → standard → advanced), so stacking and the
  per-kind arrays in the file stay stable. Add and remove parts through
  `src/features/placed-parts.ts`: `placePart`/`removePart` (and `placeItems` for a paste) record
  undo history, `addToBoard`/`takeOffBoard` don't.

**The catalog** (`src/ui/catalog/`) is the left panel's Parts section: a search box over a
category tree. It only decides where parts are *listed*.

- `catalog-categories.ts` declares the tree: one line per category, `parentId` for nesting, array
  order is display order. `CategoryId` is derived from it, so a bad id fails to compile.
- `catalog-items.ts` merges the three systems into `CatalogItem`s, whose `activate`/`isArmed`/
  `edit`/`remove` hide which system backs them. `catalogItems()` builds them again only when the
  core says what's listed changed: `notifyCatalogChanged()` in `src/features/catalog/catalog-events.ts`
  (custom parts added, edited, deleted or merged in; a part placed, for "Recently used…").
- `catalog-search.ts` ranks matches: exact > prefix > word prefix > substring > fuzzy.
- `ComponentsSection.tsx` renders it: `CatalogTree` (folds remembered in localStorage),
  `CatalogResults` while searching (arrow keys and Enter pick), `/` to search.

> **Extend: add a part.** Add a definition, with a `category` and optional search `keywords`, to
> the right system's definitions file, and draw its picture (section 10, Part artwork): a fixed-pin part's
> in `tools/part-art/`, a two-lead part's in `artists/lead-parts.ts`, then `npm run part-art`. A chip
> needs none. That's all: the catalog, the board, exports, thumbnails and the MCP server pick it
> up. A fixed-pin part or chip also needs its real measurements in `tests/fixtures/footprints/`, from a
> drawing, or the footprint test fails. Optional extras:
> - a 3D model: a builder in `src/viewer-3d/parts/`, wired in `build-catalog-parts.ts` (section 11, The
>   parts' models); a breakout module or a dev board needs only an entry in its file's
>   looks (`BREAKOUT_LOOKS` in `parts/breakout-module.ts`, `DEV_BOARD_LOOKS` in `parts/dev-board.ts`): what's
>   printed on its board and what stands on it. Its 2D picture is drawn from the same entry;
> - `leadLabels` / `pinLabels`, so the MCP server can name pins;
> - `front`, on a fixed-pin part with a side that has to face out of the board (a jack's or USB
>   socket's opening, a screw terminal's wire openings, a card slot, a shaft or a sensor lying along
>   the board), so the MCP server's `get_part` tells agents which way it faces at each rotation; a
>   screw terminal's leads are drawn going in there;
> - `symbol`, its schematic symbol in the circuit view (`src/parts/part-symbols.ts`; without one it's
>   a box with its name and pin names);
> - for another electrolytic can size, a line in `ELECTROLYTIC_CANS` (`component-definitions.ts`):
>   its diameter, height and lead pitch in mm size the 2D body (drawn its real width), the 3D can
>   and what `get_part` tells agents about the room it takes. LEDs and ceramic discs are drawn their
>   real width the same way (`realWidthBody()`, from the sizes the 3D view builds them at); the
>   axial parts (resistor, diode, inductor) grow a little with the span between their leads
>   (`standard-geometry.ts`).
>
> **Extend: add a category.** One line in `catalog-categories.ts`. Empty categories are hidden.
>
> **Extend: add a kind of part** (a fourth placement system). This is a big change:
> - a class implementing `PlacedPart`;
> - a `kind` in its union;
> - an array in the project file (section 8: new version + upgrade);
> - its geometry in `src/parts/part-geometry.ts`, used by `pin-positions.ts` so the nets see it;
> - an artist in `src/board-render/artists/` (section 10);
> - a catalog source in `src/ui/catalog/catalog-items.ts`;
> - support in the 3D viewer and the MCP server.

### Surface-mount parts

SMD chips (1206 resistors, capacitors and LEDs, SOD-123 diodes) go on the **copper side**, soldered
flat across the pads of two holes, with no leads through the board. They're two-lead parts (the
standard system), so values, colours, polarity, Turn round, the shorted and backwards checks,
symbols, To place and the autorouter all work for them unchanged, and the nets need nothing new: a
pad is a pin in its hole.

- `src/parts/smd-packages.ts` is the one place packages are: each one's real size in mm and how
  many holes apart its pads go (`span`, 1 for neighbouring holes), in a row or a column
  (`smdPadsFit()`). A package spanning more holes covers those between (`smdCoveredHoles()`).
- Each SMD part is its own definition, the SMD version of a through-hole one (`SMD_VERSIONS` in
  `component-definitions.ts`: `smd`, its package, and `throughHole`, the part it stands for), in
  the catalog's "SMD (solder side)" category, its body the package's real size. Nothing in the
  file format changes: the side and the spacing follow from the definition, as pin positions do,
  and a reader from before them sees a part it doesn't know (an error), never a through-hole one.
- **Faces.** `partPins()` gives an SMD part `side: "bottom"` and a real `body` box. A through-hole
  pin or lead is on both faces; a part's body on the component side is on the top; an SMD part's
  pads and body are on the copper side only. So `checkBoard()` lets an SMD pad share a hole with a
  lead or a wire's end (it's soldered onto that joint) and lie under a chip's middle. Two SMD parts
  sharing one pad get a note (`smd-pad-shared`). Sharing both pads is a `parts-overlap` error,
  even with the pads reversed. A body over a hole leaves room
  for nothing else there; bodies overlap only on the same face. An SMD part off its pads is an
  error: not its package's spacing apart (`smd-span`), off the board or on a breadboard
  (`smd-no-pads`). `layoutWires()` and the autorouter let top jumpers pass over SMD pads unless
  a through-hole pin or wire end is there too. An SMD part never plugs into a female header.
- **Drawing.** `artists/smd-chip.ts` draws it at its real size (a resistor's printed code,
  `getSmdResistorCode()`; an LED's lens and green cathode mark; a diode's band). `drawBoard` draws
  it with what's on the copper side (`onCopperSide()`): from the top faded with the solder side's
  jumpers unless selected; on the solder side at full strength, without printing (the mirror would
  turn it round), lying on the solder under its ends (`drawPadJoints()`, before it) so its band or
  cathode mark shows; in the circuit view, its symbol, faded the same way. The 3D board builds it
  under the board (`buildSmd()`, turned over about its pads' line), picked only from below; from
  above, one selected or about to be placed shows through the board (`board-marks.ts`) with its pads
  ringed (`marks3d()`), and a wire on top lies flat over its pads (`wire-stack.ts`).
- **Editing.** Its tool's second click snaps to the pad its span away toward the pointer; it's
  refused off the board and on a breadboard (`pinsRefusal(…, smd)`), dragged or pasted only on the
  board, has no Change Length, and is hit-tested last (`layer: "solder-side"`). On a breadboard,
  To place (and the MCP server's `add_part` by ref) puts its through-hole part in its place
  (`planForLayout()` in `part-plans.ts`), still the same part as its twin: where twins (or a
  symbol's plan) share their facts, a two-lead part keeps its own definition when theirs is the same
  part in another package (`factsFor()` in `src/features/part-facts.ts`, and the reader's
  `matchBoardParts()`, by `samePartAnyPackage()`), so each layout mounts it its own way. The other way
  round, a placed part gives its symbol and its requirement its value but never its package
  (`planInPackage()`): a resistor standing in on the breadboard doesn't turn the schematic's
  surface-mount one, or the one still to place on the board, into a through-hole one. An imported
  netlist's part is matched to one on the board by `sameSortOfPart()`, whatever its package.
- **Building.** It goes on at its own stage, `smd`, from the copper side, after the wire links and
  before the solder bridges and wiring: every lead through the board is in and trimmed by then, so
  it can sit on a joint it shares. A link sharing its hole doesn't wait for it.

## 6. Board types

A board is a **perfboard** (a separate pad per hole) or a **stripboard** (copper strips along every
row or column, cut at chosen holes). A project's breadboard is a third type, only ever a layout's own
board (The breadboard, under Requirements above).

- `BoardState.setup` holds the type and strip direction. Change it through `setBoardSetup()`
  (`src/features/board-type.ts`); the Board section's switches (`src/ui/sidebar/BoardSection.tsx`)
  call its `switchBoard()`, one undoable step. The Cut tool shows only on a stripboard.
- Strip cuts live on the dots (`IDot.cut`). So they survive a resize, and stay (hidden) while the
  board is a perfboard.
- How each type is drawn is its *look* in `src/board-render/board-looks/` (section 10).
- Strip and cut sizes are in `src/project-file/stripboard-geometry.ts`, shared with the 3D viewer.

### Board appearance

The optional `board.appearance` on a soldered board describes its surfaces. The project keeps the
actual settings so changing the preset list never restyles a saved board. Like `holeNames`, these
settings leave the file version unchanged. Missing settings use Green FR-4 for perfboard
and Phenolic for stripboard. The reader and
remembered new-board settings use `readAppearance()` in `src/project-file/board-appearance.ts`.
Add a stock finish combination to `BOARD_PRESETS` there. The selector and its samples follow it.

`BoardAppearanceButton` in the sidebar and setup cards edits a draft. Apply sends one change to the
parent. `BoardState.setup.appearances` remembers each board type's choice during a session, and
`savedBoard()` writes only the active one. Changes use the existing board undo step.

`src/board-render/board-surface.ts` defines dimensions in mm, print positions, marker pads and
metal colors for both `board-looks/surface-look.ts` and `src/viewer-3d/board-stock.ts`. Flat artwork
reserves space around pads for editing. The 3D model instances a perforated cell inside the frame
of perfboards with margins. Unframed crops and stripboards use disc holes. Corner drills are
confined to the border. `autoMargins` distinguishes new saves from older presets whose
mounting and edge options were inactive on grids without sufficient margins. Appearance never changes the hole grid, nets, routing or checks.

`src/project-file/mounting-holes.ts` defines the corner drills. A spacer with `cornerMount: true`
uses its integer `at` to identify a corner. The renderer and body checks resolve that corner to the
drill centre. It has no pins or covered grid holes. The editor keeps these anchors out of the dot
grid. Resizing repositions a fitted spacer with its corner. A one-hole axis uses indices
0 and 1 to identify its two ends. A spacer placed on an ordinary pad retains its original footprint.

### Hole names

A hole's name is what's printed round a real board's edge: rows lettered from A at the top, columns
numbered from 1 at the left, so the top-left hole is "A1". Not every board is printed that way:
some are lettered along the top, and a piece cut from a bigger board keeps the bigger board's
printing (starting at K or 23, or counting up from the bottom). So a board may name its holes its
own way, as the board in hand does (the board entry's `holeNames`, version 15).

- `src/project-file/hole-names.ts` (pure) is the one place a hole gets its name:
  `holeName(board, at)`, `columnLabel()`/`rowLabel()` for the edge's labels, from the board's size
  and its `holeNames`: which lines are lettered, which edge each count starts from and the first
  label there. `keptHoleNames()` is the one rule for what a file keeps (only what differs from the
  usual names), used by the reader, the editor and the MCP server alike.
- Everything that names a hole goes through it: the labels round the board (2D,
  `layers/hole-labels.ts`, and 3D, `board-marks.ts`), the build guide's steps, the component list's
  holes (`PartListRow.position`), the board's checks for people (`placeName()`), the selected pad.
  Never name a hole anywhere else. The MCP server's agents count `[col, row]` from 0, and on a
  breadboard go by the names printed on it (`breadboardHoleName()`, read by `breadboardPlaceNamed()`).
- In the editor `BoardState.holeNames` holds them, set by the Board section's Hole names
  (`src/ui/dialogs/HoleNamesDialog.tsx`) through `setHoleNames()` (`src/features/hole-names.ts`,
  one undoable `set` of `hole-names`); `openHoleName(at)` names a hole of the open board.

### Parts off the board

Pots, jacks, switches and panel LEDs are often mounted on the case and wired to the board. A board
may keep space round it for them: `offBoardSpace` on its file entry (version 13), that many holes'
worth on every side, on the board's own grid. Places there are `[col, row]` positions just outside
the board (`-space` to `cols + space - 1`). The rules, all in `src/project-file/off-board.ts`:

- Off the board there are no holes and no copper. Parts and jumper wires may go there; notes, cuts
  and solder paths stay on the board. Nothing in `nets.ts` changes: what's in one place is joined,
  strips and solder paths only exist on the board, so a wire end there joins only the pin it's on.
- A part goes all on the board or all off it (`straddlesEdge()`): placing, dragging, turning,
  Change Length and pasting refuse a place across the edge (`src/features/off-board.ts`; the
  placement tools draw the refusal with `drawRefusal()`), and the MCP server refuses or reports it.
- `resizedPlaces()` says where everything goes when the board's size or space changes: what's on
  the board stays, what's off it keeps its distance from the edges it's past (a part moves as one;
  a wire's point with the pin it's on). The editor's `resizeBoard()` and the MCP's `set_board`
  both use it.
- `hasOffBoardItems()` raises a file to version 13 (older readers would drop those entries); an
  empty space alone doesn't.

In the editor, `BoardState.offBoardSpace` holds it, changed only like a resize (the Board section's
Off-board parts and the holes box beside it call `setOffBoardSpace()`, which clears undo). `createDotGrid()`
adds a dot for every place in the space with `IDot.offBoard`, so hover, placing, dragging and the
Wire tool work there as on the board; the tools that need copper check the flag. The canvas margin
takes the whole space (`fitMarginToParts()`), and `BoardView.offBoardSpace` draws its mat, points
and caption (`layers/off-board.ts`, editor only). Pictures grow by what's placed there
(`boardOverhang()`), labels of parts off the board may go anywhere in the picture, solder joints
are only ever in the board's holes (`solderJoints()`, and the 3D board's), the build guide puts
those parts and their wires in a last stage of their own (`offboard`), and the component list says
"Off the board" for them.

**Leads and connectors** (`src/project-file/wire-fittings.ts`). A wire running off the board
(`isLead()`) is a lead: it hangs in the air over the board, so it crosses nothing
(`layoutProjectWires()` gives it no legs, and counts only its ends soldered into a hole) and the 2D
board draws it over the parts (`drawLeads()` in `layers/wires.ts`). Where a lead ends on a
connector's pin it's fastened to the connector, as a real lead is, not soldered: each connector's
definition says how (`connector`: `"screw"` a screw terminal's clamp, its openings along its
definition's `front`; `"socket"` a plug into a female header; `"pin"` a plug onto header pins; `"jst"` a JST
housing). `wireFittings()` works out each lead's fittings from the file alone: no format change, and
the nets are the same. The 2D board draws a screw terminal's lead into its opening from straight in
front of it (`leadLine()`, `fittingPoint()`), and a plug's housing on the pin with the wire coming
out of its top. The 3D board lays each lead after the wires lying on the board, clearing them, in
the air along its route from the height one end needs to the other's (`fittedEnds()`, `endRest()`
and `leadHeights()` in `wire-stack.ts`): out of a plug's top it rises and bends over
(`outOfPlug()`), into a screw terminal it runs straight in at the opening's height
(`inAtOpening()`), and to a soldered end it comes in low for its last few millimetres, so it passes
under a part standing over its pins (an LED, a pot) rather than through it. Its corners are rounded
wider than a wire's on the board. `buildWire()` builds the plug or the bare end in the clamp, soldering neither;
`solderedHoles()` keeps fastened ends out of the joints and the build guide's rings, and the build
guide says how each is fastened (`fittingText()`). The MCP server's `render_board` lists it, and
`validate_project` warns about two plugs on one pin, and about a plug in a female header's socket a
part is plugged into (section 9).

> **Extend: a new connector.** Give its definition a `connector` kind. A new kind needs its look in
> `drawLeads()` and in `wire-stack.ts`'s `fittedEnd()`/`buildWire()`, and its words in `fittingText()`.

> **Extend: add a board type.**
> 1. A `BoardType` and its `Saved…` board in `src/project-file/project-file.ts`, with reader support.
> 2. A look in `src/board-render/board-looks/`, registered in `board-looks/index.ts`.
> 3. How it connects holes in `src/project-file/nets.ts`.
> 4. Its option in `board-type.ts`, and in the 3D viewer's `build-board.ts`.

## 7. Undo and redo

Every undoable mutation calls `HistoryState.record(change)` with an `IChange`
(`src/interfaces/change.interface.ts`):

- `add`/`remove` of a line, or `replace` (placing one wire also changed others, as one step:
  `placeWire` (through `routeWire`, which reshaping a wire uses too) splits any wire passing over
  its end holes so the new wire joins it (the holes it only passes or bends over it joins to
  nothing, other wires' ends included: a jumper connects at its ends alone), and where it starts
  or ends at a wire's free end (same kind,
  and for jumpers the same colour and width, nothing else in the hole: no pin, no strip, no other
  wire) carries that wire on as one wire bending there: `wire-merge.ts`. A solder path joins every
  hole it covers already, so it's never split. Corners that don't turn the wire are dropped
  (`lineThrough()` in `line-path.ts`));
- `add`/`remove`/`move` of a part;
- `move` of a wire, its points before and after (a wire moved with other selected things);
- `set` of a strip cut, of the board setup, of the board's hole names, of the circuit
  requirements, of the description or of a fixed-pin part's own pin names;
- `batch` of several, replayed in order and taken back in reverse: placing a part that joins the
  requirements, and moving, deleting or pasting several things at once.

`undo()`/`redo()` in `src/features/project/undo-redo.ts` replay them through `applyChange()` and
redraw. History is cleared whenever the board is replaced (load, reset, resize) via
`resetForNewBoard()`.

> **Extend: a new undoable change.** Add its variant to `IChange`, handle it both ways in
> `applyChange()`, and call `HistoryState.record` where the change happens.

## 8. Project file and persistence

**The format** lives in `src/project-file/`, pure code shared by the editor, the 3D viewer and the
MCP server.

- `project-file.ts` defines version 21 (half-grid jumper bends, version 20 microcontroller sketches, version 19 multiple soldered boards, above, version 18 a corrected footprint, `footprint`: section 6, Part geometry;
  version 17 several breadboards; version 16 added the
  breadboard, version 15 the schematic, both under Requirements above, and the board's own hole
  names, `holeNames`: section 6;
  version 14 added what to place for a required part, and a required net's
  name: Requirements above; version 13 added parts and wires off the board, in the space the board's
  `offBoardSpace` keeps round it: section 6; version 12 the board's own build order, `build`,
  version 11 a fixed-pin part's own pin names and version 10 an optional `description`), with its shared types
  in `requirements.ts`. It holds grid
  `[col, row]` positions, the board type with a stripboard's strips and cuts, only holes with notes,
  wires with the corners they bend at (`via`) and what they are (`kind`: absent for a jumper,
  whose corners are bends and never joints, `"solder"` for a solder path), per-kind part arrays
  with refs (a custom module with its whole spec, a fixed-pin part's own pin names), and the
  user's custom ICs. It's written to be read by people and programs: facts only, nothing derivable
  (no nets, strip segments or resolved pin positions).
- A file says the oldest version that holds it (`fileVersionFor()`): 18 with a part whose
  corrected footprint has its pins in other holes than before, else 17 with several breadboards, else
  13 with a part or wire off the board, else 9 with a wire on the solder side, else 8 with requirements, else 6 with a custom module, else 5 with a solder path, else 4 if
  a wire bends, else 3. So a board without them still opens in editors and MCP servers from before.
  The description doesn't raise it (nor do part identities, a part's own pin names, the build
  order, version 14's parts to place and nets' names, version 15's hole names or schematic or version 16's one
  breadboard): older readers skip
  the field, and the board is the same without it, its pins going by the part's own names, its build
  by the automatic order and its holes by the usual names. Nor does an empty off-board space. The hosted Worker stores projects as its reader reads them, so the editor, the MCP server
  and the Worker are released together for these (and for versions 13, 17 and 18, which older readers refuse).
- `description.ts` owns the description: what the board is and how it works, in its maker's words,
  in a small part of Markdown. Its `descriptionHtml()` is the one place that text becomes HTML, for
  the editor's dialog (`src/ui/dialogs/DescriptionDialog.tsx`), the project PDF and the shared
  board's page. Share links mean the text can be from anyone, so it escapes everything, makes no
  images (they'd tell other sites who's reading) and only http(s) links. Given a `FindMention`
  (`part-mentions.ts`, from the project file), it marks the board's part names in the text as `part-ref`
  buttons: a ref exactly as written on the board, or a pin (`U1.8`, `D1.K`). The editor's dialog
  selects the part (`selectPartByRef()`) and the shared board's page lights it up; the PDF passes
  none, so it's plain text there. The editor holds it in
  `DescriptionState`, and `setDescription()` (`src/features/project-description.ts`) makes each
  change one undoable `set`. The dialog keeps what was typed however it's closed. The header's
  Description button is always there: Add description without one, Description in copper with one.
- `wire-path.ts` gives a wire's points (`from`, each corner, `to`), the straight legs between
  them and the holes each leg runs over (`holesAlong()`), for everything that walks a wire, and
  every hole a solder path covers (`solderPathHoles()`).
- `read-project-file.ts` reads any version into that shape (v5: no custom modules; v4: no solder paths; v3: no bends; v2: no board type or refs; no
  `version` field means v1, with pixel coordinates, every hole, the whole IC catalog). It throws
  `ProjectFileError` for non-projects before the board is touched. Bad entries are skipped and
  counted (a wire bending at a hole off the board too), and parts without a usable ref get
  numbered.
- `save-project.ts`'s `getSaveJson()` snapshots the editor into the current version (each part's
  `serialize()`). `load-project.ts`'s `loadProject(raw)` reads a file and rebuilds the board,
  pinning wires and parts to shared dot objects.

**Projects in the browser:**

- `project-store.ts` is the `localStorage` layout: keys per project, its file, `{name, updatedAt}`
  and the snapshot links made for it, so tabs on different projects never write the same key.
- `current-project.ts` tracks the open one (`ProjectState.current`), opens, creates, imports and
  deletes projects, and autosaves shortly after any redraw that changed the board, and when the
  tab is hidden.
- The UI is the File menu (`src/ui/header/AppHeader.tsx`), the header's project name and the
  Projects dialog (`src/ui/dialogs/ProjectsDialog.tsx`, a `ProjectCard` per project, with a
  thumbnail from `project-thumbnail.ts`, section 10). A project file dropped anywhere on the page
  imports too (`src/ui/layout/ProjectFileDrop.tsx`), or into the 3D view when it's the one showing.
- A new project starts on the board its card sets up (`NewProjectCard`: name, then
  `src/ui/components/BoardSetupFields.tsx` for type, strips and size, beside a thumbnail of the
  empty board). `src/features/project/new-board.ts` holds that `NewBoard`: it starts as the one
  picked last time (localStorage `new_project_board`, kept by `newProject(name, board)`), else the
  open board's. Started without one (the first visit, deleting the last project), a project is on
  a board like the open one. The empty board's start card (`EmptyBoardHint.tsx`) shows the open
  board and changes it with the same fields, through `changeOpenBoard()`, then offers three ways
  to start: from scratch (puts the card away), the 555 blinker example, or Design it with AI (the
  `mcp-server/` page, in a new tab).
- Direct visits by guests show `SignInDialog.tsx` at most twice, 30 days apart
  (localStorage `sign_in_welcome`). Watch demo opens `DemoVideoDialog.tsx`. Without accounts
  the first visit opens it directly (`demo_video_seen`). Shared links skip both. The video is
  the narrated complete tour the landing page and `watch/` play (`assets/video/perfboard-designer-demo.*`,
  made by `node demo/make.cjs web --series 00`), waiting to be played, with a link to the transcript. Help › Demo Video opens it again.
- Six minutes into a visit (the first one too), the editor invites the visitor to the Discord server,
  once (`src/ui/dialogs/DiscordInviteDialog.tsx`, localStorage `discord_invite_seen`):
  `offerDiscordInvite()`, called by `App`, waits that long after the editor opens and then for no
  other dialog or question to be open, so it never covers the demo video or something opened on purpose. Help › Join the Discord
  is always there. The invite link is `DISCORD_INVITE_URL` there; the site's pages link the same
  invite in their header and footer, so a new invite means changing them all.

**Share links** carry a whole project in the editor URL's fragment: `#name=…&z=…`, or
`json=`/`src=` for links written by people and programs. A **snapshot link**, `#name=…&p=<id>`,
names a copy stored on Perfboard Designer's project storage instead.

- The format is `src/project-file/share-link.ts`, documented for outside writers in
  `docs/share-links.md`. Keep the two in step.
- `src/ui/dialogs/ShareDialog.tsx` offers Live link, Snapshot link and Self-contained.
  Only the last can be created as a guest. All three can open the view page or the editor.
  The snapshot links made for a project stay listed there
  (`src/features/project/short-links.ts`, `project-links:<id>` in `project-store.ts`): kept beside
  the project rather than in its file, as a share link shouldn't pass them on. Each holds a
  fingerprint of the board it copied (the file without `customIcs`, which is this browser's catalog),
  as a stored copy never changes, so the dialog can say when the board has moved on from it.
- `src/view-page/view-page.ts` is that page: the same fragment on `/view/`, read by the same
  `share-link.ts` and `readProjectFile`, drawn by `renderBoardSvg`: the board's figures, its
  description, its parts with their catalog icons (`partIcons()`, as the Nets panel and the PDF
  show them) and its nets with their pins and rails, plus the editor's project PDF (Download PDF,
  `exportProjectPdf()`), the 3D view and Build it step by step (`build-guide.ts`: the board's build
  guide in place of its other sections, the picture drawn at the step showing through
  `BoardPicture.showBuild()`, turning over for copper-side steps). It stores nothing but those
  ticks (localStorage `view-build:<a fingerprint of the board>`, the 30 boards built last, so a phone
  at the bench carries on after a reload) and leaves the link in the address bar.
  It takes no editor state (`.eslintrc.cjs` allows it five leaf modules: `embedded-icons.ts`,
  `hosted-project.ts`, `project-storage.ts`, `project-document.ts` and `print-style.ts`), and the 3D
  viewer loads when it's asked for. What a link says goes in as text; the picture is an `<img>`, in
  which an SVG can't run anything, and the description comes from `descriptionHtml()`.
  `board-picture.ts`'s `BoardPicture` shows the board as it looks, in the circuit view, from the
  solder side or, for a project that has one, as its schematic (`view-switch.ts`, a `PictureView`
  each, `BoardPicture.views` the ones this board has) and lights
  up whatever the page names (a part or pin in the text or the parts list, a net or a pin in the
  nets) by drawing the board again with `view.selected` and a `view.highlight` (drawn from below too,
  mirrored, on the solder side) and changing every `<img>` it feeds once the new picture is decoded,
  so no renderer code knows about it. Its drawings are kept for the next time, the least recently
  shown going past a couple of dozen. `board-zoom.ts` shows it up close in a full-screen `<dialog>`:
  zoomed by sizing the `<img>` (so the SVG stays sharp, up to about 48 million device pixels) and
  moved by scrolling, with drag, wheel and pinch. On a wide screen the picture stays in sight beside
  the rest; on a narrow one a click brings it back.
- `src/features/project/open-shared-link.ts` opens an incoming link as a new stored project (at
  startup, after the last project is reopened, and on `hashchange`), then clears the fragment.
- `project-storage.ts` talks to the project storage (`STORED_PROJECTS_URL`,
  `https://projects.perfboarddesigner.com`): `storeSnapshot()` in `account-api.ts` for signed-in writes, `fetchStoredProject()`
  for `p=` links, fetched without asking since it's the site's own. The storage is the MCP server's
  Worker (section 12), but the editor knows only its HTTP API, documented in `docs/share-links.md`,
  and imports nothing from `mcp/`. `PERFBOARD_PROJECTS_URL`, set when the editor is built or run,
  points it at another copy (`vite.config.ts` passes it in as `__PERFBOARD_PROJECTS_URL__`), e.g.
  a local Worker: `PERFBOARD_PROJECTS_URL=http://localhost:8787 npm run start`. `off` builds an
  editor without snapshot links: the dialog hides them, and a `p=` link says to ask for the full one.

> **Rule: the project works without snapshot links, accounts and the Worker.** They're extras: the
> editor contacts the storage only when a user makes or opens a snapshot link, or has signed in on
> that browser, and the full link is always offered beside a short or live one. The MCP server's
> stdio copy likewise only points at the Worker for `image` and `store`, each of which can be
> turned off (section 12). Don't build a feature that needs them.

**Accounts** (optional; `docs/accounts.md` has the setup steps and the HTTP API). Signed in with
Google, the projects a user keeps in their account are saved on the project storage too, and can
be shared by a live link:
- `src/features/account/account-api.ts` is the account HTTP API, called with the session cookie
  (`credentials: "include"`). Accounts are offered when the editor has a Google client id
  (`__PERFBOARD_GOOGLE_CLIENT_ID__`: the public one in a build, none on the dev server, or
  `PERFBOARD_GOOGLE_CLIENT_ID`; `off` for none) and snapshot links aren't `off`.
- `account.ts`: `startAccount()` (from `startEditor`, before the projects, so a first one made then is linked) carries on as whoever
  signed in on this browser last (localStorage `account_user`) and checks with the server. Nobody
  else's visit contacts it. Also here: `signInWithGoogle(credential, source)`, `signOut()`,
  `deleteAccount()` and `shareProject()`. `AccountState` (`src/state/`) holds who's signed in and
  how the sync stands.
- `account-sync.ts` keeps them in step. The browser's storage stays the working copy, so nothing
  waits on the network. `project-store.ts` keeps a sync record per linked project
  (`project-sync:<id>`: the account, the revision it last had from there, whether it has changed
  since) and a note for each deletion the account hasn't heard of yet (`project-deleted:<id>`).
  Every write marks the record changed and tells the sync (`onStoredProjectsChanged`), which sends
  it a few seconds later. A full sync (at startup, after signing in, when the tab is back in view)
  also fetches what other devices saved, using `reloadOpenProject()` when that's the open project.
  A project changed on both sides keeps both versions. One tab syncs at a time (Web Locks). The
  account holds at most 150 projects (`MAX_ACCOUNT_PROJECTS`; `GET /account/projects` says how
  many, kept as `AccountState.projectLimit`), refusing only new ones. A project it won't take (a
  `413`, `refuse()`) never holds up the others: one it doesn't hold is unlinked, so it stays in the
  browser only and the user is told; changes to one it holds wait, and `AccountState.problem` says
  so. `accountRoom()`/`accountFull()` say how full it is, for the Projects and Account dialogs, Keep
  in account and `shareProject()`. Making a project is never refused: guests make any number.
- The UI: the header's `AccountButton.tsx` and `AccountDialog.tsx`. Google’s button in the welcome, account and Share dialogs is
  drawn by `src/ui/lib/google-sign-in.ts` (its script loads only then). Also the Share dialog's
  live link (`LiveLink`), the project cards' "in account" mark and Keep in account, and, for the
  maintainers (`ADMIN_EMAILS`), `UsersDialog.tsx`: an Overview (`SiteStats.tsx`: totals, sign-ups
  per week, users and projects day by day, snapshot links per week, from `/admin/stats`, which
  `UserIndex` keeps a row of totals per day for), the users list, bans and CSV, and Subscribers.
- **Emails**: whether someone agreed to be emailed news (features, tips, articles) and deals on
  parts. One box, never ticked for them, its wording in `email-consent.ts` (`EMAIL_CONSENT`, with a
  `version` the account keeps as proof of what they saw: change the two together, and the privacy
  policy). The Account dialog shows it (`EmailChoice`), and `account.ts` asks once after signing
  in, or at startup for an account never asked. Either answer is kept. On the Worker,
  `email-consent.ts` keeps the record (in the `AccountHolder`, with a log of changes, copied to
  the `UserIndex`), signs each account's unsubscribe link and serves `/unsubscribe`, which can stop
  the deals alone. The maintainers' Subscribers view (`/admin/subscribers`) lists who agreed, as a
  CSV with each one's unsubscribe link, for an email service to send to.
- A live link is a `live=<key>` share link (`share-link.ts`, documented in
  `docs/share-links.md`). The editor and the `view/` page fetch it from the storage's
  `/live/<key>.json` without asking, as they do `p=` links (`fetchLiveProject()`), and the MCP
  server's `read_share_link` reads it too (`ProjectStorage.loadLive`). On the Worker a
  `LiveLinkHolder` per key says which account it belongs to, so the link names no account.
- The server side is in `mcp/src/accounts/` (section 12).

**Build posts** (optional; `docs/build-posts.md` has the setup, moderating, the rules, the HTTP API and the
costs). Someone signed in can publish what they built: a page with photos, its story and a copy of the board,
on the builds site, which readers react to and comment on, and search engines find. In the code it's a *build post*, so it
isn't taken for the build guide; on screen it's a *community build*, or just a build.
- `src/project-file/build-post.ts` is what the editor and the Worker agree on, pure: the limits, what a post
  needs (`postProblem()`), how big its board may be (`boardProblem()`), its tags and address, the words suggested from a project,
  `publicBoard()` (the board as it's published) and the shapes the two send each other. `build-post-moderation.ts` is the same for looking after posts.
- `src/features/build-posts/build-posts.ts` holds the draft that the Publish dialog edits
  (`BuildPostState.draft`). Its words are kept beside the project (`project-post:<id>`, with the post's id
  and a fingerprint of the board it has, to say when the project has moved on) and never in the project's
  file: a shared copy of a board isn't its author's post. `photos.ts` draws each photo again, smaller, which
  leaves its metadata behind, and `link-picture.ts` draws the 1200 × 630 picture for links.
- Its first picture is the board in 3D, by `src/viewer-3d/turntable.ts`: a board on a stage of its own, also
  the `embed/` page's, and posed by hand in the dialog (`BoardPoser.tsx`). `makerMark()`
  (`src/board-render/maker-mark.ts`) draws an author's mark from their name, on the site and in the preview.
- The UI is `src/ui/posts/`. The full-screen publishing editor shows a private preview of the article or
  gallery card using `src/build-page/`, shared with the public site. `draft-store.ts` keeps drafts and
  compressed photos in IndexedDB, keyed by project for new posts and by post for updates.
  `PublishDialog.tsx` is opened from the Share dialog, the File menu, a finished build guide,
  a project's card and the builds site's links (`open-from-address.ts`: `#publish`, `#my-builds`).
- Readers react and comment with an account, signing in on the main site's `sign-in/` page, which the builds site opens
  in a small window (`src/sign-in-page/`).
- Comments are written on the site, not in the editor, by anyone signed in: `build-post.ts` has their limits and
  `commentProblem()`. The editor only counts the new ones with the new reactions (`newsCount()`), on the account
  button and in My Builds. Moderators look after them on `moderate/` (`Comments.tsx`).
- `BUILDS_SITE` (`src/features/project/hosted-project.ts`) is where the site is: the public one, or
  `PERFBOARD_BUILDS_URL` when the editor is built or run (`off` for an editor that publishes nothing). A
  `src=` link to a board there (`isPublishedBoard()`) opens without asking, as it's the site's own.
- The server side, the site included, is in `mcp/src/build-posts/` (section 12).

> **Extend: change the format.** Bump `PROJECT_FILE_VERSION`, document the new fields in
> `project-file.ts`, and add an upgrade path in the reader. **Old files must keep opening.**
> The two `examples/*-555-blinker.json` files (v9
> and v3) are the MCP server's examples, the editor's "Open an example" and the learn/ articles'
> worked examples, laid out, wired, soldered and tested as those articles say: keep them free of
> mistakes and tidy, and change the articles with them. The articles open them by `z=` share
> links, copies of the files: `npm run learn-links` (`tools/learn-share-links.mjs`) rewrites
> those links from the files, and `npm run build` stops while one is stale.

## 9. Connectivity: nets and wire crossings

**Nets** (`src/project-file/nets.ts`): `computeNets(project)` works out which pins the board
connects, from a project file and nothing else. So the editor and any program reading the file
always agree.

- A jumper wire joins only its two end holes, never a hole it passes or bends over, and
  everything in one hole is joined.
- A solder path joins every hole it covers (`solderPathHoles()`: ends, corners and the holes its
  legs run over), and any solder path it touches, even between holes.
- On a stripboard, a cut hole has no copper, so a solder path over one joins nothing there.
- On a stripboard, a strip joins its holes up to the next cut, and a cut hole joins nothing.
- Nets are derived and never saved.
- The editor shows them live in the Nets panel (`src/ui/nets/NetsPanel.tsx`), kept by
  `src/features/board-nets.ts`. Clicking a net lights it up on the board (`NetHighlightState`,
  drawn by the renderer), and the light follows the net as the board changes.
- Each pin shows its part's catalog icon. The panel's Short / Detailed switch (UI-only, kept in
  localStorage as `nets_view`) shows pins as chips ("D1.K") or a line each: ref, part name and
  value, and what the pin is ("cathode (K)", "pin 8 · VCC"). `src/ui/nets/part-info.ts` works
  that out from `partList()` and each part's icon (`partIcons()` in `src/board-render/part-icons.ts`,
  shared with the PDF and the shared board's page); `PinList.tsx` draws both views, for the
  nets and for Required connections. A rail's net has a ground or supply icon.

**Supply rails, shorts and polarity** (`src/project-file/rails.ts`,
`src/project-file/shorted-parts.ts`, `src/project-file/polarity.ts`): which nets are supply rails,
what's shorted and which way round polarized parts sit on them, from a project file and its nets
alone, like the nets.

- A net is a rail when its pins are named after one (the names nets take their names from,
  `isPowerName()` in `nets.ts`: a chip's VCC or GND, a module's 5V or 3V3), when it holds a power
  source's terminal (a definition with `powerSource`, the battery holders: + is the positive
  supply, − ground), or when one of its holes has a rail's name as its note ("+9V", "GND").
- `supplyRails()` gives each rail's side: positive, ground or negative, and the voltage its name
  states, if any. VSS, VEE and an op amp's V- are ground, unless the board's ground is another net,
  when they're the negative supply.
- `shortedRails()` lists nets joining rails that can't be one: a positive supply with ground or a
  negative one, ground with a negative supply, two different stated voltages (5V and 3V3), or a
  battery's two terminals. Names for one rail together (VCC and 5V, GND and AGND, GND and V-)
  aren't a short.
- `shortedParts()` lists two-lead parts shorted out: both leads on one net, so the part does
  nothing. A wire does it (often one ending a hole off) or, on a stripboard, a strip (`byStrip`:
  the strips join the leads with no wire at all, the part laid along one). Chips' and modules' pins
  share nets on purpose, so only two-lead parts are judged, and not those on a net joining rails:
  the short puts them there, and it's the one thing to fix.
- `polarityWarnings()` names polarized parts the rails show to be the wrong way round. An LED, an
  electrolytic capacitor or a part with + and − pins (a buzzer) is backwards when both its ends are
  on rails the wrong way round, when its cathode or − is on a positive supply no other rail is
  known to be above, or when its anode or + is on ground with no negative supply. A plain diode is
  reported only when it conducts straight across the supply: a cathode on VCC is a flyback or
  clamp diode doing its job. A part between two signals is never judged.
- All three are board checks (below). The parts that look backwards have a fold of their own in
  the Nets panel (`src/ui/nets/PolarityWarnings.tsx`): a click selects the part (on a phone,
  putting the sheet away); a two-lead part turns round from there, or with the selection's Turn
  round (`src/features/part-polarity.ts`: its leads swap holes, one undoable `move`).

**Board checks** (`src/project-file/board-checks.ts`): every check of a board, in one place.
`checkBoard(project, nets)` lists what's wrong with the board or worth a look, from a project file
and its nets alone, like the nets. The editor's Nets panel, the project PDF's Checks and the MCP
server's `validate_project` all show what it finds, each problem at the one level it has here, so
they never disagree.

- **Errors** make the board wrong, as drawn it can't be built: two parts' pins in one hole (but for
  a part plugged into female headers, or a surface-mount part's pad on the copper side, section 5),
  a pin off the board, a part across its edge or unknown, a two-lead part with both leads in one
  hole, a surface-mount part off its pads, two SMD parts sharing both pads, a wire of no length, a part
  on a footprint the catalog had wrong (section 6).
- **Warnings** are likely mistakes: two parts' thin leads in one hole (they fit, but are hard to
  solder well), overlapping bodies, duplicate wires, a wire end in an empty hole (on a perfboard)
  or a cut one, a pin in a cut hole, two plugs on one pin, a part shorted out, supply rails shorted,
  a part in backwards, IC pins and two-lead parts' leads connected to nothing, wires connecting no
  pins.
- **Notes** are worth a look but often meant: a wire passing or bending over a pin or a wire's end
  it doesn't join (on a breadboard, whose jumpers arch, only one bending there), a strip joining a chip's own pins, wires crossing, two surface-mount parts'
  pads on one pad.
- On perfboard and stripboard, a top jumper under a DIP chip or socket raises a warning.
  Other parts may stand above wiring on headers or long leads.
- Only the words differ. `problem-text.ts` words each problem for people (hole names, "the wire
  from A3 to C3"); the MCP server's `mcp/src/problem-messages.ts` words it for agents ([col, row],
  `wires[i]`, what to change in the file). `problemPlaces()` gives the holes and wires to light up.
- The editor keeps the problems with the nets (`board-nets.ts`) and shows them in the Nets panel
  (`src/ui/nets/BoardProblems.tsx`): the problems open at the top, errors red and warnings amber,
  and the notes folded below as Worth a look. A click lights one up on the board as a net is
  (`toggleProblemHighlight()`; `NetHighlightState.problem` finds it again after a change). Parts in
  backwards, and pins and wires connected to nothing, show in the folds they had before.
- The MCP server checks only what needs the file as written on top (entries the reader left out,
  version fields, refs it renamed) and the agent's `expectNets`.
- `demo/fixtures/board-checks-perfboard.json` and `demo/fixtures/board-checks-stripboard.json` show every
  check: one deliberate mistake of each kind, errors, warnings and notes, each labelled by a note on
  the hole beside it and listed in the board's description; the stripboard one has the mistakes only
  a stripboard can make (a part shorted by a strip, pins and wire ends in cut holes, a strip joining
  a chip's pins). A few errors only a file written by hand can hold (an unknown part, a pin off the
  board, a part across its edge, a wire of no length), as the editor and the MCP server won't make
  them. Open one by link (docs/testing-with-agents.md) or drop it on the editor; when a check is
  added or changed, change these boards with it.

> **Extend: add a board check.** A kind with its level in `BoardProblem` and a check in
> `board-checks.ts` (and its places in `problemPlaces()`), then its words for people in
> `problem-text.ts` and for agents in `mcp/src/problem-messages.ts`; the compiler finds a kind left
> unworded. Describe it in `validate_project`'s description and the MCP guide.

**Wire crossings** (`src/project-file/wire-crossings.ts`): jumper wires are insulated. Where one
runs across another wire, or over a hole holding a pin, a lead or another wire's end, it goes
*over* it (the later wire in the list is on top); so does a bend sitting on such a hole. Solder
paths are on the other side of the board and join what they touch, so they play no part here. Where
three or more things meet at a hole, they're joined. `layoutProjectWires(project)` works this out
leg by leg, and each hop says which `leg` of its wire it's on. The 2D renderer rounds off each
bend and draws a dark edge where a wire goes over something, a thin outline round a white wire and
a solder dot at junctions. The 3D
board lays the jumpers out itself (`stackWires()` in `src/viewer-3d/wire-stack.ts`): in the file's
order, each wire's rounded route is followed in small steps and lifted just enough to clear the
wires already laid, as they actually are (their arches, the wires they ride on), and holes holding a
pin or another wire's end; then each rise is eased up and down. So any stack comes out right: three
wires through one point, a wire lying along another (riding on it, over its arches), a crossing at a
shallow angle. Near its own end hole a wire stays under one passing over that hole (the 2D board has
the passing wire go over the end), and a wire doesn't rise over the end of a later wire lying along
it (that one rides on top, its bare end going down past it). Two wires of one look ending alone in a
hole, as old files make a bend, are joined there (`StackedWire.joined`): one bent wire, not two
soldered ends. Leads to parts off the board come last, in the air over the rest (Leads and
connectors above). A jumper on the solder side (`side: "bottom"`)
is on the other face: layout compares only wires on the same face, though a pin or any wire's end
in a hole counts for both. The editor moves a selected jumper between faces with "Move to Solder
Side"/"Move to Top" (`moveSelectedWireToSide()` in `src/features/wire.ts`; one undoable
replace), and `wire-merge.ts` never splits, cuts or merges across faces. The 2D top view draws
solder-side wires faded (full strength when selected or hovered), the solder-side view draws them
at full strength over the solder paths, and the 3D viewer lays them under the board.

In the editor a placed wire (`ILine`) keeps its corners in `via`, and `src/features/line-path.ts`
holds its geometry: its points and legs, how near a point is (hover and selection), and splitting
it at a hole it runs or bends over (`wire-merge.ts` uses that to join a wire ending on another).
A part's lead or a wire's end can still land in a hole a jumper only passes over (the part placed
after the wire, say). Connect to Wire (`src/features/connect-wire.ts`, in the context menu and the
selection bar) joins them: it splits the jumpers passing over that hole there with
`splitWiresAt()`, as one undoable `replace`. A pin joins the jumpers on both faces, a jumper's end
only those on its own face. With a part selected it's offered only when exactly one of its pins
lies under a wire, since joining several could short the part.

**Rule:** no connectivity or crossing logic anywhere else, the MCP server included. Add what's
missing to these modules without reshaping their output.

**Autorouter** (`src/project-file/autoroute/`, pure): wires a board's required connections for
it (the requirements' nets, which is all it routes), from a project file alone, so the editor runs
it in a worker and the MCP server's `autoroute` tool calls the very same code. `autoroute(project,
options, request)` returns the wires (jumpers, solder paths, leads) and, on a stripboard, the cuts
to add, with a report per net and figures for the whole run; it never changes or removes anything
on the board. `withAdditions()` puts them on the board, with the file version that holds them.

- `options.ts`: what it may lay and what it prefers (`AutorouteOptions`: which wires on a perfboard
  (jumpers, solder paths or both), jumpers on the solder side, diagonals, jumpers under parts,
  crossings avoided or never, cuts on a stripboard, few bends or short wires, colours, effort),
  each choice's values listed once (`ROUTE_WIRE_KINDS`…) for the reader and the MCP tool's schema.
  `readAutorouteOptions()` fills in whatever's missing or not understood, so stored settings from
  another version still work, and `routeCosts()` turns them into the router's costs.
- `from-scratch.ts`: routing every net again, the editor's All and the MCP tool's `fromScratch`:
  `withoutWiring()` is the board it starts from (no wires, and no cuts where it may cut,
  `clearsCuts()`), `connectionsLost()` the pins whose joins that drops for good (no required net
  lists them). Apart from the router, so the editor's page uses it without loading the router.
- `route-model.ts`: `prepareRoute()` sees the board once per run as a grid of holes: what's in each
  (pins, wire ends, solder, a strip's copper, cuts, parts' bodies), which net owns it, and each net
  to route as islands of its pins the board already joins. Owners are the nets routed, the other
  required nets and each pin required unused, as `alignedRequirements()` takes them (a resistor
  wired the other way round isn't a net joined to another); a pin no requirement names is neutral,
  neither joined nor kept from anything. A net the board already joins to another (by its wires, or by its strips
  when cuts aren't allowed) is `blocked` as `shorted`, and one on a strip beside another net's pin
  with no hole between them to cut is `blocked` as `strip`; either is left alone. On a stripboard
  with cuts allowed, things sharing a strip stay joined only where that keeps the nets apart.
  `covered`/`under` say which part's body sits over a hole or a step, and `plugRoom` how many more
  leads a plug-on connector's pin takes (a header's, socket's or JST's: one, less the leads on it
  already, and none on a socket a part is plugged into; a screw terminal or a soldered pin takes any
  number).
- `router.ts`: the `Router` lays each net as a tree, joining its nearest island each time by an A*
  over (hole, layer, the way it came in), so a bend costs exactly what it should; the layers are a
  top jumper, a solder-side jumper, a solder path and a stripboard strip's copper. Nets wanting the
  same holes are settled by negotiated congestion, after PathFinder: at first a net may take a hole
  another wants, at a price that grows each round and with how often the hole was fought over; what
  still clashes is then rerouted strictly around the rest, every net is rerouted once more around
  the others (kept when no worse), and a net that didn't fit may push aside the nets in its way when
  they still fit elsewhere. A top jumper may run under a part's body to that part's own pin (a
  standing capacitor's, a screw terminal's), and under any other part's only with the setting on,
  each at a cost (`underCost()`). On perfboard and stripboard, `DIP_BODY` blocks top jumper ends,
  bends and steps regardless of net or setting. The solder side remains available. On a breadboard
  jumpers are loose: one may arch straight over a taken hole (`arch`), never bend there. An end in a
  hole a rigid part stands over (`hidden`) costs far more than one beside it (`hiddenEnd`), as it has to be
  plugged in before the part: it's for a strip with no other hole free. The answer counts such wires
  (`stats.hidden`) and names the parts over them (`over`), which the panel and the MCP tool pass on,
  and the build guide puts them in just before the part.
- `assemble.ts`: the routes as file entries: each net's steps as wires from an end, junction or
  branch to the next, bending where they turn (`chainsOf()`, `wireOf()`); leads to pins off the
  board (`leadsFor()`, nearest first, preferring a connector's pin, never more than `plugRoom`
  allows); and the stripboard cuts that keep the nets apart (`planCuts()`).
- `autoroute.ts`: the run. Short nets go first; a thorough run tries up to ten orders (the reverse
  and seeded shuffles, the nets that failed first) within about three seconds and keeps the best by
  connections left unmade, then by its own cost (length, bends, crossings, cuts). Then what it
  found is checked as the board's own nets and checks see it (`computeNets()`, `checkBoard()`): a
  net whose wires would join it to anything it mustn't be joined to, or that bring a routing fault
  (`ROUTING_FAULTS`: a wire over a pin or a wire's end, a loose end, two plugs on a pin…, and
  crossings when they're never allowed), is taken back out and reported (`checks`) rather than wired
  wrong. Each net's report says routed, already wired, partial, failed or skipped, and why
  (`shorted`, `strip`, `pins`, `cut`, `no-room`, `checks`).

In the editor `src/features/autoroute.ts` runs it: the Nets panel's Required connections has
Autoroute for every required net the board doesn't wire yet, and a Route button on each such net's
row (`src/ui/nets/AutoroutePanel.tsx` in `RequirementsCard.tsx`). Such a net has pins on the board
that the board doesn't join yet (`routable()`: its report's `islands`, from `requiredNetReports()`);
one whose placed pins are joined waits for the rest of its parts, and the panel says how many do
rather than that every net is wired. Beside Autoroute, Missing or All
(`AutorouteState.fromScratch`, `setAutorouteFromScratch()`, not remembered between visits so it
never clears a board unasked): All routes the board as it would be without its wires (and, on a
stripboard it may cut, without its cuts: `from-scratch.ts`'s `withoutWiring()`), so every required
net, and swaps the old wires for the new as one `replace` in the same step, so Undo puts them back
in their drawing order; cuts it made again stay, the rest come off. Before that it asks
(`askConfirm`) if the wires also join pins no required net lists (`connectionsLost()`), as those
joins won't come back. `routeRequiredNets()` sends a
snapshot (`getSaveJson()`) to `autoroute-worker.ts`, a Web Worker Vite bundles from its `?worker`
import (typed by `src/worker-imports.d.ts`), kept between runs and terminated by Stop; where no
worker can be had, or it breaks, the router is imported then and runs on the page, so it stays out
of the editor's main bundle either way. Its progress goes into `AutorouteState.running`. The answer
is added as one undoable `batch` of the wires' `add`s and the cuts' `set`s, unless the board changed
meanwhile (then nothing is added and the panel offers to try again) or another project opened.
`AutorouteState.last` is what the panel's summary shows, hidden while its step is undone
(`shownAutorouteOutcome()`), with Undo, Settings and each net it couldn't finish, a click lighting
its pins up; `resetForNewBoard()` clears it. The settings are
`src/ui/dialogs/AutorouteDialog.tsx`, behind the panel's cog, kept in `AutorouteState.settings` and
remembered as localStorage `autoroute_settings`; Save and route again takes the last run's wires
back first while one Undo still would. New jumpers take the Wire section's width, and its colour
with one colour for all. Each run reports the `autoroute` analytics event (all missing, all from
scratch or one net, how it went, which wires).

> **Extend: a new routing preference.** A field in `AutorouteOptions` with its default, read in
> `readAutorouteOptions()`; a cost in `RouteCosts` (`routeCosts()`) that the router's `stepCost()`,
> `endCost()` or `passCost()` adds; a row in `AutorouteDialog.tsx`. A new rule the result must keep
> is a board check (above), or a kind added to `ROUTING_FAULTS`, never a check of its own here.

**Auto-placer** (`src/project-file/autoplace/`, pure): places the board's parts still to place (the
required parts with something to place, `partsToPlace()`: a schematic's symbols, an imported
netlist's parts, the other build's) for it, from a project file alone, so the editor runs it in a
worker and the MCP server's `autoplace` tool calls the very same code. `autoplace(project, options,
request)` returns the entries to add, each with its required part's ref and identity, the cuts that
keep their nets apart on a stripboard, the parts it couldn't place with why (`no-room`, `unknown`,
`checks`, or `wont-plug-in`: no breadboard takes it, even a bare one, tried by `plugsIn()`) and figures for
the run; it never moves or changes anything on the board. The request may name which parts to place
(`ids`) and which of several breadboards some of them go on (`boards`, by letter), as the MCP server's
agents do. `withPlacement()` puts them on, with the file version that holds them.

- `options.ts`: what it's asked (`AutoplaceOptions`: `spacing`, the room it leaves between parts
  (`compact`, none; `normal`, a free hole round each chip and module; `roomy`, round every part; or
  `auto`, below), `icMounting` (socket or direct solder for new DIP chips on a soldered board),
  whether connectors go at the edges and decoupling capacitors by their chips, whether it may add
  breadboards (`addBreadboards`), and `effort`), each choice's values listed once (`PLACE_SPACINGS`…) for the reader and the MCP tool's
  schema. `readAutoplaceOptions()` fills in whatever's missing or not understood.
- `part-shapes.ts`: every way a part to place can lie, each a shape: its pins, the holes under its
  body, the box its body takes and which way its front faces, from one hole (its anchor), worked out
  with `partPins()` on the part placed at [0, 0], so its pins land where the board, the nets and the
  checks find them. Chips and fixed-pin parts turn four ways (a pin block keeps its rows and columns,
  as turning one renumbers its pins, but for a single line of pins, which can lie either way); a two-lead
  part lies along a row or a column either way round at
  its family's lead spacings (an axial resistor or diode 4 or 3 holes, a ceramic disc 2, an LED 1, an
  electrolytic its can's), with a body boxed by its real size (laid flat, a standing disc, a can, an
  LED's flange), which the checks don't box.
- `place-model.ts`: `preparePlacement()` sees the board once: what may go in each hole (a part's pins
  or body, a wire's end or the holes it runs over, a cut, where a breadboard has no hole or its
  rails), the bodies already there, each hole's strip (a stripboard's runs between its cuts, a
  breadboard's strips of five), and owners as the autorouter has them (each required net as
  `alignedRequirements()` takes it, each pin required unused or named by no requirement its own, what
  the board wires already its pins' or its own); the parts to place with their shapes; the nets they're
  on, which are supply rails (by their names, their pins' names or a power source's terminals); and each
  decoupling capacitor's chip (one with pins on both its nets, placed or to place).
- `placer.ts`: a layout and its cost. `fits()` keeps it legal: each pin in a free hole on the board,
  each body clear of the others by the spacing's gap and on the board (a front at most a little past
  the edge it faces), and the strips' copper holding one owner (on a stripboard two owners on one run
  need a free hole between them, for a cut; on a breadboard a strip holds one owner and no part's two
  pins); off the board, in the space the board keeps round it, only for a part that found no room on
  it. The cost is in holes of wire: per net the shortest tree joining its pins (a stripboard's run or a
  breadboard's strip one node, a link between strips costing a little more, a breadboard's supply nets
  free to use its rails, a full strip leaving no hole for its jumper costing more), plus each part's own
  leanings (a front's distance from the edge it faces, another connector's or a battery holder's from
  the nearest edge, a lead spacing other than its usual one, a two-lead part along a stripboard's
  strip, a gentle pull to the middle), and a decoupling capacitor's distance from its chip's supply
  pins. When judging perfboard layouts with jumpers only on top, a DIP pin row against the board
  edge costs one hole per pin. A stripboard keeps the copper between existing contacts
  intact, including wire ends.
  On breadboards a strip a jumper has to go in needs a hole left for it clear of pins and bodies, a net
  that crosses to another board costs more, as does starting on one more board, and a module may stand
  across two (`canSpan()`).
  Moving a part can split a different net or reunite it, so `affectedNets()` includes the nets
  on the strips at both the old and new positions in each trial and committed move.
- `search.ts` starts with the biggest and most connected parts. If that leaves parts out, `pack()`
  tries the most constrained parts first and small footprints before larger ones, keeping this
  start if it fits more. On several breadboards each chip is tried on every one of them, a board without
  enough free strips for the chip's own parts costing more (`bestOnBoards()`, `stripsTaken()`), so they
  end up beside it instead of on another board. `anneal()` moves, turns and swaps parts, `polish()` tries nearby positions
  and `recentre()` slides the layout as one. For each leftover, the search can temporarily lift
  three neighbours, insert the part and put the neighbours back in new positions. The whole move
  must fit. Space off the board is the last resort. Step and position limits keep the search
  repeatable for a seed in both the editor and the MCP Worker. The clock measures elapsed time.
- `autoplace.ts` checks each candidate with `computeNets()`, `checkBoard()` and `validateRequirements()`
  before comparing it to the others. `checkLayout()` removes parts causing a placement fault or
  unexpected connection and rebuilds the strip cuts until the layout passes. `cutsFor()` uses
  the placer's current occupants to find gaps between different owners next to a new pin,
  preferring a hole under a body. With `auto`, the fast autorouter judges the checked layouts.
  Prefer more parts placed, fewer parts off board, then fewer wiring faults, missing connections,
  crossings, cuts and bends, shorter wiring, fewer wires and less area. If a complete on-board
  layout still has missing connections, `repairRoute()` tries nearby moves of parts on the failed
  nets and reroutes each candidate. Keep a repair only when it reduces missing connections and
  improves the ranking. Without routing, prefer the roomiest spacing of equal placements and then
  the lowest placement cost. When Thorough leaves parts or connections out, compare against
  the Quick result for the same seed as well.
  On breadboards that may be added to, `onEnoughBreadboards()` finds how many: the fewest with room for
  every part by a quick look (`partsLeft()`), then layouts on that many and on one more while something's
  still missing, another only where it places or wires more, or spares most of the wires that could only
  be plugged in under a part. `breadboardsToTry()` lists them, each new one going where `nextSpot()` says
  (below, in the column with the fewest), with the gap the widest module needs. Boards with nothing on
  them yet that only stand beside each other are tried with the last of them moved below the first
  (`withLastBelowFirst()`) before one is added, when a module could then go across. The answer's `board` says what they became; the
  parts already there stay where they are.

In the editor `src/features/autoplace.ts` runs it: To place (`src/ui/nets/ToPlaceList.tsx`) has
Auto-place beside By hand, with its settings behind the cog, and the empty board's (and breadboard's)
card offers it first. `autoplaceParts()` sends a snapshot of the build open (`boardSnapshot()`) with the Auto-place and
the Autoroute settings to `autoplace-worker.ts`, a Web Worker made as the autorouter's is (kept between
runs, terminated by Stop, the placer imported on the page where no worker can be had), its progress in
`AutoplaceState.running`. The answer goes on as one undoable `batch` (`placed-parts.ts`'s
`placeNewParts()`: any breadboards it adds or moves, each part with its twin's facts on the other layout and its
planned ref when free, the requirements' inventory, then the cuts' `set`s), unless the board changed meanwhile (then nothing,
with Try again) or another project opened; then, with Wire it too on (`AutoplaceState.thenRoute`), the
autorouter wires the board as a step of its own. `AutoplaceState.last` is what `AutoplacePanel.tsx`
shows below To place, hidden while its step is undone (`shownAutoplaceOutcome()`): what it placed and
how, the breadboards it added or moved, how the autorouter did on it, each part it couldn't place and why (with Add a
breadboard where that's turned off, `placeRestOnMoreBreadboards()`), Undo (taking back the wiring
added straight after it too, `undoAutoplace()`) and Another layout (`placeAgain()`: the same parts with
the next seed); `resetForNewBoard()` and switching layouts clear it. The settings are
`src/ui/dialogs/AutoplaceDialog.tsx`, kept in `AutoplaceState.settings` and remembered as localStorage
`autoplace_settings` with Wire it too. Each run reports the `autoplace` analytics event. It's optional
all the way: placing by hand works as it did, and nothing is placed unasked.

> **Extend: a new placing preference.** A field in `AutoplaceOptions` with its default, read in
> `readAutoplaceOptions()`; a cost in `Placer.evalSelf()` (a part's own) or a term like the decoupling
> ties (between parts), its weight with the others at the top of `placer.ts`; a row in
> `AutoplaceDialog.tsx`. A new rule a placement must keep is a board check, or a kind added to
> `PLACING_FAULTS`, never a check of its own here; what `fits()` refuses only spares the search from
> trying what the checks would refuse.

**Component list** (`src/project-file/part-list.ts`): the board's parts as a bill of materials,
worked out from a project file like the nets. `partList(project)` gives each part's ref, its name
from the catalog, its value written out with its unit (an LED's colour by name, `ledColorLabel()` in
`src/parts/component-definitions.ts`, which also holds the LED colours the renderer and 3D viewer
paint), its catalog type and pin 1's hole; `groupPartList()` makes it a shopping list by part and
value; `partListCsv()`/`groupedPartListCsv()` write either as CSV. The editor shows it in File →
Component List (`src/ui/dialogs/PartListDialog.tsx`), where a click on a row selects that
part. Its PDF / Print prints the table as shown (`src/features/project/print-part-list.ts`, each
part with its catalog icon, which the dialog looks up with the Nets panel's `partInfo()`; the
shopping list with a box to tick per row), through the browser's print dialog
(`print-frame.ts`, shared with the project PDF), where Save as PDF makes the PDF.

**Wire lengths** (`src/project-file/wire-lengths.ts`, and the cut list, `wire-list.ts`): how long a
piece of wire to cut for each wire, and how much insulation to strip off each end, worked out from a
project file like the nets, so a builder can cut every wire before fitting it. `wireLengths(project)` gives each wire's `WireLength` (none for a solder bridge, which is
only solder):

- `awg` for standard jumpers. `wire-gauge.ts` maps saved drawing widths of 2, 2.5, 3.2, 4, 5
  and 7 px to 30, 28, 26, 24, 22 and 20 AWG. Missing widths still mean 24 AWG. New jumpers
  default to 22 AWG on breadboards and 24 AWG elsewhere. `ToolState` keeps each board type's
  last choice. The 3D view uses the bare conductor diameter at stripped ends.
  Custom widths and solder paths have no assigned gauge.
- its `route`, along its legs from hole centre to hole centre, 2.54 mm apart (`HOLE_PITCH_MM`), each
  bend taken as a corner (a real bend's curve is a fraction of a millimetre shorter, within what
  the ends are given);
- `humps`: each place a jumper rises over something, as the 2D board draws it going over (the hops
  of `layoutProjectWires()`, section 9's wire crossings, over a wire or a hole with a pin or a wire's
  end in it, and the stretches where it lies along another wire), those closer than a hole and a
  half counted once, as the wire doesn't come down between them; each takes `HUMP_MM` (1 mm) more,
  which is what the 3D board's eased rise over a wire of the default width comes to
  (`wire-stack.ts`), and what a wire bent over a 1.4 mm insulated one takes;
- `span`, the two in whole millimetres: the wire as it lies from hole to hole;
- `ends`, how each end is fastened, and `cut`, the span and what each end takes beyond its hole's
  centre (`END_ALLOWANCES`): a link on the component side goes down through the 1.6 mm board and
  about 2 mm out below to be soldered (4 mm, stripped, the 3 to 4 mm learn/perfboard-wiring/ says
  to strip, so its insulation runs from hole to hole); a link on the copper side is tacked onto the
  joint, bare across it only, clear of the next pad (1 mm, 2 mm stripped); bare wire runs 1 mm onto
  its end joints; a lead's end goes to a part's pin on the case (5 mm), into a screw terminal (5 mm)
  or a crimped plug (2 mm), each stripped that much; on a breadboard each end goes 7 mm down into
  its contact;
- `strip`, each end's stripping, and `asDrawn` for a lead running off the board (`isLead()`): the
  part it goes to sits somewhere on the case, so its length is only as drawn, to cut longer.

`wireLengthText()` says it in words ("cut 28 mm of 24 AWG wire, strip 4 mm at each end", naming the ends where
they differ). The build guide's `describeWire()` (build-order.ts, which `describeBuildItem()` uses
for a wire) puts it on each wire's line as `BuildItemText.length`, so the editor's build mode, the
`view/` page's guide, the project PDF's Build steps and the MCP server's `get_build_steps` all give
it. `wireList()` makes the cut list: each wire to cut named as the build guide names it, with its
colour's name (`wireColorName()`: "Red", "Black"... from any colour) and its length, the pieces cut
from one reel (one kind, colour and gauge) together, the reels in the order their first piece goes
on and each reel's in build order; `wireListTotals()` adds up each reel, `wireListCsv()` writes it
and `wireListNote()` says how the lengths on it are measured, with `END_ALLOWANCES`' numbers. A
colour only goes on the list as plain colour syntax, never markup or `url()` (it's drawn in pages and
printouts). The Component List's third view, Wire lengths, shows it (the totals over the table, a
click on a row selecting the wire), downloads it as CSV and prints it (`wireLengthsHtml()` in
`print-part-list.ts`, a box to tick as each piece is cut), as the project PDF's Wire lengths
section does; the `view/` page has it too, a wire's name lighting the wire up on its picture
(`data-wire`, `lightsFor()`). And a selected wire's status gives its span and cut
(`src/features/board-wire-lengths.ts`, from the board as its nets last saw it). A wire is measured
here and nowhere else.

**Parts plugged into female headers** (`src/project-file/plugged-parts.ts`): a female header (a
definition whose `connector` is `"socket"`) soldered to the board is a socket, and a part with every
pin in one of its sockets, each holding nothing but the header's pin and that one, is plugged into
it (`pluggedParts()`: a module or a dev board, most often, but any part). It follows from where the
parts are, like the nets: nothing is saved, and the nets don't change, as everything in a hole is
joined anyway. A part with only some pins in sockets, or a socket with two parts' pins in it, is two
parts in a hole as before. The 3D board stands a plugged part on its header (`FEMALE_HEADER_HEIGHT`,
section 11), the build guide plugs it in after the test, the MCP server's `validate_project` takes
its shared holes for what they are (and says which pins are out when only some are in), and
`render_board` lists it as plugged in. The 2D board draws both as it always has (a dev board, being
a chip, under the header's tiles), which keeps the headers in sight and clickable.

**Build guide** (`src/project-file/build-order.ts`): the steps to build the board in, worked out
from a project file like the nets, so the editor's build mode, the `view/` page, the project PDF and
the MCP server's `get_build_steps` give the same steps. `boardBuildItems()` lists everything to do:
each placed part (a DIP chip twice, its socket with the sockets and the chip after the test; a part
plugged into female headers once, a `chip` item with `into`, its headers, plugged in after the test), each
wire and solder path, a stripboard's cuts, and the test once there are parts. Each has a stage
(`src/parts/build-stages.ts`): a part's is its definition's `buildStage` where its part stands taller
or lower than its category's (an LED among the diodes, a header among the connectors), else its
category's, found up the category tree by `buildStageFor()`; a top jumper is a link, a solder path
of two holes a bridge, a longer one or a bottom jumper copper-side wiring. The automatic order is a
step per stage, as learn/how-to-solder/ teaches: the parts first, lowest first, with the same part
and value together, then the wires, once every part is in: the component side's links, then the
copper side: its surface-mount parts (`smd`, section 5), then its wiring onto the parts' joints,
the supply rails' runs first; and last, once the board is
done, the wires from one soldered board to another (`boards`, Multiple soldered boards), then the parts
off it (on the case) and the wires to them (`offboard`, section 6). Two kinds of link can't wait
for the parts. A top jumper goes through a hole at each end, so one sharing a hole with a part's pin
goes in with that part: the two go through the hole together and are soldered as one joint, as a hole
already full of solder takes no second lead. And one a part sits over (`partsOver()`: through a
chip's middle or a fixed-pin part's covered holes, or across the line between a two-lead part's
leads, but not over any of its pins, which would put the link over the part) has to be laid before
that part. `tieLinksToParts()` puts such a link (and any link meeting it in a hole) in the step of
the first part it shares a hole with or lies under, right after that part, or right before it when
it lies under it; `wireTips()` writes the tip on each such line ("fit its end through J11 with U1.4
RESET, then solder them as one joint", "lay it flat before U1 goes in over it"), and, in an order of
the board's own, tells a link early to leave its end unsoldered for its part, the part to push its
pin in beside it, and a link late that it's too late. A board's own order (version 12's `build`, read by
`readBuildPlan()`) names parts by `instanceId` (or ref), chips, wires by their end holes, cuts and the
test; `buildSteps()` follows it, and what it doesn't name (a part added since) joins the biggest step
all of its stage, else a step of its own after the last of an earlier stage. `buildStepView()` is the
board during a step, a cut-down project file with what the steps so far put on, and this step's
things still to do as `BoardView.build` marks; `describeBuildItem()` says each in words, which way
round included (a diode's band at E8, a chip's pin 1), and for a wire the piece to cut
(`describeWire()`, Wire lengths above); `buildTickKey()` keys a tick by the item as
placed, so a part moved or changed after it's ticked comes back to do. Moving, turning or resizing one
of several boards builds nothing again: `movedBuildTicks()` pairs each tick's key before and after, and
the editor changes them in the same undo step (`build-ticks.ts`).

**Build mode** (`src/features/build-mode.ts`, `build-guide.ts`, `build-plan.ts`; `BuildState`): the
board bar's Build or <kbd>G</kbd>. `buildModeDrawing()` gives `draw-canvas.ts` the board to draw at
the step showing, with its marks and, with What's next on, the later steps' parts faintly; the
canvas keeps the whole board's margins, so it doesn't jump as parts appear. The board is read-only,
but a click or tap ticks off what's under it (`buildClickAt()`: what's
soldered into the hole there, else a part's body, else a wire; from below too), and the last
tick of a step moves on to the next, the flat board turning over for copper-side steps. What the
pointer is on, a thing on the board or a line in the guide (`src/ui/build/points-at.ts`, mouse and
pen only), is `BuildState.hovered`, set by `setBuildHovered()`: its line lights up and it stands
out on the board (`build.focus`, from `buildModeDrawing()`; in 3D, lit as hovered). Picking a
tool, or Escape, leaves it. Its progress is this browser's, beside the project
(`project-store.ts`'s `project-build:<id>`: whether it's on, the step, the ticks), picked up when a
project opens. The 3D board shows the same step (`buildMarks3d()`). The UI is `src/ui/build/`: the
Build guide in the right panel in place of the Nets panel (the phone's Steps sheet), the bar over the
board, and Edit order, where the board shows everything with each part's step number, a click on the
board moves a part or wire into the step picked, items drag between steps, and steps are named,
noted, moved, added and taken out; each change is one undoable `set` of `build` (`build-plan.ts`),
which then holds the whole order.

**Project PDF** (File › Export PDF, `src/ui/dialogs/ExportPdfDialog.tsx`): one document about the
project, its sections ticked in the dialog (remembered, localStorage `pdf_sections`), on A4 or US
Letter (`pdf_paper`; first the paper used where the computer is, by its time zone,
`regionalPaper()`), which the page sets with `@page size` and sizes its pictures to, and laid out
by `src/features/project/project-document.ts` from the project file alone: an overview (figures,
the board, and a verdict from the checks), the board from both sides, the circuit view on a page of
its own (`CIRCUIT_VIEW`, with the nets table then dotting each net with its colour from
`netColoring()`), the component and shopping tables and the wire lengths (`print-part-list.ts`), the build steps
(each step's `buildStepView()` drawn small beside its list, a box to tick per line; the Build panel's
Print the steps prints them alone), the nets
(`computeNets()`), the checks (`shortedRails()`,
`polarityWarnings()`, `requiredNetReports()`, unconnected pins, wires connecting no pins) and
true-size pages with a 50 mm check bar (`print-board.ts`). A page can't stop a print dialog shrinking
it, so the dialog takes what the bar measured (`pdf_bar_measured`), and `printScale()` makes everything
drawn 1:1 (true-size pages, cutting guides, the bar) that much bigger. For a black and white printer
(`PrintInk` "mono", `pdf_ink`) the pictures are drawn with `BoardView.ink` "mono"
(`src/board-render/ink.ts`, the board by `board-looks/ink-look.ts`): white, empty holes open rings, every line pure black
and at least 0.15 mm (poor printers break up grey and thin ones), the other face's wires dashed, wires black with white gaps where they cross, solder grey with a black edge, larger black labels. The same
drawing code runs, through a painter that swaps the shared colours in `palette.ts`; the circuit view
and breadboards keep theirs. All printed pages share one look,
`print-style.ts`, and print through `print-frame.ts`.

### Simulation

Running the circuit, from a project file alone: what the board's wiring (or the breadboard's, or the
schematic's) makes of its parts. Nothing of it is saved in the file, and nothing else depends on it.

| Folder | Role |
| --- | --- |
| `src/simulation/engine/` | the solver: Newton's method on the circuit's equations, steps as long as accuracy allows, events (a switch, a chip's output) at their exact time. Knows devices, no parts |
| `src/simulation/netlist/` | the circuit of a project: from `computeNets()` or `schematic-nets.ts`, never connectivity of its own |
| `src/simulation/models/` | what each catalog part is made of, by its definition's id (`index.ts`). A model knows its own part only: not the board, the nets or what else is on them |
| `src/simulation/run/` | running it: supplies (`supplies.ts` finds them, `sources.ts` puts them in), frames, what's wrong (`explain.ts`), and for agents a test plan, sweeps and comparing the board with the schematic (`testbench.ts`, `sweep.ts`, `compare.ts`) |
| `src/simulation-view/` | what it looks like over the picture (`scene.ts`, `painter.ts`, `solid.ts` in 3D), what's under the pointer, readings in words, the scope's drawing |
| `src/simulation-player/` | `PlayedCircuit` (a worker running it, `host.ts` inside it, told by `messages.ts`), `SimulationPicture`, `Scope`, sound, speeds, working a control by hand |
| `src/features/simulation/`, `src/ui/simulation/` | the editor's Simulate mode (O): each side showing runs (`simulation-sides.ts`), follows edits, and carries on from where it was. Settings are this browser's (`project-simulation:<id>`) |
| `src/view-page/run/` | the shared board's See it run (`run=1` in the link), loaded when it's asked for |
| `src/viewer-3d/live-circuit.ts` | the light and colours on the 3D board, and the parts of a model that move (a motor's shaft, a servo's horn, a slide switch's handle, each a `movable` group found by its name): a layer of its own over the model, which knows nothing of simulation |

It's `import()`ed when it's first asked for, so none of it is in a page's main bundle: `simulate-mode.ts` and
`simulation-state.ts`, which are, import only types from it. ESLint holds all of these borders.

**The examples** (File › Open Example Project, and an empty Simulation panel's More examples) are the project
files in `examples/`, whatever is there: `src/features/project/example-projects.ts` takes in the folder with
`import.meta.glob`, and `examples/index.json` gives them their order, group, name and line. One that isn't in it
is listed last, under More, by its file's name and its description. `open-example.ts` loads that module when the
examples are first asked for, and opens one (`openExample()`) or opens it running (`runExample()`).
`src/ui/dialogs/ExampleProjectsDialog.tsx` shows them as cards. Most have a schematic, a board and a breadboard
wired alike. The site's `examples/` page (`examples/index.html`) lists the same ones: the Vite plugin
`tools/examples-page.mjs` writes its cards and draws their pictures (`images/examples/`) at each build, and on
the dev server at each request. Its links, `app/#example=<file name>` with `&run=1` to run it, are opened by
`open-shared-link.ts`.

> **Extend: add an example.** Put its project file, with a description, in `examples/`; no code changes. Then an
> entry in `examples/index.json`, a row in `examples/README.md`, and in `tests/simulation-examples.test.mjs` a test of
> what it does and, if it's built on a board and a breadboard too, its name in `BUILT`, which holds the three
> to the same connections and to no errors or warnings.

Dev boards without a sketch, including boards without compiler support, expose manual controls for their
wired pins. Each model lists what it assumes in `assumptions`.

> **Extend: add a part's model.** A function in the right file of `src/simulation/models/`, named in its
> `index.ts` by the part's definition id, built with `part-builder.ts`, its figures from a datasheet, and a
> test in `tests/simulation-parts.test.mjs`. A part without one is left out and reported.

### Programs

A dev board or bare microcontroller can hold an Arduino sketch. It's kept in the project file, compiled in the page
with the compiler the Arduino software uses, and runs in an emulated chip inside the simulated circuit, so its pins
really drive what's wired to them and read what's really there.

| Folder | Role |
| --- | --- |
| `src/parts/microcontrollers.ts` | every part that takes a program: its clocks, its pins by the part's name, the chip's own and a sketch's, its buses, its LED. The one place that says so |
| `src/project-file/programs.ts` | a program in the file: `programs`, optional, by the part's identity (code, more files, clock, libraries), with the limits the reader holds it to |
| `src/arduino/` | the compiler (`compiler.ts`): `boards.ts` what each board's programs are made with, `avr.ts` and `esp32.ts` what GCC is told, `library.ts` and `registry.ts` libraries, `problems.ts` its errors in plain words with a fix where there's one. Pure: a `CompilerHost` hands it its files |
| `assets/arduino/`, `tools/arduino/` | what it downloads (about 10 MB for each kind of chip, once), and how that's made: `tools/arduino/README.md` |
| `src/sketch-worker/` | the compiler in a worker, for a page: `sketchBuilder`, with what was downloaded and compiled kept in the browser |
| `src/simulation-player/programs.ts` | `ProgramTexts` holds the sketch selected for Run across layouts. Each circuit's `LoadedPrograms` selects the local clock, requests firmware and ignores obsolete replies |
| `src/emulator/` | the chips, pure: `machine.ts` what one is to its circuit, `pin.ts` a pin between the two, `processor.ts` what the processors share, `avr/` and `rv32/` |
| `src/simulation/models/programs.ts`, `boards.ts` | the chip in the circuit: its supply, reset, pins, lights |
| `src/simulation/engine/quick.ts` | programs, chips and timers between two steps of the solver, each at its own exact time |
| `src/simulation/models/` `buses`, `whole-bytes`, `displays`, `data-sensors`, `memories`, `sd-card`, `expanders`, `light-chips`, `radios`, `phones`, `gps`, `players`, `infrared` | what programs talk to |
| `src/sketches/` | starters and examples, fitted to the pins that are really wired |
| `src/features/programs.ts`, `src/features/simulation/simulation-programs.ts`, `src/ui/program/` | the editor's: which program a part has, running it, its serial log; the panel (Code, U), loaded when it's first opened |
| `src/simulation-player/network.ts`, `web-page/` | the simulated network from the page's side, and the browser that shows what an ESP32 serves |
| `src/view-page/sketches.ts`, `src/view-page/run/` | a shared board's sketches: read, downloaded for the Arduino IDE, run, with their serial text |

**Compatibility.** A nonempty `programs` requires file version 20. Older editors and MCP servers refuse it.
The reader upgrades pre-release sketches on import. Removing the last sketch restores the minimum version
required by the remaining circuit. Roll out the shared reader to the hosted service and MCP before the editor.

**Editing and running.** The editor saves source by part identity in `getSaveJson()`. The smaller
`boardSnapshot()` excludes it so typing leaves the wiring cache, router and assistant's board snapshot alone.
Run loads a copy. Editing or switching layouts keeps the last successful firmware running until a new
build succeeds. A circuit without programs skips compiler setup and the extra netlist pass.
When adding a peripheral, include pending events as well as data in its saved state. The emulator's
`plainFields` copies numbers, flags and arrays of those. Save other data explicitly and cover a
restore halfway through an operation in the circuit tests.
The simulation worker receives firmware through `SimulationSettings.programs`. Its measurements and
display sampling live in `src/simulation/run/meter.ts`, separate from the compiler and processor models.

**Testing.** `npm test` covers project files, compiler diagnostics and caching, and sketches in circuits.
Run `node --test tests/sketch-matrix.mjs` after changing a target, example or library pack to compile
all the bundled examples on each board that offers them and check every catalog library on an Uno and an ESP32.
EEPROM, SPI, SoftwareSerial and Wire ship with the AVR core, and WiFi, WebServer, Preferences and more with the ESP32's. Other default libraries use a pinned
Arduino ZIP, checked against its SHA-256 before extraction, including on cache hits. The worker uses
Cache Storage and the tests use an ignored Node cache. See `tools/arduino/README.md` for regeneration.
Use `node --test tests/simulation-load.mjs` on an idle machine to compare throughput across circuit
sizes. It measures setup and 30 frames separately, checking all serial bytes and a divider voltage.
The reported speed excludes compilation and browser rendering.

**How a program and its circuit keep time.** The solver takes steps; within one, `quick.ts` runs the programs ahead,
with the digital chips and timers, until something changes the circuit itself. A pin that changes is worked out at
its own time in a small group of nodes where that's exact, else it ends the step there. So a model must alter the
circuit (`Pull.set`, `alter`) only when a value really changes, and in a `watch` read node voltages, not a diode's
current. With several programs, the one furthest behind goes next. A byte on hardware SPI or I2C goes over as a whole
when everything on the wires is known and nobody else listens (`ByteCarrier`), else edge by edge, which is much slower.

**A new module that talks to programs** is a model that watches its lines and pulls them (`LogicChip` in `logic.ts`, the
buses in `buses.ts`), with a test in `tests/simulation-modules.test.mjs`: `nano()` in `tests/sketch-bench.mjs` compiles a
sketch and runs it on a Nano wired to it.

**The ESP32 boards** (DevKit V1 and C, S3, C3, the Feathers) run sketches on one virtual 32-bit chip, not on an emulated
Xtensa: a RISC-V processor (`rv32/cpu.ts`, RV32IMFD) with each board's pins, speed and memory (`chips.ts`). GCC for it
is ours (`tools/arduino/rv32/`), and so is the Arduino core: Espressif's functions and libraries by their own names, versions 2 and 3 of
them, which ask the chip for everything through one instruction, by the numbers in `calls.ts` and `chip.h`
(keep the two the same). What sketches do straight to the pins' registers works too (`registers.ts`, `gpio.ts`), as FastLED does.
`rv32-machine.ts` answers, with an engine for each thing that goes on by itself (`pwm`, `uart`, `two-wire`, `spi`,
`wave`, `pulse`, `timers`, `dac`, `net`). Tasks, queues and semaphores are the core's own (`rtos.cpp`), on one
processor. So time spent computing isn't the real chip's to the cycle. `tests/rv32.test.mjs` tests the chip, `tests/esp32.test.mjs` sketches on it in circuits.
Of the board itself, `microcontrollers.ts` says which pin its RGB light and BOOT button are on.

| What a sketch does | In the simulation |
| --- | --- |
| Joins a WiFi | any name does, after about a second; a password of 1 to 7 characters is refused, as a real one is. It's 192.168.1.42 there, 192.168.4.1 on its own access point |
| Looks for networks | finds three made-up ones |
| Serves pages (`WebServer`, `ESPAsyncWebServer`, `WiFiServer`), web sockets, server events | they open in the Web page tab |
| Asks the internet for something | is refused, and a note says there's none. Nothing a sketch does leaves the page |
| Reads a touch pin | a button from the pin to GND is the finger |
| Sleeps | deep sleep starts it again by its timer or a pin, `RTC_DATA_ATTR` kept |
| Uses Bluetooth, ESP-NOW, the camera | not there: the compiler says so |

**The Web page tab** (`src/simulation-player/network.ts` and `web-page/`, shared by the editor's `WebPage.tsx` and
the shared board's page): the page's side of the simulated network. `ProgramNetwork` holds the connections, with HTTP and web sockets over them;
`WebBrowser` is a small browser with an address bar, cookies, redirects and logins. A page comes from whoever wrote
the sketch, so it's shown in a sandboxed frame inside another (`inSandbox()`), with a policy that blocks external resources. `page-shim.js`, put into each page first,
hands what it asks for (`fetch`, forms, links, sockets) to the browser around it, which asks the program. Never give that frame
`allow-same-origin`, and never fetch for real what a sketch asks for.

**Other 32-bit boards** (ESP8266, RP2040, SAMD, nRF52, STM32, Teensy 4) can hold a sketch but not run it: `canCompile()` says which can. Each would
be a core like the ESP32's on the same chip: its folder in `tools/arduino/rv32/`, a maker beside `esp32.ts`, its boards in
`boards.ts`.

## 10. Rendering

Everything that draws the 2D board (the editor's canvas, PNG and SVG export, Projects-dialog
thumbnails, the catalog's chip icons, and the MCP server's pictures) goes through one
renderer: **`src/board-render/`**.

### The idea

```
ProjectFile ─┐
BoardView ───┼─► drawBoard(painter, project, view) ─► Painter ─┬─ CanvasPainter → editor, PNG export, thumbnails
             │        (src/board-render/, pure)               └─ SvgPainter    → SVG export, MCP pictures, catalog icons
editor state ─► getSaveJson() + editorView()                       then: the active tool's preview on top
```

It has three layers, each knowing only the one below it:

1. **Painter** (`painter/painter.ts`): puts shapes on a surface (circle, arc, rect, line,
   polygon, path, text, image, group, stamp). Knows nothing about boards. Every call carries its
   whole style, so nothing leaks from one shape to the next; transforms, opacity and clipping only
   happen inside `group()`.
2. **Renderer** (`draw-board.ts` and below): what a board looks like, drawn from project-file
   entries and part definitions. Knows nothing about the DOM or the editor.
3. **Consumers**: each picks a painter and a view.

Because the renderer's input is the versioned project file, outside code depends on one function
and a small interface, not on how anything is drawn. A part's look can change freely, and every
consumer picks it up.

### Files

```
src/board-render/                  PURE: no DOM, no editor state
  index.ts                         the public API; code outside this folder imports only this
  draw-board.ts                    drawBoard(): the layer order, and boardSizePx()
  board-view.ts                    BoardView, BoardItem, PLAIN_VIEW
  board-overhang.ts                boardOverhang(): margins and parts beyond the hole grid
  render-svg.ts                    renderBoardSvg(project, options): a standalone SVG document
  palette.ts                       colours and sizes used by more than one file
  label-plate.ts                   the dark plate behind a name printed over the holes
  painter/painter.ts               the Painter interface and style types
  painter/svg-painter.ts           SvgPainter: writes SVG as a string, runs anywhere
  painter/fonts.ts                 font stacks, CSS font strings, text width estimates for SVG
  board-looks/                     boardLookFor(board, below) selects the surface and hole stamps
  layers/holes.ts                  holes, solder in joint holes, notes, rings
  layers/wires.ts                  wires and solder paths, selection glow, over-edges, junction dots
  layers/part-labels.ts            refs and values, kept on the board
  layers/net-highlight.ts          a lit-up net
  layers/solder-side.ts            the solder side's joints, pin-1 boxes, refs and cut marks
  layers/circuit-view.ts            the circuit view's flat board, strips by net, and a dot on each hole a net reaches
  net-colors.ts                    netColoring(): the circuit view's colour for each net and wire
  artists/part-artist.ts           the PartArtist interface, BoardPart, PartLabel
  artists/index.ts                 ARTISTS registry, boardParts(), drawPart(), iconsUsedBy()
  artists/shading.ts               the light on every part, from the board's top left whichever way it's turned
  artists/shadow.ts                a Silhouette: the shadow a body throws and its outline while selected
  artists/ic-artist.ts             chips and dev boards: package, pin rings, pin labels
  artists/ic-package/              dip-shape.ts, module-shape.ts: the package drawings; chip-body.ts: their edges
  artists/standard-artist.ts       leads + body
  artists/lead-parts.ts            two-lead bodies drawn from their value or colour (resistor bands, ceramic code, LED)
  artists/lead-part-icons.ts       the same drawings as the catalog's pictures
  artists/standard-geometry.ts     standardPartSpan(): shared with the hit test
  artists/advanced-artist.ts       a fixed-pin part's picture, pin markers and names, tiled header pins, upright modules
  artists/custom-board.ts          a module of the user's own; board-joint.ts: a pin soldered into a module's board
  artists/part-art.ts              WRITTEN BY tools/part-art: what the renderer needs to know of each picture
  artists/advanced-geometry.ts     advancedPartGeometry(): src/parts geometry in px, shared with the hit test
  artists/symbols/                 the circuit view's parts: symbol-style.ts (colours, leads), two-terminal.ts,
                                   inline-three.ts (pots, changeover switches), part-box.ts (boxes, names)

src/features/board-canvas/         EDITOR ONLY (browser)
  canvas-painter.ts                CanvasPainter: Path2D, hole sprites, pixel-snapped text
  picture-cache.ts                 the parts' pictures as pixels, from the second time each is drawn
  browser-icons.ts                 loads icons by file name; tells listeners when one arrives
  editor-view.ts                   editorView(): BoardView from the editor's state
src/features/draw-canvas.ts        redrawCanvas() = drawBoard + the tool's preview + listeners
```

### Layer order

`drawBoard` is the one place that knows what goes on top of what:

0. in the editor (`view.offBoardSpace`), the space round the board for parts off it: a mat, a
   point at each place and a caption (`layers/off-board.ts`)
1. the bare board (its look: fill, a stripboard's strips and cuts), and the columns' and rows'
   labels printed round its edge (when `view.holeLabels`, `layers/hole-labels.ts`)
2. `under-board` parts: chips lie flat, under the holes. Every shadow of the layer first, then its
   parts, so none falls on a neighbour (`drawShadow`; none on the solder side, in glass or in print)
3. holes, except those under a chip's body; rings, notes; then what of a chip lies over them, a DIP's
   feet (`drawOverHoles`)
4. solder paths (`drawSolderPaths` in `layers/wires.ts`: a trail of solder with a bead on each
   hole it covers, its corners square), then the copper side's surface-mount parts and jumpers,
   faded but for those selected, then the top's jumper wires, with dark edges where they go over
   something, then the junction dots a part's body stands over (its artist's `covers`): solder
   under a part goes under it with the wires
5. `over-wires` parts: every other part, then every wire again, faded, so a wire under a part's
   body shows through it (faintly, a solder path most of all, as the parts have pictures to show; a
   selected or hovered one whole, glow and all, faded as one piece with
   the painter's `isolate`, so its highlight carries on under the part), and those junction dots
   over them, faded too; then each fixed-pin part's pins marked (`drawPinMarks`,
   `artists/pin-mark.ts`), and a two-lead part's leads where its body covers their holes (a
   capacitor on neighbouring holes), so a pin under a body shows too; the labels go over them
6. the other junction dots, over component leads too
7. part labels (when `view.partLabels`)
8. part overlays: a chip's pin rings and pin labels, a selected two-lead part's rings round its
   leads' holes
9. the ratsnest (`view.ratsnest`, `layers/ratsnest.ts`), then the lit-up net (`view.highlight`)

The editor then draws the active tool's preview on top (`ToolBehavior.drawPreview`).

The circuit view (`view.style: "circuit"`) is drawn by `drawCircuitBoard()`, stacked the same way so a
click finds what's on top: a flat board with a stripboard's strips tinted by the net each piece
carries (`layers/circuit-view.ts`), chips' boxes, the solder paths and jumpers in their nets'
colours, every other part's symbol, the wires again faded through them, then a dot on every hole a
net reaches (a hollow ring for a pin joined to nothing), the hole rings and notes, labels, overlays
(a chip's pin names, without the rings: `PartLook.pinsMarked`), the ratsnest and the lit net. Parts are drawn
there by each artist's `drawSymbol` (`artists/symbols/`), in the look of the learn/ articles'
schematic:

- a definition's `symbol` (`src/parts/part-symbols.ts`) names it. A two-terminal symbol (resistor,
  capacitors, inductor, diode, LED in its own colour, crystal, fuse, battery, LDR, thermistor,
  buzzer, speaker, on/off switch, push button, motor) goes between a two-lead part's leads or a fixed-pin part's two pins
  (`two-terminal.ts`), turned round when the leads' or pins' labels say its anode or + is the
  second (`symbolReversed()`), with a dashed outline of a fixed-pin part's body round it; a
  potentiometer's or changeover switch's goes across its three pins in a row (`inline-three.ts`),
  on the side its body is;
- everything else is a box (`part-box.ts`): its body's outline with its name, moved clear of its
  pins (or left out), and its pins' names; a chip's box runs from pin row to pin row, its notch at
  pin 1's end, its name down the middle;
- each lead is in its pin's net's colour (`PartLook.pinColor`, from `netColoring().pinColor`), and
  a selected part is drawn in the selection colour;
- everything stays inside the realistic body, so hit tests don't change. A custom part is a box
  with its own name (`shapedDefinition()` drops its package's symbol). `drawPart()` draws a symbol
  when `PartLook.symbol`, which the placement tools' previews set in the circuit view
  (`previewLook()` in `tools/tool.ts`).

### BoardView: showing more than the file

`BoardView` (`board-view.ts`) holds what to mark beyond the file:

- `style`: `"realistic"` (the default) or `"circuit"`, the circuit view for checking what's
  connected: every net in a colour of its own (`net-colors.ts`: the supply rails, from `rails.ts`,
  red, blue and violet, a second rail of a kind paler; other nets from a few colours, each trying
  the one its first pin's name picks and taking another when a net within two holes has it; grey
  for what joins nothing), the parts drawn as schematic symbols or boxes (above). The same parts
  and wires in the same places, so hit tests don't change.
  The editor's view picker's Circuit view or <kbd>V</kbd> (`src/features/board-style.ts`,
  remembered as localStorage `board_style`), and downloads show it as shown
- `partLabels`
- `holeLabels`: each column's and row's label round the board's edge, in the strip between the
  edge and the first holes, as printed on a real board: numbers across and letters down, unless the
  board's `holeNames` say otherwise (Hole names, section 6). The editor and its downloads show them
  (on the solder side too, columns running right to left), and the selection bar names a pad the
  same way (`holeName()` in `hole-names.ts`, "G7"); the MCP server's pictures leave them off, since
  agents count holes from 0
- `selected` and `hovered`: lists of `BoardItem`s, i.e. a part by `ref`, a wire by index, a hole by
  `[col, row]`. A selected wire's handles are drawn only when it's all that's selected
  (`soleSelected()`)
- `startHole`: a placement's first click
- `highlight`: a net
- `ratsnest`: straight dashed lines from pin to pin (`layers/ratsnest.ts`), each maybe `strong`;
  while any is, those are bold and the rest faint. The editor fills it from the requirements
  (below), and only while the Ratsnest switch atop Required connections or <kbd>L</kbd> has it on
  (`src/features/ratsnest-view.ts`, remembered as localStorage `show_ratsnest`, on by default);
  downloads leave it out
- `solderSide`: the board from below instead, for soldering. `drawBoard` then draws something else
  entirely: the board look and holes mirrored left to right (a `flipX` group, which both painters
  support), the component side faded inside that group, and outside it, at mirrored positions so
  text reads the right way, a solder blob on every joint (`solderJoints()`: each pin and lead, each
  jumper's ends, every hole a solder path covers), the solder paths at full strength, a square round each multi-pin part's pin 1, part refs, and a stripboard's cuts as red
  crosses (`layers/solder-side.ts`). The blobs would hide a wire's dark edges, so there a jumper is
  drawn broken by a gap round each joint it only passes over, and runs into the joints it ends in
  (`drawWiresFromBelow()` in `layers/wires.ts`). The editor shows it with the board bar's Solder side button or
  <kbd>B</kbd> (`src/features/solder-view.ts`), and downloads it as shown. It's edited there by the same
  code as from above: `Canvas.toDrawingCoordinates` gives the board's own point under the pointer
  (`Canvas.mirrorX()`), so only what's about the screen itself knows it's mirrored (the arrow keys, previews drawn
  in a `flipX` group). A jumper drawn goes on the solder side (`drawsOnSolderSide()`), Select, Erase, Cut,
  Wire and Solder work there and any other tool turns the view off, and parts behind the board
  can't be picked up (`isWithinReach()` in `placed-parts.ts`). `selected`, `hovered`, `startHole`,
  `highlight` and `ratsnest` are drawn there too, over the joints: a selected part behind the board as
  its outline and a ring round each joint
- `build`: a build guide's step, drawn on the board as it stands then (`buildStepView()`): `todo`,
  what the step still has to do, gets a dashed outline round each part's `extent()`, a glow along
  each wire and a ring on every hole it's soldered into (`layers/build-marks.ts`), those holes
  without solder yet; from the solder side they're rings round bare pads, and its solder paths
  still to run are guides rather than solder. `sockets` names chips not plugged in yet, drawn as
  their empty sockets (`PartLook.socket`, the DIP drawing's `drawSocket()`). `focus` is the one
  thing pointed at, done or not: a solid outline, a brighter glow and haloed rings, with the rest of
  the step faded back (`drawBuildRest()`).

`PLAIN_VIEW` (`{}`) is the plain board. The editor builds its view in
`src/features/board-canvas/editor-view.ts` from `SelectionState`, `DotState`/`LineState` hover,
`ToolState.pendingStart`, `NetHighlightState` and `ViewState`.

### The editor's side

`redrawCanvas()` clears the canvas and calls
`drawBoard(painter, getSaveJson(), editorView())`, so the editor draws exactly what it would
save. A drag moves the part through `setAnchorDots`, so the snapshot already shows it mid-drag.
One `CanvasPainter` is kept for the page, so its hole sprites survive between redraws.

Placed parts don't draw themselves, but they still hit-test. They use the same geometry as the
drawing, so clicking and drawing agree:

- `PlacedStandardComponent.containsPoint` uses `standardPartSpan()`;
- `PlacedAdvancedComponent`'s pins, covered holes and body box come from `advancedPartGeometry()`;
- `Ic.containsPoint` uses the package's edge (`chipBody()`, `artists/ic-package/chip-body.ts`).

### Part artwork

Two-lead parts, chips and the user's own modules are drawn in code by their artists, from what's set on
them: a resistor's bands, an LED's colour, a chip's name. That code draws in see-through white and black
over the part's own colour, with the light turned into the part's frame (`lightFor()`), so any colour is
shaded right and every part is lit from the same corner whichever way it lies.

Fixed-pin parts, modules and dev boards are pictures: SVG files in `assets/icons/components/`, named by
`getIconFile(def)` (the definition's `iconFile`, else `<id>.svg`), a dev board's `dev-<id>.svg`. **They're
generated, never edited by hand.** `npm run part-art` (`tools/part-art/make.mjs`) writes them all, and
`src/board-render/artists/part-art.ts` with them (how tall each part stands, the edge its shadow follows,
whether its pins show in the picture, where a dev board's name goes):

- `packages.mjs`, `connectors.mjs`, `controls.mjs` and `power.mjs` draw a part each, in mm, from above, round
  its body's middle, with `kit.mjs` (moulded blocks, metals, screws, print). A picture is stretched over the
  part's body box, so it keeps the definition's size.
- `modules.mjs` draws breakout modules and dev boards from their 3D looks (`BREAKOUT_LOOKS`,
  `DEV_BOARD_LOOKS`), with `board-parts.mjs` for what stands on them, so the 2D and 3D boards show the same
  thing; the boards' own sizes are in `src/parts/dev-boards.ts`.
- the two-lead parts' and the chip's catalog pictures come from the artists' own drawing.
- no value is printed on a picture (it's every such part's), and no SVG filters are used: resvg and the
  canvas draw gradients, and shadows are a few see-through copies of an edge.

Painters ask for pictures by file name:

- **`CanvasPainter`** uses `browser-icons.ts`. The first ask starts the load and returns nothing,
  so the part draws its stand-in box; when the icon arrives, `redrawCanvas` runs again. A picture drawn
  again at the same size and turn is copied from pixels (`picture-cache.ts`), on whole device pixels.
  One-off drawings (export, thumbnails) `await browserIcons.ready(iconsUsedBy(project))` first.
- **`SvgPainter`** takes an `icons(file) => svgText` function and embeds each icon once.
  SVG export fetches the icons from the site; the MCP server has them baked in at build time.

### Outputs

| Output | Where | Painter | View |
| --- | --- | --- | --- |
| Editor board | `src/features/draw-canvas.ts` | `CanvasPainter` on the page canvas | `editorView()` |
| PNG export | `src/features/project/save-image.ts` (`downloadAsImage`) | `CanvasPainter` on an offscreen canvas at 2× | labels and the circuit view as shown |
| SVG export | `save-image.ts` (`downloadAsSvg`) | `renderBoardSvg` with fetched icons | labels and the circuit view as shown |
| Project PDF | `src/features/project/project-document.ts` (`exportProjectPdf`), its board pictures from `print-board.ts` | `renderBoardSvg`, scaled to the page, or sized in mm (2.54 mm a hole) for the true-size pages, which show the physical outline (`crop: "board"`) | top with labels, the solder side, and the circuit view |
| Shared board's page | `src/view-page/board-picture.ts` | `renderBoardSvg` with fetched icons, shown as an `<img>` (and full screen, `board-zoom.ts`); its Schematic view `renderSchematicSvg` | labels and hole labels on, the circuit view or the solder side; what the page lights up as `selected` and `highlight` |
| Schematic | `src/features/schematic/schematic-view.ts` (the editor), `schematic-export.ts` (SVG, PNG), the project PDF's Schematic section, `mcp/src/board-image.ts`'s `schematicSvg` | `drawSchematic` on a `CanvasPainter`, or `renderSchematicSvg` | dark or paper, pin numbers or not; the editor's selection and lit nets |
| Thumbnails | `src/features/project/project-thumbnail.ts` | `CanvasPainter`, scaled to fit | `PLAIN_VIEW` |
| Catalog pictures | the files above; a custom module's `customPartIconSvg()` (`artists/custom-board.ts`) | `SvgPainter` | n/a |
| MCP pictures | `mcp/src/board-image.ts`, Worker `GET /render.svg` | `renderBoardSvg`, icons baked in | labels on |
| Published builds | `mcp/src/build-posts/board-details.ts`, once when a build is published | `renderBoardSvg` and `renderSchematicSvg`, icons baked in | the top, the circuit view, the solder side, the breadboard and the schematic |
| MCP board view | `mcp/src/tools/show-board-tool.ts`, `show_board` (an MCP App) | that SVG, as a `data:` image in the client's frame | labels on |
| MCP PNGs | `mcp/src/board-png.ts`, `render_board` with `format: "png"` and Worker `GET /render.png` | that SVG, rasterized by resvg (WebAssembly) with fonts baked in; an `area` is cut from the grid (`crop: {from, to, room}`: `SvgPainter`'s `window` leaves out what's wholly outside it, and `room` is canvas round it to cut off again, since resvg draws nothing faded or clipped far outside its canvas, or much bigger) | labels on |

Every picture of a board, but for true-size pages and an MCP `area`, grows by
`boardOverhang(project, view)` (`board-overhang.ts`, adding up each artist's `extent()`), so parts
past the board's edge show whole. It takes the view
because the solder side is mirrored: what passes one side passes the other. The grid's top-left
corner stays at (0, 0), so an SVG's `viewBox` starts at minus the overhang.

`src/project-file/board-size.ts` matches the saved hole counts to nominal preset dimensions in
either orientation, including older grids with an extra row. The 2D and 3D views center the
grid in that outline. Other grids start with half a pitch around the outer hole centers.
The outline grows as needed for corner holes or edge pads. The pitch stays fixed.
`boardSizePx()` measures the grid. The PDF uses the exact `boardMarginPx()` beyond it for
1:1 printing. Wire lengths depend only on hole spacing and the route, independent of the outline.

### Rules

- `src/board-render/` is pure. It may import only `src/project-file/` and `src/parts/`
  (section 2). Anything needing a browser (`Path2D`, `document`, `Image`) belongs in
  `src/features/board-canvas/`. ESLint enforces both.
- Code outside the folder imports from `src/board-render/index.ts` only (the MCP server through
  `mcp/src/editor.ts`).
- Colours from a project file are free text. `SvgPainter` lets only plain colour syntax through
  (no markup, no `url()`), because the Worker serves its SVGs as they are.
- Canvas and SVG differ in a few known ways:
  - SVG text widths are estimates (`fonts.ts`), and an SVG uses its viewer's fonts.
  - Group opacity applies per shape on a canvas, but to the whole group in SVG. Only tool
    previews use it.

### Extending

> **A part's look.** Edit its drawing: a fixed-pin part's in `tools/part-art/` (then `npm run part-art`), a
> module's or dev board's look in `src/viewer-3d/parts/` (the same), a two-lead part's in
> `artists/lead-parts.ts`, a chip's in `artists/ic-package/`. Every output follows.
>
> **A two-lead part's body.** A `LeadPart` in `artists/lead-parts.ts`: its `outline`, its `height` in mm
> (how long a shadow it throws) and `draw`, in the part's own frame, its leads along x, from the body's
> middle and in hundredths of its length. Shade it with `shading.ts` given `look.light`, never with fixed
> light and dark sides, and run `npm run part-art` for its catalog picture.
>
> **A new kind of part.** Write a `PartArtist<YourSavedEntry>`:
> - `layer` (`"under-board"` or `"over-wires"`);
> - `draw`;
> - `drawSymbol`, how the circuit view shows it (a symbol or a box, inside what `draw` covers);
> - `extent`, the box round everything `draw` draws, so pictures make room for what passes the board's edge;
> - for an `over-wires` part, `covers`: whether a point is under its body, so a junction there is
>   drawn under the part with the wires;
> - optional `drawShadow`, `drawOverHoles` (an `under-board` part's feet), `drawPinMarks` (pins its body
>   hides), `drawOverlay` (over everything) and `label` (beside the part).
>
> Put its shaded drawing in a group with `artwork: true`, so the printed board (`ink.ts`) keeps its colours
> as it keeps a picture's.
>
> Then add its `BoardPart` variant in `part-artist.ts`, a line in `ARTISTS` and in `boardParts()`
> (`artists/index.ts`), and its icons in `iconsUsedBy()`.
>
> **A board type.** A `BoardLook` (`paintBoard` for the board and shared copper, a `hole` stamp)
> in `board-looks/`, registered in `board-looks/index.ts`.
>
> **A new output.** Implement `Painter` for the surface (e.g. a PDF painter), then call
> `drawBoard(yourPainter, project, view)`. `SvgPainter` is the simplest example to copy. If it runs
> outside the browser, keep it in `src/board-render/painter/`; if it needs the DOM, put it next to
> `canvas-painter.ts`.
>
> **A new thing to show** (say, highlighting one part's pins). Add a field to `BoardView`, draw it
> in the right layer (or a new layer in `drawBoard`), and fill it in `editorView()` if the editor
> should show it.

## 11. 3D board and viewer

`src/viewer-3d/` builds the board in three.js from a project file, kept apart from the editor on
purpose: it never imports editor state, only the pure layers (the reader, wire crossings, and from
`src/parts/` the definitions, value parsing, colour codes and part geometry: chip pins and the
solder joints of fixed-pin parts come from `part-geometry.ts`, like everywhere else). The scene is in
mm (50 px grid = 2.54 mm pitch). It's loaded on demand, so three.js stays out of the editor's main
bundle. Two things use it: the **3D board** the editor edits on, and the read-only **3D viewer**.

### The model

`board-model.ts` keeps a scene up to date with a project file piece by piece: `update(project)`
rebuilds only what changed, so the 3D board follows an edit at once.

- A part is known by its look: its entry less its place, ref and identity (`partLook()`; a two-lead
  part keeps its span). One that's unchanged is left alone, one that only moved is moved (its
  holder group shifted by whole holes), and anything else is built again. Matching goes by
  `instanceId` first, then by look, so undo's copy of a part reuses the model. A part stands
  lifted where it isn't on the board's face: off the board by `OFF_BOARD_LIFT`, and plugged into
  female headers (`pluggedParts()`, section 9) by `FEMALE_HEADER_HEIGHT`, on top of them; the
  holder is raised, the model unchanged. Its pin tags go up with it (`partLift()`), and a part about
  to be placed is lifted where it would plug in (`liftFor()`).
- A jumper is known by its route as laid out over the others (`viewerWires()`, from
  `layoutProjectWires()`), and is one smooth tube (`tubeGeometry()` in `scene-kit.ts`: a ring of
  vertices at each point of its centreline, mitred at corners) plus one for its two bare ends: two
  meshes, not a rod and a ball per sample. A solder path is one flattened tube on the bottom face.
- The board (slab, pads and holes as instanced meshes, strips and cuts) is built again when its
  size, type or cuts change; the solder joints (two instanced meshes) when the soldered holes do.
  Each part registers its holes with `SceneKit.solder`, captured per part (`SceneKit.capture`), each
  wire its ends, each solder path every hole it covers; every one gets a fillet underneath and a
  solder fill on top.
- What's shared (`SceneKit`'s unit shapes and cached materials) is never disposed with one part
  (`SceneKit.isShared`, `dispose.ts`).
- A wire's insulation stops short of each end, as a stripped jumper's does, and the bare tinned
  copper bends down into the hole to its joint underneath, so a wire end reads as soldered there.
- `buildPart()` builds any placed part (The parts' models, below), as one mesh per material.

### The parts' models

Each part is modelled in code as its real package, at its real size in mm; there are no model files.
Two-lead parts are picked in `build-standard-parts.ts`, chips and dev boards in `build-ics.ts`, fixed-pin
parts in `build-advanced-parts.ts` and, by definition id, `build-catalog-parts.ts`. The builders are in
`src/viewer-3d/parts/`, most in a file of their own, and are made of the same few things:

- **Solids**, plain geometry with no materials: `shapes.ts` has blocks, prisms raised from an outline,
  lofts, turned solids (`lathe()`), threads, nuts and bent strips of metal; `moulding.ts` what's hollow or
  lying down (openings cut into a face, open trays). A real edge is never quite sharp, and the light it
  catches is most of what makes a part look real, so theirs are chamfered a little and shaded round
  (`weighNormals()`).
- **Materials**, from the `SceneKit`, so that parts share them: `paint()` for what isn't bare metal,
  `metal("tin")` and the like for what is, `printed()` and `paintedTexture()` for artwork. The stage's light
  is strong (`board-stage.ts`), so `paint()`, and `ink()` for what's painted on a texture, take the colour
  as it should be *seen* and darken it to suit. `leadMaterial` and `goldPinMaterial` are only for leads and
  pins: picking, see-through and the marks tell a pin from a body by them (`isPinMaterial()`).
- **What parts have in common:** `parts/hardware.ts` (screws, nuts, bushings, shafts, lugs, cable wires),
  `packages.ts` (epoxy and what's marked on it), `part-geometry.ts` (straight pins), `header-pins.ts`,
  `pcb.ts` (a module's own circuit board: its mask, tracks, print and plated holes) and `pcb-parts.ts` (the
  small chips, resistors, buttons and sockets on one).
- **Modules** are a board on pins with a `ModuleLook` (`buildModuleBoard()` in `custom-module.ts`): the
  catalog's are in `breakout-module.ts` and `display-module.ts`, and one the user made is a board of its
  colour with its name and its pins'. Dev boards have looks of the same kind in `dev-board.ts`; one that's
  not in the catalog gets a plain board that fits its size.
- **One mesh per material.** A model is put together from many small solids and then merged
  (`mergeMeshes()` in `merge-meshes.ts`), so a part is a few draw calls however much detail it has. What's
  see-through (a lens, a label) stays apart. Seen through, a part is outlined by its pieces at least 5 mm
  across (`outlinedPieces()`); one that's nothing but edges, as a thread is, stays out of that with
  `geometry.userData.outline = false`.

> **Extend: add or change a model.** It's built in the part's own frame: a fixed-pin part's anchor pin at
> the origin and its others at their `pinOffsets`, a two-lead part's start hole at the origin and its end
> hole on +x, a chip or dev board unturned round the middle of its pins; y = 0 is the board's top face.
> Keep the body over the part's own footprint, as its 2D artwork has it, and a module that can stand
> upright within its `uprightBody` (`tests/upright-modules.test.mjs` checks those). Where a wire's end is
> fastened to a connector is in `wire-stack.ts` (`PLUG_HEIGHTS`, and a screw terminal's openings): change
> the two together.

### The 3D board

The view picker's 3D (or <kbd>3</kbd>, or the header's 3D view, which reads Layout view while it shows) shows the board in 3D instead of
flat, edited the same way: it's another view of the same editor, not a separate one. The tools,
selection, selection bar, menus, Nets panel, undo and shortcuts are all the flat board's own.

- `src/features/board-3d/board-3d.ts` turns it on and off (`ViewState.board3d`, remembered as
  `board_3d`; it, the circuit view and the solder side take turns), loads
  `src/viewer-3d/board-editor-3d.ts` the first time and keeps it, and on every redraw hands it the
  snapshot with what to mark (`onRedraw`). `src/ui/board/Board3dView.tsx` gives it its place on the
  page (`attachBoard3d`) and the camera dock: preset views (Angled, Top, Front, Bottom: from below,
  mirrored as the flat Solder side), a picture (PNG) and the model (.glb).
- `BoardEditor3d` (`board-editor-3d.ts`) is the model, the marks, a stage that draws only when asked
  (`board-stage.ts`: the board's shadows only when the board changes) and a camera the editor moves
  (`camera-rig.ts`: turn round a target, pan keeping the grabbed point under the pointer, zoom toward
  the pointer, presets fitted to the model's real bounds). It answers `pick(x, y)`: the board's face
  under the pointer and the part or wire in front, with whether a lead or a pin was hit.
- **Input** (`board-3d-input.ts`): the 3D canvas takes the flat board's own input code (select.ts,
  board-touch.ts, hover.ts); `Canvas.pointerMapper` aims each event so the flat hit tests find what's
  seen: a part's body maps to a point inside its outline clear of its pins (Select picks it up,
  Erase removes it), a lead or header pin to its hole (a drag from it draws a wire), with a wire tool
  a part to its nearest pin, a wire to the nearest point along its middle, anything else to the
  board's face. A dragged part follows the level it was grabbed at, so it stays under the pointer.
  A part counts only where it's seen: from below, the pick skips parts (their lead tips poke through,
  nothing more), and at each point a pointer was mapped to, `findPartAt()` finds only the part seen
  there (`Canvas.pointerMapper.seenPartAt`; `topPartAt()` is the flat test without it), so a click on
  the board beside a part, or through the board, never selects, erases or moves it.
  The view moves through its own `BoardNavigation`. Drag bare board to turn, middle-drag or hold
  Space to pan. Right-drag defaults to pan on Mac and turn elsewhere. The Controls panel saves
  the override in `board3d_right_drag`. Shift+right-drag always pans. A right click without
  dragging opens the menu. The wheel follows the editor's zoom preference. One finger turns it, two pinch, pan
  and twist, and a finger moves a part only once it's selected.
- **Drawing from below.** The 3D board says when the camera goes under it (`onFaceChange`), kept as
  `ViewState.board3dFromBelow`: a jumper drawn then goes on the solder side (`drawsOnSolderSide()` in
  `wire-tool.ts`, which `newWireStyle()` asks), the wire tool's status says so, and only jumpers on
  that face passing over a hole count as connecting there (`connectsAt(dot, side)`, as
  `splitWiresAt` splits only those). The marks lying on the board (a route being drawn, rings,
  handles, the selection box, ratsnest arcs) go on the face being viewed; a solder path being drawn
  is a trail with a bead on each hole it covers, on that face.
- **Marks** (`board-3d-marks.ts` in the editor, `board-marks.ts` in the viewer): the flat board's
  `editorView()`, the part under the pointer, and the active tool's `preview()`. Parts and wires
  glow (a fresnel tint over their own surfaces: selected, under the pointer, about to be erased, on
  the lit net); holes get rings drawn through everything; a part about to be placed stands where it
  would go, see-through (each look built once and moved from hole to hole); the wire being drawn
  runs along its route; the ratsnest is dashed arcs over the board; the hole names run round the
  board's edge.
- **Names** (`board-labels.ts`, HTML over the canvas, so they're sharp at any zoom or angle and
  never hidden behind a part): part labels (the Labels switch, the part under the pointer), and pin
  names, since the flat board's printed ones can't be read on a 3D board turned at an angle, and
  aren't there at all from below. `pinFocus3d()` in `board-3d-marks.ts` says whose pins: the part the
  pointer rests on (its body or a pin seen there; from below, the part with a pin in the joint under
  it) and the selected one; `pinLabels3d()` gives each pin's text as the flat board prints it (a
  chip's number and name, a part's pin name or number, a pin block's named pins, a polarized lead's
  K or +). Each tag sits by its pin on the face toward the camera, hung off it away from the part's
  body (a row of pins' tags to one side of the row, which side worked out from the model's box), its
  near edge just past the pad. Tags that would overlap are left out by priority (the pin under the
  pointer's never, then the selected part's, then the part under the pointer's); a row's tag first
  tries the other side of its pin. A part's name goes above its tags, and other names in their way
  are left out. What's only under the pointer fades in once the pointer has rested on it
  (`WAIT_MS`) and lingers a moment after (`LINGER_MS`), so passing over parts, or the gaps between a
  chip's legs, doesn't flash names on and off.

### The read-only viewer

`src/viewer-3d/viewer-3d.ts` is the full-window viewer (View › 3D Viewer, and the `view/` page),
opened by `src/features/open-3d-view.ts` on a snapshot of `getSaveJson()`. It builds the board with
the same model (`build-scene.ts`, joining old-style bends of two wires into one), and has its own
toolbar (screenshot, 3D export, open file, close; icons only on a phone) and an Angled/Top/Bottom
switch over the bottom of the view.

`src/viewer-3d/turntable.ts` is a board to look at with nothing round it: it spins slowly until somebody takes
hold of it. The `embed/` page shows it in a frame, and a build post's picture of the board is taken with it
(Build posts, section 8), always the same way for the same pose.

### Export

Export 3D saves the board as a glTF binary (`.glb`, `export-model.ts`): a copy of the scene's board
without the editor's marks, scaled from mm to metres (glTF's unit), its instanced meshes (the holes)
turned into plain meshes, since not every program reads glTF instancing. An LED's lens leaves out its far
wall, drawn here only as seen from inside, which glTF can't say. three.js's GLTFExporter is
loaded only when it's used. Each part is its own object, named as the component list names it ("R1
Resistor 10kΩ", from `partList()`), beside Board, Wires, Solder paths and Solder joints, so other
programs' outliners read like the board.

### The build video

File › Make Video, or Video in the 3D view, makes a project into a short video, 15 to 30 seconds and 1080 × 1920
unless it's asked to be otherwise: the bare board, everything going on it in the build guide's order, the power
coming on, and a card with the project's name and the site's address. All of it is made on the page, and nothing is uploaded. `src/build-video/`
does it from a project file, a frame after another as fast as the machine can, so a slow one makes the same
video, only later. It's loaded when it's asked for, and used through its `index.ts` (`makeBuildVideo()`).

| File | What it does |
|---|---|
| `options.ts` | what it may be asked to be, pure: its shape (upright, square, wide), text (all, the end card only, none), length, camera, background, size, power, sound and who it's by. `readVideoOptions()` fills in what's missing |
| `storyboard.ts` | what happens when, pure: `buildSteps()` as arrivals with their times, the captions, which side is seen, when the power comes on. The same up to then whether the circuit runs or not, which is only known later |
| `cast.ts` | moves the pieces of one `BoardModel`: a part drops in, a chip goes into its socket, a wire is run, solder flows, strips are cut |
| `camera-path.ts` | the camera's way round: how far off the board needs it to be, and where the lamps are in clear sight as they come on |
| `film.ts` | the stage: draws the board as it is at a time, lit by `LiveCircuitLayer` once it's on |
| `take.ts` | runs the circuit in its worker while the building is filmed, a frame of the video at a time. One that does little by itself has its buttons and switches tried, and the one that does most is worked. One that can't be simulated whole (a part with no model, a sketch that doesn't run), or with nothing to see, has no take: the video then ends with the finished board, and neither it nor the dialog says anything of power |
| `titles.ts` | the words over it |
| `picture.ts` | each shape's size and where everything goes in it (`pictureOf()`): the words clear of where the apps lay theirs, beside the board in a wide one, and without words more room for the board. A new shape is an entry here |
| `soundtrack.ts` | its sound, made with an `OfflineAudioContext`: clicks, zips, and the circuit's own tones |
| `record.ts` | encodes it with WebCodecs and puts the file together with [mediabunny](https://mediabunny.dev): H.264 and AAC in an MP4, else a WebM. A browser without an AAC encoder (Firefox, Chrome on Linux) gets one in WebAssembly, fetched only then |
| `make-video.ts` | puts it all together, says how it's getting on, and stops when told |

The editor's side is `src/features/build-video.ts` (the open build, with its circuit set up as Simulate last had
it) and `src/ui/dialogs/VideoDialog.tsx`, which starts making it at once, as the last one was asked to be (localStorage `video_options`), shows it as it's
made and then plays it, its options beside it (`VideoOptionsFields.tsx`). For the film a
part plugged into its own socket or header is a piece of its own in its model (`asPluggedIn()`, `scene-kit.ts`).
`tests/build-video.test.mjs` tests the plan. To see a change, make a video on the dev server; without a graphics
card that takes minutes.

## 12. MCP server

`mcp/` is a separate npm package (`perfboard-designer-mcp`, Node 22+) that lets AI agents design
boards. It runs two ways:

- `src/server.ts`: stdio, local;
- `src/worker.ts`: a Cloudflare Worker with stateless Streamable HTTP at `/mcp`
  (`wrangler.toml`; `npm run worker:dev` / `worker:deploy`), plus `GET /render.svg` and
  `/render.png`, and stored projects: `POST /projects`, `GET /<id>.json`, `.png` and `.svg`,
  served at `projects.perfboarddesigner.com`. The Worker checks that a snapshot exists
  before using any cached picture (`edgeCached()`). `/account/snapshots` lists and deletes
  account-owned snapshots. The private owner key never enters the public listing.
  Workers Logs are on (`wrangler.toml`'s `[observability]`, 7 days, query strings left out, visitors'
  IP addresses kept, as the privacy policy says), and `request-log.ts` adds a line naming the tools
  each `/mcp` request calls, never their arguments, to find what's slow.

The stdio server works without the Worker. It points at it only for two extras, set in its
environment: `PERFBOARD_IMAGE_URL` (`make_share_link`'s `image`) and `PERFBOARD_PROJECTS_URL`
(`store`), each the public one unless set, `off` for none. `createServer()` takes both as optional,
and `make_share_link` offers agents only the ones there are.

Tool code must not use Node APIs, because it also runs on the Worker. **It depends on the editor,
never the other way round**, and only `mcp/src/editor.ts` imports the editor's source, so that
dependency is listed in one place.

| File | Role |
| --- | --- |
| `create-server.ts` | wires tools and resources together for either entry point |
| `tools/catalog-tools.ts` | `list_parts`, `get_part` |
| `tools/project-tools.ts` | `new_project` (a perfboard, a stripboard or breadboards), `edit_project`, `get_project` |
| `layout-source.ts` | which build a tool works on, its board or its breadboard (The breadboard, above) |
| `op-holes.ts` | the holes `edit_project`'s ops and `render_board`'s `area` give, by a breadboard's printed names, a pin's or as `[col, row]`, read as `[col, row]` |
| `tools/autoplace-tool.ts` | `autoplace`: the editor's auto-placer (`src/project-file/autoplace/`) on the parts the project plans but hasn't placed, `refs` for some of them, `boards` for which breadboard they go on, `seed` for another layout, `fromScratch` to lay the whole build out again (`forWholeLayout()`, as the editor's Redo layout); what it places goes on as `edit_project`'s `add_part` by ref (one op at a time if all at once is refused, reporting the refused) and `add_cuts`, the breadboards it adds or moves as `set_breadboard`, reported in `breadboards`, so every rule of placing a planned part holds, and `boards` in the reply says which parts are on which breadboard; `dryRun`, `settings` (`options.ts`'s value lists), `effort` by default the editor's unless the server has its own (`createServer()`'s `autoplaceEffort`: `"fast"` on the Worker, whose CPU time is paid for); only its words are the server's |
| `tools/autoroute-tool.ts` | `autoroute`: the editor's autorouter (`src/project-file/autoroute/`, from scratch with `from-scratch.ts`) on the nets in `expectNets` (made into required connections by `expected-nets.ts`'s `expectedRequirements()`, every other pin required unused, so a stripboard's strip is cut away from it as `expectNets` means, and saved in the project as them), else the project's saved requirements; `dryRun`, `only`, `settings` (`options.ts`'s value lists); on a breadboard `underParts` names the parts over jumpers' ends, to be plugged in after them; only its words are the server's |
| `checked-project.ts` | the board checked, and its nets, as `new_project`, `edit_project`, `autoplace` and `autoroute` reply with it |
| `tools/board-tools.ts` | `validate_project`, `get_nets`, `get_pin_positions`, `get_build_steps` (the build guide's steps, with how `set_build_order` names each thing and each wire's `length` to cut), `render_board` (text or PNG) |
| `tools/simulate-tool.ts`, `simulation-words.ts`, `simulation-replies.ts`, `simulation-plot.ts` | `simulate`: the editor's simulator (`src/simulation/`) run through a plan of actions, measurements and expectations, a sweep, or the board held beside its schematic; the verdict first. Bounded by work, not time (`SIMULATION_WORK`); only its words and its chart are the server's |
| `tools/share-link-tools.ts` | `make_share_link` (link + `image` URL, `page` for a project with a description, optionally stored too), `read_share_link` |
| `tools/show-board-tool.ts`, `board-view/` | `show_board`: an MCP App (`ui://perfboard/board-view.html`) showing the user the board (or, `view: "schematic"`, its schematic) in the chat; the picture goes in the result's `_meta`, for the page only, and `view.ts` (bundled for the browser into `view.html`) speaks the MCP Apps messages itself |
| `tools/schematic-tools.ts`, `schematic-spec.ts` | `get_schematic` (its parts, nets, unused and unconnected pins, problems from `schematicChecks()`, and how far the board has got); `edit_project`'s `set_schematic` (`schematicFromSpec()`: the circuit an agent gives, pins read as `expectNets` reads them and by their symbol's names, a transistor's B, C and E, laid out by `layoutSchematic()`; or `fromBoard`) and `remove_schematic`. While a project has one, `applyEdits()` keeps it and the requirements in step (`schematicInStep()`), `add_part` with the ref of a part drawn but not placed places it as drawn (its identity the symbol's), and `expectNets` are never saved over its connections |
| `board-image.ts` | SVG pictures via the board renderer (`schematicSvg()` the schematic's) |
| `board-png.ts` | PNG pictures: that SVG rasterized by resvg-wasm, which each entry point hands over (`setResvgWasm`); `schematicPng()` for `render_board`'s `view: "schematic"` |
| `image-requests.ts` | the Worker's `GET /render.svg` and `/render.png`, a board from a share link's parameters |
| `project-handles.ts` | projects kept under a `projectId` (memory on stdio, a Durable Object each on the Worker) |
| `stored-projects.ts` | stored projects: a frozen copy under a short id from a name, a hash added when it's taken; `ProjectStorage` is a Durable Object each on the Worker (`StoredProjectHolder`, deleted after a year unopened), the hosted server's HTTP API on stdio |
| `project-requests.ts` | the Worker's `POST /projects` and `GET /<id>.json`, `.png`, `.svg` |
| `accounts/` | the Worker's optional accounts (`docs/accounts.md`): `google-id-token.ts` checks Google's ID token, `session.ts` signs the session cookie, `account-holder.ts` is a Durable Object per user (their projects, revisions, share keys, ban, email choice), `live-links.ts` one per live link's key (whose it is), `user-index.ts` the users list for `ADMIN_EMAILS`, `email-consent.ts` the email choice, unsubscribe links and page, `account-requests.ts` the `/account`, `/admin`, `/live/` and `/unsubscribe` routes. Worker only, off until `GOOGLE_CLIENT_ID` and `SESSION_SECRET` are set |
| `build-posts/` | the Worker's optional builds site and what publishes to it (`docs/build-posts.md`): `publish.ts` an author's own posts (`/account/builds`), `moderation.ts` the maintainers' (`/admin/builds…`), `readers.ts` what readers send (reports and counts, and on to the rest), `reactions.ts` reactions, one of each kind for an account, `comments.ts` reading comments, `comment-requests.ts` writing, deleting and reporting them, `comment-moderation.ts` moderating them, `posts.ts` reading posts, `database.ts` the D1 tables, which it makes and updates itself (`VERSIONS`), `files.ts` the photos and pictures in R2, up to a storage limit (`storageLimit()`), `flags.ts` what looks suspicious, `photo-check.ts` a photo's type and size, its metadata taken out, `board-details.ts` what a page says of its board and its pictures, made once (`DETAILS_VERSION`), `page-cache.ts` pages kept for 2 minutes, `webhook.ts`; in `site/` the pages, each a function to whole HTML (`html.ts`'s `html` escapes whatever it's given), their style, their one script (`browser/site-page.ts`) and the sitemap and feed. Worker only, off without its two bindings |
| `edit-ops.ts`, `edit-project.ts` | `edit_project`'s ops: all or none, one function per op (`set_board`'s `offBoardSpace` and parts and jumpers off the board follow `src/project-file/off-board.ts`) |
| `validate.ts`, `problem-messages.ts`, `expected-nets.ts` | the checks: the file as written, then the shared board checks (`src/project-file/board-checks.ts`) in agents' words; `expectNets`, and `expectedRequirements()`, the required connections they're saved as |
| `project-source.ts` | how tools are given a project (`projectId` or the whole file) and their shared inputs; `keptProject()` keeps a given one to change it, `readBack()` refuses a change the editor's reader would lose part of, `keepExpectNets()` remembers `expectNets` and saves them as the project's required connections (`withExpectedNets()`) |
| `render-board.ts`, `nets-report.ts` | text drawing of a board (each of several breadboards on its own, under the numbers and beside the letters printed on it); nets as agents name pins |
| `project-summary.ts` | a board in words, for every reply: what several breadboards are like and which parts are on each |
| `guide.ts` | `INSTRUCTIONS` (keep under ~2 KB) and the full guide; keep the two in step |
| `resources.ts`, `examples.ts` | served documents and example projects |

`build.mjs` bundles the server, the editor's pure code and the SDK into `dist/server.js` and
`dist/worker.js`. It also bakes in the docs, the example projects, `show_board`'s page (`board-view/view.ts`
bundled for the browser into `view.html`) and the part icons, the icons
with their `<metadata>` stripped, and the fonts in `mcp/fonts/` that PNG pictures draw text with
(Noto, cut down to the characters boards use). The Worker's bundle also has the builds site's own style, script,
consent banner and fonts (`SITE_ASSETS`), each named with a fingerprint of what's in it. It copies resvg's WebAssembly to
`dist/resvg.wasm`: the stdio server reads it the first time it draws a PNG, and the Worker is
uploaded with it as a compiled module (Workers can't compile WebAssembly at run time).

> **Extend: add a tool.** Register it in the right `tools/*.ts` group with a zod input schema and
> a description written for agents. Take `projectId`/`project` through `project-source.ts`, and
> format replies with `reply.ts`. Facts about parts belong in the definitions, not in `mcp/`.
>
> **Extend: add a validation check.** A check of the board goes in the shared
> `src/project-file/board-checks.ts` (see Board checks), so the editor shows it too; only one that
> needs the file as written goes in `validate.ts`.
>
> **Extend: add an example.** A v3 file in `examples/`, its id in `build.mjs`'s `EXAMPLES` and
> in `src/examples.ts`. Keep it valid with its `expectNets`.

Check server changes with a throwaway script outside the repo that drives the built
`dist/server.js`. `.mcp.json` runs that file as the `perfboard` server, so rebuild after a change.

## 13. Conventions

- **Shortcuts** go through `ShortcutRegistry` (`src/features/shortcut-keys.ts`): the editor's in
  `src/features/keyboard-shortcuts.ts`, a control's own with `useShortcut()`. The legend
  (`ShortcutsLegend.tsx`) lists them. No ad hoc `keydown` listeners. While a dialog is open, keys
  don't reach them (`Modal` stops them).
- **Canvas coordinates:** map mouse events with `Canvas.toDrawingCoordinates(e)`, never raw
  `clientX`/`clientY`. It accounts for the canvas's CSS scaling and the margin for parts past the
  board's edges.
- **DOM:** the page is React's. The core touches only the board's canvas and viewport and the
  short-lived elements it makes itself (download links, `pick-color.ts`'s input); it never looks
  elements up by id. Give it state for the UI to read instead.
- **React:** function components, one per file; read core state with `useEditor`, keep UI-only
  state in a component or a `src/ui/lib/store.ts` store, and call core functions to act.
- **Comments** say why, in plain sentences, at the top of a module and above anything non-obvious.
  Match the density of the code around you.
- **Layers:** `npm run lint` enforces the layer rules (section 2). If it stops an import, the fix
  is to move the code to the right layer, not to silence the rule.
- **Checks before a change is done:**
  - editor: `npx tsc --noEmit` and `npm run lint`;
  - server: `cd mcp && npm run typecheck && npm run build`.
- **Testing:** `npm test` runs the tests of pure code (Auto-place, Autoroute, build posts…) with Node's built-in runner and Vite.
  Check UI changes in the browser (`npm run start`, `/app/`) with `examples/*.json` through File › Import.
- **Videos:** `tools/demo-video/` films the editor from scripted scenes (demo and
  tutorial videos). It isn't test tooling and adds no dependency: it uses a Playwright and ffmpeg
  already on the machine. The narrated demo video is made by `demo/` (`demo/README.md`): its scenes
  filmed with that recorder, paced to a voice-over from a local text-to-speech model, with music it
  synthesizes and a cut it makes with ffmpeg; its lighter copy in `assets/video/` plays on its own page
  (`/watch/`) and the landing page.
