# 4 · Finish it

**About 17 minutes** · everyone · Hole by Hole, part 4 of 4.
**Project:** the metronome, case parts and all: bought, built step by step, seen in 3D and rendered,
shared with a friend who builds it from their phone; then a metronome asked of an AI assistant in one
sentence, to compare with the one built by hand.
**Covers:** the component list and shopping list, the project PDF and its true-size pages, Build mode
(the order and why, ticking, the copper-side steps, the case parts, the test before the chip), editing
the build order, printing the steps, the 3D board (moving round, editing, from below, pin names,
nets, pictures, models, Blender), projects and files, a description, the self-contained link, the
view page and its build guide, short links, accounts and live links, the phone layout, designing with
AI through the MCP server.

## What it's for

The layout is the start, not the end. This video takes the metronome to the bench and out into the
world: what to buy, what goes in next and which way round, how it'll look, how to send it to someone,
and, as the series' finale, how an AI assistant does when asked for the same thing in a sentence.

## Cold open

Build mode on the metronome, sped up, parts ticked off step after step; the finished board turning in
3D; a phone's page updating as the board changes; a chat bubble. Title card, with the tick.

## Chapters

### 0:00 · Every part ticked (0:12)

- **Shows:** the cold open.

### 0:12 · The shopping list (0:45)

- **Shows:** File › Component List: each part's ref, name, value and the hole its pin 1 is in, the
  case parts "Off the board"; Grouped by value; Download CSV; PDF / Print, a box to tick per part.

### 0:57 · The project PDF (0:45)

- **Shows:** File › Export PDF…, its sections ticked; True size 1:1; a true-size page with its 50 mm
  bar.
- **Says:** print true-size pages at 100%, not "fit to page", and check the bar with a ruler: then
  parts can be laid right on the paper.

### 1:42 · Build mode (2:15)

- **Shows:** Build (G); the first step's resistors and diodes outlined, a ring on every hole; the
  pointer on a line, its part standing out, and on a part, its line lit; the lines' tips (a diode's
  band, a capacitor's stripe, the socket's notch by its hole); parts ticked on the board and in the
  list, the guide moving on; Step done; ← and →; a copper-side step shown from below, its joints as
  blue rings; the case parts' stage; Test the board with the chip out, then the 555 into its socket.
- **Says:** "Lowest parts first. When you turn the board over to solder, it rests on the parts you're
  soldering, and holds them flat." **Bench tip:** the Learn article on testing has the readings to
  expect.

### 3:57 · Your own order (0:45)

- **Shows:** Edit order: a step's number clicked, parts clicked into it; a step named "Power in"; a
  note, "bend R3's leads first"; Automatic order; Print the steps; the ticks still there after closing
  the tab and coming back.
- **Says:** the order is saved with the board, so it's in the links you share.

### 4:42 · Into 3D (1:15)

- **Shows:** 3; a drag on bare board turning it, a right-drag too; the middle button and Space moving
  it; the wheel zooming at the pointer; the dock's Angled, Top, Front and Bottom; Fit.

### 5:57 · Edit in 3D (1:15)

- **Shows:** a part placed, see-through until clicked; a part dragged along the board; a wire dragged
  from a lead; W, a click on the chip's body connecting to its nearest pin; turned over, a wire drawn
  from below going on the solder side.
- **Says:** "It's the same board, so everything works here: the tools, the menus, the keys."

### 7:12 · Check it in 3D (0:45)

- **Shows:** the pointer resting on U1, its pins named; from below, on a joint, its part and pins
  named; a net clicked, its wires glowing and every hole on it ringed; L, the missing connections as
  arcs.

### 7:57 · Pictures, models and Blender (1:00)

- **Shows:** the dock's Picture and Model; View › 3D Viewer; the `.glb` in Blender, a light, a
  turntable, a render.
- **Says:** the model is true to size, each part named as the parts list names it.

### 8:57 · Your projects (0:45)

- **Shows:** the Projects dialog, every board a card; File › Save Project to File…; a project file
  dropped on the page, opening as a new project.
- **Says:** every board saves itself in the browser; keep a file too, as clearing the browser's data
  clears its projects.

### 9:42 · Describe it (0:45)

- **Shows:** Add description: a heading, a list; R5 and U1.4 typed, clicked in the dialog, selected on
  the board; the header's button now Description, in copper.

### 10:27 · Share a link (0:45)

- **Shows:** Share, the Self-contained tab, Copy; the link opened in another browser, a copy of the
  board.
- **Says:** "The link carries the whole board inside it. Nothing is uploaded, and whoever opens it
  gets a copy of their own."

### 11:12 · A page to build from (1:15)

- **Shows:** Opens: View page; the preview: the picture switching between the top, Circuit view,
  Solder side, Schematic and Breadboard; full screen, zoomed; R5 in the description lighting up on the
  picture; Build it step by step at a phone's size, parts ticked.
- **Says:** the page to post on a forum or send to a friend, who can read it, build it, or open a
  copy of their own.

### 12:27 · Short and live links (1:00)

- **Shows:** the Short link tab, "metronome", Create, its SVG and PNG picture links; an edit, the link
  marked outdated. Sign in with Google; the Live link tab, Create live link; the page following an
  edit; Stop sharing.
- **Says:** "You never need an account." Signed in, your projects follow you to every device, and a
  live link shares the project itself, not a copy.

### 13:27 · On your phone (0:45)

- **Shows:** the editor at a phone's size: the bottom toolbar; + sliding the parts up; taps placing a
  resistor; a long press on a pin, Start Wire Here; the view page's build guide by the iron.

### 14:12 · Design with AI (2:30)

- **Shows:** the `mcp-server/` page; claude.ai's Settings, Connectors, Add custom connector,
  `https://mcp.perfboarddesigner.com/mcp`; Claude Code's
  `claude mcp add --transport http perfboard https://mcp.perfboarddesigner.com/mcp`; the request:
  "Design a 555 metronome on a small perfboard, with a speed knob and a speaker"; its tool calls, sped
  up; the board in the chat; the link opened here: the schematic beside the board, every required
  connection ticked; a part moved, Autoroute; the two metronomes side by side in 3D.
- **Says:** "It uses the editor's own parts, its autorouter and its checks, and hands you a link to
  open here." **Bench tip:** it checks that the board makes the connections, not that the circuit is
  right: check the values against a datasheet before you solder, as you would anyone's design.

### 16:42 · Your turn (0:20)

- **Says:** build it, and show it on the Discord. That's the series: the playlist has all of it.

## Publish

**Title:** Finish your perfboard project: build guide, 3D, sharing and AI

**Description:**

```text
The layout's done: now finish the project. A shopping list and a printable PDF, a build guide that ticks off every part, the board in 3D, links and pages to share it, and an AI assistant that designs one from a sentence. All in Perfboard Designer, free in your browser.

We build a 555 metronome with Build mode, edit and check it in 3D and render it in Blender, share it as a link, a page to build from and a live link, use the editor on a phone, and ask Claude for a metronome to compare with the one built by hand.

Chapters
0:00 Every part ticked
0:12 The shopping list
0:57 The project PDF
1:42 Build mode
3:57 Your own order
4:42 Into 3D
5:57 Edit in 3D
7:12 Check it in 3D
7:57 Pictures, models and Blender
8:57 Your projects
9:42 Describe it
10:27 Share a link
11:12 A page to build from
12:27 Short and live links
13:27 On your phone
14:12 Design with AI
16:42 Your turn

Open the editor: https://perfboarddesigner.com/app/
The metronome: {{board: examples/555-metronome.json}}
How to solder through-hole parts: https://perfboarddesigner.com/learn/how-to-solder/
Test before you power: https://perfboarddesigner.com/learn/testing-your-board/
Design boards with AI, set-up for every assistant: https://perfboarddesigner.com/mcp-server/
User guide, build mode: https://perfboarddesigner.com/guide/#build-mode
User guide, save, share and export: https://perfboarddesigner.com/guide/#saving

Hole by Hole
Part 3, bigger builds: {{video: part 3}}
From the start, part 1: {{video: part 1}}
All of it: {{playlist}}

Perfboard Designer is free and open source: https://github.com/MaurerKrisztian/perfboard-designer
Show us your build: https://discord.gg/tYYMgDhYC2

#perfboard #soldering #electronics
```

**Tags:** build guide, soldering order, perfboard soldering, bill of materials, 3D PCB view, Blender
render, share circuit, live link, AI circuit design, MCP server, Claude, 555 metronome, perfboard
designer, DIY electronics

**Thumbnail:** the metronome half built in 3D, its next parts outlined, a column of ticks beside it, a
phone and a chat bubble at the edge. Text: "Finish it". Badge: 4.

## Making it

- **Reused:** the tour's `build-mode.cjs`, `parts-list-pdf.cjs`, `view3d.cjs` and `save-share.cjs`;
  `demo/scenes/03-3d.cjs` (3D and build mode), `08-share.cjs` (the Projects shelf, the PDF, the view
  page) and `09-ai.cjs` (the `mcp-server/` page).
- **The print dialog** can't be filmed in the headless browser: show the export dialog, then the
  saved PDF's pages.
- **Short links** need a project storage: run a local Worker (`cd mcp && npm run worker:dev`), a dev
  server with `PERFBOARD_PROJECTS_URL` pointing at it, and give the recorder that server with `--url`.
- **From outside the editor:** Blender (its import, lights and render can be scripted with its
  Python); Google sign-in and live links (an account made for the video, on the site or a local
  Worker set up as `docs/accounts.md` says, no real email on screen); the AI chat (a real session,
  a take worth showing kept with its link). If one can't be filmed, show the result and say the rest.
- **The phone chapter** needs touch input for the long press, which the recorder doesn't emulate yet;
  taps can be clicks at a phone's size.
- **3D shots need the GPU.**
