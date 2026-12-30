# 6 · Arduino, ESP32 and the LED chase

**4:14** · everyone · on its own, not a part of Hole by Hole.
**Projects:** made for this video, each a perfboard with its sketch (`06-microcontrollers/boards/`,
`06-microcontrollers/sketches/`): a desk gadget, a Nano on its own, a knob and a servo, a weather station, a
parking sensor, a radio remote, a code lock and a greenhouse alarm. The last two demos use the WiFi weather station from examples/ and the LED chaser from the simulator tour.
**Covers:** the program editor, Blink, a first sketch written for what's wired, libraries, sensors worked by
hand, displays, smart LEDs, a buzzer, the plotter, two boards talking by radio, a keypad, a phone module,
mistakes and their fixes, an ESP32 web server, a 555 timer and a 4017 counter.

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
- **An ESP32 web server.** Switch a lamp from the weather station’s web page, then switch it back on the board.
- **The LED chase.** Follow the pulses from a 555 timer to a 4017 decade counter in slow motion.
- **What else.** More boards and peripherals to try, and where to start.

## Publishing

**Title:** Simulate Arduino, ESP32 and Other ICs in Your Browser for Free

**Description:**

```text
Can a simulated ESP32 serve a web page that switches a lamp on its own circuit? Try it in Perfboard Designer, then see if you can work out what makes a row of LEDs chase each other.

Start with Blink on an Arduino Nano. Turn a knob to move a servo, park by ear, send a radio signal between two boards and make a greenhouse send a text. Then slow down a 555 timer and a 4017 decade counter to follow each pulse on the oscilloscope.

Sketches compile in your browser. Supported boards include the Arduino Nano, Micro and ESP32 DevKit. The simulator is in beta, so check your circuit on real hardware too.

Chapters
0:00 A desk gadget running a real sketch
0:19 Blink on an Arduino Nano
0:44 A sketch based on your wiring
1:09 A weather station with Arduino libraries
1:28 A parking sensor you can hear
1:57 Two boards talking by radio
2:11 Can you guess the keypad code?
2:34 A greenhouse that sends texts
2:47 Fix a sketch in one click
2:59 Switch a lamp from an ESP32 web page
3:20 The LED chase puzzle
3:45 More boards and peripherals to try

Try it, free, no sign-up: https://perfboarddesigner.com/app/
How to use it: https://perfboarddesigner.com/guide/#simulate

The parking sensor's beeps are the simulated circuit's own sound. The narration is a synthetic voice.

Source code: https://github.com/MaurerKrisztian/perfboard-designer
Questions, builds and ideas: https://discord.gg/tYYMgDhYC2

#arduino #esp32 #circuitsimulator
```

**Tags:** ESP32 simulator, 555 timer, 4017 counter, LED chaser, arduino simulator, free arduino simulator, online arduino simulator, arduino nano, arduino without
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

It needs what the first demo needs ([`demo/README.md`](../README.md)), and `node demo/make.cjs web --series 06` refreshes the site copy.

- **The circuits** are checked without a browser by `node demo/series/06-microcontrollers/bench.mjs`, which compiles
  each sketch, runs it and prints what every part says.
- **The dials and keys** on the boards are pressed where `06-microcontrollers/places.json` says they are. After moving a part, run
  `node demo/series/06-microcontrollers/places.mjs` again.
- **The live scenes** are filmed one at a time, with nothing else busy, as the sketches run in real time. The 3D ones
  (`00-intro`, `05-radio`, `11-outro`) are filmed frame by frame.
