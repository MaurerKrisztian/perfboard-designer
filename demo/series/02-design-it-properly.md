# 2 · Design it properly

**About 18 minutes** · intermediate · Hole by Hole, part 2 of 4.
**Project:** a 555 metronome (the circuit of `demo/fixtures/555-metronome-off-board.json`): its schematic
drawn on a blank sheet, built on a half breadboard, then on a 26 × 17 perfboard and autorouted. It
becomes `examples/555-metronome.json`, which parts 3 and 4 carry on with. Then the LM386 amplifier
from KiCad (`demo/fixtures/kicad/lm386-amplifier/`).
**Covers:** the schematic editor (parts, R and X, wiring, a part dropped into a wire, power ports,
grounds, net labels, values, Replace, unused pins, text, aligning and locking, Layout, the issues,
Find, Paper), the breadboard (sizes, strips and rails, To place, a chip across the channel, jumpers,
its checks), the perfboard from the same parts, the ratsnest, Autoroute (Missing, one net, All, the
settings, when it can't), Side by side, required connections without a schematic, a schematic drawn
from a board, importing a KiCad netlist and importing it again.

## What it's for

Drawing first changes how every board gets made: the parts wait to be placed, the connections wait
to be wired, and each one is checked. This video follows one circuit the whole way, from a blank
sheet to a breadboard to a perfboard, the editor keeping all three in step, and ends with the same
done from KiCad.

## Cold open

The metronome's schematic drawn in a few sped-up seconds; the same parts appearing on a breadboard;
then on a perfboard, turning in 3D. One line: "One circuit, three builds." Title card, with the
metronome's tick under it.

## Chapters

### 0:00 · One circuit, three builds (0:15)

- **Shows:** the cold open.

### 0:15 · The metronome (0:30)

- **Shows:** the finished drawing, its parts lit in turn: the timer, the speed knob, the speaker and
  the LED, the stop switch, the power input.
- **Says:** it ticks from about 35 to 210 beats a minute. "Draw it first, and the drawing becomes the
  checklist for every build."

### 0:45 · A blank sheet (0:30)

- **Shows:** File › New Project…, "555 metronome", Schematic, Create project; Start drawing.

### 1:15 · Parts (1:15)

- **Shows:** A, "555", the arrow keys, Enter, a click; "10k resistor"; a star putting it in
  Favourites; Shift held to drop R1, R2 and R3; R and Shift+R turning one, X mirroring the speaker.

### 2:30 · Wires (1:15)

- **Shows:** a drag from the end of one pin to another; W: a click to start, clicks to bend, a pin to
  end on; B bending it the other way; Enter, Esc; a segment dragged to tidy it; an end dragged to
  another pin.
- **Says:** "Drag from the end of a pin to another pin, and they're wired."

### 3:45 · A part in a wire (0:30)

- **Shows:** R4 dropped on the straight wire from C5 to the speaker, wired in series; dragged about,
  still connected; a drag that would change the circuit, the part going back where it was.

### 4:15 · Power, ground and labels (1:15)

- **Shows:** the toolbar's supply and ground: +9V on U1's pin 8, grounds under the capacitors; P and
  G; L, "TRIG", a click on each end, Esc; a double-click on a label, Rename the entire net, both
  labels changing.
- **Says:** ports with the same name are one supply, every ground is joined, and labels of one name
  join wires anywhere on the sheet.

### 5:30 · Values and unused pins (0:45)

- **Shows:** a double-click on R2's value, "18k", Enter; a double-click on D1, its properties; C2
  swapped for a film capacitor with Replace, keeping its ref and pins; Q on SW1's third pin, the one
  an on/off switch leaves free; T for the title.
- **Says:** mark a pin unused when you mean it, so the checks know it isn't forgotten.

### 6:15 · Tidy it and check it (1:15)

- **Shows:** the resistors box-selected, aligned and spaced in the right panel; the power input
  locked; Layout, Arrange unlocked parts, groups ("Timing: R1, R2, RV1, C1"), Apply; the issues, a
  dangling wire under Unfinished; Ctrl+F, "TRIG", Highlight net; Paper.
- **Says:** applying a layout is one step to undo, and it never moves anything on a board.

### 7:30 · Onto a breadboard (2:00)

- **Shows:** the header's Breadboard; Half picked from Mini, Half and Full; the pointer on hole a12,
  its strip of five lit, the rails red and blue; Show missing connections as dashed lines; Place them:
  U1 turned across the channel, pin 1 at the bottom left in row e; a lead refused where there's no
  hole; a jumper dragged from a pin, going into the nearest empty hole of its strip; Autoroute:
  jumpers strip to strip, the supply along the rails.
- **Says:** "Most circuits get tried on a breadboard first." The parts arrive with the refs and values
  the schematic gave them. **Bench tip:** use the jumper colours you'll use on the perfboard.

### 9:30 · Breadboard mistakes (0:40)

- **Shows:** U1 dragged off the channel: flagged; a resistor with both leads in one strip: shorted
  out; +9V on the rail marked −: flagged; Ctrl+Z after each.

### 10:10 · Now the perfboard (1:15)

- **Shows:** the header's Perfboard; the empty board's card, 26 × 17; Place them, the same parts in
  the same order; a few wires by hand.
- **Says:** "The breadboard proved it works. Now make it permanent."

### 11:25 · Autoroute (2:00)

- **Shows:** a ten-second race: the board wired by hand, sped up, a clock running, against one press
  of Autoroute. Then properly: L, the ratsnest, a part dragged, its lines following; Autoroute with
  Missing, the hand-laid wires kept, the summary; one net's route button; All, from scratch; the cog:
  only jumpers, few bends or short wires, diagonals, jumpers under parts, no crossings, colours by
  net; Save and route again; Undo in the summary.
- **Says:** "It lays them the way a careful builder would: straight runs, few bends, nothing over a
  pin." **Bench tip:** placement does most of the routing: short, uncrossed ratsnest lines mean short,
  straight wires.

### 13:25 · When it can't (0:40)

- **Shows:** the parts crowded together; a net reported as not wired, with the reason; a click
  lighting its pins; a part moved a hole over; routed again.
- **Says:** give the parts a little more room, or allow more kinds of wire. Its checks run on all it
  adds: it never wires a net wrong.

### 14:05 · Side by side (1:15)

- **Shows:** Side by side; R2 clicked on the schematic, picked on the board; R2's value changed on the
  board, the schematic and the breadboard following; C2 deleted, back in To place; the panel's Parts
  placed and Connections wired for each build; on the schematic, Ctrl+Z switching to the perfboard to
  undo the change made there.
- **Says:** "Change it anywhere, and it changes everywhere."

### 15:20 · No schematic? (0:45)

- **Shows:** the stripboard blinker from part 1: Required connections, Use current wiring, every net
  ticked; Add a net by clicking its pins; then Schematic, Draw it from the board.
- **Says:** a board you built without a drawing can be checked and autorouted too, and get its
  schematic drawn for it.

### 16:05 · From KiCad (2:00)

- **Shows:** the LM386 amplifier in KiCad, File › Export › Netlist…; the `.net` dropped on a new
  perfboard; the import dialog: each part beside its match, a "Check this" changed, the mounting
  holes left out; To place with KiCad's refs; Place them; the nets named as in KiCad; Autoroute. Then
  a value changed in KiCad, exported and imported again: the layout kept, the change brought in.
- **Says:** "Each part is matched by its footprint: check the guesses." A part the board already has
  is used as it is, so importing again keeps your layout.

### 18:05 · Your turn (0:20)

- **Says:** draw a circuit you know, and build it twice. Next: bigger builds, with parts on the
  case, parts the library doesn't have, and big boards.

## Publish

**Title:** From schematic to breadboard to perfboard: designing a 555 metronome

**Description:**

```text
Draw the circuit, try it on a breadboard, then build it on perfboard, with the schematic keeping every build in step. We design a 555 metronome in Perfboard Designer, free in your browser.

The schematic editor (parts, wires, power, net labels, layout and checks), a breadboard build and its own checks, the perfboard from the same parts, the autorouter and its settings, Side by side, boards without a schematic, and importing a KiCad netlist.

Chapters
0:00 One circuit, three builds
0:15 The metronome
0:45 A blank sheet
1:15 Parts
2:30 Wires
3:45 A part in a wire
4:15 Power, ground and labels
5:30 Values and unused pins
6:15 Tidy it and check it
7:30 Onto a breadboard
9:30 Breadboard mistakes
10:10 Now the perfboard
11:25 Autoroute
13:25 When it can't
14:05 Side by side
15:20 No schematic?
16:05 From KiCad
18:05 Your turn

Schematic keys: A add a part, R turn, X mirror, W wire, B bend the other way, L net label, P power, G ground, Q unused pin, T text, Ctrl+F find. On the board, L shows the ratsnest.

Open the editor: https://perfboarddesigner.com/app/
The metronome: {{board: examples/555-metronome.json}}
The KiCad project: https://github.com/MaurerKrisztian/perfboard-designer/tree/main/demo/fixtures/kicad/lm386-amplifier
Perfboard, stripboard or breadboard? https://perfboarddesigner.com/learn/choosing-a-prototyping-board/
User guide, the schematic: https://perfboarddesigner.com/guide/#schematic
User guide, autoroute: https://perfboarddesigner.com/guide/#autoroute

Hole by Hole
Part 1, the basics: {{video: part 1}}
Part 3, bigger builds: {{video: part 3}}
All of it: {{playlist}}

Perfboard Designer is free and open source: https://github.com/MaurerKrisztian/perfboard-designer
Questions and builds: https://discord.gg/tYYMgDhYC2

#schematic #breadboard #perfboard
```

**Tags:** schematic editor, breadboard, breadboard to perfboard, perfboard layout, autorouter, KiCad
netlist, KiCad to perfboard, 555 metronome, 555 timer, circuit design, perfboard designer, DIY
electronics

**Thumbnail:** the metronome three ways, left to right: its schematic, the breadboard, the perfboard
in 3D. Text: "Draw it. Try it. Build it." Badge: 2.

## Making it

- **Reused:** the schematic videos' scenes (`demo/schematic/01-draw.cjs`, `showcase/build.cjs`,
  `showcase/looks.cjs`, `showcase/from-board.cjs`, `02-place.cjs`, `04-trace.cjs`, `05-edit.cjs`),
  `demo/scenes/02-autoroute.cjs` and `04-kicad.cjs` (a netlist dropped on the page, parts placed,
  autorouted, stopping if anything goes otherwise).
- **New:** the metronome drawn on camera, whose nets must be the example's (the scene stops if they
  aren't); its breadboard; the race. The project it ends on is saved for parts 3 and 4 and becomes
  `examples/555-metronome.json`, kept free of warnings like the blinker examples.
- **Decide before filming** which of the metronome's case parts go on the breadboard: the knob and
  the LED can; the jack and the switches can wait in To place, and the narration says so.
- **From outside the editor:** KiCad. Film it by hand, or make it without its window:
  `kicad-cli sch export svg` for a still of the schematic, `kicad-cli sch export netlist` for the
  `.net`.
- **Autoroute results change** when the router does: check the race's times and the settings'
  results against the editor when filming.
