# Testing the editor with a coding agent

Run `npm test` for the regression tests of the pure code (Auto-place, Autoroute, build posts). Check the
editor in a real browser too. This page covers how to start the editor, put a known board
on it, wait for it, drive it, and read back what it holds, without guessing from pixels.

Keep temporary browser scripts outside the repo. No extra test dependencies are needed.

## Start it

```bash
npm run start                              # http://localhost:3000/app/ (/ is the landing page)
npx vite --port 3020 --strictPort          # a second dev server beside the user's own
PERFBOARD_PROJECTS_URL=off npm run start   # snapshot links off: nothing reaches the public storage
```

For local snapshot reads, run `cd mcp && npm run worker:dev` and start the editor with
`PERFBOARD_PROJECTS_URL=http://localhost:8787 npm run start`. Creation also needs accounts
configured on both sides (see [accounts](accounts.md)). Check a guest can open a snapshot
and copy a self-contained link, but only a signed-in session can POST a snapshot. Check that
signing in from Share keeps the selected tab and target. On both MCP transports, verify that
`make_share_link` with `store: true` or `storeAs` also returns a public snapshot without a session,
and that omitting both makes no storage request.

Publish the same board with the same requested id from two accounts and anonymously through
MCP. Verify the three ids differ. Sign in as the creator in another browser. Cancel a deletion,
then confirm it. Check the listing, JSON and previously viewed SVG and PNG links, including
that the other two copies still open. Another user's DELETE must fail. Republishing must leave
the deleted URL inactive. Check the public listing contains no owner data.

A production build: `npm run build && npm run serve`. It has no `window.__perfboard` (below); the
ready signal works in both.

## Put a board on it

Open the editor with the board in the link: `/app/#name=<name>&json=<percent-encoded project file>`.
`json` must come last. The editor opens it as a new stored project (a copy), so nothing else changes.
In Node:

```js
const file = JSON.parse(fs.readFileSync("examples/perfboard-555-blinker.json", "utf8"));
const url = `http://localhost:3000/app/#name=Blinker&json=${encodeURIComponent(JSON.stringify(file))}`;
```

A fresh browser profile starts with empty storage, and so with an empty untitled board. Link
formats in full: docs/share-links.md. The same fragment on `/view/` opens the page that shows a
shared board for reading (`src/view-page/`); it has no `window.__perfboard`, so read its text.

The examples, as the editor reads them (nets join two or more pins, as the Nets panel counts them;
"unconnected" counts lone pins):

| `examples/` | Board | Parts | Wires | Nets | Unconnected pins |
|---|---|---|---|---|---|
| `perfboard-555-blinker.json` | perfboard 20×15 | 11 | 13 | 8 | 0 |
| `perfboard-555-blinker.json` | half-size breadboard | 11 | 15 | 8 | 0 |
| `stripboard-555-blinker.json` | stripboard 20×15 | 11 | 6 | 8 | 0 |

The two `demo/fixtures/board-checks-*.json` boards are made of deliberate mistakes, one of each kind the board
checks find (`src/project-file/board-checks.ts`): opened, the Nets panel shows 39 problems (6 of
them errors), 10 notes under Worth a look, 1 part in backwards, 13 pins not connected and 1 wire
connecting no pins on the perfboard one, and 4 problems and 1 note on the stripboard one. The MCP
server's `validate_project` reports the same, worded for agents.

The perfboard blinker's nets: GND (C1.- C2.2 C3.- C4.1 D1.K J1.2 U1.1), VCC (C3.+ C4.2 D2.K R1.1
U1.4 U1.8), TRIG/THRESH (C1.+ R2.2 U1.2 U1.6), CTRL (C2.1 U1.5), DISCH (R1.2 R2.1 U1.7), OUT
(R3.1 U1.3), D1.A–R3.2 and D2.A–J1.1; the stripboard blinker has the same ones. If one of these numbers changes, something changed how boards are read or connected.

### Board appearance regression checks

- On each 555 example, save the values of `__perfboard.project()` and `__perfboard.nets()`.
  Open **Setup → Board → Appearance**. Try a preset and cancel. Check the file is unchanged.
  Apply a different finish. Only `board.appearance` should change. Compare nets and strip cuts,
  undo once, redo and reload.
- On a fresh project and the perfboard 555 example, check Green FR-4 is selected with tin on
  both sides, round pads, white silkscreen, rounded corners, mounting holes and no edge pads.
  Check the fresh grid is 24 × 18 on a 70 × 50 mm board and the example keeps
  its saved grid. On the 5 × 7 cm preset, check all 18 × 24 pads remain usable.
  Choose **Single** and **Square**. Only the underside should have square metal pads. Compare
  Layout, Solder side, both 3D faces and a downloaded SVG. Switch to a custom 10 × 10 grid,
  check the corner drills remain visible and undo the resize.
- On a custom 32 × 22 perfboard, start with mounting holes and edge pads off. Check the
  preview changes from 81.28 × 55.88 mm to 90.08 × 58.68 mm with edge pads alone and
  92.28 × 60.68 mm with both. Apply, reload and verify all 704 grid holes remain.
  Turn both off and check the outline returns to its initial size. On stripboard, only
  the mounting option should be available. Check a pre-update custom file with a saved
  but inactive mounting flag opens without added margins.
- Create a new project with a custom color. Check the preview and the created board match.
  Switch to the breadboard and back. The appearance belongs to the soldered board alone.

- On an 18 × 24 board, pick a brass M3 spacer and click a corner drill. Drag a second
  spacer from a grid hole to another corner in the angled 3D view. Check both faces,
  undo, redo and reload. The two spacers should have `cornerMount: true` and no pins.
  Check that an occupied drill refuses another spacer, the adjacent pads remain usable
  and a resize to 14 × 20, then 32 × 22, moves the spacers with their corners.

### Schematic regression checks

Choose **Open an example** from an empty perfboard, breadboard and schematic in turn.
Each should open the 555 project in the same workspace without a prompt. After reloading, check that
`schematic()` has 11 symbols, 8 nets, no problems and `outOfStep: false`. All 8 nets
in `requirements()` should be wired. Compare the pins on each net before and after each
check below, undoing the edits between checks.

- Select D2 and press Down twice. The supply wire should still join C3, C4 and U1.8
  along its length. Undo should restore the original wire geometry.
- Select D2 and Shift-click the bottom ground wire near its middle. Press Down twice.
  Both D2 and that wire should move two grid steps and stay selected as new bends appear.
- On the board, change J1's first pin name from `+` to `VIN`. Check the symbol, then
  double-click it and change the name to `BATTERY_INPUT`. The wider symbol should
  keep both wires attached. Check the names on both sides after Undo and Redo.

- Drag U1 from (24,16) to (26,18), then try turning and mirroring each symbol separately.
  Confirm the pin groups stay identical. Move the OUT segment down two steps. Look for
  missing connections and lines hidden under the chip. Try inserting a resistor in a
  straight wire and at a T-junction. Only the clear stretch should accept it.
- Right-click R3 to lock it. Try moving it, reload, unlock, then double-click its value
  and enter `1k`. Check the part on the board keeps its identity and anchors. Undo. Replace
  it with `100nF`, undo, duplicate it and press Escape before placing. Compare the saved geometry.
- Press A and try `10k resistor`, `red LED` and `100nF`. Star a part, reopen the picker and
  place it. Shift-select two resistors and set their values together. Check one undo restores both.
- In Both, select TIMING in the schematic and VCC on the board. Check that the corresponding
  pins light on the other side. Double-click TIMING and rename it with and without the checkbox.
  Short U1.1 to U1.2 on the board. Expect a conflict and six of eight correctly wired nets.
- Try both layout modes and a group such as `Output: D1, R3`. Verify locked parts, annotations
  and board coordinates survive. Compare the drawing after Undo with the original. Repeat at
  320 and 390 CSS pixels wide and check the selection bar and the More sheet.
- Start a project in either workspace. Test older JSON and compressed share links without a
  schematic. Draw from the board explicitly and compare the entire board before and after.
  When opening a file with different saved requirements, check an ordinary geometry edit
  preserves them until a source is chosen.

### Auto-place checks

Load a copy of `perfboard-555-blinker.json` with its parts, wires, pad notes and `breadboard`
removed. Keep `schematic` and `requirements`. The empty board offers **Auto-place the 11 parts
from the schematic**. With **Wire it too** on, expect 11 parts, all eight required nets wired
and `requirements().status === "match"`. The summary's **Undo** takes off wiring and parts.
Ctrl+Y twice puts both back. With **Wire it too** off, only the parts appear and the ratsnest
shows what's left. Repeat on a half-size breadboard (U1 across the channel) and on a copy with
the board changed to a 20×15 horizontal stripboard with no cuts.

- **IC mounting.** In Auto-place settings select Direct solder. Save and place, then check
  `project().placedIcs` for `mounting: "direct"` on U1. Undo the placement, reload and verify
  the preference survives.
  Restore Defaults and check that newly placed DIP chips use sockets. On breadboard the
  mounting choice is hidden.
- **Jumper clearance.** On a soldered board, draw a top jumper between the pin rows of U1.
  Click the warning in Nets and check that it highlights U1 and that wire. Check both mounting
  styles. A solder path or solder-side jumper there should leave the warning clear.
- **Existing copper.** On a 10×4 horizontal stripboard put R1 from [0,0] to [0,3] and R2 from
  [9,0] to [9,3]. Require both pairs of corresponding pins to stay connected. Plan R3 with both
  pins unused. Auto-place R3 with wiring off. Rows 0 and 3 must stay intact. Repeat with board
  dimensions and coordinates transposed and vertical strips.
- **Dense packing.** On an empty 8×8 perfboard plan 16 resistors with no nets. Quick Auto-place
  should fit all 16. Repeat with 24 on a 12×8 board. Shrink the board and check any leftovers
  are reported. With space around the board, check that only leftovers go off it.
- **Candidate validation.** Use the 555 copy on a 20×15 horizontal stripboard, keeping the original
  pad notes this time. In the pure `autoplace()` call use Quick (`effort: "fast"`) and seed 32.
  All 11 parts should survive checks, including U1, and all eight nets should route. Repeat with
  a stationary clock and a running clock. Parts, cuts and routing estimates should agree.
- **Routing repair.** Use the same circuit on a 10×10 perfboard without pad notes, default seed
  and Thorough effort. Check all 11 parts fit, all eight nets route, and the reported connection
  count matches the fast autorouter on the returned placement. Repeat with seed 2 to exercise
  the fallback to the Quick result when the longer search misses connections.

### Breadboard checks

Open the 555 example and click **Breadboard** in the header (`#showBreadboardBtn`). Check that
the half-size breadboard has 11 parts and 15 jumpers with U1 spanning columns 14–17. Expect
all 8 nets wired and no problems. Switch to **Perfboard** and check for the same 11 instance
IDs and 8 wired nets with 13 wires. Reload and verify both layouts are still complete.

For the placement checks, remove the top-level `breadboard` field from a temporary copy before
loading it. The empty breadboard should offer to place all 11 parts. Place U1 with pin 8 at
`[10, 7]` (pins 1–4 in row 10, 5–8 in row 7), then check the following.

- A resistor with both leads in column 15, rows 11 and 13, is shorted out (one strip) and shows as an
  unexpected connection. Undo it.
- Drag from U1.8's hole to `[14, 0]` (the top + rail): the wire starts at `[10, 6]`, the strip's
  nearest empty hole, and `nets()` puts U1.8 on it.
- Click **Perfboard**, then press Ctrl+Z: the breadboard comes back and the wire goes; Ctrl+Y puts it
  back there. Reload: `workspace().building` is still `"breadboard"`, the wire still there.
- Place the rest from To place and press **Autoroute**: all 8 nets wired, jumpers in empty holes,
  the supply on the rails, no problems. Draw the schematic from it on an empty project's schematic
  card: its panel shows both builds' progress.

### Several breadboards checks

Open the 555 example and click **Breadboard**. A slot saying **Add breadboard** stands to the right of the
board and one below it (`.add-breadboard.is-right`, `.is-below`, and `.is-free` for a place left among
them). Click the one below: `project().breadboard.board` should have `arrangement: ["A", "B"]`, `gap: 2`
and `rows: 38`, `project().version` should be 17, and all 8 nets still wired. `describe()` starts with
"breadboard 2 half (A/B, 2 rows between)". Board B's rows start at 20 (18 + the gap). Undo and click the
one to the right: `arrangement: ["AB"]`, no `gap`, `cols: 64`, B's columns starting at 32.

- **Any way round.** Under **Setup**, the map has a tile per board and a **+** in every free place, each
  saying where it goes ("Add a breadboard below B"). Pointing at one lights up its slot on the board. Make
  two by two of them (`["AB", "CD"]`): no **+** is left. Take B away: A, C and D keep their letters,
  places and parts, and B's place has a **+** again. Check the 3D board and the circuit view with a place
  left empty, and a jumper drawn over it.
- **Taking one away.** With two boards, click the ✕ on A's tile. It asks, naming 11 parts and 15 wires.
  Esc keeps everything. **Remove board** takes them off and one Ctrl+Z brings them back. A second
  Ctrl+Z takes board B away and the version back to 9.
- **A wide dev board.** On the example's one breadboard press A, search for `ESP32 DevKitC` and press
  Enter. The bar over the board says it's 1.0″ wide. **Span two boards** adds B below with `gap: 3` (on an
  empty `["AB"]` it moves B below A instead). Point at
  the gap (`holeToScreen(6, 19)`): the board shows across it with "A:a14 is taken" and that hole
  ringed, and a click places nothing. Press Esc, select the jumper ending at `[14, 14]` and drag that
  end to `[14, 13]`. Pick the dev board and click at the gap again: it goes in at `[6, 14]`,
  rotation 270, its rows of pins in rows 14 (A's row a) and 24 (B's row j). Check the 3D board and a
  phone, where a tap shows what's in the way.
- **The gap.** With the dev board across it, set **Gap** to 5: it asks, as the dev board would go. Esc
  puts 3 back. Change the size to Full: nothing goes, and it asks nothing.
- **Auto-place adds boards.** On an empty project, click **Breadboard** and use a schematic or
  required connections with an ESP32 DevKitC wired to a few LEDs and buttons. Auto-place should put up
  two boards with the module across them, wire everything and say it added a breadboard. Starting from an
  empty `["AB"]` it says it moved B below A. One Undo in its summary takes the wiring, the parts and the
  added board away. The 555 example's parts stay on
  one breadboard. With **Add breadboards** off in its settings, what doesn't fit is listed with
  **Add a breadboard**.

`npm test` checks the rest without a browser (`tests/breadboard.test.mjs`): hole names, strips and
rails on several boards, resizing, where parts land, how many boards Auto-place takes and the wires
that end up under a dev board.

### Cross-layout regression checks

- Use the copy of the 555 example without a breadboard. Change R1 to 22k on the schematic and open
  Perfboard. Expect 22kΩ on the board, the symbol and the required component. Undo and redo.
- With a different set of extra resistors on each board, try **Add**, **To schematic** and
  **Add them all**. Each action should use only the parts on the displayed layout.
- On a copy with `breadboard`, `schematic` and `requirements` removed, use **Required connections**
  → **Use current wiring**. Expect 11 parts to place on Breadboard. Edit a value on the first
  board and place its twin. Both must keep the new value and share an instance ID.
- On Half, press W and click c3, c6 and c9. The second jumper should start in another hole on
  c6's strip. Drag its end to the channel and check the saved end stays in a real hole. Try
  duplicating U1 across the channel. Every lead and jumper end needs its own hole.
- Enable off-board space and run a jumper to a rail. Change to Mini. Check the removal count,
  cancel, then confirm and undo. Undo again across a layout switch to an earlier board edit.
  No breadboard menu should offer soldering. Pasting solder paths must explain the refusal.
- From a populated project, try all four choices in **File → New Project**. Verify the name,
  size, strip direction and workspace with Enter and the Create button. Check the saved file
  contains no previous layout, schematic, description or requirements. Cancel from the project
  list and check the search is retained.
- For a breadboard-only file, compare the project card, editor, shared view and print preview.
  For two builds, switch the shared picture and compare parts, nets and wire counts each time.
  At 320, 360 and 390 CSS pixels, check Help, the project name and the three workspace labels.
  Fit a Full board, check column 63 is visible, then select a hole and use **Zoom**.

### Microcontroller checks

- Place a Nano without wires, open **Code** and run **Blink**. Change the delay and run again.
  Then use a sketch that prints a line in setup and echoes the serial input in loop. Send a line,
  check the reply and repeat on the shared board using **See it run**.
- Save and reopen the project. Its version should be 20 with a sketch. Check the source and extra
  tabs after an MCP board edit. Removing the last sketch should restore the circuit's minimum version.
  An older reader should refuse the version 20 file before an edit can discard the source.
- On a narrow touch screen, check the board reference, Run and Stop controls and the serial line-ending
  menu. Try the on-screen keyboard in portrait and landscape. Include Safari on a real device when
  available. WebKit device profiles exercise the engine and viewport but omit the native keyboard.
- Open **WiFi weather station** with its **Run** in the example projects. After a few seconds the Web page tab
  should show 23 °C and 45 %, and the board's OLED the address. Press **Lamp on** and check D1 lights, then S1
  on the board and check the page follows. Repeat on the shared board using **See it run**.
- Place an ESP32-S3 and run the **Color** example: the light on the board changes color in Layout, 3D and the circuit view.
- The page a sketch serves is untrusted, as a shared board's is anyone's. After changing `simulation-player/web-page/`,
  check from inside it (`frames` two deep) that setting `location`, `top.location`, an image, a stylesheet, a
  prefetch, a form or a frame to a local server's address never reaches that server, and that the editor stays put.
- A local-only browser test needs to allow the site's URLs and local `blob:` modules for the compiler.
  Run `node --test tests/simulation-load.mjs` separately to measure large circuits and multiple boards.

### Header mounting sides

- Place a male and a female header on a perfboard. Name pin 1, connect it, then choose
  **Mounting → Solder side**. Check the holes, pin names and nets stay fixed through Undo,
  Redo and reload. The body should be faint in Layout and visible from below in 2D and 3D.
- Keep a second header on top. Check that the build guide puts the downward-facing header
  in **Solder-side headers** and that the component list shows its side. A female header
  holding a module must be unplugged before it can flip.
- On both perfboard and stripboard, enable bottom jumpers and autoroute between two
  downward-facing headers. Check that jumper ends use free holes. A manual jumper ending
  directly at a downward-facing header should warn on either side.

### 3D wire junctions

On an empty perfboard, load three normal jumpers from E14 to E10, E10 to E8 and E10 to J10.
In 3D, look along the board at E10. All three ends should lie flat at the junction. Reverse the
wire order and repeat on the solder side. As a separate check, open `board-checks-perfboard.json`.
At W26 the two horizontal ends should meet at the same height while the green wire passes over them.

## Wait for it

- **Started**: `document.documentElement.dataset.editorReady === "true"`, once the editor has opened
  its project (and a linked one). On the dev server, `window.__perfboard` is there by then too.
  Until the editor shows, `#appLoading` says "Loading the editor…"; if its script didn't arrive or
  failed before showing anything, it says so instead (`app/index.html`).
- **Settled** after an action: `await __perfboard.settled()`. It waits until the editor has been
  quiet for 150 ms (the nets refresh 100 ms after a change) and the UI has caught up, then writes the
  autosave, so the page and localStorage both hold the result. Don't sleep for a guessed time.

## Read it: `window.__perfboard` (dev server only)

`src/features/test-handle.ts`. It only reads; change things through the page, as a user would.

| Call | Gives |
|---|---|
| `project()` | The board as autosave writes it (the project file format, `src/project-file/project-file.ts`). |
| `projectName()` | The open project's name, as the header shows it. |
| `parts()` | Each part: `ref`, `part` (catalog id or chip name), `pins` with their holes. |
| `nets()` | Each net: `name`, `pins` (`"U1.8"`, `"D1.K"`), `wires` (indexes into `project().wires`). One pin: an unconnected pin. |
| `selection()` | `{kind: "pad", at}`, `{kind: "wire", from, to}`, `{kind: "part", ref}`, `{kind: "many", parts: [refs], wires: [{from, to}]}` (several parts and wires) or `null`. |
| `addingToSelection()` | Whether Select more is on, so clicks and taps add to the selection. |
| `hover()` | The hole under the pointer (`at`) and the readout along the board's foot (`text`). |
| `tool()` | `"select"`, `"wire"`, `"solder"`, `"eraser"`, `"note"`, `"cut"`, `"required-net"` (picking a required net's pins), `"lead-length"` (Change Length moving a two-lead part's end), or the kind of part being placed. |
| `view()` | `zoom`, `fit`, `solderSide`, `labels`, `style` (`"realistic"`, or `"circuit"` for the circuit view), `board3d` (the 3D board shows) and, on it, `camera` (`"angled"`, `"top"`, `"front"` or `"bottom"` while it's at a preset view). |
| `build()` | Build mode: `on`, `editing` (the order being changed), `step` (the one showing, from 0) and `steps`, each with its `title`, `copperSide` and `items` (`key`, `name` such as `"R1"` or `"E8 to F8"`, a wire's `length` such as `"cut 28 mm, strip 4 mm at each end"`, `done`). |
| `dialog()` | The question or notice showing (`kind` `"text"`, `"confirm"` or `"notice"`, `title`, `message`), or `null`. |
| `requirements()` | The required connections, or `null` without any: `status` (`"match"`, `"incomplete"`, `"mismatch"` or `"disabled"`), the `problems` listed above the nets, each net's `name`, `pins` (as the board names them, `"C1.+"`, `"U1.8 VCC"`) and whether it's `wired`, the parts still `toPlace` (by ref, in the To place list's order) and the one being `placing`. |
| `workspace()` | Which side shows: `layout` (`"board"`, `"schematic"` or `"split"`, both side by side), `focus` (the side in front, which takes the keys) and `building`, the build the board's side shows (`"board"` or `"breadboard"`). `parts()`, `nets()`, `requirements()` and `describe()` read that build; `project()` is the whole file, its breadboard in `breadboard`. |
| `schematic()` | The schematic, or `null` without one: its `symbols` (`id`, `ref`, `part`, `at`, `rotation`, `mirror`, `pins` with where each ends), `wires`, `labels`, `nets` (pins as `"R1.2"`), its `problems` as the panel lists them, the `tool` armed, what's `selected`, the symbol being `editing` and whether it's `outOfStep` with the requirements. |
| `panelHoleToScreen("B:A1")` | Page pixels `{x, y}` for the printed hole A1 on soldered board B, or `null` if unavailable. The same address follows the hole as you move or rotate B. |
| `holeToScreen(col, row)` | `{x, y}` in page pixels: where to click or tap to hit that hole, mirrored in the solder side view (on the 3D board, the hole on its face toward the camera). |
| `partToScreen(ref)` | `{x, y}` in page pixels: where to click or tap to hit that part's body (on the 3D board, its model's middle), or `null`. |
| `schematicToScreen(x, y)` | `{x, y}` in page pixels: a point on the schematic's sheet (its grid, as `schematic()` gives points), while it shows. |
| `symbolToScreen(ref)` | `{x, y}` in page pixels: the middle of that part's symbol on the schematic, or `null`. |
| `describe()` | The whole board as text: size, parts and their pins, wires, nets, notes. Read this instead of a screenshot. |
| `version()` | A count of the editor's changes: two equal readings mean nothing happened in between. |
| `settled(quietMs?)` | See above. |

Holes are `[col, row]` from the top-left hole, counting from 0, as in project files and the MCP
server. The board's edge labels count rows from A and columns from 1, so `[2, 0]` is A3, unless the
board names its holes its own way (`board.holeNames`, `src/project-file/hole-names.ts`).

## Drive it

Send real input events (a browser tool's click, or CDP `Input.dispatch…Event`), not `element.click()`
on the canvas: the board listens to pointer events.

- **Mouse**: in the Select tool, clicking a part's body selects it, clicking a hole selects the pad,
  and dragging from a hole to another draws a wire. Aim with `holeToScreen`; for a two-lead part's
  body, aim halfway between its leads.
- **Keys**: the board's shortcuts listen on `window` (list: the Keyboard Shortcuts panel, or
  `src/features/keyboard-shortcuts.ts`): `w` wire tool, `s` solder path, `r` rotate, `Delete`, `/`
  search parts, `ctrl+z`/`ctrl+y`. While a dialog is open, they're off. If typing `/` through a
  browser tool does nothing, send a keydown event for it instead.
- **The schematic**: the header's `#showSchematicBtn`, `#showBoardBtn` and `#showSplitBtn` switch
  sides. Its keys (`w` wire, `l` net label, `p` power, `g` ground, `r` turn…) work while it's in
  front, the board's while the board is. Aim with `schematicToScreen` and `symbolToScreen`: a drag
  from a pin's end draws a wire, a drag on bare sheet pans it.
- **Phone layout**: emulate a phone, e.g. 390×844, mobile, with touch (CDP
  `Emulation.setDeviceMetricsOverride` and `Emulation.setTouchEmulationEnabled`), and use touch
  events (`Input.dispatchTouchEvent`). A long press is 500 ms (`board-touch.ts`): long press and drag
  from a hole to draw a wire, or long press a part for its menu. The wire's L bends the way the
  finger first went; a second finger's tap flips it. With CDP, a `touchMove` that leaves a finger out
  lifts that finger, while `touchEnd` lifts them all.
- **Dropping files**: send real drags with CDP `Input.dispatchDragEvent` (`dragEnter`, `dragOver`, then
  `drop`, with `data: {items: [], files: [paths], dragOperationsMask: 1}`). Its `dragCancel` sends the
  page no `dragleave`: move the mouse afterwards, as the page takes a mouse move to mean a drag is over.
- **Dialogs**: the editor's dialogs are ordinary page elements, never the browser's `alert()` or
  `confirm()`. `__perfboard.dialog()` says which question or notice is showing; Escape or its
  buttons answer it.
- **A click right after a move**: the hole under the pointer is taken on the next animation frame,
  so a click sent in the same instant as the move that brought the pointer there can miss it (the
  placement tool then does nothing). Hover over the hole first, wait a moment, then click.
- **A file dropped without CDP**: build it in the page and send the drop events to the window, which
  goes through the same code as a real drop (`ProjectFileDrop.tsx`): `const dt = new DataTransfer();
  dt.items.add(new File([text], "board.net")); for (const type of ["dragenter", "dragover", "drop"])
  window.dispatchEvent(new DragEvent(type, {dataTransfer: dt, bubbles: true, cancelable: true}));`.
  A `.net` file opens the netlist import dialog (`NetlistImportDialog.tsx`). KiCad itself (`kicad-cli sch export netlist`) makes
  real netlists to drop.

Page elements worth reading: `#activeSelectionStatus` (the status above the board: what's selected,
or what the tool does), `.status-hints` (its hints, along the board's foot; on a phone they're in the
status), `#currentProjectBtn` (project name), `#netsCount`, `#dotDescription` (the readout along the
board's foot), `.rail-btn.is-active` (the tool rail's active tool),
`#contextMenu`, `#selectionBar .selection-bar-label`, `#zoomLevelText`, `#mobileNav .active-mode`,
the view picker's `#layoutViewBtn`, `#circuitViewBtn`, `#solderViewBtn` and `#board3dBtn` (`role="radio"`, the one
showing `aria-checked="true"`; clicked again, it goes back to Layout), `#open3dViewBtn` (3D, or back to Layout from
it), the Nets panel's `#ratsnestSwitch` (in Required connections, once there are any), the 3D board's
`.board3d-host canvas` and its camera dock (`.board3d-dock [data-view=angled|top|front|bottom]`), the
names over it, `.board3d-label` (parts') and `.board3d-pin` (pins', `data-pin="U1.6"`, the one under
the pointer `.is-strong`), each showing while it has `.is-shown` (one that's only under the pointer
once the pointer has rested on its part 350 ms), and the full-window viewer's
`.viewer3d-canvas-host canvas` (View › 3D Viewer).

**The 3D board** takes the same clicks, drags and taps as the flat one, aimed at what's seen under
the pointer: aim at holes and parts with `holeToScreen` and `partToScreen`, and read the results
with the same calls. A drag that starts off the board turns it. Right-drag defaults to pan on Mac
and turn elsewhere. Controls changes it (`board3d_right_drag`) and shares the scroll setting
with View. Shift+right-drag and the middle button pan. The wheel zooms toward the pointer unless
View → Scroll to Pan is on, in which case Option/Alt is required to zoom. The 3D view is remembered (localStorage
`board_3d`), so a page reloaded with it on opens in 3D.

Storage: `current-project` holds the open project's id, `project:<id>` its file,
`project-meta:<id>` its name, `project-links:<id>` the snapshot links made for it and
`project-post:<id>` the build published from it.

## Check published builds

The builds site, publishing and the moderation page ([build posts](build-posts.md)) need the Worker and an
account. Run both as "On your own computer" there says; everything stays in `mcp/.wrangler`.

Google's sign-in button can't be driven, and its token can't be made up. Outside the repo, wrap the Worker
in a throwaway entry with a sign-in of its own, with `mcp/wrangler.toml` copied beside it and `main`
pointed at it:

```ts
import worker from "<repo>/mcp/dist/worker.js";
import {makeSessionToken, sessionCookie} from "<repo>/mcp/src/accounts/session.ts";
export * from "<repo>/mcp/dist/worker.js";   // the Durable Objects

export default {
  async fetch(request, env, ctx) {
    const {pathname, searchParams} = new URL(request.url);
    if (pathname !== "/__test/sign-in") return worker.fetch(request, env, ctx);
    const [sub, email, name] = ["sub", "email", "name"].map(key => searchParams.get(key));
    await env.ACCOUNTS.get(env.ACCOUNTS.idFromName(sub)).signIn({sub, email, name});
    const token = await makeSessionToken(env.SESSION_SECRET, {sub, email});
    return new Response(token, {headers: {"Set-Cookie": sessionCookie(request, token)}});
  },
};
```

Open `/__test/sign-in?sub=1&email=…&name=…` in the browser, then set localStorage `account_user` on the
editor's page to `{"email": …, "name": …}`: the editor asks the server about nobody it doesn't remember.
Worth checking after a change:

- A guest, an author, another author and a maintainer each see and may do only what's theirs. Requests
  without an allowed `Origin` are refused.
- Publish with and without photos, without tags, with a title in letters an address can't spell, and with
  markup in every field: it shows as text, and the page has one `<h1>`.
- `noindex` on a waiting build and one by link only, 410 for one that's taken down or deleted, one canonical
  address, valid JSON-LD, and the sitemap listing only what's live.
- A build's page works without JavaScript, and its console has no Content-Security-Policy errors.
- Reactions: click one as a guest, signed in, twice quickly, and from two browsers with one account. Signing in happens on
  the dev server's `/sign-in/`, which closes by itself if you're signed in already.
- Comments: post one as a guest who signs in on the way, as somebody without builds and as the build's author. With
  **Only suspicious ones wait for me** set, one with a link to an unknown site shows only to its writer until a
  moderator approves it.
- Pages are kept for 2 minutes, so a change made straight in the database shows only after that.

## Check a board with the MCP server

The MCP server reads the same project files, so it can judge a board the editor made: pass
`__perfboard.project()` to `validate_project` (problems, with where they are), `get_nets`, or
`render_board` (a text drawing, or a PNG). The hosted server is at
https://projects.perfboarddesigner.com/mcp; a local one is `cd mcp && npm run build && npm start`
(stdio), or `npm run inspect` to call tools by hand.

## Pitfalls

- The editor is at `/app/`, not `/`.
- Direct visits with accounts enabled show the guest welcome card once and one reminder at
  least 30 days later. Check `sign_in_welcome` in localStorage. A shared board or signed-in
  session skips it. With accounts off the first visit opens the demo video unless
  `demo_video_seen` is true. Close either with Escape.
- Six minutes after the editor opens (any visit), the Discord invitation opens, another dialog, once
  nothing else is open. Set localStorage `discord_invite_seen` to `"true"` with `demo_video_seen` to skip it too.
- An empty board shows a start card over its middle (`.empty-board-card`), which takes clicks there:
  open a board by link first, or dismiss it with its ✕.
- A git worktree whose `node_modules` links to this repo's shares Vite's dependency cache
  (`node_modules/.vite`): two dev servers on one cache break each other's dependencies (504
  "Outdated Optimize Dep"). Run one at a time, or give the worktree its own `npm install`.
- The 3D board and viewer need WebGL. Headless Chrome has it with `--use-angle=swiftshader
  --enable-unsafe-swiftshader` (slow), or on a machine with a GPU `--use-angle=gl --enable-gpu
  --ignore-gpu-blocklist` (on Linux with an NVIDIA card, with `__NV_PRIME_RENDER_OFFLOAD=1
  __GLX_VENDOR_LIBRARY_NAME=nvidia`). The browser pane in the Claude desktop app may have it, depending
  on the machine: check with `!!document.createElement("canvas").getContext("webgl2")`.
- After a deploy, a browser may still hold the old `app/index.html` for a few minutes, pointing at
  scripts the deploy removed. The page then says it couldn't load the editor: reload before judging
  a deploy.
