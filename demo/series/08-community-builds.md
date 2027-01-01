# 8 · Your build is worth sharing

**4:12** · everyone · on its own, not a part of Hole by Hole.
**Projects:** an LED heart (`08-community-builds/heart-v1.json`), the same with a knob for its speed
(`heart-v2.json`) and a green copy (`heart-green.json`). Each has a schematic and a breadboard version beside its board,
all three the same circuit.
**Covers:** the same circuit as a schematic, on a breadboard and on perfboard; Share › Community, a build's status,
asking for feedback, its story, pictures and tags, the live preview, the public page, feedback pinned to a part,
opening the original project again, unpublished changes, comparing and publishing a version, version history, LEDs,
saving, following and copies.

## What it's for

It's for somebody with a board on their disk that nobody has seen. One small project goes the whole way round:
published before it's soldered, improved by a stranger's idea, published again, then copied by somebody else.
The case it makes is that a build needn't be finished to be worth sharing.

## Chapters

The times are in [`08-community-builds.chapters.txt`](08-community-builds.chapters.txt).

- **A heart nobody's seen.** The heart beating in 3D, in time with the music.
- **Community Builds.** The real gallery, and the title card.
- **Share, then Community.** The same heart as a schematic, on a breadboard and on its board, then a private preview of
  its page.
- **Finished or not.** Work in progress, ready to build or built and working, and a question for readers.
- **Your story.** The words, the 3D picture turned to its good side, and the tags.
- **The live preview.** The page, on a phone and as a gallery card. Then Publish it.
- **A page of its own.** Spun in 3D; circuit, solder side, schematic and breadboard; parts that light up;
  build steps.
- **Feedback, on the part it's about.** Mira pins an idea to R2: make it a knob.
- **Make it better.** Open original project, the resistor out and the knob in, on the schematic and then on
  the board, and the heart sped up.
- **Version two.** Unpublished changes, the two side by side, and a note with the update.
- **Version history.** Version one is still there, and Mira's comment is marked fixed.
- **A life of its own.** LEDs, saving and following, then June's copy, schematic and breadboard with it, which
  went green and credits the original.
- **Worth sharing.** The heart again, and where to go.

## What's real and what's staged

- **The gallery in the second scene is the real one**, builds.perfboarddesigner.com, on the day it's filmed. Other
  people's builds are named in the narration and shown with their names: Kj's robot car power supply and Leo's
  display with a knob (the night light and the weather station are Zer0's). Ask them first, or film it on the local
  copy (`seed.cjs` fills one) and change the line `open_3`. The scene only reads pages: everything else it might send is blocked.
- **Everything after it is staged** on a copy of the site on this computer. Sam, Mira, June, Lena, their builds,
  comments and reactions are made up, and nothing of it is on the public site. The description says so.
- The heart is simulated, not soldered or put on a breadboard, so it's published as Ready to build, and its picture is
  the editor's own 3D one.
- On the public site a build, or an update, may wait for a moderator before it's in the gallery. Its page works by
  link meanwhile. In the video it's approved already.

## Publishing

On YouTube: <https://youtu.be/4Qwl4nV3MBw>. On the site: `watch/share-your-build/`, which the Share dialog's Community tab
links to.

**Title:** Your Electronics Project Doesn't Have to Be Finished to Share It

**Description:**

```text
That half-finished circuit on your disk? Somebody out there wants to see it, and might know how to make it better.

This is Community Builds in Perfboard Designer: turn a board into a page of its own, with a 3D view, the layout, the schematic, the breadboard version, the parts list and the build steps. Get feedback pinned to the exact part it's about, improve the board, and publish the next version beside the first.

Work in progress, ready to build or built and working: they all count.

Chapters
0:00 Community Builds
0:28 Share, then Community
0:52 Finished or not
1:08 Your story
1:29 The live preview
1:42 A page of its own
2:12 Feedback, on the part it's about
2:28 Make it better
2:57 Version two
3:16 Version history
3:32 A life of its own
3:55 Worth sharing

See what people are making: https://builds.perfboarddesigner.com/
Publish yours (free): https://perfboarddesigner.com/app/, then Share › Community

The gallery at the start is the real one. The LED heart, its builder and the comments on it are an example made for this video. The narration is a synthetic voice. New builds may be checked by a moderator before they appear in the gallery.

Source code: https://github.com/MaurerKrisztian/perfboard-designer
Questions, builds and ideas: https://discord.gg/tYYMgDhYC2

#electronics #diy #perfboard
```

**Tags:** perfboard designer, community builds, share electronics projects, perfboard, stripboard, 555 timer, LED heart,
DIY electronics, electronics projects, circuit feedback, circuit simulator, soldering, maker community, open source

## Making it

The builds site is filmed on a copy of it on this computer, filled with made-up people:

```bash
cd mcp && npm run build && cd ..                                   # the Worker the copy is made from
node demo/series/08-community-builds/local-site.cjs                # the site (8797) and an editor (3028), until Ctrl+C
node demo/series/08-community-builds/seed.cjs <chrome>             # once: the gallery's builds, the heart's pictures
node demo/make.cjs record --series 08 --url http://localhost:3028/app/        # every scene
node demo/make.cjs record 04 --series 08 --url http://localhost:3028/app/     # one of them
node demo/make.cjs voice --series 08 talk_2                        # a line again (then film its scene again)
node demo/make.cjs cut --series 08                                 # the video from what's filmed
node demo/make.cjs web --series 08                                 # the site's copy, and its page (watch/share-your-build/)
```

It needs what the first demo needs ([`demo/README.md`](../README.md)). `seed.cjs` needs Playwright too (`NODE_PATH`), and
`<chrome>` is the Chromium to use.

- **Each scene sets up its own point of the story** (`heart()` in `scenes/site.cjs`): the heart's page is made again with
  the version, comments and reactions it should have by then, so any scene can be filmed again alone.
- **The copy of the site takes anybody's word for who they are**, so it stays on this computer.
- `00-heart` and `10-end` are filmed frame by frame, the others live: one at a time, with little else busy.
- In `03-page` the 3D view can flash white for a frame as it loads: look at the clip, and film it again if it did.
- The heart's three files hold a schematic, a board and a breadboard of one circuit. Change one of them and change the
  others with it, or the editor says so on screen.
