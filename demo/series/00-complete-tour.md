# 00 · The complete tour

**About 9:14 (9 minutes)** · everyone · the editor's demo, and the first video of Hole by Hole.
**Made:** [`00-complete-tour.mp4`](00-complete-tour.mp4), with its subtitles (`.srt`) and chapters
(`.chapters.txt`), from [`00-complete-tour/`](00-complete-tour/): its `narration.json` and its
`scenes/`. Made again with `node demo/make.cjs all --series 00` (see Making it).
**Projects:** the 555 LED blinker (`examples/perfboard-555-blinker.json`, which has its schematic,
breadboard and perfboard) drawn, tried on a breadboard, laid out, checked, seen in 3D and built; then
the other examples for the rest: the stripboard blinker, the LM386 amplifier from KiCad with its case
parts, the greenhouse controller, the stereo amplifier.

## What it's for

Everything the editor does, high level, in one story, the way the first demo told it: a circuit goes
from an empty schematic to a breadboard, to a perfboard ready to solder, checked, autorouted, seen in
3D and built step by step; then the other ways in (a board drawn without a schematic, a KiCad
netlist, an AI assistant) and a quick run through everything else. It doesn't teach any feature fully;
the tutorials do.

It has replaced the first demo (`demo/perfboard-designer-demo.mp4`, just under six minutes), which has
no schematic, breadboard, board checks, Side by side, hole names, description, view page pictures or
phone, as the site's demo: the landing page, `watch/` and the editor's first visit play it.

## How it goes

The camera moves around a ten-LED chaser under the opening title. A stereo amplifier turns
under the closing card. Numbered labels introduce each chapter, and keycaps show keyboard
shortcuts. Repeated actions play in fast forward with a badge and music. The narration reuses
unchanged takes from `demo/narration.json`. Scenes in `00-complete-tour/scenes/` are filmed
separately and crossfaded together. The cut checks the continuous opening and closing shots
for single frames where a 3D mesh disappears and holds the last intact frame across the gap.

## Chapters

The times are the cut's (`00-complete-tour.chapters.txt`). What's said is in `narration.json`, line
by line; the gist is here.

### 0:00 · Intro

- **Shows:** A 555 timer clocks a CD4017 counter on a teal perfboard. Light travels along ten LEDs as the camera moves around the board under the title.
- **Says:** "This is Perfboard Designer." "Draw a circuit, try it on a breadboard, then lay it out on perfboard or stripboard, ready to solder, right in your browser." "It's free, it's open source, and there's nothing to install."

### 0:15 · Draw the circuit (01)

- **Shows:** File › New Project: the four ways to start; Schematic, Create project. A, "555", a click; the LED turned with R before its click; the timing parts in fast forward; pins wired by dragging; the LED's wire run back to the timer; a 470 Ω resistor dropped on that wire, wired in, then moved along it.
- **Says:** "A project can start as a schematic, a breadboard, a perfboard or a stripboard, and one project holds all of them." "We'll draw the circuit first: a 555 timer that flashes an LED." "Press A to search for a part, and click to place it. R turns it before you click." "To wire two pins, just drag from one to the other." "Drop a resistor on a wire, and it's wired in, both ends connected. Move it, and it stays connected."

### 1:04 · Power, labels and layout (02)

- **Shows:** The rest of the drawing: its power ports and grounds pointed at, a missing ground placed with G; L, "TIMING", a click at each end; Ctrl+F finds the net and lights it; Layout's previews (arranged, top to bottom); Paper.
- **Says:** "Here's the rest of it. Power ports and grounds join across the sheet, so not every wire has to be drawn. G places a ground." "A net label joins any two points the same way. Press L, give it a name, and click each end." "Find takes you to any part or net, and lights it up." "Layout offers tidier arrangements to preview, and Paper shows the drawing as it will print."

### 1:36 · Try it on a breadboard (03)

- **Shows:** The header's Breadboard: the empty half breadboard, every part waiting in To place; a strip lit under the pointer; the parts placed one after another, the chip turned across the channel, the rest in fast forward; the ratsnest; Autoroute's jumpers; the chip moved off the channel and flagged, then Ctrl+Z.
- **Says:** "Most circuits get tried on a breadboard first. Switch to Breadboard, and every part you drew is waiting to be placed." "Point at a hole, and its strip lights up: the holes a lead there connects to." "Click where each part goes, and the next one follows. Chips come turned to straddle the channel." "Dashed lines show what's still to connect. Autoroute lays the jumpers, strip to strip, with the supply along the rails." "And it's checked like any board. Move the chip off the channel, and it's flagged straight away."

### 2:17 · Lay out the perfboard (04)

- **Shows:** The header's Perfboard: the same parts waiting; U1, then R1 picked from To place, two clicks, its bands from its value; the rest in fast forward. The red jumper dragged from the hole beside U1.4; the next colour picked in Setup; W, the yellow link clicked round (and to the solder side); S, the bridge from U1.4 to the red jumper, then a longer solder path; most of the wiring in fast forward. Side by side, with Focus: R2 picked on the drawing is picked on the board; its value changed on the board, the drawing follows.
- **Says:** "Then the board you'll solder. On the perfboard, the same parts wait to be placed, with the values you gave them." "A resistor takes two clicks, one for each lead, and its colour bands already match its value." "Wires are clicks too. Drag from hole to hole for a jumper, or press W and click your own route, bending at empty holes." "Press S for a solder path. It joins every hole it covers, like a trail of solder on the copper side." "Side by side puts the drawing next to the board. Pick a part on one, and it's picked on the other." "Change a value on either side, and both follow."

### 3:08 · Autoroute (05)

- **Shows:** The two dashed connections left; Autoroute with Missing wires only them; All lays the board out again; the settings, Jumpers, Save and route again; Ctrl+Z back to the wiring laid by hand.
- **Says:** "Whatever's still dashed, Autoroute can wire." "Press it, and it wires only what's missing, keeping every wire you've already laid." "Choose All, and it lays out the whole board again from scratch, with straight runs, few bends, and nothing over a pin." "Its settings change what it lays, and how. Only jumpers, say: save, and it routes again, so you can compare." "Every run is a single step, so one undo takes you straight back to your own wiring."

### 3:40 · Check before you solder (06)

- **Shows:** Nets lit from the Nets panel; Circuit view; Solder side; the LED put in backwards, flagged, turned round from the warning; a wire deleted: its connection missing, a dashed line, Ctrl+Z; then the board of deliberate mistakes (demo/fixtures/board-checks-perfboard.json): its Problems, one lit on the board.
- **Says:** "Every connection is listed live in the Nets panel. Click a net, and it lights up on the board." "Circuit view redraws the board like a schematic: every net in its own colour, every part as its symbol." "Solder side flips it over, mirrored, exactly the way you'll hold it under the iron." "It also catches mistakes before your iron does. Put an LED in backwards, and it's flagged right away. One click turns it round." "Miss a wire, and the connection it should make shows up as missing, with a dashed line where it goes." "And the board checks catch the rest: two pins in one hole, a part shorted out, a loose wire end, or the supply shorted to ground."

### 4:31 · See it in 3D (07)

- **Shows:** 3D view: turned from the bench, closer in, U1 picked and its pins named; a green LED placed, dragged along the edge and wired, in 3D; Bottom, the joints; the model's download.
- **Says:** "With one click, the same board is in 3D." "Turn it round, zoom in, and pick parts right on the model, with their pins named as you go." "And it isn't just a viewer: you can keep editing the board right here." "Place a part, drag it where you want it, and wire it up, with the same tools as the flat board." "Flip it over to check every solder joint, or download the board as a 3D model for Blender or CAD."

### 5:03 · Build it step by step (08)

- **Shows:** Build mode: the first step's resistors and diodes, ticked off on the board one by one; the guide moving on.
- **Says:** "When it's time to solder, Build mode walks you through it, step by step." "Lowest parts first, so the board sits flat while you work. Tick each one off as it goes in."

### 5:17 · Stripboard too (09)

- **Shows:** The stripboard blinker shown as a perfboard, switched to stripboard in Setup; the last cut under the chip made with the Cut tool; its copper side in 3D.
- **Says:** "Prefer stripboard? Switch the board type with one click, and cut the strips exactly where you need them." "And in 3D, turn it over to see the copper strips, and every cut."

### 5:38 · Draw it from a board (10)

- **Shows:** The stripboard blinker, built without a drawing: Schematic, Draw it from the board; the drawing comes; the panel's progress: every part placed, every connection wired.
- **Says:** "Built a board without drawing it first? Draw its schematic from the board: every part as its symbol, connected the way it's wired." "From then on, the drawing and the board are checked against each other."

### 5:51 · Import from KiCad (11)

- **Shows:** The LM386 amplifier's netlist (demo/fixtures/kicad/lm386-amplifier/) dropped on an empty board with room round it; the import, each part beside its match; To place: two placed, the rest (its knob, jacks, switch and speaker round the board) in fast forward; the ratsnest; Autoroute wiring every net, the leads to the case parts too.
- **Says:** "Already have the schematic in KiCad? Export its netlist, and drop it on the page." "Each part is matched to one from the library, by its footprint and value. Change any that aren't right, then import." "The parts wait in a list. Click where each one goes, and the next one follows." "The schematic's connections come along too, each one a dashed line still to wire." "Then, just as before, one click on Autoroute wires the whole board."

### 6:24 · Parts on the case (12)

- **Shows:** The amplifier in 3D, close in on the leads: the plugs on the headers, the wires in the screw terminal.
- **Says:** "Knobs, jacks, switches and speakers can sit off the board, on the case, wired in with real plugs and screw terminals."

### 6:34 · Bigger boards (13)

- **Shows:** In Focus: the greenhouse controller, close in, then in 3D. The stereo amplifier with only its left channel: a Shift-drag box round the channel, Ctrl+D, the copy dragged across and nudged the last hole with →, Labels showing its parts named on from the board's own. Hole names: lettered along the top, counted from the bottom.
- **Says:** "It scales up, too: sensors, displays, relays and microcontroller boards, all on one layout." "Select a whole channel with a box, duplicate it, and nudge it into place. The copies get names of their own." "And if your board prints its hole names differently, name them the same way here."

### 7:01 · Custom parts (14)

- **Shows:** A, the part picker and its Custom part, Module: "INA219", its size, its pins along the bottom row and their names; Save Module, placed beside a Nano; a 4-pin header's Pin names: 5V, GND, SDA, SCL, shown at its pin and on its net.
- **Says:** "The library has hundreds of parts, but sometimes you need one it doesn't have. Making your own takes a moment." "Give it a name and a size, click where its pins go, and name them if you like." "Save it, and it's in your parts list, ready to place on any board." "Any part on the board can have its own pin names, too. A plain header becomes 5V, GND, SDA and SCL." "And those names follow the pins everywhere: on the board, and in the nets."

### 7:36 · Save, print and export (15)

- **Shows:** The Projects dialog's boards; File › Export PDF; File › Component List.
- **Says:** "Your projects save themselves as you work." "You can print a complete project PDF, or export the parts list, ready for ordering."

### 7:50 · Describe and share (16)

- **Shows:** Add description: a few lines, R3 in them; Read, R3 clicked, found on the board. Share's link opened: the view page, its picture as the schematic, the breadboard and the board, R3 lit from the description, Build it step by step.
- **Says:** "Write down what the board is and how it works. Name a part, like R3, and it becomes a link to it." "And any board can be shared with a single link." "Whoever opens it gets a page to read: the board, its schematic and breadboard, the parts and the nets, and a guide to build it step by step."

### 8:16 · On your phone (17)

- **Shows:** The editor in a phone-sized frame: Add slides the parts up, a resistor placed with two taps, the Nets sheet.
- **Says:** "And it works on a phone too, for a quick change on the go, or the build guide at the bench."

### 8:27 · Design with AI (18)

- **Shows:** The MCP server page shows how to connect an assistant. In Live preview, the 555 blinker gains parts and wires as the revision number changes. The final resistor and LED appear in 3D.
- **Says:** "You can even ask an AI assistant, like Claude or ChatGPT, for a circuit. Through the Perfboard Designer MCP server, it draws the schematic, lays out the board and checks every connection, then hands you a link to open here." "Open the live preview to follow along. As the assistant adds parts and wires, each change lights up on the board. Switch to 3D, and you can watch it take shape there, too."

### 8:57 · Outro

- **Shows:** The stereo amplifier turning behind the closing card: perfboarddesigner.com.
- **Says:** "Perfboard Designer. Free, open source, and ready in your browser right now, at perfboarddesigner.com."

## Publish

**Title:** Perfboard Designer, the complete tour: from schematic to soldered board

**Description:**

```text
Every feature of Perfboard Designer in about 9 minutes: draw a circuit, try it on a breadboard, lay it out on perfboard or stripboard, check it, autoroute it, see it in 3D and build it step by step. Free, open source, and it runs in your browser.

We follow a 555 LED blinker from an empty schematic to a board ready to solder, then take a quick look at everything else: stripboard, a schematic drawn from a board, importing from KiCad, parts on the case, big boards, custom parts, printing, sharing, the phone layout and following an AI assistant’s edits in Live preview. Four tutorials, Hole by Hole, go through all of it in full.

Chapters
0:00 Intro
0:15 Draw the circuit
1:04 Power, labels and layout
1:36 Try it on a breadboard
2:17 Lay out the perfboard
3:08 Autoroute
3:40 Check before you solder
4:31 See it in 3D
5:03 Build it step by step
5:17 Stripboard too
5:38 Draw it from a board
5:51 Import from KiCad
6:24 Parts on the case
6:34 Bigger boards
7:01 Custom parts
7:36 Save, print and export
7:50 Describe and share
8:16 On your phone
8:27 Design with AI
8:57 Outro

Try it, free, no sign-up: https://perfboarddesigner.com/app/
The 555 blinker from this video (also File › Open Example Project in the editor): https://perfboarddesigner.com/learn/555-led-blinker/
User guide: https://perfboarddesigner.com/guide/
Learn the craft, from picking a board to testing it: https://perfboarddesigner.com/learn/
Design boards with AI: https://perfboarddesigner.com/mcp-server/

Hole by Hole, the tutorials: {{playlist}}
Part 1, the basics: {{video: part 1}}
Part 2, design it properly: {{video: part 2}}
Part 3, bigger builds: {{video: part 3}}
Part 4, finish it: {{video: part 4}}

Source code: https://github.com/MaurerKrisztian/perfboard-designer
Questions, builds and ideas: https://discord.gg/tYYMgDhYC2

#perfboard #electronics #diyelectronics
```

**Tags:** perfboard designer, perfboard, stripboard, veroboard, breadboard, schematic editor,
perfboard layout, protoboard, 555 timer, LED blinker, autorouter, KiCad netlist, circuit design
software, free electronics software, DIY electronics, soldering, MCP server, Claude

**Thumbnail:** the blinker three ways from left to right: its schematic on paper, the breadboard,
the perfboard in 3D, a thin arrow between each. Text: "Schematic to solder" and a "9 min" badge.

## Making it

```bash
node demo/make.cjs all --series 00          # voice what's missing, film every scene, cut
node demo/make.cjs voice --series 00 bb_2   # a line again (then film its scene again)
node demo/make.cjs record --series 00 03    # a scene again
node demo/make.cjs cut --series 00          # the video from what's filmed
```

It needs what the first demo needs (`demo/README.md`): the local `tts`, Playwright with a Chromium
(`NODE_PATH`, `--browser`), the GPU for the 3D shots, ffmpeg. Its build goes to
`demo/build/series/00/`. `node demo/make.cjs web --series 00` (also `all --series 00`'s last step)
publishes it as the site's demo, `assets/video/perfboard-designer-demo.*`, and brings the landing
page, `watch/` and the sitemap up to date with it; the watch page's title, heading and lead are
written by hand.

The opening and the live preview use local project files.

- **`00-intro`** loads `led-chaser.json` through the editor’s project reader, checks for warnings and
  errors, and renders the viewer’s 3D model. The title animation supplies the LED sequence.
- **`15-live`** replays local revisions of the 555 project through the preview page’s WebSocket.
  Playwright intercepts the connection. The recording uses no stored project or assistant account.

The editor scenes pick up where the previous chapter left off.

- **`01-draw`** files a new project as a schematic and draws the timer, the LED and the timing parts
  where the blinker's drawing has them; **`02-labels`** opens that drawing less its TIMING labels
  and one ground, which it places.
- **`03-breadboard`** and **`04-perfboard`** place the parts from To place where the example's
  breadboard and perfboard have them (`scenes/tour.cjs`: a fixed-pin part comes armed at the
  rotation the drawing or the other build gives it, so its turns are counted from there), and
  stop if the board isn't as planned. Side by side goes into Focus, so both sides have room.
- **`04-perfboard`** lays the example's wires but two, which **`05-autoroute`** wires (and stops if
  one Undo doesn't go back to them).
- **`10-kicad`** imports `demo/fixtures/kicad/lm386-amplifier/` onto an empty board with room round it and
  places its parts where `demo/fixtures/lm386-amp-off-board.json` has them, but C6 the other way round:
  with C6 and J1 both turned from the netlist's numbering, the required connections' check reports
  the autorouted board's +9 V and ground as joined (an editor bug: `turnedParts()` in
  `src/project-file/requirements.ts` counts each turned part's pins as the other's evidence and
  ties). It stops unless every net is wired as the netlist says.
- **`06-check`** moves the jumpers of the board of mistakes to the solder side: on the top nearly every one
  ends in a pin's hole, which the board checks flag too, burying the mistakes the narration names.
- **`11-bigger`** duplicates the stereo amplifier's left channel into a copy without its right one,
  grabbing the copies by C3's (wires lie over the chip's body), and stops unless the copy lands in
  the right channel's place.
- **`14-phone`** frames the editor at 390 × 844 in a page of its own: clicks for taps, as the
  recorder has no touch (so no long press).

**Not in it** (the plan had them): the four-cut cold open before the title; short and live links
(they need the project storage, and a live link a signed-in account); a module plugged into female
headers (no example has one yet); a real chat with an AI assistant.
