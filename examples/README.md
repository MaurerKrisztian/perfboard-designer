# Example projects

The projects in this folder are the ones in [Perfboard Designer](https://perfboarddesigner.com/app/)'s **File → Open Example Project** and on its [Examples page](https://perfboarddesigner.com/examples/). Click one to open a copy of it, or its **Run** to open it running in the simulator.

## Add an example

1. In the editor, open the project and choose **File → Save Project to File**.
2. Put the `.json` file in this folder, named after the circuit: `traffic-light.json`.

That's enough: it's in **File → Open Example Project** and on the Examples page the next time the site is built, or at once on the dev server. Its link is `https://perfboarddesigner.com/app/#example=traffic-light`, and with `&run=1` at the end it opens running. It's listed under **More**, named after its file, with the start of the project's description as its line. To choose those yourself, add it to [index.json](index.json), whose order is the popup's and the page's:

```json
{"file": "traffic-light.json", "group": "Medium", "name": "Traffic light", "about": "Red, red and amber, green, amber."}
```

`group` is `Start here`, `Easy`, `Medium`, `Hard` or `More`. `npm test` checks that every file here opens and runs in the simulator, and that everything in `index.json` is in the folder. Files in subfolders aren't listed.

## 555 LED blinker

The red LED flashes about once a second on a 9 V supply.

| File | What to try |
| --- | --- |
| [Perfboard and breadboard](perfboard-555-blinker.json) | Open **Side by side** and select the TIMING net. Follow the connection from pins 2 and 6 on the schematic to the board. Switch to **Breadboard** to see how the jumpers make the same connection. |
| [Stripboard](stripboard-555-blinker.json) | Switch to **Solder side** to locate the six cuts. Four of them separate the two rows of timer pins. |
| [KiCad project](kicad/555-blinker) | Open the schematic in KiCad or import the [netlist](kicad/555-blinker/555-blinker.net) to try your own layout. |

The [build guide](https://perfboarddesigner.com/learn/555-led-blinker/) covers the parts list, assembly and testing.

## Simulator demos

Choose **File → Open Example Project** and click **Run** on one, or open **Simulate** on an empty canvas and choose **More examples**. All but three have a schematic, a wired perfboard and a wired breadboard: the relay starter has no breadboard, and the LED chase and the light theremin are schematics only.

### Easy

| Demo | What to try |
| --- | --- |
| [Police lights](police-lights.json) | Turn RV1 and watch the two transistors swap faster. Put a base on the scope: it dips below 0 V each time the other side turns on. |
| [Night light](night-light.json) | Lower **Light** to 5 lux and the three LEDs come on. Turn RV1 up and they come on while it's still light. |
| [RGB mixer](rgb-mixer.json) | Mix yellow, violet and white with the three knobs. Compare the current through each colour. |
| [Light theremin](light-theremin.json) | Enable **Sound** and sweep **Light** from 30 to 500 lux. Listen for the rising pitch and compare the timing capacitor’s voltage with the square wave driving the buzzer. |

### Medium

| Demo | What to try |
| --- | --- |
| [LED chase](led-chase.json) | Follow the light across ten LEDs. Change R2 from 68 kΩ to 100 kΩ and watch the clock pulses spread apart on the scope. |
| [Traffic light](traffic-light.json) | Follow red, red and amber, green, amber. Turn RV1 for a quicker junction and put U2’s outputs on the scope to see which steps each lamp takes. |
| [Punk console](punk-console.json) | Enable **Sound** and turn RV1, then RV2. The note jumps in steps, as the second timer swallows every other pulse of the first, or two in three. |
| [LED thermometer](led-thermometer.json) | Raise **Temperature** from 15 to 55 °C. Blue, green, yellow and red light in turn, and the buzzer joins the red one. |
| [Quiz buzzer](quiz-buzzer.json) | Press SW1, then SW2: only the first player lights up. SW3 clears it for the next question. |
| [Relay motor starter](relay-starter.json) | Click SW1 in the schematic or on the 2D or 3D perfboard. Watch the red lamp give way to green, then increase **Load** and compare motor speed and current. |

### Hard

| Demo | What to try |
| --- | --- |
| [Electronic dice](electronic-dice.json) | Press SW1 and let go. The die rolls for about four seconds, slowing down as C1 empties, and stops on a face. |
| [Music box](music-box.json) | Enable **Sound** for the start of Ode to Joy. RV1 sets the tempo, and which diode goes to which note line is the tune. |
| [Music box: full song](music-box-full.json) | Enable **Sound**: all 15 notes of the first line of Ode to Joy, then a beat of rest. Watch U2 hand over to U3 after the ninth note. |
| [DC-DC converter lab](converter-lab.json) | With J1 at 18 V, turn M1 from 12 V to 22 V to switch from step-down to step-up. Sweep RV1 through the 4–20 mA range and watch M5’s SIGNAL pin rise from 0.48 V to 2.40 V. |
| [Code lock](code-lock.json) | Press SW1, SW2, SW3 and SW4 in that order. The relay pulls in and the green LED lights for about five seconds. SW5 and SW6 are wrong buttons, which start you over. |

## Audio processing (Experimental)

Start **Simulate** and open **Audio processing**. Choose an example under **Circuit**, then click **Render & play**. Switch between **Original** and **Processed** during playback. After changing a control, render again to hear the difference. Open **Advanced settings** to adjust the connections, set the input peak or turn off playback after rendering.

| Circuit | What to try |
| --- | --- |
| [Tone filter](audio/tone-filter.json) | Choose **Plucked notes**. Compare RV1 at 0% and 100%. Turning it up softens the higher notes. Try the sweep to hear where the treble drops away. |
| [Diode clipper](audio/diode-clipper.json) | Choose **440 Hz sine** and keep the default 2 V input peak. Compare SW1 at **Clipped** and **Bypass** with normalization on. The clipped tone sounds buzzier. |

Both examples use the white RCA jack J1 for input and the red jack J2 for output. **Open as new project** creates an editable schematic and wired perfboard with a 440 Hz test signal and scope probes on both jacks. You can also select your current circuit and choose the input and output connections yourself.

**Choose audio file** loads a recording locally (up to 16 MB and two minutes). Select up to 30 seconds to process. **Save WAV** exports the processed clip as 44.1 kHz mono audio. The project file contains no recording.
