# 7 · A 3D-printed case for your board

**4:29** · everyone · on its own, not a part of Hole by Hole.
**Projects:** `examples/rgb-mixer.json`, and `examples/stripboard-555-blinker.json` for the board without mounting holes.
**Covers:** every combination of the enclosure designer (four lids by three mounts), measuring the real board and
setting it in Your board, the board's screws and moving its standoffs, the screwless setups (edge supports with a
snap-fit lid, or with a sliding one), shape, colors, cutouts, the snap test box and the STL.

## What it's for

It shows what a case can be, all twelve ways, and makes one thing stick: the designer starts from the drawing, so
measure the real board and type it into Your board before anything else. The screwless setups get a chapter of their own.

## Chapters

The times are in [`07-case-designer.chapters.txt`](07-case-designer.chapters.txt).

- **A case for your board.** The board gets its case in 3D. Title card.
- **It starts from your layout.** Case, in the editor: a case that fits the drawing.
- **Measure your real board first.** Calipers on the board: width, depth, hole spacing both ways, thickness.
- **Set it in Your board.** The five measurements typed in, the case following them, and what happens to the
  mounting holes without them.
- **Four lids.** M3 screws, inset rim, snap-fit cut in half as its hook clicks, and the sliding lid on its rails.
- **Three ways to hold the board.** Standoffs (for M2, M2.5, M3 or custom screws, each post movable), edge supports,
  none.
- **All twelve combinations.** Every lid with every mount, side by side.
- **No screws at all.** Edge supports and a snap-fit lid: two printed parts, no hardware. Then edge supports and a
  sliding lid, over the frame that holds the board down: three printed parts, no clips.
- **Shape and color.** Walls, corners, vents, clearances, colors.
- **Cutouts.** Aligned to parts, then round, rectangle and slot anywhere.
- **Print it.** The snap test box, then the STL.
- **Outro.** Measure, set it, pick your case.

## Publishing

**Title:** Design a 3D-Printed Case for Your Perfboard (No Screws Needed)

**Description:**

```text
Your board works. Now give it a case that fits. Perfboard Designer's enclosure designer builds a printable case around your layout: four lids, three ways to hold the board, twelve combinations. Snap the lid on, or slide it in, and you don't need a single screw.

Do this first: measure your real board with calipers and type the numbers into "Your board". Real boards are rarely exactly the size you drew, and a millimeter is enough for the posts to miss the mounting holes.

Chapters
0:00 A case for your board
0:14 It starts from your layout
0:33 Measure your real board first
0:56 Set it in “Your board”
1:19 Four lids
2:01 Three ways to hold the board
2:35 All twelve combinations
2:44 No screws at all
3:20 Shape and color
3:37 Cutouts
3:55 Print it
4:14 Outro

Try it, free, no sign-up: https://perfboarddesigner.com/app/
How to use it: https://perfboarddesigner.com/guide/#enclosure

The 3D cases are the designer's own models. The narration is a synthetic voice.

Source code: https://github.com/MaurerKrisztian/perfboard-designer
Questions, builds and ideas: https://discord.gg/tYYMgDhYC2

#3dprinting #electronics #perfboard
```

**Tags:** 3D printed enclosure, electronics enclosure, project box, snap fit enclosure, sliding lid box, screwless enclosure, perfboard,
stripboard, PCB case, STL generator, enclosure designer, DIY electronics, perfboard designer

Publish it only once the feature itself is on the site.

## Making it

```bash
node demo/make.cjs all --series 07            # voice what's missing, film every scene, cut
node demo/make.cjs voice --series 07 free_1   # a line again (then film its scene again)
node demo/make.cjs record --series 07 07      # a scene again
node demo/make.cjs cut --series 07            # the video from what's filmed
```

It needs what the first demo needs ([`demo/README.md`](../README.md)).

- **The 3D shots** are filmed in a set of their own, `07-case-designer/studio/`, a page the dev server serves. The cases
  on it come from the app's own code (`planCase()`, `buildCase()`, `measureBoard()`), so a change to the designer
  shows when the scenes are filmed again.
- **`DEMO_FPS=5`** films a quick draft of a scene, to check what's in the picture.
- **The sounds** (a click as a lid snaps on, a tick, a whoosh) are made by `demo/lib/effects.cjs`, from the times the
  scenes give with `fx()`.
- **The real board's numbers** (75.4 × 48.5 mm, holes 70.5 × 43.7 mm, 1.2 mm thick) are an example: see `REAL` in
  `07-case-designer/scenes/studio.cjs`. The misfit is drawn larger than theirs, so it can be seen.
