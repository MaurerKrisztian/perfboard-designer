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
