# Share links

Anyone can open a shared board. In **Share**, sign in to create a **Live link** that follows
saved edits or a **Snapshot link** to a fixed public copy. **Self-contained** embeds the whole
board in the link and works without an account or upload.

This page is the link format, written so that people and programs can make links too, including
AI agents that design a board and hand the user a link to open it. The code is
[`src/project-file/share-link.ts`](../src/project-file/share-link.ts). An agent that can use MCP
can skip most of this page: the [MCP server](../mcp/README.md) looks up parts, checks the project
and makes the link for it.

## What happens when a link is opened

- The project is added to the receiver's projects (kept in their browser) as a **new project**,
  and opened. Whatever they had open stays as it was. The link is a snapshot: later changes by the
  sender aren't in it.
- It's named after the link's `name`, or "Shared project". If a project with that name exists,
  the new one is numbered: "LED demo 2".
- The link is then removed from the address bar, so reloading doesn't add the project again.
- The project is checked like an imported file. Entries that can't be read are left out, and the
  user is told how many. A link that can't be read at all leaves everything untouched and says why.

## A page to read instead

The same link with `view/` in place of `app/` opens a read-only page about the board, for sending
to someone who wants to see it before (or instead of) opening it:

```
https://perfboarddesigner.com/view/#<fragment>
```

It shows the project's name, a picture of the board (from the top, in the circuit view or from the
solder side, or the project's schematic if it has one, and full screen to zoom into), its
description, its parts and its nets, with buttons that open a copy in the editor, print the
project PDF and show it in 3D. Part names in the description, and the parts and nets listed,
light up on the picture. It takes every form of the fragment below. It keeps
nothing and changes nothing: the receiver's projects stay as they are, and the link stays in the
address bar. A `src` project is downloaded only once the reader agrees, as in the editor. With `guide=1`
as a parameter before the project's own, it opens on its build guide, to build the board step by step; with
`run=1` there, with its circuit running.

## Links to the examples

The [example projects](https://perfboarddesigner.com/examples/) have short links of their own, by the
name of their file in [`examples/`](../examples/):

```
https://perfboarddesigner.com/app/#example=music-box
https://perfboarddesigner.com/app/#example=music-box&run=1
```

The first opens a copy as a new project, the second opens it running in the simulator. They work in the
editor only, and always open the example as it is now.

## Format

```
https://perfboarddesigner.com/app/#<fragment>
```

The project goes in the URL **fragment** (after `#`), which browsers never send to a server. The
fragment holds `key=value` parameters joined with `&`, like a query string:

| Parameter | Value |
| --- | --- |
| `name` | Optional. The project's name, percent-encoded. |
| `z` | The project file, compressed (see below). This is what the editor makes. |
| `json` | The project file as plain JSON, percent-encoded. Must be the **last** parameter. |
| `src` | The `https://` address of a project file hosted somewhere else, percent-encoded. |
| `p` | The id of a project stored on Perfboard Designer's server: a snapshot link. |
| `live` | The key of a project shared from someone's account: a live link. |

Use exactly one of `z`, `json`, `src`, `p` and `live`. If several are present, `json` wins, then
`z`, then `src`, then `p`, then `live`.

### `z`: compressed (shortest)

1. Write the project file as JSON (minified is best).
2. Compress its UTF-8 bytes with **raw DEFLATE** (no zlib or gzip header).
3. Encode the result as **base64url** (`-` and `_` instead of `+` and `/`) with no `=` padding.

The reader is forgiving about what programs commonly produce instead. It also accepts zlib- or
gzip-wrapped data, plain base64 with `+`, `/` and `=` padding, and line breaks in the base64 text.

Python:

```python
import base64, json, urllib.parse, zlib

def share_link(project: dict, name: str = "") -> str:
    data = json.dumps(project, separators=(",", ":")).encode("utf-8")
    deflate = zlib.compressobj(9, zlib.DEFLATED, -15)  # -15: raw DEFLATE, no header
    z = base64.urlsafe_b64encode(deflate.compress(data) + deflate.flush()).rstrip(b"=").decode()
    name_param = f"name={urllib.parse.quote(name, safe='')}&" if name else ""
    return f"https://perfboarddesigner.com/app/#{name_param}z={z}"
```

Node.js:

```js
const zlib = require("zlib");

function shareLink(project, name = "") {
  const z = zlib.deflateRawSync(Buffer.from(JSON.stringify(project))).toString("base64url");
  const nameParam = name ? `name=${encodeURIComponent(name)}&` : "";
  return `https://perfboarddesigner.com/app/#${nameParam}z=${z}`;
}
```

### `json`: plain JSON (no tools needed)

```
https://perfboarddesigner.com/app/#name=LED%20demo&json=<percent-encoded project file JSON>
```

This is for writers that can't compress, such as a language model writing the link directly.
These links are 3 to 7 times longer than `z` links. Rules:

- `json` must be the **last parameter**: everything after `json=` is the project.
- Percent-encode the JSON, as `encodeURIComponent` or Python's
  `urllib.parse.quote(text, safe="")` do. Encode at least spaces (`%20`), `#` (`%23`, which
  starts every color), `%` (`%25`) and `+` (`%2B`). A `+` is kept as a plus sign, never read as
  a space. Unencoded links may survive in a browser's address bar but are often broken by the chat
  apps and editors that turn text into links.
- The reader tolerates a stray `%` that doesn't start an escape, such as a note saying `50%`.

### `src`: a file hosted elsewhere

```
https://perfboarddesigner.com/app/#src=https%3A%2F%2Fexample.com%2Fmy-board.json
```

- The address must be `http://` or `https://`, and the site must allow other websites to read
  the file (CORS). Raw GitHub Gist and raw GitHub file addresses
  (`gist.githubusercontent.com`, `raw.githubusercontent.com`) do. A gist's normal page does not.
- The user is asked before anything is downloaded, since fetching the file shows that site the
  visit. The boards of published builds (`https://builds.perfboarddesigner.com/boards/<id>.json`,
  [build posts](build-posts.md)) are Perfboard Designer's own, so they open without asking.
- Without a `name`, the project is named after the file (`my-board.json` → "my-board").
- There's no size limit to worry about here, so this suits large boards and programs that can
  publish files.

### `p`: a stored project (snapshot link)

```
https://perfboarddesigner.com/app/#name=LED%20blinker&p=led-blinker
```

- The project is stored on Perfboard Designer's own server, `https://projects.perfboarddesigner.com`
  (below), and the link names it by its id. It's fetched without asking, since it's the site's own.
- Without a `name`, the project is named after its id.
- A snapshot stays fixed until its owner deletes it or it goes a year unopened. Anyone with the link
  can open it. Unlike the other forms, it needs the server: the Share dialog offers the full link
  beside it, which works without one.

### `live`: a project shared from an account (live link)

```
https://perfboarddesigner.com/app/#name=LED%20blinker&live=k7qd3mrw9x2hfpzt
```

- Someone signed in to Perfboard Designer shared one of their projects
  ([accounts](accounts.md)). The key is random, and the project is fetched without asking from
  Perfboard Designer's own server: `https://projects.perfboarddesigner.com/live/<key>.json`
  (and `.svg` and `.png` for pictures of it).
- Unlike a snapshot link it follows the project: whoever opens it gets the board as it's saved now.
  It stops working (`404`) once the owner makes the project private, deletes it or their account.
- Only Perfboard Designer makes these. Without a `name`, the project is called "Shared project".

### Stored projects

`https://projects.perfboarddesigner.com` keeps projects for snapshot links. The editor requires sign-in to publish one.

| Request | Answer |
| --- | --- |
| `POST /projects` with `{"project": {…}, "id": "led-blinker", "name": "LED blinker"}` (`id` and `name` optional) | `{id, link, file, image, png}`: the id it got, a snapshot link, the file's address and its pictures' |
| `GET /<id>.json` | the project file |
| `GET /<id>.png`, `GET /<id>.svg` | pictures of the board |

- **Ids** are lowercase letters, digits and dashes, at most 40 characters, made from the wanted
  `id` or else the `name` (`"Mágneses kapcsoló!"` → `magneses-kapcsolo`). If another board has
  that id, a few characters of the board's SHA-256 are added (`led-blinker-08196a`); storing the
  same board can reuse a link only under the same ownership. Deleted account-owned addresses
  stay reserved. When the usual suffixes are taken, a random suffix is added.
- Only valid project files are stored, as the editor reads them, up to 1 MB.
- The Worker checks the editor origin and account cookie on `POST /projects`. Reading files,
  pictures and the listing at `GET /projects` is public. The creator can use the private
  [account routes](accounts.md) to list and delete their snapshots.
- The [MCP server](../mcp/README.md) allows anonymous snapshots through `make_share_link`
  with `store: true` or `storeAs`. By default it creates a self-contained link only.

### Limits

- The project file may be at most 5 MB once unpacked, and a board at most 500 holes on a side.
- Links longer than about 8,000 characters may be cut off by some chat apps and mail clients; the
  Share dialog warns about these.

## The project file

Version 16 adds an optional `breadboard`: the circuit built a second way, on a solderless breadboard,
beside the board. It has a `board` of its own, `{"type": "breadboard", "size": "half"}` (`"half"`, 400
holes, `"full"`, 830, or `"mini"`, 170 with no rails), and its own `pads`, `wires`, `placedIcs`,
`placedStandardComponents` and `placedAdvancedComponents`, written like the board's below. A part on
both has the same `instanceId` on both. Its wires are jumpers only, and each hole takes one lead or one
wire's end. Positions are `[col, row]` on the breadboard's own grid. Column 1 is col 1. On a half or a
full one, rows 0 and 1 are the top + and − rails, 3 to 7 the holes j to f, 8 and 9 the channel, 10 to
14 the holes e to a, and 16 and 17 the bottom + and − rails; on a mini, rows 1 to 5 are j to f and 8 to
12 are e to a. A board without one opens the same in older readers, which skip it.

Version 17 adds more breadboards of the same size, up to four. `arrangement` on the breadboard's `board`
is a picture of how they stand, seen from above: a string for each row of them, a capital letter for each
one and a space where there's none. `["A", "B"]` has B below A, `["AB"]` has it to the right, `["AB", "C"]`
has both and `["AB", "CD"]` is two by two. `gap` (0 to 12) is the empty rows between a board and the one
below it; boards beside each other touch. They share one grid. A half-size board takes 32 columns and 18
rows of it (a full one 65 and 18, a mini 19 and 14), so in `["AB", "CD"]` with a `gap` of 2, B starts at
column 32, C at row 20 and D at both. Each has strips and rails of its own: only jumpers join them. Write
`"version": 17` for these, as older readers would keep only the first. Leave `arrangement` out for one on
its own.

Version 15 adds the board's own hole names, `holeNames` on the board entry, for a board printed
another way than the usual (rows lettered from A at the top, columns numbered from 1 at the left):
`letters` (`"rows"` or `"columns"`), `colsFrom` (`"left"` or `"right"`), `rowsFrom` (`"top"` or
`"bottom"`), and `firstCol`/`firstRow`, the label at that edge counted from 1 (3 is "3", or "C" when
lettered). Every field may be left out. They're names for people only: positions are still
`[col, row]` from the top-left hole. Older readers skip them and name the holes the usual way, so
they don't need a newer version on their own.

Version 15 also adds an optional `schematic`: the circuit drawn as symbols, wires, net labels, power
ports and grounds, which the editor shows beside the board. Each symbol is a part, with its `ref`:
one on the board (its `id` is that part's `instanceId`) or one still to place, its `part` saying
what to place. Positions are points on the sheet's grid, wires join at their ends, and every label
of one name is one net. While a project has a schematic, its required connections are the
schematic's: write the schematic alone and the editor makes the `requirements` from it
(requirements that say otherwise are kept, and the editor offers to bring them in step). The page
to read shows it as its Schematic picture. Older readers skip it, so it doesn't need a newer
version on its own. It's documented field by field in
[`src/project-file/schematic/schematic-file.ts`](../src/project-file/schematic/schematic-file.ts);
the optional `locked: true` on a symbol keeps its position during layout. Older editors may
discard fields they don't understand when saving. The [MCP server](../mcp/README.md) can start
one with `create_circuit` or change the existing drawing with `edit_project`.

Version 11 adds a fixed-pin part's own pin names, `pinDescription` (below). Older readers skip
them and show the part's own pin names, so they don't need a newer version on their own.

Version 10 adds an optional `description`: what the board is and how it works, for whoever opens
it, up to 20,000 characters. It's written in a small part of Markdown (`#` headings, `-` and `1.`
lists, `**bold**`, `*italic*`, `` `code` ``, `[links](https://...)` and bare `https://` addresses),
without raw HTML or images, and a line break stays a line break. A part's `ref` written exactly as
the board has it, with or without a pin (`R1`, `U1.8`, `U1.VCC`, `D1.K`), finds that part: on the
page to read it lights up on the board, and in the editor a click selects it. Older readers skip
the description, so it doesn't need a newer version on its own.

Version 8 adds optional `requirements`: independent intended `nets` containing
`{componentId, pin}` terminals, an explicit `unused` terminal list, component/pin snapshots
(`components`) and an opt-in `validate` flag.
All terminals refer to stable component identities, not editable reference names. Snapshots
keep missing components/pins reportable; unspecified terminals are unchecked rather than unused.
Invalid or overlapping requirement assignments reject the import instead of silently dropping
constraints. Board edits must preserve intended nets; adding a component extends the shared
inventory without assigning new connections.

Version 7 adds a project-scoped `instanceId` to each placed part. Older readers skip it, so it
doesn't need a newer version on its own. A top-level `schematic` of another shape, written by
older editors, is ignored.

A share link carries the same project file as **File → Save Project to File**. Every version
opens. Write the oldest version that holds your board. Use version 20 for any project with microcontroller sketches (`programs`). Older readers refuse these files so edits cannot silently erase source code. Otherwise use version 19 with several soldered boards, else 18 with a part
whose corrected footprint has other holes than before (`footprint` below), else 17 with several breadboards, else
version 13 with a part or wire off the board, else version 9 with a wire on the solder side, else version 8 with requirements, else version 6 with a custom module, else 5
with a solder path, else 4 if a wire bends, else 3 (the same without any of them), which older
editors open too. It's documented field by field in
[`src/project-file/project-file.ts`](../src/project-file/project-file.ts). In short:

- Positions are `[column, row]` grid holes counted from the **top-left hole**, both starting at 0.
  Neighbouring holes are 2.54 mm (0.1 in) apart.
- `board`: `{"type": "perfboard", "cols": 12, "rows": 8}`, or a stripboard with
  `"strips": "horizontal" | "vertical"` and `"cuts": [[col, row], ...]`.
- For several soldered boards (version 19), use a `"type":"perfboard"` workspace with a
  `panels` array of 2 to 26 perfboards or stripboards. Give each a unique uppercase `id`
  (A–Z), optional `name` (up to 32 characters) and zero-based `x` and `y` for its top-left
  hole. Set the workspace `cols` to the largest `x + cols` and `rows` to the largest
  `y + rows`, each at most 500. Leave a gap between the physical edges, including any
  mounting margins. Each board has its own appearance, hole labels and local strip cuts.
  Use workspace coordinates for parts, notes and wires. Only jumper bends can be in gaps.
  For example, this places a perfboard and stripboard side by side.
  ```json
  {"version":19,"board":{"type":"perfboard","cols":30,"rows":10,"panels":[
    {"id":"A","x":0,"y":0,"type":"perfboard","cols":12,"rows":10},
    {"id":"B","x":20,"y":0,"type":"stripboard","cols":10,"rows":8,"strips":"horizontal","cuts":[[4,2]]}
  ]},"wires":[{"from":[11,0],"to":[20,0]}]}
  ```
- A single soldered board can have a top-level `enclosure`. For several boards, use
  `enclosures` keyed by panel ID, such as `"enclosures":{"A":{"wall":2.5},"B":{"vents":0}}`.
  Omit boards without a design. The [enclosure settings](../src/project-file/enclosure.ts)
  use millimetres and follow the selected board's local axes. They do not raise the file version.
- `pads`: holes with a `note` (like `+9V` or `GND`), as `{"at": [c, r], "note": "+9V"}`. Purely
  a label: it doesn't connect anything.
- `wires`: `{"from": [c, r], "to": [c, r]}`, with optional `color` (`"#rrggbb"`) and `width`.
  The drawing width is in pixels. Use `2`, `2.5`, `3.2`, `4`, `5` or `7` for 30, 28, 26, 24, 22 or
  20 AWG respectively. Omitted widths still mean 24 AWG on all boards. New breadboard wires
  default to an explicit width of `5` (22 AWG). Other positive widths have no assigned gauge.
  A wire joins only its two end holes. With `"via": [[c, r], ...]` (version 4) it bends at those
  holes on its way, in order; a bend joins nothing. With `"kind": "solder"` (version 5) it's a
  solder path instead: a trail of solder on the copper side, with no `color` or `width`, that
  joins every hole it runs over (ends, bends and the holes between) and any solder path it
  touches. With `"side": "bottom"` (version 9) a jumper lies on the solder side of the board: it
  joins its end holes like any jumper (so it shares a net with a pin or another wire's end in the
  same hole) but never crosses a top wire. Absent: the top. A solder path takes no `side`.
- `placedStandardComponents`: two-lead parts placed between two holes: `definitionId`, `from`,
  `to`, optional `value` (`"10k"`, `"100n"`) and `color` (LEDs). On polarized parts, `from` is
  an LED's cathode, a diode's anode and an electrolytic capacitor's − lead (`leadLabels` in the
  definitions).
- `placedAdvancedComponents`: fixed-footprint parts: `definitionId`, the anchor pin `at`,
  `rotation` (0, 90, 180 or 270), `rows` and `cols` (1 except for sizable parts such as header
  pins), optional `value`, and optional `pinDescription` (`{"1": "+5V", "2": "GND"}`, version 11):
  this one part's own pin names, by pin number, which replace the part's own numbers or names on
  the board and in the nets (`"J6.+5V"`). Only that placed part is renamed. A blank name (`""`)
  shows a pin the part names by its number; names are at most 24 characters, and names for pins
  the part doesn't have are ignored. **Write `"footprint": 2` on every built-in part listed in
  [`footprint-corrections.ts`](../src/parts/footprint-corrections.ts)** (version 18): the catalog once had
  those wrong, and one without it is taken to be from a board laid out then, so it keeps the old footprint
  and is reported as an error. It's ignored on any other part, and raises the file's version only for the
  three whose pins moved (`battery-2xaa`, `mp1584-module`, `mt3608-module`). A user-made module has `"definitionId": "custom"` and carries the
  whole part in `custom` (version 6): `name`, optional `refPrefix`, its size in holes `cols` and
  `rows`, its `pins` in order as `{"at": [c, r], "label": "VCC"}` (holes within the body from its
  top-left hole; pin 1 is the anchor `at`) and an optional `color`. With `"shape"`, the id of a
  built-in fixed-pin part (e.g. `"transistor"` for a TO-92), it's that package with its own `name`
  and pin names (`pins` in the package's pin order, each `{"label": "B"}`): the package decides its
  holes, and `cols`, `rows` and each `at` are written to match it. Its optional `datasheet` is a link
  to its datasheet, an `http://` or `https://` address of up to 500 characters, which whoever opens the
  board can follow.
- `placedIcs`: DIP chips and dual-row modules: `name`, `at` (top-left pin), `widthPin` (columns
  including both pin rows, 4 for a 0.3" DIP), `heightPin` (pins per side), `rotation`, and
  `pinDescription` (`{"1": "GND", "2": "TRIG", ...}`, numbered counter-clockwise from pin 1). A
  user-made one may have a `datasheet` too. Older readers skip these links.
- `customIcs`: user-made catalog entries. `[]` is fine.
- Every part should have a unique `ref` (R1, C2, U1...). Missing or duplicate refs are numbered
  automatically.

The reader is forgiving: empty lists can be left out, a file without `version` that has a `board`
is read as version 11, and board entries it can't read are skipped (and counted) instead of failing the
whole project.

The `definitionId`s, with each part's pins, are in
[`component-definitions.ts`](../src/parts/component-definitions.ts)
(two-lead parts such as `resistor`, `ceramic-capacitor`, `electrolytic-capacitor`, `led` and
`diode`) and
[`advanced-component-definitions.ts`](../src/parts/advanced-component-definitions.ts)
(fixed-footprint parts such as `transistor`, `potentiometer` and `header-pins`). Built-in chips are
in [`ic-definitions.ts`](../src/parts/ic-definitions.ts), and footprints are described in
[component-footprints.md](component-footprints.md). Check ids against these files: a part with an
unknown `definitionId` isn't skipped, it stays on the board as an unrecognised part with an `X` ref.

## Example

A 9 V LED circuit on a 12 × 8 perfboard:

```json
{
  "version": 3,
  "board": {"type": "perfboard", "cols": 12, "rows": 8},
  "pads": [{"at": [1, 1], "note": "+9V"}, {"at": [1, 6], "note": "GND"}],
  "wires": [
    {"from": [1, 1], "to": [3, 1], "color": "#ef4444"},
    {"from": [8, 4], "to": [8, 6]},
    {"from": [8, 6], "to": [1, 6]}
  ],
  "placedIcs": [],
  "placedStandardComponents": [
    {"ref": "R1", "definitionId": "resistor", "from": [3, 1], "to": [8, 1], "value": "470"},
    {"ref": "D1", "definitionId": "led", "from": [8, 2], "to": [8, 4], "color": "#22c55e"}
  ],
  "placedAdvancedComponents": [
    {"ref": "J1", "definitionId": "header-pins", "at": [0, 1], "rotation": 0, "rows": 6, "cols": 1}
  ],
  "customIcs": []
}
```

As a `json` link (the start of it):

```
https://perfboarddesigner.com/app/#name=LED%20demo&json=%7B%22version%22%3A3%2C%22board%22%3A%7B%22type%22%3A%22perfboard%22%2C...
```
