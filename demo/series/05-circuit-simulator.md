# 5 · Power it up before you solder it

**About 3½ minutes** · everyone · on its own, not a part of Hole by Hole.
**Projects:** an LED chaser (a 555 and a CD4017; the complete tour's circuit on a board wired for this video,
`05-circuit-simulator/led-chaser.json`), then the simulator's own examples: the
relay motor starter, the light theremin and the diode clipper.
**Covers:** starting a simulation, voltage colours and current dots, reading a part, slow motion, the scope,
changing a value while it runs, switches and loads in 3D, too much voltage, the schematic and the board run
side by side, sound, Audio processing.

## What it's for

A demo first and a tutorial second: every chapter is something a viewer can try straight away, and each
shows one thing the simulator is for. The site's own simulator video (`watch/circuit-simulator/`, a minute
on the 555 blinker) is a different one and stays as it is; this one has its own page beside it,
`watch/simulator-tour/`, kept by hand: a new cut needs a new `assets/video/circuit-simulator-tour.*` and new
chapter times there.

## Chapters

The times are in [`05-circuit-simulator.chapters.txt`](05-circuit-simulator.chapters.txt).

- **A board that doesn't exist yet.** The chaser running in 3D, turning slowly. Title card.
- **Press O.** The same board switched off, Simulate, the beta notice, then power: the colours, the dots,
  a reading on an LED.
- **Slow down time.** A tenth of the speed: a clock pulse arrives, the light moves on. The scope, the clock
  in orange and one output in blue. R2 from 68k to 22k as it runs.
- **Flip a switch.** The relay starter in 3D: a click on its slide switch, the motor spinning up, then a
  load on it.
- **Break it on purpose.** 12 V into a 5 V relay: what the panel says about the motor and the coil.
- **It runs what you wired.** The schematic beside a board with one wire missing: the motor runs in one and
  not in the other, until the wire is drawn.
- **Play it.** The light theremin, the Light slider playing the start of "In the Hall of the Mountain King"
  (Edvard Grieg, out of copyright). What's heard is what the page played.
- **Run a recording through it.** The diode clipper on a test tone, then a guitar riff, clean and clipped.
- **Outro.** A word of care, and where to find it.

## Publishing

**Title:** This Circuit Isn't Built Yet. It's Already Running! (Free Circuit Simulator)

**Description:**

```text
This board doesn't exist yet, but it's already running. A quick tour of the circuit simulator in Perfboard Designer: power up an LED chaser, slow time down, start a motor through a relay, give it far too much voltage, find a missing wire, play a tune with a light sensor and run a guitar through two diodes.

It runs the circuit where you drew it: on the schematic, the breadboard, the perfboard or in 3D. The simulator is in beta and its results are estimates, so still check the real board before you power it.

Chapters
{{chapters}}

Try it, free, no sign-up: https://perfboarddesigner.com/app/
The LED chase, the light theremin and the relay motor starter are in the File menu.
How to use the simulator: https://perfboarddesigner.com/guide/#simulate

The light theremin and the clipped guitar are the simulated circuits' own sound. The narration is a synthetic voice.

Source code: https://github.com/MaurerKrisztian/perfboard-designer
Questions, builds and ideas: https://discord.gg/tYYMgDhYC2

#electronics #circuitsimulator #diyelectronics
```

**Tags:** circuit simulator, free circuit simulator, online circuit simulator, perfboard, perfboard designer,
breadboard, schematic, 555 timer, CD4017, LED chaser, relay, light theremin, diode clipper, distortion pedal,
oscilloscope, DIY electronics

**Thumbnail:** `05-circuit-simulator-thumbnail.jpg`: the chaser in 3D with one LED lit, "Not built yet?! Already running".

## Making it

```bash
node demo/make.cjs all --series 05          # voice what's missing, film every scene, cut
node demo/make.cjs voice --series 05 play_1 # a line again (then film its scene again)
node demo/make.cjs record --series 05 06    # a scene again
node demo/make.cjs cut --series 05          # the video from what's filmed
```

It needs what the first demo needs ([`demo/README.md`](../README.md)), and stays off the site: `web` refuses it.

- **The sound of a scene** (`06-play`, `07-audio`) is what the page itself played, recorded by
  `lib/sound-tap.cjs` and laid in the cut where it was heard; the music stops for it. The clean guitar
  is set 7 dB under the clipped one, about half the step there is in the app. Film `07-audio`
  on its own: it renders the riff as it's filmed, and `audio_3` is timed to that.
- **The 3D shots** (`00-intro`, `03-relay`, `08-outro`) are filmed frame by frame (`lib/stepped.cjs`), so they
  never stutter, however busy the computer is. They take about four times as long to film as they last.
- **The close-ups** are drawn again at the size they're shown (`lib/camera.cjs`), so they stay sharp.
- **The riff** is made by `05-circuit-simulator/riff.py`.
- **The music** is `music.cjs`'s in A minor, as the tune and the riff are, about 20 dB under the voice.
