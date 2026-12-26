# 555 LED blinker

Open [Perfboard Designer](https://perfboarddesigner.com/app/) and choose **File → Open 555 Example**.
The red LED flashes about once a second on a 9 V supply.

| File | What to try |
| --- | --- |
| [Perfboard and breadboard](perfboard-555-blinker.json) | Open **Side by side** and select the TIMING net. Follow the connection from pins 2 and 6 on the schematic to the board. Switch to **Breadboard** to see how the jumpers make the same connection. |
| [Stripboard](stripboard-555-blinker.json) | Use **File → Import Project from File**. Switch to **Solder side** to locate the six cuts. Four of them separate the two rows of timer pins. |
| [KiCad project](kicad/555-blinker) | Open the schematic in KiCad or import the [netlist](kicad/555-blinker/555-blinker.net) to try your own layout. |

The [build guide](https://perfboarddesigner.com/learn/555-led-blinker/) covers the parts list, assembly and testing.

## Simulator demos

Choose a **Simulate** entry in the **File** menu, or open **Simulate** on an empty canvas. Each demo opens a new project with an editable schematic. The relay starter also has a wired perfboard. The other demos are schematic-only.

| Demo | What to try |
| --- | --- |
| [LED chase](led-chase.json) | Follow the light across ten LEDs. Change R2 from 68 kΩ to 100 kΩ and watch the clock pulses spread apart on the scope. |
| [Light theremin](light-theremin.json) | Enable **Sound** and sweep **Light** from 30 to 500 lux. Listen for the rising pitch and compare the timing capacitor’s voltage with the square wave driving the buzzer. |
| [Relay motor starter](relay-starter.json) | Click SW1 in the schematic or on the 2D or 3D perfboard. Watch the red lamp give way to green, then increase **Load** and compare motor speed and current. |

## Audio processing (Experimental)

Start **Simulate** and open **Audio processing**. Choose an example under **Circuit**, then click **Render & play**. Switch between **Original** and **Processed** during playback. After changing a control, render again to hear the difference. Open **Advanced settings** to adjust the connections, set the input peak or turn off playback after rendering.

| Circuit | What to try |
| --- | --- |
| [Tone filter](audio/tone-filter.json) | Choose **Plucked notes**. Compare RV1 at 0% and 100%. Turning it up softens the higher notes. Try the sweep to hear where the treble drops away. |
| [Diode clipper](audio/diode-clipper.json) | Choose **440 Hz sine** and keep the default 2 V input peak. Compare SW1 at **Clipped** and **Bypass** with normalization on. The clipped tone sounds buzzier. |

Both examples use the white RCA jack J1 for input and the red jack J2 for output. **Open as new project** creates an editable schematic and wired perfboard with a 440 Hz test signal and scope probes on both jacks. You can also select your current circuit and choose the input and output connections yourself.

**Choose audio file** loads a recording locally (up to 16 MB and two minutes). Select up to 30 seconds to process. **Save WAV** exports the processed clip as 44.1 kHz mono audio. The project file contains no recording.
