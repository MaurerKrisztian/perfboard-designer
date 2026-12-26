# 3 · Bigger builds

**About 14 minutes** · intermediate · Hole by Hole, part 3 of 4.
**Project:** the metronome from part 2 gets its knob, speaker, switches and power jack on the case (it
ends as `demo/fixtures/555-metronome-off-board.json`'s board); an HX711 module the library doesn't have,
for a kitchen scale; the stereo TDA2030A amplifier (`demo/fixtures/stereo-tda2030a-amplifier.json`), its
second channel made by duplicating the first; the greenhouse controller
(`demo/fixtures/greenhouse-controller.json`) with a dev board on female headers.
**Covers:** parts off the board (the room round it, placing on the case, the five ways a lead meets
the board, leads in 3D), custom parts (a module drawn pin by pin, a chip, a part in a known package),
pin names on a placed part, the custom parts file, getting round a big board, selecting several,
duplicating, nudging, copy and paste between projects, hole notes, Labels, a board's own hole names,
a module plugged into female headers.

## What it's for

Real projects grow in three ways: parts that live on the case, parts the library doesn't have, and
more parts than fit on a screen. This video takes each in turn, on real builds, with the payoffs
people share: plugs and terminals close up in 3D, and a whole amplifier channel copied in one
keystroke.

## Cold open

3D, close up: dupont plugs on a pin header, the speaker's JST plug, a wire clamped in a screw
terminal; a cut to the amplifier, a box drawn round its left channel, Ctrl+D, the copy sliding over.
Title card, with the tick.

## Chapters

### 0:00 · Close up (0:12)

- **Shows:** the cold open.

### 0:12 · Room round the board (0:45)

- **Shows:** the metronome's perfboard from part 2, its case parts still in To place; the Board panel,
  Off-board parts ticked; the room set in holes; the space drawn round the board.
- **Says:** the knob, the speaker and the switches go on the case, wired to the board. Off the board
  there are no holes and no copper: a wire's end there joins only the pin it's on.

### 0:57 · Place the case parts (1:00)

- **Shows:** RV1 above the board, where the knob goes on the lid; J5 and SW1 at the side; SW2, LS1 and
  D1; a part pushed across the board's edge, the spot marked red and refused.
- **Says:** place them where they'll sit on the case. A part is all on the board or all off it.

### 1:57 · Five ways to meet the board (1:45)

- **Shows:** each wired with the wire tool and drawn as it's fastened: J5 through SW1 into the screw
  terminal J1, entering from its front; RV1's wires in dupont plugs on the pin header J2; D1's in
  dupont pins in the female header J4; LS1's in a JST housing in J3; SW2's soldered straight into
  holes. J1 turned round, its wires following its front. File › Component List: "Off the board".
- **Says:** "End a wire in a hole, and it's soldered there. End it on a connector's pin, and it's
  fastened, the way that connector fastens." The build guide gives the case parts a stage of their
  own, and the autorouter gives each a lead, one plug per header pin.

### 3:42 · Leads in 3D (0:45)

- **Shows:** 3; the leads in the air over the board, out of the top of each plug, into the terminal
  at its height, low for the last few millimetres to a soldered end.

### 4:27 · A part the library doesn't have (2:00)

- **Shows:** a search for "HX711", nothing found; Custom part…, its four kinds; Module: name "HX711",
  ref letters M, its size in holes, a green board; pins clicked in down one edge (E+, E−, A−, A+, B−,
  B+) and a whole edge added at once for the other (GND, DT, SCK, VCC); the names typed; Save Module;
  placed as M1, R turning it; the Nets panel naming its pins ("M1.DT").
- **Says:** "The library didn't have it. Now it does." Pins are numbered in the order you click them,
  and named pins name the nets they're on.

### 6:27 · Chips and packages (1:00)

- **Shows:** IC chip: "PT2399", eight pins a side, each labelled from the datasheet, under ICs ›
  Custom; a transistor or other package: Transistor (TO-92), "2N3906", Q, the E B C button, listed
  beside its package, and in 3D as a TO-92.
- **Says:** "Check the datasheet, and click the pinout it has."

### 7:27 · Pin names (0:45)

- **Shows:** the load cell's 4-pin header selected; Pin names: E+, E−, A−, A+; the names round the
  pins and in the nets; the header turned, its names turning with it.
- **Says:** any fixed-pin part can name its own pins; only that part is renamed.

### 8:12 · Keep your parts (0:30)

- **Shows:** ✎ beside HX711, a change, the board's M1 unchanged; File › Export Custom Parts…, the file;
  Import Custom Parts… adding only what's new.
- **Says:** parts on a board keep the way they were placed, and travel with its files and links.

### 8:42 · A big board (0:45)

- **Shows:** the whole stereo amplifier in 3D; then a copy with its right channel taken off; the wheel
  zooming at the pointer, Fit (0), Space and drag, F for Focus, a side panel hidden.
- **Says:** two TDA2030A channels with the same parts, sharing the supply, the volume pot and the
  switch.

### 9:27 · Select and duplicate (1:45)

- **Shows:** Shift-click adding parts and wires; a Shift-drag box; Ctrl+A; Select more; the left
  channel box-selected, Ctrl+D, the copy dragged to the right, nudged into line with the arrow keys;
  the copies' refs, numbered on from the board's own, their values the same; the few wires to the
  shared parts.
- **Says:** "Copies are new parts, with names of their own and the same values."

### 11:12 · Copy between projects (0:30)

- **Shows:** the power input selected, Ctrl+C; another project; Ctrl+V at the hole under the pointer.

### 11:42 · Notes, labels and hole names (1:15)

- **Shows:** N, a click, "to speaker L+"; the note along the foot when the pointer is on the hole; D,
  Shift+D and M; Labels on; the Board panel's Hole names: rows lettered from K, columns counting from
  23, the four corners previewing them.
- **Says:** for a board cut from a bigger one, name its holes as it's printed, and the build guide,
  the parts list and the checks use those names.

### 12:57 · Modules on sockets (1:00)

- **Shows:** the greenhouse controller; two female headers; the Pro Micro dropped over them, every pin
  in a socket; in 3D, standing on the headers; the build guide plugging it in after the test.
- **Says:** a part with every pin in a female header's socket is plugged in, so it can come out again.

### 13:57 · Your turn (0:20)

- **Says:** give your project its case, or make the module you're missing. Next, the last part:
  build it, see it in 3D, share it, and let an AI design one.

## Publish

**Title:** Bigger perfboard projects: case parts, custom parts and big boards

**Description:**

```text
Real projects grow: knobs and jacks on the case, parts the library doesn't have, and boards with forty parts. Here's how Perfboard Designer handles all three, free in your browser.

We give a 555 metronome its case parts and wire them in with screw terminals, dupont plugs and JST connectors; make an HX711 module, a PT2399 chip and a 2N3906 the library doesn't have; then lay out a stereo amplifier by duplicating one channel, and keep a big board organised.

Chapters
0:00 Close up
0:12 Room round the board
0:57 Place the case parts
1:57 Five ways to meet the board
3:42 Leads in 3D
4:27 A part the library doesn't have
6:27 Chips and packages
7:27 Pin names
8:12 Keep your parts
8:42 A big board
9:27 Select and duplicate
11:12 Copy between projects
11:42 Notes, labels and hole names
12:57 Modules on sockets
13:57 Your turn

Keys from this video: Shift-click add to the selection, Shift-drag select a box, Ctrl+A select all, Ctrl+C / Ctrl+X / Ctrl+V copy, cut, paste, Ctrl+D duplicate, arrow keys move one hole, N note, F focus, 0 fit

Open the editor: https://perfboarddesigner.com/app/
The metronome with its case parts: {{board: demo/fixtures/555-metronome-off-board.json}}
The stereo amplifier: {{board: demo/fixtures/stereo-tda2030a-amplifier.json}}
User guide, parts off the board: https://perfboarddesigner.com/guide/#off-board
User guide, custom parts: https://perfboarddesigner.com/guide/#custom-ics

Hole by Hole
Part 2, design it properly: {{video: part 2}}
Part 4, finish it: {{video: part 4}}
All of it: {{playlist}}

Perfboard Designer is free and open source: https://github.com/MaurerKrisztian/perfboard-designer
Questions and builds: https://discord.gg/tYYMgDhYC2

#perfboard #arduino #electronics
```

**Tags:** off board wiring, panel mount, screw terminal, dupont connector, JST connector, custom
component, HX711, PT2399, stereo amplifier, TDA2030A, perfboard layout, perfboard designer, DIY
electronics

**Thumbnail:** the metronome in 3D with its knob, speaker and jack round it, leads arching in. Text:
"Bigger builds". Badge: 3.

## Making it

- **Reused:** the tour's `off-board.cjs`, `custom-part.cjs`, `multi-select.cjs` and `notes.cjs`;
  `tools/demo-video/scenes/off-board-parts.cjs` (the metronome's case parts placed, wired and seen
  close up in 3D); `demo/scenes/06-bigger.cjs` and `07-custom.cjs`.
- **New boards:** the stereo amplifier with its right channel and those wires taken off, checked so
  the duplicated channel and a few wires give a board free of warnings; the greenhouse controller
  with its Pro Micro on two female headers (it has none); a small board with a Nano for the HX711.
- **Check** each pinout said on camera against its datasheet. Nothing from outside the editor; the 3D
  shots need the GPU.
