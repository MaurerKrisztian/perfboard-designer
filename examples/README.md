# 555 LED blinker

Open [Perfboard Designer](https://perfboarddesigner.com/app/) and choose **File → Open 555 Example**.
The red LED flashes about once a second on a 9 V supply.

| File | What to try |
| --- | --- |
| [Perfboard and breadboard](perfboard-555-blinker.json) | Open **Side by side** and select the TIMING net. Follow the connection from pins 2 and 6 on the schematic to the board. Switch to **Breadboard** to see how the jumpers make the same connection. |
| [Stripboard](stripboard-555-blinker.json) | Use **File → Import Project from File**. Switch to **Solder side** to locate the six cuts. Four of them separate the two rows of timer pins. |
| [KiCad project](kicad/555-blinker) | Open the schematic in KiCad or import the [netlist](kicad/555-blinker/555-blinker.net) to try your own layout. |

The [build guide](https://perfboarddesigner.com/learn/555-led-blinker/) covers the parts list, assembly and testing.
