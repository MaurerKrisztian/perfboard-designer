<h1 align="center">Perfboard Designer</h1>

<p align="center">
  A browser-based editor for circuits you build by hand: draw the schematic, try it on a
  breadboard, then lay it out on perfboard or stripboard (Veroboard).<br />
  Place parts and wires on the hole grid or let the auto-placer and the autorouter lay it out and
  wire it, check every connection, see the board in 3D and build it step by step.
</p>

<p align="center">
  <a href="https://perfboarddesigner.com/app/"><img alt="Open the designer" src="https://img.shields.io/badge/Open%20the%20designer-perfboarddesigner.com-0ea5e9?style=for-the-badge" /></a>
</p>

<p align="center">
  <img alt="Free and open source" src="https://img.shields.io/badge/free-open%20source-22c55e" />
  <img alt="No sign-up, runs in the browser" src="https://img.shields.io/badge/no%20sign--up-runs%20in%20the%20browser-64748b" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white" />
  <img alt="three.js" src="https://img.shields.io/badge/three.js-000000?logo=threedotjs&logoColor=white" />
  <a href="LICENSE"><img alt="License: AGPL-3.0" src="https://img.shields.io/badge/license-AGPL--3.0-blue" /></a>
</p>

<p align="center">
  <a href="https://perfboarddesigner.com/app/">
    <img src="assets/images/schematic-and-board.webp" width="900"
         alt="Perfboard Designer with a 555 LED blinker's schematic side by side with its perfboard layout: the Required connections panel shows all 8 nets wired" />
  </a>
</p>

**[Perfboard Designer](https://perfboarddesigner.com/)** is a free, open-source **perfboard layout
tool** and **stripboard (Veroboard) planner** that runs in your web browser. Draw the circuit as a
**schematic**, try it on a **solderless breadboard**, then lay out resistors, capacitors, LEDs,
transistors, MOSFETs, potentiometers, header pins and ICs (NE555, ATmega328P, Arduino Nano or your
own custom chip) on a protoboard hole grid, by hand or in one click with the auto-placer, with the
schematic's connections checked as you go. Draw jumper wires the way you'll solder them, or let the
autorouter lay them for you, cut stripboard tracks where you need a break, check the wiring in a
circuit view that gives every net its own color, see the finished board in 3D, and build it step by
step with every wire's length to cut.
Already drew the schematic in KiCad? Import its netlist, auto-place its parts on the board and
autoroute it. You catch mistakes on screen instead of at the soldering iron.

There's nothing to install and no account to make: your designs stay on your own device unless you
share them or choose to sign in.

**▶ Try it now: [perfboarddesigner.com/app](https://perfboarddesigner.com/app/)** ·
📖 [User guide](https://perfboarddesigner.com/guide/) ·
🏆 [Community builds](https://builds.perfboarddesigner.com/) ·
🔧 [Learn layout & soldering](https://perfboarddesigner.com/learn/) ·
🤖 [Design boards with AI](https://perfboarddesigner.com/mcp-server/)

---

## Contents

- [Features](#features)
- [Autoroute](#autoroute)
- [Circuit view](#circuit-view)
- [Stripboard (Veroboard) layout](#stripboard-veroboard-layout)
- [3D board preview](#3d-board-preview)
- [3D enclosure designer](#3d-enclosure-designer)
- [Build it step by step](#build-it-step-by-step)
- [How to plan a perfboard layout](#how-to-plan-a-perfboard-layout)
- [Keyboard shortcuts and mouse controls](#keyboard-shortcuts-and-mouse-controls)
- [FAQ](#faq)
- [Run it locally](#run-it-locally)
- [Project file format](#project-file-format)
- [Design boards with AI (MCP server)](#design-boards-with-ai-mcp-server)
- [Contributing](#contributing)
- [License](#license)

---

## Features

### Draw the schematic

Switch between **Schematic**, **Breadboard** and **Perfboard** (or **Stripboard**) at the top of
the editor, or open **Side by side** to see the schematic beside either build. It's one circuit: a
part picked on one side is picked on the other, and a value changed on one changes on both.

- ✏️ **Quick to draw**: press `A` and type `10k resistor`, `100nF` or `red LED`, click to place
  it (`R` turns it, `X` mirrors it), and drag from a pin to wire it. Add supplies and grounds (`P`,
  `G`), net labels that join wires by name (`L`), and mark the pins you mean to leave free (`Q`).
- 🔎 **Find and tidy**: **Find** (`Ctrl` + `F`) jumps to a part, value, pin or net. **Layout**
  tidies the wiring, or arranges the parts in groups you name, keeping the ones you've locked.
  **Paper** shows the sheet as it prints.
- 🧭 **The builds follow it**: its parts wait in **To place** on the breadboard and the board,
  dashed lines show what's still to wire, and every connection is checked as you wire it. The
  schematic's panel shows how far each build has got.
- 🔁 **Or start from the other end**: draw the schematic from a wired board or breadboard, or
  import a KiCad netlist and have it drawn for you. The 555 example has a schematic with finished
  breadboard and perfboard layouts.

### Try it on a breadboard

Most circuits are tried on a solderless breadboard before they're soldered, so a project can have
one too: the same circuit and the same parts, checked against the same schematic.

<p align="center">
  <img src="docs/images/editor-breadboard.webp" width="900"
       alt="The 555 LED blinker on a half-size solderless breadboard in Perfboard Designer: the NE555 across the middle channel, resistors, capacitors, the LED and a screw terminal wired with jumpers, the supply on the red and blue rails, and all 8 required connections wired" />
</p>

- 🍞 **Half, full or mini**: strips of five holes either side of the middle channel and, on the
  bigger two, power rails along the edges. Point at a hole to light up its strip.
- 🔌 **Plug it in like the real thing**: a chip comes turned to straddle the channel and clicks into
  the nearest place it fits, and a wire started on a pin goes into the nearest empty hole of that
  pin's strip.
- ➕ **Up to four breadboards**: when a circuit outgrows one, click the **+** to its right or below it
  and another goes there. Each has its own strips and rails, and jumpers join them.
- 🌉 **Wide dev boards across two**: an ESP32 or a NodeMCU covers the holes beside its own pins on one
  breadboard. **Span two boards** adds a second just far enough away, a row of its pins in each, with
  four free holes by every pin.
- 🪄 **Wire it for you**: **Auto-place** plugs the schematic's parts in from **To place**, chips
  across the channel and each net sharing strips where it can, adding breadboards when the circuit
  needs them, and **Autoroute** adds jumpers from strip to strip and board to board, with the supply
  along the rails.
- 🚨 **Breadboard checks**: a part shorted out by its own strip, a chip not across the channel, two
  things in one hole, and the supply on the rail meant for the other side.
- ↔️ **Move it to perfboard once it works**: an empty perfboard offers to build the breadboard's
  circuit, and the other way round. The circuit view, the 3D view, the project PDF and a shared
  board's page show the breadboard too.

### Lay out the board

- **Use several boards for one circuit.** Choose **Setup → Board → Add board** to put another
  perfboard or stripboard beside or below the first. Drag its name to move it, click the name
  to edit it or download its SVG, and use ↻ to turn it clockwise. Connect boards with the
  **Wire** tool. The jumper ends follow their holes when you move or turn either board.
  All boards share one schematic and one set of wiring checks. In **To place**, pick a board
  for each part or leave **Any** to let Auto-place choose. For stripboards, add cuts before
  routing. The autorouter keeps those cuts when wiring several boards.

- 📐 **Perfboard or stripboard, any size**: start from a common size (2×8 cm up to 8×12 cm) or
  enter your own hole count, and switch the board type at any time. Columns and rows are numbered
  round the edge like a real board, so every hole has a name such as `C4`. If your board prints
  them another way (lettered along the top, or cut from a bigger board), set **Hole names** in the
  Board panel, and the board's edge, the build guide, the component list and the checks all use
  your board's names.
- **Match the board on your bench** with **Setup → Board → Appearance**. Preview both faces of
  double-sided FR-4, single-sided phenolic or stripboard. Pick the board color, metal finish,
  edge printing and corner shape. Perfboards can have round pads, square pads or square markers
  every five holes. Add undrilled edge pads on any perfboard and 3 mm corner holes on
  any perfboard or stripboard. The border expands as needed without changing the grid.
- 🔌 **A big parts library**: resistors with color bands worked out from their value (type `4.7k`,
  get yellow-violet-red), capacitors and LEDs drawn at their real size, diodes, transistors, chips
  from the NE555 to the ATmega328P, dev boards from the Arduino Nano to the ESP32 and Raspberry Pi
  Pico, sensor and power modules, connectors, switches and displays. The full list is below. A
  module or dev board can plug into female headers, and stands on them in 3D.
- 🧩 **Custom parts**: make a chip or dev board with labeled pins, a module with pins anywhere, or a
  part in a package the library has (a BC337 is a TO-92 transistor with its own pinout). Edit them
  later, and export or import them as a parts library file.
- 🔽 **SMD parts on the solder side**: 1206 resistors, ceramic capacitors and LEDs and SOD-123
  diodes sit flat across the pads of two neighboring holes on the copper side: faded from the top,
  and as you'll solder them in the solder side view and in 3D from below.
- 🪛 **Mounting**: put a chip in a socket or solder it straight in, fit a module on female headers
  or short wire legs, or turn header pins and sockets to the solder side for a shield. Stand compatible
  single-row modules upright on right-angle headers to save space without moving their pins. The 3D view,
  the component list and the build guide follow your choice.
- 📥 **Import from KiCad**: export the netlist from KiCad's Schematic Editor, then open it with
  **File → Import KiCad Netlist** or drop the `.net` file on the page. Each KiCad part is matched
  to one from the library by its footprint and value (change any that aren't right), then waits in
  a **To place** list: **Auto-place** lays them all out for you, or click where each one goes and
  the next one follows, keeping its KiCad ref and value. The schematic's nets come in as [required connections](#check-it-before-you-solder),
  named as in KiCad. Import it again after changing the schematic, and the parts you've placed stay
  where they are.
- ✨ **Auto-place**: one click lays out every part waiting in **To place** (a schematic's or a
  KiCad netlist's): the chips first, each part close to the pins it's wired to, screw terminals,
  jacks and USB sockets at the edge facing out, decoupling capacitors beside their chips, and on a
  stripboard each net's pins along one strip, with the cuts between nets. It tries compact, normal
  and roomy layouts, has the autorouter wire each and keeps the best, then wires the board too if
  you like. It never moves a part you've placed, and what won't fit can go off the board, on the
  case. **By hand** still places them one click at a time. To start over after changing the
  schematic, choose **Redo whole layout** in Nets. It clears the wiring and strip cuts and
  places all the schematic parts together. Parts outside the schematic stay in place.
- 🎛️ **Parts on the case**: keep space round the board for the pots, jacks, switches, keypads,
  speakers, motors and batteries that sit on the case, and wire them in with leads that end in a
  plug, a screw terminal or a solder joint. In 3D the leads hang in the air from board to case, and
  the build guide fits those parts last.
- 🏷️ **Names on the board**: every part gets a reference designator (R1, C2, U1…), shown with its
  value like a silkscreen (`R1 10k`). Rename a connector's pins (`+5V`, `GND`) and put a note on
  any hole.
- ✏️ **Wires the way you solder them**: drag from hole to hole for an L-shaped jumper, or click a
  route with the wire tool, in any color and six gauges from 30 to 20 AWG. New wires default to
  24 AWG on perfboard and stripboard and 22 AWG on breadboards. Bend, straighten or recolor a wire
  later, or move it to the solder side. A wire joins only its two ends, so crossing wires stay apart.
- 🔩 **Solder paths**: draw solder bridges from pad to pad on the copper side. Unlike a wire, a
  solder path joins every hole it covers.
- ✂️ **Strip cuts**: on a stripboard, cut a strip at any hole, and click the cut again to mend it.
- ↩️ **Quick to edit**: select several parts and wires with Shift-click or a box, drag them or
  nudge them with the arrow keys, copy, paste and duplicate, and rotate any part with `R`. Undo and
  redo, a right-click menu and keyboard shortcuts cover the rest.
- 📱 **Phones and tablets too**: on a touch screen the board fills the screen, with the tools on a
  toolbar along the bottom. Pinch to zoom and drag to pan.

### Check it before you solder

- 🎨 **Circuit view**: every net in its own color and every part as its schematic symbol, to check
  the wiring at a glance ([see below](#circuit-view)).
- 🔗 **Nets panel**: which pins your wires, solder paths and strips connect, live as you edit.
  It lists pins left unconnected, wires that connect nothing, and LEDs, diodes and electrolytic
  capacitors in backwards on the supply rails, with a click to turn one round. Click a net to light
  it up on the board, or point at a pin to see its net.
- 🚨 **Board checks**: the board's problems are listed at the top of the Nets panel, errors in red
  (two parts' pins in one hole) and likely mistakes in amber: supply rails shorted together, a part
  shorted out by a wire or a strip, two leads squeezed into one hole, overlapping parts, duplicate
  wires, a wire end or a pin in an empty or cut hole. Things often meant but worth a second look
  (wires crossing, a wire over a pin it doesn't join, a strip joining a chip's own pins) are folded
  below. Click one to light it up on the board.
- ✅ **Required connections**: list the nets your schematic calls for, by clicking their pins,
  copying the board's wiring or [importing a KiCad netlist](#lay-out-the-board), and each one is
  ticked off once the board joins it. A dashed **ratsnest** line (`L`) runs from pin to pin for
  every connection still to wire, and follows the parts as you move them. Joins that shouldn't be
  there and parts gone from the board are flagged.
- 🪄 **Autoroute**: one click wires every missing required connection (or takes all the wiring off
  and routes the whole board again from scratch), or one net at a time: solder paths
  and jumpers on a perfboard, strips, cuts and links on a stripboard, leads to parts off the board.
  It negotiates room between the nets for few bends and crossings, never joins what should stay
  apart, and adds it all as one undoable step. Its settings say which wires it may use and what to
  prefer (few bends or short wires, diagonals, no crossings, jumpers under parts, colors, effort)
  ([see below](#autoroute)).
- 🔍 **Solder side view**: turn the board over to see it as you'll hold it to solder, mirrored,
  with every joint to make marked, pin 1 of each chip flagged and every strip cut shown, and draw
  its wires, solder paths and cuts right there.
- 🧊 **3D board**: see the finished board in 3D and keep editing it there (place parts, draw wires,
  move, erase, check nets), with the pins of the part you point at named on the model, turn it over
  to check the copper side, and export it as a `.glb` model ([see below](#3d-board-preview)).

### Save, share and build

- 💾 **Projects in your browser**: keep as many as you like, saved automatically as you go. Save a
  project to a file, or drop a project file on the editor to open it.
- 🔗 **Share links**: send a board as a link that opens a copy of it (the board is inside the
  link, so nothing is uploaded), or sign in to create a live link or a fixed snapshot link.
- 📝 **Description and a page to read**: describe the board in a little Markdown, where part names
  such as `U1.8` link to the part on the board. A share link can open a read-only page with the
  board (top, circuit view or solder side), your description, its parts and its nets.
- 🔧 **Build mode**: build the board a step at a time, in the order to solder it, ticking each part
  off as you solder it ([see below](#build-it-step-by-step)).
- ✂️ **Wire lengths**: every piece of wire to cut, with its color, gauge, cut length and how much
  to strip off each end. Totals by color and gauge show how much wire to get. Click a wire to find
  it on the board.
- 🖨️ **Export for the bench**: PNG and SVG images, a component list, shopping list and wire cut
  list (CSV or print), and a project PDF with your description, the schematic, the breadboard, both
  sides of the board, the circuit view, the wire lengths, the nets and checks, the build steps, and
  true-size pages to lay your parts on. The
  wire cutting guide has 1:1 templates for insulated wires with strip marks and counts by color and gauge.
  A separate optional guide covers bare wire for solder paths.
- ☁️ **Optional account**: sign in with Google to keep your projects on every device you use, and
  share one by a live link that always shows its latest version. You never need one.
- 🏆 **Publish your build**: show it off on [Community builds](https://builds.perfboarddesigner.com/) with
  your photos, its story and the board itself, which others can spin in 3D, react to, build step by step
  or open a copy of. You choose the name on it, and can change or delete it at any time.
- 🤖 **Design with AI**: connect Claude, ChatGPT or another AI assistant to the
  [MCP server](#design-boards-with-ai-mcp-server), describe a circuit, and get back a link that
  opens the finished board in the editor.
- 🎬 **Easy to learn**: a [555 blinker example](examples) to start from, a
  narrated [demo video](https://perfboarddesigner.com/watch/), the
  [user guide](https://perfboarddesigner.com/guide/) and
  [beginner articles](https://perfboarddesigner.com/learn/) on layout and soldering.

<details>
<summary><b>Every part in the library</b></summary>

- **Passives**: resistors, potentiometers, 3296W trimmers and a dual potentiometer for stereo
  volume; ceramic and film capacitors, and electrolytic capacitors in can sizes from 5 to 16 mm;
  inductors, quartz crystals, ceramic resonators and 5×20 mm fuse holders.
- **Semiconductors**: diodes, Zener and Schottky diodes and a bridge rectifier; 5 mm and 3 mm LEDs, four-lead RGB LEDs
  (common anode and common cathode) and WS2812 addressable LEDs; TO-92 and TO-126 transistors,
  TO-220 power transistors and MOSFETs.
- **SMD (solder side)**: 1206 resistors, ceramic capacitors and LEDs, and SOD-123 diodes (plain,
  Zener and Schottky).
- **Chips**: NE555 and NE556 timers; 74HC00, 74HC02, 74HC04, 74HC08, 74HC14, 74HC32, 74HC74,
  74HC86, 74HC138, 74HC165 and 74HC595 logic, CD4013, CD4017, CD4051, CD4060, CD4093 and CD4511,
  and plain DIP-14 and DIP-16 chips; ATmega328P, ATtiny85, ATtiny84 and ATtiny2313; LM358, LM324,
  LM741, TL072, TL074, NE5532 and MCP6002 op amps, LM393 and LM339 comparators; LM386, TDA2030A,
  TDA2050, LM1875, TDA2003 and TDA7297 audio amplifiers; 7805, 7809, 7812, 7815, 7905, 7912, 7915,
  78L05, LM317 and LM1117 regulators; L293D, ULN2003A and ULN2803A drivers; PC817, 4N35 and 6N137
  optocouplers; MAX7219, MCP23017, PCF8574, MCP3008, 24LC256, DS1307 and MAX232.
- **Dev boards**: Arduino Nano, Nano 33 IoT, Micro, Pro Micro and Pro Mini; ESP32 DevKit (30 and 38
  pins), ESP32-S3 and ESP32-C3 DevKits, NodeMCU, Wemos D1 Mini and ESP-01; Raspberry Pi Pico; STM32
  Blue Pill and Black Pill; Teensy 4.0 and Seeed XIAO; Adafruit Feathers (RP2040, ESP32-S3, ESP32 V2,
  HUZZAH32, M0 and M4 Express, nRF52840 Express, 32u4 Basic Proto).
- **Modules**: HC-SR04, HC-SR501 PIR, MPU6050, BME280, BMP280 and ADS1115 sensors; nRF24L01, HC-05, NEO-6M
  and SIM800L GSM radios and a W5500 Lite Ethernet module; DS3231 clock and microSD card modules (full
  size and mini); LM2596, MP1584, MT3608 and TP4056 power modules;
  A4988 and DRV8825 stepper drivers and a relay module; a DFPlayer Mini and a PAM8403 amplifier.
- **Connectors**: header pins, female headers and jumper caps; 5.08 mm and 2.54 mm screw terminals,
  JST XH connectors, DC barrel jacks, a micro USB breakout and a USB-C power breakout; 3.5 mm audio
  jacks, RCA jacks, 6.35 mm guitar jacks and 4 mm banana jacks (binding posts).
- **Switches**: push buttons, 6×6 mm tactile switches, slide, toggle, rocker and latching switches,
  2-, 4- and 8-position DIP switches and rotary encoders; for the case, panel push buttons, rotary
  switches, a 3PDT footswitch and membrane keypads.
- **Displays**: seven-segment displays (one and four digits, common anode and common cathode),
  10-segment bar graphs, SSD1306 OLEDs and 16×2 character LCDs.
- **Sensors and audio**: LDRs, NTC thermistors, DS18B20 and LM35 temperature sensors, DHT11 and
  DHT22, an IR receiver and an electret microphone.
- **Power and outputs**: CR2032, 2×AA and 18650 battery holders, a 9 V battery and a PCB
  transformer; buzzers, a DPDT relay and speakers; an SG90 micro servo, a DC motor and a 28BYJ-48
  stepper motor.
- **Mounting hardware**: M3 brass spacers in ten lengths from 5 to 50 mm, standing in the board's
  corner holes.

</details>

## Autoroute

List the connections your circuit needs (draw the schematic, import a KiCad netlist, click their
pins or copy the board's wiring), place the parts, and press **Autoroute**.

- It wires only what's still missing and keeps the wires you've laid, or with **All** routes the
  whole board again from scratch. Each net can also be routed on its own from its row.
- On a perfboard it lays solder paths and jumpers, on a stripboard it uses the strips and adds cuts
  and links, on a breadboard it adds jumpers from strip to strip, and it runs leads to the parts on
  the case.
- It never joins what should stay apart: the result is checked like the rest of the board, and a
  net it can't wire cleanly is left for you, with the reason.
- Its settings choose the wires it may use and what to prefer: few bends or short wires, diagonals,
  no crossings, jumpers under parts, colors and effort. Undo takes a run back in one step.

## Circuit view

On a busy board it's hard to follow every wire by eye. Click **Circuit view** above the board (or
press `V`) and the layout is redrawn like a circuit diagram, each part where it sits: every net in
a color of its own, and each part as its schematic symbol, with chips and modules as boxes labeled
with their pin names. Here's the 555 blinker example in the circuit view (left) and as it normally
looks (right):

<p align="center">
  <img src="assets/images/circuit-view.webp" width="49%"
       alt="An NE555 LED blinker on a perfboard in Perfboard Designer's circuit view: the +9 V rail in red and ground in blue, every other net in a color of its own, the resistors, capacitors, diode and LED drawn as schematic symbols and the NE555 as a box with its pin names" />
  <img src="assets/images/learn/blinker-perfboard.webp" width="49%"
       alt="The same blinker as it normally looks in the editor: the green perfboard with its real parts and silver wires" />
</p>

- Pins in different colors are never connected, even where their wires cross.
- Supply rails keep the colors you'd wire them in: the positive supply red, ground blue.
- Diodes, LEDs and electrolytic capacitors show which way round they sit.
- A hollow ring marks a pin that isn't wired to anything yet.
- You can keep editing in it, download it as an image, and print it in the project PDF.

## Stripboard (Veroboard) layout

Switch any layout between **Perfboard** and **Stripboard** with one click. On a stripboard the
copper strips run along every row (or every column), so parts on the same strip are already
connected. Use the **Cut** tool to break a strip at a hole, for example under a DIP chip so its
two rows of pins don't short. Click a cut again to mend it.

<p align="center">
  <img src="assets/images/learn/blinker-stripboard.webp" width="49%"
       alt="The NE555 LED blinker on a stripboard in Perfboard Designer: horizontal copper strips, cuts under the chip, wire links" />
  <img src="assets/images/stripboard-copper-side.webp" width="49%"
       alt="The copper side of the same stripboard in the 3D view, showing the copper strips, the cuts under the chip and a solder joint on every lead" />
</p>

- Horizontal or vertical strips, on a board of any size.
- Turn the 3D view over, or press `B` for the solder side view, to check the strips and cuts from
  below. The solder side view marks every cut with a red ✕.
- Switch back to perfboard at any time and your parts and wires stay put.

## 3D board preview

One click on **3D view** (or `3`) turns the layout into a 3D model of the finished board: resistors
with their color bands, ICs with labeled pins, LEDs, capacitors, transistors, pots, headers and every
jumper wire, on a perfboard or stripboard sized to match yours. It's the same board, not a copy:
place parts, draw wires, move, rotate and erase them, and light up nets right there in 3D, with the
same tools, menus, shortcuts and undo as the flat board.

<p align="center">
  <img src="assets/images/blinker-3d.webp" width="900"
       alt="The 555 LED blinker in 3D with a red LED, timer, capacitors and screw terminal" />
</p>

- Drag bare board or right-drag to turn it, middle-drag to pan and scroll to zoom, or jump to an
  angled, top, front or bottom view. On a phone: one finger turns it, two pinch, pan and twist.
- Parts light up under the pointer, a part about to be placed stands where it would go, and a lit
  net rings every hole it joins, even under parts.
- The pins of the part you point at, or have selected, are named on the model, from above or below.
- Check the solder side to see where wires and leads meet the copper.
- Save a picture of the render to share or keep next to your build.
- Export the board as a true-to-size 3D model (`.glb`) for Blender, CAD tools or any glTF viewer.

Component variants use the board's 2.54 mm hole grid. Check the
[component footprint notes](docs/component-footprints.md) for package details, pin labels,
and parts whose leads must be formed to fit the grid. The models are layout previews, not
manufacturing drawings.

## 3D enclosure designer

Open **Case** or **View › 3D Enclosure Designer** to fit an enclosure around your
perfboard or stripboard, on standoffs under its mounting holes or held by its edges. Adjust clearance, supports, vents and lid fastening, add panel
cutouts and inspect the assembly in 3D. Linked openings follow supported parts when you
edit the board. **Save to project** keeps these choices in the project file.

On boards with mounting holes, choose **Board mounting › Standoffs**. Select M2, M2.5,
M3 or a custom pilot diameter and adjust the post diameter. Drag each numbered post,
enter its centre from the left and back edges or disable it. The PCB layout and lid
screws stay unchanged. Verify the positions against the actual board before printing.

For a removable lid without screws, choose **Design › Lid › Snap-fit**. Use **Download
snap test STL** to try a small box with the same clips and wall thickness. Press down to
latch, then squeeze the two grooved side tabs and lift to open. If the rim sticks, increase
**Snap clearance**. If the tabs are stiff, reduce **Hook depth**. Test the empty enclosure
before installing the board.

Choose **Sliding lid** for a screwless case without flexible clips. With **Edge supports**,
place the board on its ledges, drop the removable frame in feet first and slide the lid
in from the front. The grooved end stays at the front. Adjust **Rail clearance** to
suit your printer. Standoff mounting skips the frame.

For projects with several soldered boards, select a board in the designer’s toolbar.
Each board has its own enclosure and undo history. Switch freely, then use **Save all**
to keep your edits together. Each STL download includes the selected board’s name.

**Print** shows the parts as **Download STL** lays them out in millimetres.
You can also download each piece separately. Check the model dimensions against the actual
hardware before printing. See the [enclosure guide](guide/index.html#enclosure).

## Build it step by step

At the bench, press `G` for **Build mode**: the board a step at a time, in the order to solder it.
The lowest parts go in first, so the board rests on them when you turn it over, then the wires, a
test, and the chips into their sockets. Tick each part off as you solder it, and the next step
comes up.

- Each line says what a part is and which way round it goes: a diode's band, an LED's flat side, an
  electrolytic capacitor's stripe or a chip's pin 1, by its hole.
- Each wire's line says how long a piece to cut and how much to strip off each end.
- Steps on the copper side turn the board over, with the joints still to solder ringed.
- Set the board's own order, with steps and notes, if you like. A shared board's page walks through
  the same steps, and the project PDF prints them.

## How to plan a perfboard layout

1. **Pick your board**: open the [designer](https://perfboarddesigner.com/app/), choose
   **Perfboard** or **Stripboard**, then a preset or the number of holes across and down to match
   the board on your bench.
2. **Place parts and wires**: pick a component, then click the holes for its leads (or draw the
   schematic first, or import a KiCad netlist, and click its parts into place one after another).
   Rotate parts with `R`, and drag from pin to pin to draw a wire, route one hole by hole with the
   **Wire Tool** (`W`), or press **Autoroute** to wire the connections the schematic calls for.
3. **Check it**: go through the **Nets** panel against your schematic, press `V` for the circuit
   view to see every net in its own color, and open **3D view** to see how everything fits.
4. **Save it and build it**: use **File → Save Project to File** to keep the design, press `B` for
   the solder side as you'll hold it at the iron, and use **File → Export PDF** for a project sheet:
   the board from both sides, the components and a shopping list, the nets and checks, the build
   steps, and true-size pages to lay your parts on at the workbench. At the bench, press `G` for
   **Build mode**, which shows the board a step at a time and ticks parts off as you solder them.

## Keyboard shortcuts and mouse controls

| Action | Shortcut / gesture |
| :--- | :--- |
| Search the parts | `/` |
| Wire tool / solder path tool | `W` / `S` |
| Eraser / note / cut (stripboard) tool | `E` / `N` / `K` |
| Draw a wire | Drag from hole to hole (`/` flips the L, `Shift` draws it straight) |
| End a wire on an empty hole | `Enter` |
| Rotate the selected part, or the one being placed | `R` |
| Move the selected parts and wires one hole | Arrow keys |
| Select several parts and wires | `Shift` + click, `Shift` + drag a box, or `Ctrl` + `A` |
| Copy, cut, paste (at the pointer), duplicate | `Ctrl` + `C` / `X` / `V` / `D` |
| Delete the selected parts and wires | `Delete` |
| Undo / redo | `Ctrl` + `Z` / `Ctrl` + `Y` or `Ctrl` + `Shift` + `Z` |
| Deselect, or step back out of a tool | `Esc` |
| Change the selected wire's color | `C` |
| Add / remove / move the selected hole's note | `D` / `Shift` + `D` / `M` |
| Circuit view / solder side / 3D board | `V` / `B` / `3` |
| See through chips and modules | `X` |
| Show or hide the ratsnest | `L` |
| Build mode / previous or next step | `G` / `←` `→` |
| Focus on the board | `F` |
| Download the board as an image | `P` |
| Zoom in / out / fit the board | `+` / `-` / `0`, or the mouse wheel (20% to 300%, around the cursor) |
| Pan | Drag between the holes, `Space` + drag, or middle-mouse drag |
| Rotate, turn round, change a part's length, recolor, add a note, set a value or delete | Right-click |

In the schematic, `A` adds a part, `W` draws a wire, `P` places a power port, `G` a ground and `L` a
net label, `Q` marks a pin not connected, `T` adds text, `R` and `X` turn and mirror, and `Ctrl` +
`F` finds a part or net.

On macOS, use `Cmd` in place of `Ctrl`. The editor's right sidebar lists them all too.

## FAQ

### Is Perfboard Designer free?

Yes. It's completely free and open source, with no ads or limits, and you don't need an account.

### Do I need to install anything?

No. It runs in any modern web browser, on a computer, a tablet or a phone.

### Where are my designs saved?

On your own device. Your projects are saved in this browser automatically as you edit: open,
rename, duplicate or delete them from **File → Open Project**. **Save Project to File** downloads a
project file you can import again (or just drag onto the editor) or share, and **Share** makes a
link with the board inside the link itself. Nothing is uploaded to a server unless you ask for it.
Signed in, you can publish a fixed snapshot at `projects.perfboarddesigner.com` so the link can open
it, deleted after a year unopened. If you sign in with Google (optional), the projects you keep in
your account are stored there too, until you delete them or the account, and so are the builds you
publish, which anyone can read. If you accept analytics
cookies, Google Analytics counts which pages are visited and which features are used, never what's
on your boards; **Cookie settings** (in the site's footer, or the editor's Help menu) changes that.
The [privacy policy](https://perfboarddesigner.com/privacy/) has the details.

### Does it work for stripboard (Veroboard)?

Yes. Switch the board to Stripboard and copper strips run along every row or column. Use the Cut
tool to cut a strip at any hole; the cuts are saved with your project and shown on the copper side
of the 3D view.

### Can I draw a schematic, or try it on a breadboard first?

Yes. Draw the circuit in **Schematic**, and the board follows it: its parts wait to be placed,
dashed lines show what's still to wire, and every connection is checked as you wire it.
**Breadboard** lays the same circuit out on a solderless breadboard, and **Side by side** shows the
schematic beside either build.

### Does it have surface-mount (SMD) parts?

A few common ones: 1206 resistors, ceramic capacitors and LEDs, and SOD-123 diodes, soldered flat
across the pads of two neighboring holes on the copper side.

### Can I add a part that isn't in the list?

Yes. Click **Custom part…** at the top of the parts list and pick what it is: a chip or dev board
(set its size and label every pin), a module with pins anywhere on its board, or a part in a
package the library has, such as a BC337 transistor (a TO-92 with its own pinout). You can edit it
again later, and it travels with every board and share link that uses it.

### Can I import a KiCad schematic?

Yes. In KiCad's Schematic Editor choose **File → Export → Netlist** and keep the KiCad format, then
choose **File → Import KiCad Netlist** in the editor, or drop the `.net` file on the page. Each part
is matched to one from the library by its footprint, the parts wait in a **To place** list to click
onto the board (or auto-place), and the schematic's nets become required connections, ticked off as
you wire them.

### Can it place the parts for me?

Yes. The parts a schematic or an imported KiCad netlist brings wait in **To place**: press
**Auto-place** and it lays them all out on the board, each close to what it's wired to, connectors at
the edges facing out and decoupling capacitors beside their chips (on a stripboard, a net's pins along
one strip; on a breadboard, chips across the channel, and another breadboard when the circuit needs
one). It tries a few layouts, has the autorouter wire each and keeps the best, then wires the board for you too if you like. It never moves a part you've
placed yourself, and Undo takes it back in one step.

### Can it wire the board for me?

Yes. List the connections your circuit needs under **Required connections** (click their pins, copy
the board's wiring or import a KiCad netlist), and press **Autoroute**: it wires every connection
still missing and keeps the wires you've laid, or with **All** wires the whole board again from
scratch. Its settings choose the wires it may use and what it prefers, and Undo takes a run back in
one step.

### Does it simulate or check my circuit?

Both. Press **Simulate** (O) and the circuit runs on the board, the breadboard or the schematic: LEDs
light up, current flows along the wires, buttons and knobs work, and a scope draws the voltages. It
flags parts that could burn out and missing connections.

To try a sketch, place an Arduino Nano or an ESP32, press **Code** (U), choose **Blink** and press **Run**.
The browser compiles sketches for AVR and ESP32 boards and saves the source with the project. An ESP32's WiFi is
simulated: the web page its sketch serves opens beside the code. **File › Open Example Project › WiFi
weather station** shows it all at once. Sharing the project shares the source too, so take passwords out first.
Boards without a sketch and the other 32-bit boards (Pico, STM32…) still let you set wired pins by hand.

The wiring is checked as you draw. The **Nets** panel shows which pins are connected to which,
and points out problems such as two parts' pins in one hole, shorted supply rails or a part shorted
out, pins left unconnected, wires that connect nothing and polarized parts in backwards. The circuit
view gives every net its own color, and **Required connections** ticks off the nets of your
schematic as you wire them.

### Can I show other people what I built?

Yes. Send a share link, or sign in and choose **Share → Publish build** to give it a page of its own
on [Community builds](https://builds.perfboarddesigner.com/): your photos, how you made it and the
board, in 3D and to build step by step. Readers can react to it and open a copy of the board. You
pick the name shown with it, and can change or delete it whenever you like.

### Is there a guide?

Yes: the [user guide](https://perfboarddesigner.com/guide/) walks through every tool, panel and
shortcut. It's also under **Help** in the editor.

## Run it locally

You need [Node.js](https://nodejs.org/) 16 or newer.

```bash
git clone https://github.com/MaurerKrisztian/perfboard-designer.git
cd perfboard-designer
npm install
npm run start
```

Then open <http://localhost:3000/app/> for the editor (<http://localhost:3000/> is the landing
page).

| Command | What it does |
| :--- | :--- |
| `npm run start` | Dev server with hot reload |
| `npm run build` | Type-check and build the site into `dist/` |
| `npm run serve` | Preview the production build |
| `npm run lint` | Lint `src/` with ESLint |

It's built with TypeScript: a React UI over an editor core that draws the board with the HTML5
Canvas API. Vite bundles it, and three.js powers the 3D view (it's lazy-loaded, so the editor itself stays small).

## Project file format

Projects are saved as plain, readable JSON: the board type and size (and any space kept round it
for parts on the case), strip cuts, wires and solder paths (with any corners they bend at), every
part with its reference designator and any pin names you gave it, the description, the optional
required connections (with the nets' names and the parts still to place that an imported schematic
brings), the board's own build order if you set one, and the schematic and the breadboard layout if
the project has them, all as `[column, row]` grid positions rather than pixels. The format is at
version 18, but each file says the oldest version that holds it, so a simple board still opens in
older editors, and files from older versions still open. The format is documented field by field
in [`src/project-file/project-file.ts`](src/project-file/project-file.ts), and the
[`examples/`](examples) folder has sample projects to open with **File → Import Project from File**.
Share links carry the same file, and can be made by other programs (an AI agent designing a board,
say): see [docs/share-links.md](docs/share-links.md).

## Design boards with AI (MCP server)

Describe a circuit to your AI assistant and get back a board that opens in the editor. The
[`mcp/`](mcp) folder is an [MCP](https://modelcontextprotocol.io) server that lets Claude,
ChatGPT, Cursor, VS Code and other AI assistants design boards. It's free and needs no account.

What the assistant can do with it:

- Look up every part in the library, with its pins, polarity, size and which way it faces.
- Draw the circuit as a schematic from a list of parts and nets, or edit an existing one, and read
  it back as a reusable circuit description or a picture.
- Start a perfboard, stripboard or breadboard, place parts (a schematic's by their refs), route
  wires and cut strips, with room round the board for parts on the case.
- Lay out every part still to place with the editor's own auto-placer, connectors at the edges and
  decoupling capacitors beside their chips.
- Wire the board with the editor's own autorouter, from the netlist it meant, and save that
  netlist as the board's required connections, so you see each one ticked off in the editor.
- Make parts the library doesn't have: a transistor in a known package with its own pinout, a
  sensor module, a custom chip. They open in the editor like the ones you make yourself.
- Check the wiring: pins left unconnected, parts sharing a hole, shorted supply rails, LEDs and
  electrolytic capacitors in backwards, strips shorting a chip. Given the netlist it meant, it reports every missing or extra connection.
- Hand you a self-contained share link (and a public snapshot on request) that opens the board in the editor, and once
  it has written the board's description, a page about the board to read.
- Show you a picture of the board right in the chat, in Claude and ChatGPT.
- List the steps to build the board in, or set an order of its own (a section built and tested
  before the next, say).
- Read a board link you share with it, change the board and give you a new link.
- Let you watch it work: with the hosted server, a read-only live preview link shows each edit as
  it lands, with the changes lit up, in 2D and in 3D.

**Use the hosted server:** add this address to your assistant as a remote MCP server (connector),
with no authentication:

```text
https://mcp.perfboarddesigner.com/mcp
```

**Or run it on your own computer** from npm
([`perfboard-designer-mcp`](https://www.npmjs.com/package/perfboard-designer-mcp), Node.js 22+).
In Claude Code:

```bash
claude mcp add --scope user perfboard -- npx -y perfboard-designer-mcp
```

It's also listed in the [MCP Registry](https://registry.modelcontextprotocol.io) as
`com.perfboarddesigner/mcp`. Step-by-step setup for each assistant is on the
[MCP server page](https://perfboarddesigner.com/mcp-server/), and
[mcp/README.md](mcp/README.md) covers the tools, settings and hosting your own copy.

### Publishing the MCP package, Worker and registry listing

Run these commands from the repo root after installing the MCP dependencies with
`npm ci --prefix mcp`. When releasing both, publish to npm first so the Worker builds
with the new version.

| Target | Check | Publish or deploy |
| --- | --- | --- |
| [npm package](mcp/README.md#publishing-a-release) | `npm run release:check` | `npm run release` (asks for confirmation) |
| Cloudflare Worker | `npm run worker:check` | `npm run worker:deploy` |
| [MCP Registry](mcp/README.md#publishing-a-release) | `npm run registry:check` | `npm run registry:publish` |

## Contributing

Bug reports, ideas and pull requests are welcome:

- 🐞 [Report a bug or suggest a feature](https://github.com/MaurerKrisztian/perfboard-designer/issues)
- 💬 Ask questions and share your boards on the [Discord server](https://discord.gg/tYYMgDhYC2)
- 🔧 Fork the repo and open a pull request: [CONTRIBUTING.md](CONTRIBUTING.md) explains how to
  set up and check a change, and [ARCHITECTURE.md](ARCHITECTURE.md) how the code fits together
- 👥 See the [people who've already helped](https://perfboarddesigner.com/contributors/)

If Perfboard Designer saved you a desoldering session, a ⭐ on GitHub helps other makers find it.

## License

Perfboard Designer is free and open source under the
[GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0). Copyright 2023-2026 Maurer Krisztian
and contributors.

