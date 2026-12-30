# Hole by Hole: the tutorial series (plan)

Four narrated tutorials that teach the whole editor by building real projects, and one complete tour
of about ten minutes that shows every feature without going deep. Planned 13 December 2026; nothing is
filmed yet. Each video has a file here: what it's for, how it opens, its chapters (what's shown and
the gist of what's said), its publishing copy (title, description ready to paste, tags, thumbnail)
and what making it needs.

| #   | Video                                          | Length  | Project                                                      |
| --- | ---------------------------------------------- | ------- | ------------------------------------------------------------ |
| 00  | [The complete tour](00-complete-tour.md)       | 9:14    | The 555 blinker, then a little of everything (made)          |
| 1   | [The basics](01-the-basics.md)                 | ~16 min | The 555 blinker, on perfboard and on stripboard              |
| 2   | [Design it properly](02-design-it-properly.md) | ~18 min | A 555 metronome: schematic, breadboard, perfboard; KiCad     |
| 3   | [Bigger builds](03-bigger-builds.md)           | ~14 min | The metronome's case parts, an HX711, a stereo amplifier     |
| 4   | [Finish it](04-finish-it.md)                   | ~17 min | The metronome built, in 3D and shared; one designed by an AI |

Beside them, on its own: [Power it up before you solder it](05-circuit-simulator.md) (05, 3½ minutes,
made), a demo of the circuit simulator, and
[Arduino, ESP32 and the LED chase](06-microcontrollers.md) (06, about 4 minutes, made), a demo of
microcontrollers, a 555 timer and a 4017 decade counter.
[A 3D-printed case for your board](07-case-designer.md) (07, about 4½ minutes, made) shows every combination of the
enclosure designer.

About an hour and a quarter in all. The complete tour stands on its own as the editor's demo (it is
the site's demo video: `watch/`, the landing page and the editor's first visit, published with
`make.cjs web --series 00`), and it's also the
series' first video: each of its chapters points to the part that teaches it in full.

## Who it's for

Makers who build circuits by hand: beginners soldering a first project, pedal and amp builders,
Arduino and ESP32 tinkerers, people moving a breadboard prototype to something permanent, and KiCad
users who want a perfboard instead of a PCB. Part 1 assumes nothing; each part after it assumes the
one before.

## The projects

The series follows a few projects instead of touring menus, so each feature turns up when a real
build needs it, and every video ends with something finished.

- **The 555 LED blinker** (`examples/perfboard-555-blinker.json`, `examples/stripboard-555-blinker.json`):
  the "hello world" of part 1, and the build the Learn articles walk through, so viewers can go there
  to solder it.
- **The 555 metronome** (`demo/fixtures/555-metronome-off-board.json`): the thread through parts 2 to 4.
  Drawn, tried on a breadboard, laid out on perfboard and autorouted in part 2, given its knob, speaker,
  switches and jack on the case in part 3, built, seen in 3D and shared in part 4, where an AI
  assistant is also asked for one in a single sentence. It ticks, which is better on video than a
  blinking light, and its tick can be the series' sound.
- **The LM386 amplifier** (`demo/fixtures/kicad/lm386-amplifier/`): the KiCad project at the end of part 2.
- **An HX711 load-cell amplifier**, for a kitchen scale: the part the library doesn't have, in part 3.
- **The stereo TDA2030A amplifier** and **the greenhouse controller**
  (`demo/fixtures/stereo-tda2030a-amplifier.json`, `demo/fixtures/greenhouse-controller.json`): the big boards
  of part 3. The amplifier's two identical channels make duplicating a selection obvious.

## How every video goes

1. **Cold open**, up to 15 seconds: the payoff first (the finished board turning in 3D, three builds
   of one circuit, plugs close up), with one line or none.
2. **Title card**: "Hole by Hole · 2 · Design it properly", over the board (`lib/overlays.cjs`'s
   title).
3. **Chapters** of half a minute to two and a half minutes, each opened by a chapter label
   (`n.chapter()`), the same labels as the description's chapters.
4. **Every key shown as a keycap** the moment it's pressed, so viewers learn the shortcuts without a
   list.
5. **Bench tips**: a sentence or two of craft the feature serves (why lowest parts first, why red
   for power), with the Learn article that says more in the description.
6. **A challenge or two**: the "Connected?" quiz and the board of seventeen mistakes (part 1), the race
   against the autorouter (part 2), the hand-built metronome against the AI's (part 4).
7. **Your turn**: something to try with the video's board, and five seconds on the next part.

**The voice** is the complete tour's narrator throughout, calm and natural, a friendly engineer
showing a colleague round (`demo/narration.json`'s defaults), never hyped. What makes it interesting
is what's on screen: payoffs, races, quizzes, before and after. **The music** is `music.cjs`'s bed,
dipping under the voice; a soft metronome tick under each title card ties the series together.
**The picture** is the current demo's: 1280×720 drawn at 1.5× (1920×1080), crossfades between
scenes, the yellow cursor. **The pace**: nothing being taught is sped up; repeats are ("the other
four resistors", `n.speed()`), with a small "fast forward" label.

## Where each feature is taught

| Feature                                                                                 | Part |
| --------------------------------------------------------------------------------------- | ---- |
| The tour, the empty board's card, board size, the hole names round the edge             | 1    |
| The parts library, placing each kind, values and colour bands, LED colours              | 1    |
| Wires: dragging, the wire tool, colours, joints and crossings, Connect to Wire, shaping | 1    |
| Solder paths, jumpers on the solder side                                                | 1    |
| The Nets panel, the board checks, Looks backwards, the circuit view, the solder side    | 1    |
| Stripboard: strips, links, the Cut tool                                                 | 1    |
| Undo, zoom and pan, saving, a share link, a picture                                     | 1    |
| The schematic: parts, wires, power ports, net labels, Layout, the issues, Find, Paper   | 2    |
| The breadboard: sizes, strips and rails, its checks                                     | 2    |
| Side by side, parts kept in step across builds, To place                                | 2    |
| Required connections, the ratsnest, Autoroute and its settings                          | 2    |
| A schematic drawn from a board; importing a KiCad netlist, and again after a change     | 2    |
| Parts off the board, leads, screw terminals, dupont and JST plugs                       | 3    |
| Custom modules, chips and packages; pin names; the custom parts file                    | 3    |
| Selecting several, duplicating, nudging, copy and paste, notes, Labels, hole names      | 3    |
| Modules plugged into female headers                                                     | 3    |
| The component list, the project PDF and its true-size pages                             | 4    |
| Build mode and the build order                                                          | 4    |
| The 3D board: editing, pin names, pictures, models, Blender                             | 4    |
| Projects, files, descriptions, share links, the view page                               | 4    |
| Short links, accounts, live links                                                       | 4    |
| The phone layout                                                                        | 4    |
| Designing with AI through the MCP server                                                | 4    |

The complete tour touches every row but short links, accounts and live links, and modules on female
headers.

## Publishing

- **Titles** say what someone would search for ("Perfboard and stripboard for beginners: a 555 LED
  blinker, step by step"). The part's number goes on the thumbnail and in the playlist, not the title.
- **Descriptions** open with two lines that work alone (all a viewer sees before "more"), then a
  short paragraph, the chapters, the links (the editor, the video's boards, the Learn articles, the
  guide's sections, the parts either side, the playlist), the one-line "about", and three hashtags.
- **Placeholders**: anything in `{{double braces}}` is filled in when the video goes up: links to
  the other videos (`{{video: part 2}}`, `{{video: complete tour}}`), the playlist (`{{playlist}}`)
  and short links to boards (`{{board: examples/…json}}`, made with the Share dialog's Short link).
  Chapter times are planned ones: after the cut, `make.cjs` writes the real ones to the video's
  `.chapters.txt`; use those.
- **Order**: the complete tour first (it's the trailer too), then a part every week or two, in order.
  Each one's end screen points to the next one and the playlist.
- **Shorts** (vertical, under a minute) cut from the parts: "Are these wires connected?" and "Cut the
  strip under the chip" (1), "Drop a resistor on a wire" and "Me against the autorouter" (2), "A whole
  channel in one keystroke" (3), "The chip goes in after the test" and "From perfboard to a Blender
  render" (4).

## Making them

They're made the way the existing demo videos are (`demo/README.md`): the narration spoken by the
local text-to-speech model, the editor driven by scripted scenes and filmed by
`tools/demo-video/record.cjs`, the music from `music.cjs`, cut by `make.cjs`. So any video can be made
again after the editor changes.

- **Where**: each video is a folder beside its plan, `demo/series/NN-name/`, with its
  `narration.json` and its `scenes/` (filmed in the order of their numbers; `scenes/tour.cjs` is
  what the complete tour's scenes share), made with `make.cjs`'s `--series NN`:
  `node demo/make.cjs all --series 00`, or a step at a time (`voice`, `record 03`, `cut`) as for the
  demo. What's made along the way goes to `demo/build/series/NN/`, and the video, its subtitles and
  chapters beside the plan, `demo/series/NN-name.mp4`. Use `web --series 00` for the main demo and
  `web --series 06` for the Arduino simulation watch page.
- **What's there to reuse**: the current demo's scenes (`demo/scenes/`: building the blinker, the
  autorouter, 3D and build mode, KiCad, stripboard, bigger boards, custom parts, sharing, AI), the
  schematic videos' (`demo/schematic/`: drawing, placing, tracing, editing, layout and paper, drawing
  from a board), and `lib/blinker.cjs`, which
  builds the blinker part by part and stops if the result isn't the example.
- **New example boards**: `examples/555-metronome.json`, the metronome with its schematic, breadboard
  and perfboard (parts 2 to 4: made on camera in part 2, then kept free of warnings, as the blinker
  examples are); for part 3, the stereo amplifier with one channel laid out, the greenhouse controller
  with its Pro Micro on female headers, and a small board for the HX711.
- **Footage the recorder can't make**: KiCad (part 2); Blender, Google sign-in and live links, and a
  chat with an AI assistant (part 4). Each file says what to show instead if it isn't filmed.
- **3D shots** need the GPU (`--gl gpu`, and on Linux with NVIDIA the two variables in
  `tools/demo-video/README.md`). **The phone chapter** of part 4 needs touch input for its long press,
  which the recorder doesn't emulate yet.
- **Before filming a part**, check its plan against the editor as it is then: labels and shortcuts
  change, and the user guide (`guide/index.html`) is the reference for how each feature is used.
