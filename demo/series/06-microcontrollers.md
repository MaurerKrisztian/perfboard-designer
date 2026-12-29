# 6 · Your Arduino sketch, without the Arduino

**About 3½ minutes** · everyone · on its own, not a part of Hole by Hole.
**Projects:** made for this video, each a perfboard with its sketch (`06-microcontrollers/boards/`,
`06-microcontrollers/sketches/`): a desk gadget, a Nano on its own, a knob and a servo, a weather station, a
parking sensor, a radio remote, a code lock and a greenhouse alarm.
**Covers:** the program editor, Blink, a first sketch written for what's wired, libraries, sensors worked by
hand, displays, smart LEDs, a buzzer, the plotter, two boards talking by radio, a keypad, a phone module,
mistakes and their fixes.

## What it's for

It shows what can be simulated now that a microcontroller runs its own sketch: every chapter is a different
kind of circuit, working. How to use the program editor in detail is the guide's to tell.

## Chapters

The times are in [`06-microcontrollers.chapters.txt`](06-microcontrollers.chapters.txt).

- **A real sketch.** A desk gadget in 3D: eyes on a display that follow a servo, and lights. Title card.
- **Blink.** A Nano and nothing else: Code, Blink, Run, then quicker.
- **It reads your wiring.** A button, a knob, an LED and a servo: the sketch written for them, then each worked.
- **Real libraries.** A BME280 and an OLED with Adafruit's libraries, warmed up and then frozen.
- **Hear it.** A parking sensor driven to the wall: ultrasound, smart LEDs, a buzzer (what's heard is what the
  page played), and the plotter.
- **No wires.** Two Nanos with an nRF24L01 each: the knob on one turns the servo on the other.
- **Guess the code.** A keypad and an LCD: a wrong code, then the right one, read in the sketch.
- **It sends texts.** A DS18B20 and a SIM800L: the greenhouse gets hot, and the message arrives.
- **Plain words.** A missing semicolon, and its one-click fix.
- **What else.** More to try, what doesn't run yet, and where to find it.

## Publishing

**Title:** Real Arduino Code, Simulated Circuit (Free, in Your Browser)

**Description:**

```text
This is a real Arduino sketch, running in a simulated circuit. The board, the display, the servo and the lights don't exist outside the browser. A tour of the new microcontroller simulation in Perfboard Designer: Blink on a bare Nano, a sketch written for what you've wired, a weather station, a parking sensor, two boards talking by radio, a code lock, and a greenhouse that sends you a text.

Sketches are compiled in your browser and run inside your circuit, with the libraries you'd use on the real board. It's in beta: for now it runs the Arduino Nano, the Micro and their relatives, not the ESP32 or the Pico yet, and its results are estimates, so check the real board too.

Chapters
{{chapters}}

Try it, free, no sign-up: https://perfboarddesigner.com/app/
How to use it: https://perfboarddesigner.com/guide/#simulate

The parking sensor's beeps are the simulated circuit's own sound. The narration is a synthetic voice.

Source code: https://github.com/MaurerKrisztian/perfboard-designer
Questions, builds and ideas: https://discord.gg/tYYMgDhYC2

#arduino #circuitsimulator #electronics
```

**Tags:** arduino simulator, free arduino simulator, online arduino simulator, arduino nano, arduino without
hardware, circuit simulator, perfboard designer, servo, OLED, BME280, HC-SR04, nRF24L01, SIM800L, keypad, LCD 1602,
WS2812, DIY electronics

Publish it only once the feature itself is on the site.

## Making it

```bash
node demo/make.cjs all --series 06            # voice what's missing, film every scene, cut
node demo/make.cjs voice --series 06 lock_1   # a line again (then film its scene again)
node demo/make.cjs record --series 06 06      # a scene again
node demo/make.cjs cut --series 06            # the video from what's filmed
```

It needs what the first demo needs ([`demo/README.md`](../README.md)), and stays off the site: `web` refuses it.

- **The circuits** are checked without a browser by `node demo/series/06-microcontrollers/bench.mjs`, which compiles
  each sketch, runs it and prints what every part says.
- **The dials and keys** on the boards are pressed where `06-microcontrollers/places.json` says they are. After moving a part, run
  `node demo/series/06-microcontrollers/places.mjs` again.
- **The live scenes** are filmed one at a time, with nothing else busy, as the sketches run in real time. The 3D ones
  (`00-intro`, `05-radio`, `09-outro`) are filmed frame by frame.
