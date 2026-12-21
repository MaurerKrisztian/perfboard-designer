# 1 · The basics

**About 16 minutes** · beginners · Hole by Hole, part 1 of 4.
**Project:** the 555 LED blinker on a 20 × 15 perfboard, built on camera from an empty board (it ends
as `examples/perfboard-555-blinker.json`'s board), then the same circuit on stripboard
(`examples/stripboard-555-blinker.json`); `examples/board-checks-perfboard.json` for the mistakes.
**Covers:** the editor, the tour, board size and the hole names round the edge, the parts library,
placing each kind of part, values and colour bands, LED colours, wires by dragging and with the wire
tool, colours and widths, solder paths, what joins and what doesn't, Connect to Wire, a jumper on the
solder side, reshaping wires, the Nets panel, the circuit view, the board checks, the solder side,
stripboard strips, links and cuts, undo, zoom and pan, saving, a share link, a picture, the 3D board.

## What it's for

The video to send anyone who has never laid out a board. Every move is shown once at a teaching
pace, and only repeats are sped up. By the end the viewer has made the classic first project on
perfboard and on stripboard, and knows how to check a board before soldering it.

## Cold open

Split screen: on the left the empty 20 × 15 grid, on the right the finished blinker turning in 3D,
its LED red. One line: "Fifteen minutes from now, the board on the left is the board on the right."
Title card.

## Chapters

### 0:00 · The finished board (0:10)

- **Shows:** the cold open.

### 0:10 · What we're building (0:30)

- **Shows:** the blinker's schematic for a few seconds; its eleven parts as File › Component List
  shows them, grouped by value.
- **Says:** a 555 timer flashes a red LED about once a second from a 9 V battery. **Bench tip:** have
  the board you'll use in front of you, and count its holes.

### 0:40 · Open the editor (0:40)

- **Shows:** perfboarddesigner.com, Open the designer; the tour's first slide, closed (Help › Tour
  brings it back); the empty board's card: Change, Perfboard, 20 × 15 (or a size boards are sold in,
  such as 7 × 9 cm); Start from scratch; the letters and numbers round the edge, a hole selected
  showing "C4".
- **Says:** nothing to install, nothing to sign up for; every hole has a name, as many boards print
  them.

### 1:20 · Place the parts (1:45)

- **Shows:** / and "555"; R to turn it; placed with pin 1 by the notch, the editor back on Select;
  a resistor's two clicks, one per lead; Value, 1k, the bands changing; Shift held to place R2 and R3
  (68k and 470), refs given by themselves; C4, 100n, its "104"; C1, an electrolytic, its stripe; the
  diode's band; the LED, Change Color, red; J1, the screw terminal, at the left edge.
- **Says:** search by name, value or part number. **Bench tip:** big parts first, with room round
  them, and connectors at the edge, where the battery's wires reach without crossing the board.

### 3:05 · Wire it (1:45)

- **Shows:** a drag from a pin to a hole: an L with one bend; / flipping it; Shift for a straight one;
  let go where it started, dropped; the red jumper for +9V; W, the wire tool: empty holes as bends,
  a pin ending it, the ring on holes a click would connect, Esc taking back a bend, Enter ending on an
  empty hole; six wire gauges from 30 to 20 AWG; C recolouring a selected wire.
- **Says:** "An empty hole bends the wire. A hole with a pin or a wire in it ends it, and connects."
  **Bench tip:** red for power, and one colour per job, so you can follow a wire later.

### 4:50 · Solder paths (0:45)

- **Shows:** S; +9V along the top and ground along the bottom as trails of solder with a bead on
  each hole; the short runs between neighbouring pins, most of this board's wiring.
- **Says:** a solder path joins every hole it covers, like bare tinned wire on the copper side; a
  jumper joins only its two ends.

### 5:35 · Connected or not? (1:30)

- **Shows:** a "Connected?" card with a short countdown, three times: two wires crossing (no: the dark
  edge, two nets); a wire ending on a hole another passes over (yes: split there, a solder dot); a
  Shift-click bending a wire over a pin (no). A part placed after a wire runs under its lead, then
  Connect to wire. The yellow jumper drawn and moved To solder side, crossing only the wires on its
  own side.
- **Says:** "A jumper only connects the holes at its two ends. Everywhere else it passes over, just as
  insulated wire does on a real board."

### 7:05 · Reshape and tidy (0:45)

- **Shows:** a wire selected, its handles; a stretch dragged into a new bend; a bend moved; an end
  moved to another hole; a double-click taking a bend out; Straighten; Esc mid-drag putting it back.

### 7:50 · Check the nets (1:15)

- **Shows:** the Nets panel: nets named from their pins, the ground and supply icons, each pin's part
  icon, Short and Detailed; a net clicked, lit on the board; the pointer on a pin, its net named along
  the foot; Not connected, empty; V, the circuit view: every net in its own colour, the parts as
  symbols.
- **Says:** "Every connection is listed as you make it. Click one, and it lights up."

### 9:05 · Spot the mistakes (2:00)

- **Shows:** the board-checks example: "This board has seventeen mistakes. Pause, and see how many you
  can find." A ten-second clock; then the Problems list: two pins in one hole (an error), a part
  shorted out, a loose wire end, overlapping parts, the supply shorted between holes noted +9V and 0V,
  a diode in backwards under Looks backwards, Turn round; Worth a look, unfolded: wires crossing, a
  wire over a pin.
- **Says:** errors are what a real board can't be; warnings are likely mistakes; notes are often
  meant. The rails come from pin names, a battery's terminals and notes like "+9V" on a hole. It
  checks the wiring, not how the circuit behaves.

### 11:05 · The solder side (0:30)

- **Shows:** back on the blinker, B: the board from below, mirrored, every joint marked, pin 1's
  square on the chip, the badge counting the joints.
- **Says:** the picture to take to the bench: Download Image saves it as shown.

### 11:35 · Stripboard (2:30)

- **Shows:** a counter over the two blinkers: 13 wires and solder paths on the perfboard, 6 links on
  the stripboard. The Board panel, Stripboard, Horizontal; parts across the strips; a resistor laid
  along one, shorted out; the red, black and yellow links; a net named "GND/+9V", from pins 1 and 8
  on one strip under the chip; K, the Cut tool, a cut under each pair of facing pins, the rails apart
  again; V, each strip in its net's colour; B, a red ✕ on every cut; 3D's Bottom, the copper and its
  cuts.
- **Says:** "On stripboard the strips do most of the wiring. The trick is knowing where to cut them."
  A net with two rail names in it means a strip needs a cut. **Bench tip:** cut with a 3.5 mm drill
  bit turned by hand, and check each cut with a meter's beep.

### 14:05 · Undo, save and share (1:15)

- **Shows:** a part dragged to new holes; Delete; Ctrl+Z and Ctrl+Y; the wheel zooming at the pointer,
  Fit, Space and drag to pan, F for Focus; the project name in the header, the Projects dialog; File ›
  Save Project to File; Share, Copy; Labels on and P for a PNG.
- **Says:** "It's been saving itself all along." A file for a backup, a link for a friend.

### 15:20 · See it in 3D (0:30)

- **Shows:** 3, the board turning, as in the cold open.
- **Says:** "And that's your first board."

### 15:50 · Your turn (0:20)

- **Says:** lay the blinker out on the board you have, your own way; the Learn articles walk through
  soldering and testing it. Next: draw the schematic first, try it on a breadboard, then build it.

## Publish

**Title:** Perfboard and stripboard for beginners: a 555 LED blinker, step by step

**Description:**

```text
New to perfboard? Start here. We take an empty grid to a finished 555 LED blinker in Perfboard Designer, the free editor that runs in your browser, then build the same circuit on stripboard.

Placing parts and setting their values, wiring with jumpers and solder paths, which wires are connected and which aren't, checking every connection (with a board of seventeen mistakes to find), the solder side, and stripboard strips and cuts.

Chapters
0:00 The finished board
0:10 What we're building
0:40 Open the editor
1:20 Place the parts
3:05 Wire it
4:50 Solder paths
5:35 Connected or not?
7:05 Reshape and tidy
7:50 Check the nets
9:05 Spot the mistakes
11:05 The solder side
11:35 Stripboard
14:05 Undo, save and share
15:20 See it in 3D
15:50 Your turn

Open the editor: https://perfboarddesigner.com/app/
This board, and how to solder and test it: https://perfboarddesigner.com/learn/555-led-blinker/
How to plan a perfboard layout: https://perfboarddesigner.com/learn/perfboard-layout/
How to wire a perfboard: https://perfboarddesigner.com/learn/perfboard-wiring/
Stripboard layout: https://perfboarddesigner.com/learn/stripboard-layout/
The board of seventeen mistakes: {{board: examples/board-checks-perfboard.json}}
User guide: https://perfboarddesigner.com/guide/

Hole by Hole
The complete tour: {{video: complete tour}}
Part 2, design it properly: {{video: part 2}}
All of it: {{playlist}}

Perfboard Designer is free and open source: https://github.com/MaurerKrisztian/perfboard-designer
Questions and builds: https://discord.gg/tYYMgDhYC2

#perfboard #stripboard #555timer
```

**Tags:** perfboard, stripboard, veroboard, perfboard layout, stripboard layout, 555 timer, 555 LED
blinker, LED flasher, beginner electronics, first electronics project, protoboard, perfboard
designer, DIY electronics

**Thumbnail:** the blinker in 3D at an angle, its LED glowing red (the glow added for the
thumbnail). Text: "Your first board". Badge: 1.

## Making it

- **Reused:** `lib/blinker.cjs` builds this exact board part by part and stops if it ends anywhere
  else; here it runs at a teaching pace. The tour's clips (`tour/parts.cjs`, `values-colors.cjs`,
  `wires.cjs`, `wires-join.cjs`, `reshape-wire.cjs`, `solder-paths.cjs`, `nets.cjs`, `polarity.cjs`,
  `circuit-view.cjs`, `solder-side.cjs`, `strips-cuts.cjs`) do most of these moves already, and
  `demo/scenes/05-stripboard.cjs` the stripboard's.
- **New:** the split-screen opening; the "Connected?" card and the challenge's clock
  (`lib/overlays.cjs`); the stripboard built from the example with its links and cuts taken off; for
  the challenge, a copy of the checks board without its hole notes, which name each mistake. The
  panel may list one mistake as several lines: the count said is the example's seventeen.
- **Keycaps** for /, R, Shift, W, S, C, Esc, Enter, V, B, K, Ctrl+Z, Ctrl+Y, F, P and 3. Nothing
  from outside the editor; the 3D shots need the GPU.
