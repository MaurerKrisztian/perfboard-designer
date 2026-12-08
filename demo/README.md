# The demo video

`perfboard-designer-demo.mp4` is a narrated tour of the editor, just under six minutes long: a board designed
from an empty grid, checked, wired by the autorouter (what's missing, then all of it, then with other
settings), seen and edited in 3D, built step by step, the same circuit brought in from a KiCad netlist and
wired in one click, then stripboard, bigger projects with parts on the case, custom parts and pin names,
saving, exporting and sharing (with the page a shared board opens on), and designing with AI. Everything in it is made by the files here, so it can be made again after the editor
changes, rather than filmed by hand:

- **The narration**, `narration.json`, is spoken by a local text-to-speech model (Qwen3-TTS, through
  the `tts` command), one clip per line.
- **The pictures** are the editor itself, driven by scripts (`scenes/`) in a headless browser and
  filmed by `tools/demo-video/record.cjs`, as the editor's tour clips are. Each scene paces itself to
  its narration: a line starts as the step it talks about starts.
- **The music** is synthesized by `music.cjs`, from nothing: it drops in on the first chapter, swells
  into every chapter after it, and dips under each line of narration.
- **The cut**, by `make.cjs`: the scenes crossfaded one into the next, the voice and music mixed and
  leveled, subtitles and chapters added.

Beside the video, `perfboard-designer-demo.srt` is its subtitles (also in the video, as a track a
player can turn on) and `perfboard-designer-demo.chapters.txt` its chapters, ready for a video page's
description.

## Make it

```bash
node demo/make.cjs all
```

Or a step at a time:

```bash
node demo/make.cjs voice            # narration lines not made yet (or: voice intro_2 check_4, to redo those)
node demo/make.cjs record           # film every scene (or: record 01 04, just those)
node demo/make.cjs cut              # the music, and the video from what's filmed
node demo/make.cjs web              # the site's copy (assets/video/) and the pages showing it
```

That copy (the video compressed harder, its posters and its captions as WebVTT) plays on the video's own
page, `watch/index.html`, and in the landing page's Demo section. `web` brings those pages up to date with
it, so run it after every `cut`: it writes the watch page's chapters, transcript and structured data (a
`VideoObject`, each chapter a `Clip` with a link that starts the video there), the length and size both
pages show (all between `<!-- demo:… -->` markers) and the sitemap's entry for the video. The watch
page's title, heading and lead are written by hand, and the video's name and description are taken from
them; it keeps the date it was first published (`uploadDate`).

It needs:

- **`tts`**, the local Qwen3-TTS command, for `voice`. A line comes out a little different every time:
  if one sounds wrong, make it again (`voice <id>`), then film the scenes it's in again, since they
  pace themselves by its length.
- **Playwright and Chromium** for `record` (see `tools/demo-video/README.md`): `NODE_PATH` pointing at
  a `node_modules` with `playwright` in it if it isn't installed globally, and `--browser <chrome>` for
  a Chromium of your own. Scenes are filmed at 1280×720 drawn at 1.5× (1920×1080 video), with WebGL on
  the GPU (`--gl gpu`, the default; on Linux with an NVIDIA card the NVIDIA GL is picked for it). It
  starts a dev server of its own on port 3020 unless given `--url`.
- **ffmpeg** for `record` and `cut`.

Everything made along the way goes to `demo/build/` (not kept in git): the voice clips (`vo/`), each
scene's clip (`clips/`) and timeline (`timeline/`: when each line starts, where it's sped up), the music.

## Change it

- **What's said**: `narration.json` (`tts batch`'s format: a line's `instruct` says how it's said;
  `subtitle`, where the words are spelled out for the voice, is how the subtitles write them), then
  `voice <id>` and film its scene again. The scenes name the lines they say.
- **What's shown**: `scenes/NN-name.cjs`, filmed and cut in the order of their numbers. A scene opens a
  board, sets it up, calls `d.rollCamera()` where the video starts, then says its lines with
  `n.line(id)` as it acts (`lib/narrator.cjs`; `n.speed(5)` plays what follows faster,
  `n.chapter(title, {num})` starts a chapter and shows its label). The director `d` is
  `tools/demo-video/director.cjs`'s.
- **What's drawn over the editor** (title cards, chapter labels, keycaps, a file dragged in): `lib/overlays.cjs`.
- **The board built on camera**: `lib/blinker.cjs` builds `examples/perfboard-555-blinker.json` from
  an empty board, part by part, and the scene stops if the board it ends on isn't the example's.
- **The autorouter on camera**: `scenes/02-autoroute.cjs` picks the blinker up as the check leaves it (its
  required connections taken from its own wiring, the red link taken off), routes what's missing, then all
  of it, then with only jumpers, and stops if one Undo doesn't take it back to the wiring laid by hand, the
  board the 3D scene opens.
- **The schematic imported on camera**: `scenes/04-kicad.cjs` drops `examples/kicad/555-blinker/555-blinker.net`
  (the same circuit, drawn in KiCad) on an empty board (`lib/moves.cjs`'s `dropFile`), places its parts
  where the example has them and autoroutes it, and stops if a part can't be placed as planned or a net
  is left unwired.
