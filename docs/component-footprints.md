# Component footprints

The perfboard grid uses a 2.54 mm (0.1 inch) hole pitch. Catalog footprints describe the holes used by the selected through-hole package. Package drawings and pin labels should be checked against the exact part being fitted; surface-mount variants use different footprints.

## What's checked, and against what

`tests/footprints.test.mjs` holds every fixed-pin part, chip and dev board to its real size, pin by pin and in all four rotations. The numbers it uses are in `tests/fixtures/footprints/`, in millimetres and each with its source. None comes from the catalog itself:

| Checked against | What | Allowed |
| --- | --- | --- |
| [KiCad's footprint library](https://gitlab.com/kicad/libraries/kicad-footprints) (commit `a2aff25`) | Pads by number, body outline | Pins within 0.4 mm of their hole; more only where a lead is bent to fit, with that part's own limit. Outline within 1 mm. |
| [KiCad's symbol library](https://gitlab.com/kicad/libraries/kicad-symbols) (commit `376356e`) | Every named chip's pin names, by number | None |
| Makers' drawings | The same, for parts KiCad doesn't have | The same |
| Sellers' measured sizes, photos and pinouts | Breakout modules: header order, which side of the header the board is on, board size | Board within 2 mm, as copies differ |

A part that's in none of those lists fails the test, so a new one has to be looked up. Some can't be held to one source: generic parts, parts on the case, and modules copied in more than one size. `REPRESENTATIVE` in `references.mjs` lists them, and the tables below say what each assumes. A part marked **approximate** in its name isn't on the 2.54 mm grid, or was never measured well enough: check yours before you solder.

Clones are where this matters most. The catalog follows one version of each part, named below. For a module from an unnamed maker, hold it against the board or print the board at true size (File › Export PDF) before you solder it.

## Corrected footprints

An audit in December 2026 found these wrong. A part placed now has the right one. **A board laid out before keeps the footprint it was made with**, since it may already be built. The Nets panel shows errors for incorrect pin positions or orientation and warnings for size or clearance issues. Both offer **Update footprint**. The old footprints and the reasons are in `src/parts/footprint-corrections.ts`.

Pins in the wrong holes, which would spoil a build:

| Part | Was | Is | Source |
| --- | --- | --- | --- |
| Mini Buck Converter (MP1584) | `+` and `−` swapped at both ends, 8 × 5 holes | `+` pads along the bottom with the input at the left, 7 × 5 | [ProtoSupplies](https://protosupplies.com/product/mp1584-mini-adjustable-dc-dc-step-down-module/), [KiCad part made from one](https://github.com/kotakomputer/MP1584EN) |
| Boost Converter (MT3608) | `+` and `−` swapped at both ends, 13 × 5 holes | `+` pads along the bottom with the input at the left, 12 × 3 | [Components101](https://components101.com/modules/mt3608-2a-dc-dc-step-up-power-module), [ProtoSupplies](https://protosupplies.com/product/mt3608-mini-adjustable-dc-dc-boost-module/) |
| Battery Holder (2 × AA) | Pins 12.7 mm apart | 15.0 mm, on holes six apart | [Keystone 2462](https://www.keyelco.com/userAssets/file/M65p28.pdf) |

The board on the wrong side of its header. The holes were right, but a real module fitted the way it was drawn has its pins in the opposite order, so its supply lands on the wrong ones:

| Part | Is | Source |
| --- | --- | --- |
| HC-05 | Header along the top edge, `EN` at the left | [Components101](https://components101.com/wireless/hc-05-bluetooth-module) |
| NEO-6M | Header along the top edge, `VCC` at the left | [Components101](https://components101.com/modules/neo-6mv2-gps-module) |
| PIR sensor (HC-SR501) | Header along the top edge, `VCC` at the left | [Components101](https://components101.com/sensors/hc-sr501-pir-sensor) |
| Micro USB Breakout | Header along the top edge, `VCC` at the left, socket at the bottom | [ProtoSupplies](https://protosupplies.com/product/usb-micro-b-to-2-54mm-header-breakout/) |

The body the wrong size or in the wrong place, so a neighbour that looked clear might not fit:

| Part | Was | Is | Source |
| --- | --- | --- | --- |
| TO-92 (transistor, DS18B20, LM35, 78L05) | 2.2 mm deep, centred on its pins | 4.2 mm deep, 2.5 mm of it behind them | [KiCad TO-92](https://gitlab.com/kicad/libraries/kicad-footprints/-/blob/a2aff252521d9e11c0b157b3d99c910e47f3ccfc/Package_TO_SOT_THT.pretty/TO-92_Inline_Wide.kicad_mod) |
| TO-220 (MOSFET, power transistor, regulators) | 2.3 mm deep, centred on its pins | 4.4 mm deep, 3.15 mm of it behind them | [KiCad TO-220-3](https://gitlab.com/kicad/libraries/kicad-footprints/-/blob/a2aff252521d9e11c0b157b3d99c910e47f3ccfc/Package_TO_SOT_THT.pretty/TO-220-3_Vertical.kicad_mod) |
| Pentawatt amplifiers (TDA2030A, TDA2050, LM1875, TDA2003) | Over the pins | Behind them | [KiCad TO-220-5](https://gitlab.com/kicad/libraries/kicad-footprints/-/blob/a2aff252521d9e11c0b157b3d99c910e47f3ccfc/Package_TO_SOT_THT.pretty/TO-220-5_P3.4x3.7mm_StaggerOdd_Lead3.8mm_Vertical.kicad_mod) |
| TDA7297 | Over the pins | Behind them, its tab 9.6 mm behind the front row | [KiCad TO-220-15](https://gitlab.com/kicad/libraries/kicad-footprints/-/blob/a2aff252521d9e11c0b157b3d99c910e47f3ccfc/Package_TO_SOT_THT.pretty/TO-220-15_P2.54x5.08mm_StaggerOdd_Lead4.58mm_Vertical.kicad_mod) |
| Potentiometer | 11.7 mm wide | 17.9 mm wide, 6.7 mm behind its pins | [KiCad RK163](https://gitlab.com/kicad/libraries/kicad-footprints/-/blob/a2aff252521d9e11c0b157b3d99c910e47f3ccfc/Potentiometer_THT.pretty/Potentiometer_Alps_RK163_Single_Horizontal.kicad_mod), from [Alps Alpine RK16](https://tech.alpsalpine.com/prod/e/pdf/potentiometer/rotarypotentiometers/rk16/rk16.pdf) |
| DHT22 | Centred on its pins | 5.3 mm in front of them, 2.5 mm behind | [Aosong AM2302](https://cdn-shop.adafruit.com/datasheets/Digital+humidity+and+temperature+sensor+AM2302.pdf) |
| JST XH, 2 to 5 pins | Deep and shallow sides swapped | Slotted side 2.35 mm from the pins, plain side 3.4 mm | [JST XH](https://www.jst.com/wp-content/uploads/2021/01/eXH-new.pdf) |
| Audio Jack (3.5 mm) | About 2 mm too far back | Its opening 6.8 mm in front of the sleeve pin | [Same Sky SJ1-352xN](https://www.sameskydevices.com/product/resource/sj1-352xn.pdf) |
| Guitar jacks, mono and stereo | Opening at the tip pins' end | Opening at the sleeve pins' end | [Neutrik NMJ4HCD2](https://www.neutrik.com/media/15472/download/st-nmj4hcd2.PDF) |
| Fuse Holder | 4.8 mm wide | 9.6 mm, or 10.8 mm with its cover on | [Schurter OGN, page 2](https://assets.alliedelec.com/v1550318393/Datasheets/7dfee0eae2dee9b73b67fa290811ce30.pdf#page=2) |
| Coin Cell Holder | Centred on its pins | 3.7 mm past the `−` pin, 0.7 mm past the `+` | [MPD BS-7](https://www.batteryholders.com/uploads/parts/BS-7/datasheets/BS-7.pdf) |
| Electret Microphone | Pins across its middle | Pins 2 mm to one side of its middle | [Same Sky CMA-4544PF-W](https://www.sameskydevices.com/product/resource/cma-4544pf-w.pdf) |

Differences left as they are, being within the 1 mm above or on the safe side:

- **JST-PH**: 2 mm pitch, so each tail is spread about 0.3 mm to reach its hole.
- **DIP switches**: drawn 0.84 mm narrower on each side than KiCad's 9.78 mm wide ones. Makers' widths differ.
- **IR receiver**: drawn 1 mm deeper at the back than Vishay's Minicast.
- **Screw terminals (5 mm)**: match [KiCad's MaiXu MX126](https://gitlab.com/kicad/libraries/kicad-footprints/-/blob/a2aff252521d9e11c0b157b3d99c910e47f3ccfc/TerminalBlock.pretty/TerminalBlock_MaiXu_MX126-5.0-02P_1x02_P5.00mm.kicad_mod). A Phoenix MKDS is about 1.1 mm deeper at the back.
- **RGB LEDs**: the outline takes in the spread leads, so it's wider than the 5 mm lens.

The converter spans are for wire leads on a 2.54 mm grid. The [MP1584 reference layout](https://github.com/kotakomputer/MP1584EN/blob/master/SRT_MPT1584EN_Module.kicad_mod) has two holes per terminal. Its outer holes span about 18.9 × 13.4 mm, compared with 17.78 × 12.70 mm on the grid. The [MT3608 drawing](https://components101.com/sites/default/files/inline-images/MT3608-Step-Up-Power-Module-Dimensions.png) shows a 7.87 mm row spacing and an estimated 31.3 mm between ends, compared with 7.62 × 30.48 mm on the grid. Check your module’s markings and measure the holes before using rigid headers.

Now named approximate, because their pins don't fall on the grid: every Hi-Link supply (up to 1.2 mm off), the LM2596, MP1584, Mini-360, XL4015, MT3608, XL6009 and TP4056 modules, and the Songle relay.

## Named DIP presets

These parts use 2.54 mm pin pitch and 7.62 mm (0.3 inch) spacing between the two pin rows. In `IcDefinition`, this is `widthPin: 4`; `heightPin` is half the total pin count. Pins are numbered counterclockwise from pin 1, viewed from above with the orientation mark at the top.

| Catalog part | Through-hole package | Pins per row | Pinout and package reference |
| --- | --- | --- | --- |
| LM358 Dual Op Amp | PDIP-8 | 4 | [Texas Instruments LM358 datasheet](https://www.ti.com/lit/ds/symlink/lm358.pdf), pin configuration and P package mechanical drawing |
| LM386 Audio Amplifier | PDIP-8 | 4 | [Texas Instruments LM386 datasheet](https://www.ti.com/lit/ds/symlink/lm386.pdf), pin functions and P (R-PDIP-T8) mechanical drawing |
| PC817 Optocoupler | DIP-4 | 2 | [Sharp PC817XxNSZ1B datasheet](https://global.sharp/products/device/lineup/data/pdf/datasheet/PC817XxNSZ1B_e.pdf), internal connection diagram and through-hole outline on page 2 |
| ULN2803A Darlington Driver | DIP-18 | 9 | [STMicroelectronics ULN2803A datasheet](https://www.st.com/resource/en/datasheet/uln2803a.pdf), top-view pin connections on page 4 and package drawing on page 12; [onsemi ULN2803 package dimensions](https://www.onsemi.com/download/data-sheet/pdf/uln2803-d.pdf), 7.62 mm formed lead-row spacing |
| 74HC595 Shift Register | PDIP-16 | 8 | [Texas Instruments SN74HC595 datasheet](https://www.ti.com/lit/ds/symlink/sn74hc595.pdf), pin functions and N package mechanical drawing |
| ATtiny85 | PDIP-8 | 4 | [Microchip ATtiny25/45/85 datasheet](https://ww1.microchip.com/downloads/en/devicedoc/atmel-2586-avr-8-bit-microcontroller-attiny25-attiny45-attiny85_datasheet.pdf), pin configurations |
| LM393 Dual Comparator | PDIP-8 | 4 | [Texas Instruments LM393 datasheet](https://www.ti.com/lit/ds/symlink/lm393.pdf), pin configuration |
| TL072 Dual JFET Op Amp | PDIP-8 | 4 | [Texas Instruments TL072 datasheet](https://www.ti.com/lit/ds/symlink/tl072.pdf), P package pin configuration |
| 4N35 Optocoupler | DIP-6 | 3 | [Vishay 4N35 datasheet](https://www.vishay.com/docs/81181/4n35.pdf), pin diagram |
| 6N137 High-Speed Optocoupler | DIP-8 | 4 | [Vishay 6N137 datasheet](https://www.vishay.com/docs/84732/6n137.pdf), pin diagram |
| NE556 Dual Timer | PDIP-14 | 7 | [Texas Instruments NE556 datasheet](https://www.ti.com/lit/ds/symlink/ne556.pdf), pin configuration |
| L293D Motor Driver | PDIP-16 | 8 | [Texas Instruments L293 datasheet](https://www.ti.com/lit/ds/symlink/l293.pdf), NE package pin configuration |
| CD4017 Decade Counter | PDIP-16 | 8 | [Texas Instruments CD4017B datasheet](https://www.ti.com/lit/ds/symlink/cd4017b.pdf), terminal assignment |
| 74HC14 Schmitt Inverter | PDIP-14 | 7 | [Texas Instruments SN74HC14 datasheet](https://www.ti.com/lit/ds/symlink/sn74hc14.pdf), pin configuration |

All pins are labelled. On the PC817, pins 1–4 are `A` (anode), `K` (cathode), `E` (emitter), and `C` (collector); these short labels remain readable when rotated. On the 74HC595, `/SRCLR` and `/OE` indicate active-low inputs, and `QH'` is the serial output. On the ULN2803A, `1B` through `8B` are the driver inputs, `1C` through `8C` are their collector outputs, and `COM` is the clamp-diode common connection.

On the NE556, the trailing `1` or `2` names the timer (`DIS` discharge, `THR` threshold, `CTL` control voltage, `RST` reset, `TRG` trigger). On the L293D, `VCC1` is the logic supply and `VCC2` the motor supply; its four center `GND` pins also carry heat away and should all be soldered to ground. On the CD4017, `/EN` is the active-low clock inhibit (TI calls it CLOCK INHIBIT) and `CO` the carry out. On the 6N137, `VE` is the output enable.

The shared 2D IC renderer and 3D DIP renderer draw the selected number of pins, orientation mark, and labels. The 3D bodies are representative package shapes rather than manufacturer CAD models.

## Connectors, controls, and outputs

| Catalog part | Hole layout | Package reference and assumptions |
| --- | --- | --- |
| Screw terminals, 2-pin and 3-pin | One row, 5.08 mm pitch | Generic compact terminal block; [Phoenix Contact MKDS 1,5](https://www.phoenixcontact.com/en-pc/products/pcb-terminal-block-mkds-15-2-508-bd-erd-1578859) documents this linear pin pitch. The housing is the size of a generic MX126 block; an MKDS is about 1.1 mm deeper at the back. 5.00 mm and 3.50 mm variants use different pitches. |
| Push Button | Four holes on a 7.62 × 5.08 mm rectangle | [C&K KSA, manual insertion without ground terminal](https://www.ckswitches.com/media/1457/ksa_ksl.pdf), KSA0M; 9 × 7.6 mm body and 4.75 mm actuator height. Canvas numbers identify the four placement holes. |
| Slide Switch | Three inline pins formed to 2.54 mm pitch | [C&K JS102011CQN](https://www.ckswitches.com/media/1422/js.pdf), SPDT, 8.5 × 3.5 mm body. Its original pitch is 2.50 mm; the catalog footprint assumes leads adjusted to the grid. The middle pin is common. |
| Trimmer Potentiometer | Three inline pins, 2.54 mm pitch | [Bourns 3296W](https://bourns.com/docs/product-datasheets/3296.pdf), top adjustment, approximately 9.53 × 4.83 mm body; pin 1 CCW, pin 2 wiper, pin 3 CW. Other 3296 terminal styles have different layouts. |
| Female Header | User-selected rows and columns, 2.54 mm pitch | Generic square socket tiles; click opposite corners to size, as with male headers. A part placed with every pin in its sockets is plugged into it: the 3D view stands it on top, 8.5 mm up, and the build steps plug it in after the test. |
| Jumper Cap | Two adjacent holes, 2.54 mm pitch | Generic shunt over a two-pin male header. The model includes its supporting pins; place this part instead of another header on those holes. |
| Buzzer | Two pins formed to 5.08 mm spacing | [Same Sky CEM-1206S](https://www.sameskydevices.com/product/resource/cem-1206s.pdf) provides the representative 12 mm diameter, 9.5 mm high magnetic transducer body. Its original pin spacing is 6.50 mm; the grid footprint assumes formed leads. `+` marks the positive terminal. |
| Relay | G5V-2 eight-pin DIL layout, 7.62 mm between rows | [Omron G5V-2](https://omronfs.omron.com/en_US/ecb/products/pdf/en-g5v_2.pdf), dimension and internal connection drawing, page 4. Along each row, gaps are 7.62, 5.08, and 5.08 mm; the body is approximately 20.5 × 10.1 mm. |
| RGB LEDs | Four inline pins formed to 2.54 mm pitch | 5 mm LED with leads spread from 1.27 mm package pitch; the visible labels follow SparkFun's [common-cathode COM-00105](https://www.sparkfun.com/led-rgb-clear-common-cathode.html) and [common-anode COM-10820](https://www.sparkfun.com/led-rgb-clear-common-anode.html): red, common, green, blue. `K` means common cathode; `A` means common anode. |

The relay footprint is viewed from the component side. Its pin-1 anchor is at the lower left, and the other row extends three grid holes above it before rotation. Pins 1 and 16 are the coil, 4 and 13 are common, 6 and 11 are normally closed, and 8 and 9 are normally open. Relay labels retain the manufacturer's nonconsecutive pin numbers.

Parts named **formed** describe a planned lead arrangement after bending the pins to match the perfboard grid. They do not claim that the unmodified package has a 2.54 mm or 5.08 mm pitch. The 2D artwork and 3D models show representative housings; the pin positions define the board connections.

## Timing, sensors, protection, displays, and controls

| Catalog part | Hole layout | Package reference and assumptions |
| --- | --- | --- |
| Quartz Crystal | Two pins formed to 5.08 mm spacing | HC-49/US low-profile can, about 11.4 × 4.65 mm. Its leads are 4.88 mm apart, so the grid footprint assumes they are spread slightly. The value is free text, such as `16MHz`. |
| Ceramic Resonator | Three inline pins formed to 2.54 mm pitch | [Murata CSTLS](https://www.murata.com/en-global/products/timingdevice/ceralock) three-terminal resonator with built-in load capacitors; pins are `OUT`, `GND`, `IN`. Its original pitch is 2.5 mm. |
| Photoresistor | Two pins formed to 5.08 mm spacing | Representative 5 mm CdS cell (e.g. Advanced Photonix PDV-P8103). Lead spacing varies by maker; the value is free text, such as `GL5528` or `10kΩ`. |
| NTC Thermistor | Two adjacent holes, 2.54 mm pitch | Vishay NTCLE100E3 radial bead with 2.54 mm lead spacing. Uses the `RT` reference prefix. |
| Film Capacitor | Two pins formed to 5.08 mm spacing | WIMA MKS 2 box capacitor, 7.2 × 2.5 mm body with 5.0 mm lead spacing. |
| Fuse Holder | Two pins nine holes (22.86 mm) apart | [Schurter OGN 0031.8201](https://www.schurter.com/en/datasheet/OG__Holder__5x20) open holder for 5 × 20 mm fuses. Its 22.5 mm pin distance leaves each pin under 0.2 mm off a hole center. The holder is 9.6 mm wide, 10.8 mm with its cover on. The 25 mm version (0031.8211) needs a different footprint. |
| DIP Switches, 2-, 4- and 8-position | Two rows 7.62 mm apart, 2.54 mm pitch | Standard through-hole DIP switch, numbered like a DIP IC: pins 1 to *n* along the bottom row, then back along the top. Switch *k* connects pin *k* to the pin directly above it. The housing covers both rows, so the 2D pin numbers sit on the pins themselves. |
| 7-Segment Displays | Two rows of five, 15.24 mm apart | [Kingbright SC56-11](https://www.kingbrightusa.com/images/catalog/SPEC/SC56-11EWA.pdf) (common cathode) and SA56-11 (common anode) 0.56 inch digit, 12.5 × 19.05 mm body. Pins 1–10 are `E`, `D`, common, `C`, `DP`, `B`, `A`, common, `F`, `G`; `CC` and `CA` mark the common pins. |
| Rotary Encoder | `A`, `C`, `B` in a row; switch pins `S1`, `S2` six holes above | [Bourns PEC11R-4xxxF-S](https://www.bourns.com/docs/Product-Datasheets/PEC11R.pdf), 12.5 × 13.4 mm body with a push switch. The 2.5 mm pin pitch is formed to 2.54 mm, and the 14.5 mm row spacing to 15.24 mm. The two wide mounting lugs do not fit perfboard holes and are not part of the footprint; bend them flat or clip them. |
| DC Barrel Jack | Center and sleeve pins two holes apart; switch pin one hole along and two holes to the side | 5.5 × 2.1 mm jack with thin, breadboard-friendly pins ([SparkFun PRT-10811](https://www.sparkfun.com/dc-barrel-jack-adapter-breadboard-compatible.html), [4UCON 18742 drawing](https://cdn.sparkfun.com/datasheets/Prototyping/18742.pdf)). The real pins are 5.8 mm apart along the barrel, and the switch pin is 2.8 mm along and 4.8 mm to the side, so all three are formed to the grid. The opening faces away from the center pin. Jacks with flat solder tabs, such as the PJ-102A, need slotted holes and do not fit this footprint. |

## Switches, LEDs, displays, sensors, connectors, and batteries

| Catalog part | Hole layout | Package reference and assumptions |
| --- | --- | --- |
| LED (3 mm) | Two leads, user-chosen holes | T-1 version of the 5 mm LED, with the same color menu. |
| Tactile Switch (6 × 6 mm) | Four holes on a 7.62 × 5.08 mm rectangle | [Omron B3F-1000](https://omronfs.omron.com/en_US/ecb/products/pdf/en-b3f.pdf#page=4), 4.3 mm tall. Spread the leads from their nominal 6.5 × 4.5 mm spacing to fit the grid. In the editor's numbering, pins 1–2 and 3–4 are internally joined. Pressing connects the two pairs. For two wires, use opposite corners such as 1 and 3. |
| Tactile Switch (2-pin, 6 mm tall) | Two inline pins, one unused hole between them | **Approximate.** The model assumes a normally open button with a 5 × 5 mm body, a height of 6 mm and 5.08 mm between lead centres. Measure the lead spacing on your switch. |
| Latching Push Switch (8 × 8 mm DPDT) | Two rows of three, 2.54 mm pitch, rows 5.08 mm apart | [Switch Electronics 482793](https://cdn.shopify.com/s/files/1/0695/1347/8453/files/482793.pdf) has 2.5 mm pitch and 6 mm between rows. Form the leads to fit the grid. The model allows 1 mm under the 8 mm housing for the bends, with the released plunger 14.5 mm above the board. The middle pins (2 and 5) are the commons. |
| Toggle Switch (MTS-102 SPDT / MTS-202 DPDT) | Three pins two holes apart; the DPDT has a second row two holes above | Generic miniature toggles with 4.7 mm (0.185") pin spacing, formed to 5.08 mm. Body sizes vary between makers, so the outlines are representative. The middle pin of each row is the common. |
| LED Bar Graph (10-segment) | Two rows of ten, 7.62 mm apart | Kingbright DC-10EWA, 25.4 × 10.16 mm. Pins 1–10 (`A1`–`A10`) are the anodes; pins 20–11 (`K1`–`K10`) the matching cathodes, straight above each anode. |
| 4-Digit 7-Segment Displays | Two rows of six, 15.24 mm apart | 0.56 inch four-digit display with the common 5641AS (common cathode) and 5641BS (common anode) pinout: `E`, `D`, `DP`, `C`, `G`, `DG4`, `B`, `DG3`, `DG2`, `F`, `A`, `DG1`. `DG1`–`DG4` are the digit commons, so the digits are multiplexed. Pinouts differ between makers; check yours. |
| DS18B20 Temperature Sensor | Three inline pins, 2.54 mm pitch | Maxim/Analog Devices DS18B20 in TO-92; pins `GND`, `DQ`, `VDD` with the flat face toward you. Uses the transistor artwork and model with its own labels. |
| IR Receiver | Three inline pins, 2.54 mm pitch | [Vishay TSOP38238](https://www.vishay.com/docs/82491/tsop382.pdf): `OUT`, `GND`, `VS`, lens facing forward. VS1838B clones usually share this pinout. |
| DHT22 / DHT11 Humidity Sensors | Four inline pins, 2.54 mm pitch | Aosong bare sensors: DHT22 (AM2302) 15.1 × 25 × 7.7 mm, DHT11 12 × 15.5 × 5.5 mm. Pins `VDD`, `DATA`, `NC`, `GND`. Breakout boards with three pins have a different layout. |
| Electret Microphone | Two adjacent holes, 2.54 mm pitch | [Same Sky CMA-4544PF-W](https://www.sameskydevices.com/product/resource/cma-4544pf-w.pdf), 9.7 mm capsule with PC pins under it, 2 mm to one side of its middle. `GND` is the pin connected to the case. |
| Audio Jack (3.5 mm stereo) | Sleeve pin, with tip and ring two holes behind it and two holes to either side | [Same Sky SJ1-3523N](https://www.sameskydevices.com/product/resource/sj1-352xn.pdf), opening to the right. The real pins are 5.0 mm apart, formed to 5.08 mm. |
| JST XH Connectors (2-, 3-, 4- and 5-pin) | One row, 2.54 mm pitch | [JST XH](https://www.jst-mfg.com/product/pdf/eng/eXH.pdf) top-entry headers (B2B-XH-A family). Their 2.5 mm pitch is formed to 2.54 mm; across five pins that is 0.16 mm in total. The 5-pin one takes a 28BYJ-48 stepper's plug. |
| Coin Cell Holder (CR2032) | Two pins eight holes (20.32 mm) apart | [MPD BS-7](https://www.batteryholders.com/uploads/parts/BS-7/datasheets/BS-7.pdf): pins 20.0 mm apart, `+` under the clip. It reaches 0.7 mm past the `+` pin and 3.7 mm past the `−` one, 24.4 mm in all. Pin positions vary between makers; check yours. |
| Battery Holder (2 × AA) | Two pins six holes (15.24 mm) apart at one end | [Keystone 2462](https://www.keyelco.com/userAssets/file/M65p28.pdf), 59.5 × 32.9 mm. Both terminals are on the same end, 15.0 mm apart, about 0.1 mm off a hole each. |
| Battery Holder (18650) | Two pins 28 holes (71.12 mm) apart | [Keystone 1043](https://www.keyelco.com/userAssets/file/K75p29.pdf) through-hole holder, 77.1 × 20.7 mm. Its contacts are 71.6 mm apart, under 0.25 mm off a hole at each end. |

IC sockets are not included. Placing a socket and a chip on the same holes needs the editor to understand stacked parts, so it is left for a later change.

## TO-220 regulators

The 7805 and LM317 use three inline pins at 2.54 mm pitch and share the existing upright TO-220 package artwork. Viewed from the marked front, pins run left to right:

| Catalog part | Pin 1 | Pin 2 | Pin 3 | Reference |
| --- | --- | --- | --- | --- |
| 7805 | IN | GND | OUT | [Texas Instruments LM340/LM7805 datasheet](https://www.ti.com/lit/ds/symlink/lm340.pdf), NDE TO-220 pin configuration |
| LM317 | ADJ | OUT | IN | [Texas Instruments LM317 datasheet](https://www.ti.com/lit/ds/symlink/lm317.pdf), NDE TO-220 pin configuration |

Their pin assignments differ even though the bodies look alike. The models represent upright packages without a heatsink.

## More DIP chips

Each has 2.54 mm pin pitch and 7.62 mm between its rows. Pinouts were checked against the [KiCad symbol library](https://gitlab.com/kicad/libraries/kicad-symbols). It leaves single gates' pins unnamed, so for the 74HC gates, the CD4093 and the op amps it confirms the supply pins and which pins are outputs, and the input names follow the usual datasheet order.

| Group | Catalog parts |
| --- | --- |
| Gates and logic | 74HC00, 74HC02, 74HC04, 74HC08, 74HC32, 74HC86, 74HC74, 74HC138, 74HC165, CD4013, CD4051, CD4060, CD4093, CD4511 |
| Op amps and comparators | LM324, TL074, NE5532, MCP6002, LM741, LM339 |
| Drivers | ULN2003A, MAX7219 |
| Interface and memory | MCP23017, PCF8574, MCP3008, 24LC256, DS1307, MAX232, MAX485 |
| Microcontrollers | ATtiny84, ATtiny2313 |

The ATmega328P now has all 28 pins named, by port with the Arduino name where it says more (`PC4/SDA`, `PB5/SCK`). Port D's `PD0`–`PD7` are Arduino D0–D7 and port B's `PB0`–`PB5` are D8–D13.

On the CD4060, `RS`, `RTC` and `CTC` are the oscillator pins (11, 10 and 9). On the CD4051, `COM` is the common input/output (TI's COM OUT/IN).

## More dev boards

Listed with the USB end, or for Wi-Fi boards the antenna end, at the top. Clones can differ: check yours. Where no reference is named, the pinout is the board's usual published one and wasn't checked against a drawing.

| Catalog part | Pins per side, row spacing | Reference |
| --- | --- | --- |
| Arduino Micro | 17, 15.24 mm | [Arduino pinout](https://docs.arduino.cc/resources/pinouts/A000053-full-pinout.pdf). Its `MISO` and `SCK` are D14 and D15, `SS` and `MOSI` D17 and D16. |
| Arduino Pro Micro | 12, 15.24 mm | [SparkFun hookup guide](https://learn.sparkfun.com/tutorials/pro-micro--fio-v3-hookup-guide/hardware-overview-pro-micro) |
| Arduino Pro Mini | 12, 15.24 mm | SparkFun DEV-11113 and clones. A fixed-pin part, with no USB socket: its serial header faces away from the board, so isn't a pin here. Clones move A4–A7, which aren't included. |
| Arduino Nano 33 IoT | 15, 15.24 mm | Same footprint as the Nano, at 3.3 V logic. Both are numbered from `D13` here; Arduino and KiCad count from `TX1`, half a turn round. The names are what to wire by. `VUSB` needs its solder jumper closed to carry USB power. |
| STM32 Blue Pill | 20, 15.24 mm | [stm32-base](https://stm32-base.org/boards/STM32F103C8T6-Blue-Pill) and a photo of the silkscreen. No maker's drawing gives the row spacing: measure yours. |
| STM32 Black Pill | 20, 15.24 mm | [WeAct pinout diagram](https://github.com/WeActStudio/WeActStudio.MiniSTM32F4x1). Its right row differs from the Blue Pill's. |
| Teensy 4.0 | 14, 15.24 mm | [PJRC pin card](https://www.pjrc.com/teensy/pinout.html), outer pins only. |
| Seeed XIAO | 7, 15.24 mm | [Seeed wiki](https://wiki.seeedstudio.com/Seeeduino-XIAO/). Every XIAO shares this layout. |
| NodeMCU ESP8266 (Amica) | 15, 22.86 mm | NodeMCU DevKit v1.0. |
| NodeMCU ESP8266 (LoLin V3) | 15, 27.94 mm | The Amica's pinout on a wider board; `VU` is USB power. No maker's drawing exists: the row spacing is from [boards people measured](https://forum.fritzing.org/t/nodemcu-v3-parts-library/3422), so check yours. |
| Adafruit Feathers | 16 and 12, 20.32 mm | RP2040, ESP32-S3, ESP32 V2, HUZZAH32, M0 Express, M4 Express, nRF52840 Express and 32u4 Basic Proto. Fixed-pin parts, as their rows differ: the short one starts level with the long one's fifth pin, four grid steps below pin 1. Board, holes and parts from [Adafruit's board files](https://github.com/adafruit), pins from its guides (each board's datasheet link). The pins printed `BAT` and `USB` are `VBAT` and `VBUS` here. Not included: a Feather's prototyping holes, which connect to nothing (but the rows beside its pins, `GND` and `3V3`). |

### ESP32 header footprints

Measure from the centre of one header pin to the centre of the pin directly opposite. On 2.54 mm perfboard, divide that distance by 2.54 and **add one** to count both occupied columns. For example, 25.40 mm spans ten intervals. With the left header in column 1, the right header goes in column 11, leaving nine columns between them.

The grid below counts the smallest rectangle containing all the pins. Only the two headers need holes. The millimetre spans run between the outermost pin centres. The PCB, antenna and USB connector can extend beyond those centres, so allow extra clearance at the ends. The drawings in the editor are representative.

| Catalog board | Pin grid (width × height) | Pins used | Across × along (mm) | Header references |
| --- | --- | --- | --- | --- |
| ESP32 DevKit V1 (1.0″, 30-pin) | 11 × 15 | 2 × 15 | 25.40 × 35.56 | [Community KiCad footprint for DOIT](https://github.com/syauqibilfaqih/ESP32-DevKit-V1-DOIT/blob/80365a4280304afcf2eb4fc615585154636d32ea/ESP32_Footprints.pretty/ESP32_30pin.kicad_mod) and [physical fit check](https://forum.fritzing.org/t/doit-esp32-devkit-v1/6158/3). |
| [ESP32 DevKitC V4 (38-pin)](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html) | 11 × 19 | 2 × 19 | 25.40 × 45.72 | [Espressif drawing](https://dl.espressif.com/dl/schematics/esp32_devkitc_v4_dimensions.pdf) and [KiCad pads](https://github.com/espressif/kicad-libraries/blob/main/footprints/Espressif.pretty/ESP32-DevKitC.kicad_mod). |
| [ESP32-S3 DevKitC-1 v1.1](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32s3/esp32-s3-devkitc-1/user_guide_v1.1.html) | 10 × 22 | 2 × 22 | 22.86 × 53.34 | [Espressif drawing](https://dl.espressif.com/dl/schematics/esp_idf/DXF_ESP32-S3-DevKitC-1_V1.1_20220429.pdf) and [KiCad pads](https://github.com/espressif/kicad-libraries/blob/main/footprints/Espressif.pretty/ESP32-S3-DevKitC.kicad_mod). The 25.40 mm PCB has a 1.27 mm inset on each side. |
| [ESP32-C3 DevKitM-1](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html) | 10 × 15 | 2 × 15 | 22.86 × 35.56 | [Espressif drawing](https://dl.espressif.com/dl/schematics/DIMENSION_ESP32-C3-DEVKITM-1_V1_20200915AA.pdf) and [KiCad pads](https://github.com/espressif/kicad-libraries/blob/main/footprints/Espressif.pretty/ESP32-C3-DevKitM-1.kicad_mod). |
| Seeed XIAO ESP32-C3 / S3 | 7 × 7 | 2 × 7 | 15.24 × 15.24 | Seeed's [C3](https://github.com/Seeed-Studio/OPL_Kicad_Library/blob/master/Seeed%20Studio%20XIAO%20Series%20Library/XIAO-ESP32-C3-DIP.kicad_mod) and [S3](https://github.com/Seeed-Studio/OPL_Kicad_Library/blob/master/Seeed%20Studio%20XIAO%20Series%20Library/XIAO-ESP32-S3-DIP.kicad_mod) through-hole pads. |
| Adafruit Feather ESP32-S3, ESP32 V2, HUZZAH32 | 9 × 16 | 16 + 12 | 20.32 × 38.10 | [Feather specification](https://learn.adafruit.com/adafruit-feather/feather-specification) and JP1/JP3 in the [S3](https://github.com/adafruit/Adafruit-Feather-ESP32-S3-PCB), [V2](https://github.com/adafruit/Adafruit-ESP32-Feather-V2-PCB) and [HUZZAH32](https://github.com/adafruit/Adafruit-HUZZAH32-ESP32-Feather-PCB) layouts. With USB up, the right header occupies rows 5–16. |

For example, the [DevKitC V4 drawing](https://dl.espressif.com/dl/schematics/esp32_devkitc_v4_dimensions.pdf) shows a 27.94 × 48.26 mm PCB with an antenna extending another 6.04 mm. The headers are only 25.40 mm apart. Using the PCB width for the pins would move the second header one column too far out.

**30-pin V1 compatibility.** The 1.0″ footprint matches the measured DOIT board. Its PCB measures about [28.2 × 51.8 mm](https://forum.fritzing.org/t/doit-esp32-devkit-v1/6158/9). Only the 1.0″ footprint appears in the parts list. For saved projects, **0.9″ legacy** preserves the previous 10 × 15 grid (22.86 × 35.56 mm). Use it only if your header centres measure 22.86 mm and the pin labels agree. Saved layouts keep their original holes. For an older V1, open **Nets** and choose **Fix to 11 columns** for 25.40 mm or **Keep 10 columns** for 22.86 mm. The fix checks both layouts and moves attached wire ends with the header. If neither side can move safely, make room or reroute the affected wires first.

## Breakout modules

These stand on header pins, drawn top view. Their holes aren't covered: wires can run below a module, but a part under it needs the room. Cheap modules vary between makers, in pin order as well as size, so read your module's silkscreen before soldering. The pin order and board size come from the references below where one is named, and otherwise from common listings and are representative.

| Catalog part | Pins | Board | Notes |
| --- | --- | --- | --- |
| OLED (SSD1306, I2C) | `GND`, `VCC`, `SCL`, `SDA` | 27.3 × 27.8 mm | **Read the names on yours**: others are made `VCC`, `GND`, such as [ProtoSupplies'](https://protosupplies.com/product/oled-0-96-128x64-i2c-blue-display/). |
| OLED (SSD1306, SPI) | `GND`, `VCC`, `D0`, `D1`, `RES`, `DC`, `CS` | 27.3 × 27.8 mm | `D0` is the clock, `D1` the data. |
| Character LCD (16×2) | 16 in one row | 80 × 36 mm | [KiCad WC1602A footprint](https://gitlab.com/kicad/libraries/kicad-footprints). `A` and `K` are the backlight. |
| HC-SR04 | `VCC`, `TRIG`, `ECHO`, `GND` | 45 × 20 mm | Stands on its pins, so the drawing is its edge and transducers from above; the transducers face the part's bottom edge. |
| MPU6050 (GY-521) | `VCC`, `GND`, `SCL`, `SDA`, `XDA`, `XCL`, `AD0`, `INT` | about 21 × 16 mm | |
| BME280 (4-pin) | `VIN`, `GND`, `SCL`, `SDA` | about 11.5 × 15 mm | With its own 3.3 V regulator. |
| BMP280 (6-pin) | `VCC`, `GND`, `SCL`, `SDA`, `CSB`, `SDO` | about 15 × 11.5 mm | 3.3 V only unless yours has a regulator. |
| PIR Motion Sensor (HC-SR501) | `VCC`, `OUT`, `GND` | about 32 × 24 mm | Its parts and pins are on its underside, under the 23 mm Fresnel dome. Runs from 5 V up; its output goes to 3.3 V while it sees movement. Header along the top edge, seen from above. Where along that edge is representative. |
| ADS1115 | `VDD`, `GND`, `SCL`, `SDA`, `ADDR`, `ALRT`, `A0`–`A3` | about 28 × 18 mm | |
| ESP-01 | Two rows of four: `GND`, `IO2`, `IO0`, `RX` and `TX`, `EN`, `RST`, `3V3` | 14.4 × 24.7 mm | [KiCad footprint](https://gitlab.com/kicad/libraries/kicad-footprints), [pinout](https://mischianti.org/esp-01-esp8266-high-resolution-pinout-and-specs/). 3.3 V only. |
| nRF24L01 | Two rows of four, numbered row by row: `GND`, `VCC`, `CE`, `CSN`, `SCK`, `MOSI`, `MISO`, `IRQ` | 29 × 15.25 mm | [KiCad footprint](https://gitlab.com/kicad/libraries/kicad-footprints), [pinout](https://components101.com/wireless/nrf24l01-pinout-features-datasheet). `VCC` is 3.3 V; the signal pins take 5 V. |
| HC-05 | `EN`, `VCC`, `GND`, `TXD`, `RXD`, `STATE` | about 15.5 × 37 mm | Header along the top edge. `RXD` is 3.3 V logic: divide a 5 V signal down. |
| NEO-6M | `VCC`, `RX`, `TX`, `GND` | about 25 × 35 mm | Header along the top edge. The antenna hangs from the U.FL socket on a lead. |
| RFID Reader (RC522) | `SDA`, `SCK`, `MOSI`, `MISO`, `IRQ`, `GND`, `RST`, `3.3V` | 40 × 60 mm | The [eight-pin header](https://github.com/miguelbalboa/rfid/tree/8894b3aed3/doc/fritzing) sits along the bottom edge opposite the antenna. Use 3.3 V power and logic. `SDA` selects the reader on SPI. |
| NFC Module V3 (PN532) | Left, top to bottom – `GND`, `VCC`, `SDA`, `SCL`. Top, left to right – `SCK`, `MISO`, `MOSI`, `SS`, `VCC`, `GND`, `IRQ`, `RSTO` | 42.7 × 40.4 mm | [Elechouse V3 manual](https://www.elechouse.com/elechouse/images/product/PN532_module_V3/PN532_%20Manual_V3.pdf#page=3) and [header positions](https://github.com/suf-KiCAD/suf_module.pretty/blob/9299b5be48/PN532.kicad_mod). Supply 3.3–5 V. Switches 1 and 2 select HSU (off/off), I²C (on/off) or SPI (off/on). In HSU mode, `SDA` is TXD and `SCL` is RXD. |
| RS-485 Transceiver (MAX485) | Left, top to bottom – `RO`, `RE`, `DE`, `DI`. Right, top to bottom – `VCC`, `B`, `A`, `GND` | 44 × 14 mm | The [header rows](https://github.com/bisteris/KiCAD/blob/4335fdefc7/RS485_module.kicad_mod) are 40.64 mm apart on this [5 V module](https://www.altronics.com.au/product/z6364-ttl-to-rs485-breakout-module). The screw terminal also connects to `A` and `B`. Drive `DE` high to transmit and `RE` low to receive. Check that the input connected to `RO` tolerates 5 V. |
| RS-232 Serial (MAX3232, DB9) | `GND`, `TXD`, `RXD`, `VCC` | 32 × 29 mm PCB with 6 mm of socket overhang | With the DB9 at the top, the header runs left to right along the bottom. The simulator follows the [HW-044 wiring](https://github.com/Bwooce/ZebSerialWifi#wiring), with `TXD` as the module input and `RXD` as its output. Check your board's markings and signal directions because variants differ. |
| DS3231 (ZS-042) | `32K`, `SQW`, `SCL`, `SDA`, `VCC`, `GND` | 38 × 22 mm | Choose **Mounting → Upright** for right-angle pins or **Flat** for straight pins. It charges its cell: with a non-rechargeable CR2032, remove the charging resistor. |
| MicroSD card | `GND`, `VCC`, `MISO`, `MOSI`, `SCK`, `CS` | 42 × 24 mm | The Catalex-style board, which runs from 5 V. |
| A4988 | `EN`, `MS1`, `MS2`, `MS3`, `RST`, `SLP`, `STEP`, `DIR`; `VMOT`, `GND`, `2B`, `2A`, `1A`, `1B`, `VDD`, `GND` | 15.2 × 20.3 mm | [KiCad symbol and footprint](https://gitlab.com/kicad/libraries/kicad-footprints), rows 12.7 mm apart. `RST` and `SLP` are usually tied together. |
| DRV8825 | `EN`, `M0`, `M1`, `M2`, `RST`, `SLP`, `STEP`, `DIR`; `VMOT`, `GND`, `B2`, `B1`, `A1`, `A2`, `FLT`, `GND` | 15.2 × 20.3 mm | The same board, with `FLT` where the A4988 has `VDD`: don't feed logic power to it. |
| Relay module | `VCC`, `GND`, `IN` | about 26 × 50 mm | Order varies by maker. The switched load goes to the module's own screw terminals. |
| DFPlayer Mini | `VCC`, `RX`, `TX`, `DAC_R`, `DAC_L`, `SPK1`, `GND`, `SPK2`; `BUSY`, `USB-`, `USB+`, `ADKEY2`, `ADKEY1`, `IO2`, `GND`, `IO1` | 20.7 × 20.7 mm | [DFRobot's drawing](https://wiki.dfrobot.com/dfr0299) has the rows 18.03 mm apart, on holes 17.78 mm apart here, and a 20.32 mm square board. |

### Hi-Link AC-DC power supplies

The 2 W and 5 W families each include 3.3, 5, 9, 12, 15 and 24 V outputs. The 3 W family includes HLK-PM01 (5 V), HLK-PM03 (3.3 V) and HLK-PM12 (12 V). In top view, pins 1–4 are `AC`, `AC`, `-Vo`, `+Vo`. The app approximates all three packages on a 2.54 mm grid. Check the actual pin fit before assembly. Placement does not verify mains isolation, creepage or clearance.

| Family | Case (L × W × H) | Pin positions in mm from the top left | Grid offsets from pin 1 |
| --- | --- | --- | --- |
| [HLK-2M series](https://evelta.com/content/datasheets/098-HLK-2MX.pdf#page=15) | 30 × 16 × 19 mm | One row at y = 8, x = 3, 8, 24.5, 27 | (0, 0), (2, 0), (8, 0), (9, 0) |
| [HLK-PM series](https://hilinkpower.com/Uploads/ProductClass/rj1rtkksoadx5.pdf#page=12) | 34.8 × 20.5 × 15 mm | (2.86, 7.75), (2.86, 12.75), (31.94, 2.75), (31.94, 17.75) | (0, 0), (0, 2), (11, −2), (11, 4) |
| [HLK-5M series](https://agelectronica.lat/pdfs/textos/H/HLK-5M05.PDF#page=15) | 38 × 23 × 18 mm | (2.2, 8.5), (2.2, 14.5), (35.8, 2.5), (35.8, 20.5) | (0, 0), (0, 2), (13, −2), (13, 5) |

### Power modules

This group includes buck, boost and buck-boost converters and a lithium cell charger. The first group have bare pads at their corners rather than a header, and the pads' spacing varies, so their footprints are the nearest holes, reached with stiff wire legs or bent header pins. Set an adjustable module's output with its trimmer before connecting anything to it.

| Catalog part | Pads, in holes | Board | Notes |
| --- | --- | --- | --- |
| LM2596 buck | `IN+`, `IN-`; `OUT+`, `OUT-`, 16 × 7 | 43 × 21 mm | Approximate: its pads aren't on a 2.54 mm grid ([ProtoSupplies](https://protosupplies.com/product/lm2596s-adjustable-dc-dc-step-down-module/)). One measured board has them 40 × 17.8 mm apart, so use wire legs. |
| MP1584 mini buck | `IN-`, `IN+`; `OUT-`, `OUT+` from the top, 7 × 5 | 23 × 17 mm | Approximate. The `+` pads are along the bottom edge with the input at the left ([ProtoSupplies](https://protosupplies.com/product/mp1584-mini-adjustable-dc-dc-step-down-module/)). Boards differ, so go by the names on yours. |
| MT3608 boost | `IN-`, `IN+`; `OUT-`, `OUT+` from the top, 12 × 3 | 37 × 17 mm | Approximate. The `+` pads are along the bottom edge with the input at the left ([Components101](https://components101.com/modules/mt3608-2a-dc-dc-step-up-power-module)). |
| Mini-360 (MP2307) buck | `IN-`, `IN+`; `OUT-`, `OUT+` from the top, 6 × 3 | 17 × 11 mm | Approximate. The `+` pads are along the bottom edge with the input at the left ([Components101](https://components101.com/modules/mini360-dc-dc-buck-converter-module)). Its pads measure about 14.9 × 8.9 mm apart in the seller's photo, so the rows are bent in by about 0.6 mm at each side. |
| XL4015 5 A buck | `IN+`, `IN-`; `OUT+`, `OUT-`, 20 × 8 | 54 × 23 mm | Approximate: its pads measure about 49.9 × 19.4 mm apart on [Components101](https://components101.com/modules/xl4015-dc-dc-converter-module)'s photo. The board with a current limit and more trimmers is another size. |
| XL6009 boost | `IN+`, `IN-`; `OUT+`, `OUT-`, 16 × 7 | 45 × 20 mm | Approximate: its pads measure about 41.3 × 16.9 mm apart on [Components101](https://components101.com/modules/xl6009-dc-dc-step-down-voltage-regulator-module)'s photo. This is the common board, which only steps up. |
| TP4056 charger | `IN+`, `IN-` by the USB socket; `OUT+`, `B+`, `B-`, `OUT-` at the far end | 26 × 17 mm | The 03962A board with cell protection. Approximate: no maker's drawing was found, so use wire legs. The USB-C version is another size. |

The others have a 2.54 mm header or legs, so they go straight into a board. Pins are left to right with the header along the bottom, seen from above.

| Catalog part | Pins | Size | Notes |
| --- | --- | --- | --- |
| MP2315 mini buck | `EN`, `IN+`, `GND`, `VO+` | 11 × 20 mm | [ProtoSupplies](https://protosupplies.com/product/mp2315-mini-adjustable-dc-dc-step-down-module/). On until `EN` is pulled low. |
| Pololu D24V22F5 buck | `PG`, `EN`, `VIN`, `GND`, `VOUT` | 17.8 × 17.8 mm | [Pololu's drawing](https://www.pololu.com/file/0J1031/d24v22fx-step-down-voltage-regulator-dimension-diagram.pdf). Its second `GND` pad, by the left edge, isn't on the header's grid and isn't a pin here. |
| Pololu U3V16F5 boost | `VOUT`, `GND`, `VIN` | 8.1 × 13.1 mm | [Pololu's drawing](https://www.pololu.com/file/0J1921/step-up-voltage-regulator-u3v16fx-dimensions.pdf). |
| Pololu S7V8F5 buck-boost | `VOUT`, `GND`, `VIN`, `SHDN` | 11.4 × 16.5 mm | [Pololu's drawing](https://www.pololu.com/file/0J1442/s7v8x-step-up-step-down-voltage-regulator-dimensions.pdf). On until `SHDN` is pulled low. |
| RECOM R-78E3.3, R-78E5.0, R-78E12 buck | `VIN`, `GND`, `VOUT` | 11.6 × 8.5 × 10.4 mm | [RECOM's drawing](https://recom-power.com/pdf/Innoline/R-78E-0.5.pdf#page=3) and KiCad's `Converter_DCDC_RECOM_R-78E-0.5_THT`. A 7805's pins in the same order. Its body reaches 6.5 mm behind the pins and 2 mm in front. |

### Isolated supplies and industrial interfaces

| Catalog part | Connections | Body | Simulation |
| --- | --- | --- | --- |
| [LTC3780 buck-boost](https://www.jamtronic.com/wp-content/uploads/2022/07/LTC3780.pdf#page=3) | `IN+`, `IN-` left, `OUT+`, `OUT-` right | 81 × 45 mm | From left to right with IN on the left, the trimmers set input cutoff, output current limit and output voltage (1–30 V). The model warns above 7 A or 80 W continuous. |
| [MORNSUN B0505S and B0512S-1WR3](https://www.radiomag.com.de/datasheets/B05_S-1WR3.pdf#page=4) | `IN-`, `IN+`, `OUT-`, `OUT+` left to right with the marked face toward you | 11.6 × 6 mm, SIP-4 | 5 V in, nominal 5 or 12 V out with separate returns. These are unregulated. The model approximates nominal output and omits load regulation, isolation breakdown and leakage. |
| [DFRobot SEN0262](https://wiki.dfrobot.com/sen0262/) receiver | `I+`, `I-` left, `GND`, `VCC`, `SIGNAL` right | 30 × 22 mm | Power from 3.3–5.5 V. A 120 Ω shunt and differential amplifier give 0.48, 1.44 and 2.40 V at 4, 12 and 20 mA. |
| [Eletechsup CTVIB01](https://www.485io.com/analog-io-module-c-1_31/ctvib01-5v-05v-to-420ma020ma-voltage-to-current-analog-io-module-transmitter-vi-linear-converter-for-plc-rs485-sensor-p-171.html) transmitter | `VI+`, `VI-` left, `VCC`, shared `GND`, `OUT` right | 42 × 21 mm | The 0–5 V version. LOW sets the current at 0 V and HIGH sets it at 5 V, initially 4 and 20 mA. Supply 7–30 V. Output current falls when the supply cannot drive the load. |

In Simulate mode, drag a trimmer on the board or use **Power and controls**. Hovering over a knob shows its setting. The following ranges describe the simulation. Physical adjustment ranges vary by board.

- **[LTC3780](https://handsontec.com/dataspecs/module/Power%20Supply/LTC3780%20Module.pdf#page=2)** — The current limit spans 0.1–10 A and starts at 9.1 A to preserve the previous model. When the load demands more, the output voltage falls. The input cutoff starts at 4.5 V. The model restarts about 0.4 V above the chosen cutoff to avoid rapid switching.
- **CTVIB01** — The model interpolates linearly between LOW (0–8 mA) and HIGH (10–20 mA). Set LOW to zero for a 0–20 mA loop. The controls set the calibrated endpoints directly.

Only the SIP-4 parts plug straight into perfboard. The other three footprints reserve space for the module and show **approximate wire landing points**. Follow the markings on your board when connecting its cables or screw terminals. For a test loop, connect transmitter OUT to receiver I+ and I− to the transmitter’s shared GND. Read SIGNAL relative to the receiver’s GND.

## Other additions

| Catalog part | Hole layout | Package reference and assumptions |
| --- | --- | --- |
| LM1117 / LD1117 regulator | Three inline pins, 2.54 mm pitch | TO-220: `GND` (or adjust), `OUT`, `IN`, from the marked front. Not the 7805's order. |
| 78L05 regulator | Three inline pins, 2.54 mm pitch | TO-92: `OUT`, `GND`, `IN`, flat face toward you. |
| Power Transistor | Three inline pins, 2.54 mm pitch | TO-220: `B`, `C`, `E`, from the marked front. TIP120, TIP31, TIP41 and the like. |
| LM35 | Three inline pins, 2.54 mm pitch | TO-92: `VS`, `OUT`, `GND`, flat face toward you. |
| Addressable RGB LED | Four inline pins formed to 2.54 mm | [Worldsemi WS2812D-F5](https://learn.watterott.com/kb/ws281x/WS2812D-F5_LED.pdf): `DOUT` beside the flat, then `VDD` (the longest lead), `GND`, `DIN`. Its leads are 1.27 mm apart. Other makers' 5 mm LEDs may differ. |
| Bridge Rectifier | Rows 7.62 mm apart, pins 5.08 mm along them | [KiCad footprint](https://gitlab.com/kicad/libraries/kicad-footprints) for the DF-series DIP-4: `+` and `−` in one row, `~` and `~` in the other. Check the markings on yours. |
| Screw Terminals, 2-, 3- and 4-pin | One row, 2.54 mm pitch | KF128-style blocks, about 6 mm deep. |
| Micro USB Breakout | `VCC`, `D-`, `D+`, `ID`, `GND` | About 15 mm square, header along the top edge and the socket at the bottom. Boards differ: go by the names on yours. |

## Amplifier parts

The bigger amp chips run hot and need a heatsink on their tab, which isn't drawn. The tab is usually tied to the negative supply, so insulate it if the heatsink touches anything else.

| Catalog part | Hole layout | Package reference and assumptions |
| --- | --- | --- |
| TDA2030A, TDA2050, LM1875 | Five pins, formed: odd pins in a row at 5.08 mm, even pins one row behind | TO-220-5 (Pentawatt), pinout from the [KiCad symbols](https://gitlab.com/kicad/libraries/kicad-symbols): `IN+`, `IN-`, `V-`, `OUT`, `V+`. The real leads are 1.7 mm apart, with the even ones 3.7 mm behind, so all five are bent onto the grid. |
| TDA2003 | Same as above | Same package, for a single supply: `IN+`, `IN-`, `GND`, `OUT`, `V+`. |
| TDA7297 | Fifteen pins, odd ones in a row at 2.54 mm, even ones two rows behind | Multiwatt-15, pinout from the KiCad symbol: `OUT1A`, `OUT1B`, `V+`, `IN1`, `NC`, `MUTE`, `STBY`, `PGND`, `SGND`, `NC`, `NC`, `IN2`, `V+`, `OUT2B`, `OUT2A`. The even leads are bent half a hole sideways. The outputs are bridged, so neither speaker lead goes to ground. The symbol doesn't say which output of a pair is non-inverting, hence A and B: check [ST's datasheet](https://www.st.com/resource/en/datasheet/tda7297.pdf) if the speakers' phase matters. |
| Transistor (TO-126) | Three inline pins formed to 2.54 mm | BD135–BD140 and the like, `E`, `C`, `B` from the marked front, per the KiCad symbols. Their pitch is 2.28 mm, and not the TO-220's pin order. |
| 7809, 7812, 7815 | Three inline pins, 2.54 mm pitch | TO-220: `IN`, `GND`, `OUT`, as the 7805. |
| 7905, 7912, 7915 | Three inline pins, 2.54 mm pitch | TO-220 negative regulators: `GND`, `IN`, `OUT`, per the KiCad symbols. Not the 78xx's order, and their tab is `IN`, not ground. |
| Speakers (28 and 40 mm) | Two pins, three or five holes apart | Representative: small speakers have solder tabs on the frame, whose spacing varies, so they're reached with stiff wire legs or mounted off the board and wired to a terminal. `+` is the marked tab. |
| RCA Jack (black, red, white) | Two pins, two holes apart | [Same Sky RCJ-04](https://www.sameskydevices.com/product/resource/rcj-04.pdf), opening to the right. Its blades are 4.5 mm apart along the barrel, formed to 5.08 mm. The drawing's schematic has the rear blade (2) as `TIP` and the front one (1) as `SLEEVE`. |
| Guitar Jack (6.35 mm mono) | Rows of two, six holes apart, pins five holes apart | [Neutrik NMJ4HCD2](https://www.neutrik.com/en/product/nmj4hcd2), footprint from the [KiCad library](https://gitlab.com/kicad/libraries/kicad-footprints), opening to the left, at the sleeve pins' end. Its rows are 16.23 mm apart, formed to 15.24 mm; the 12.7 mm between pins fits as it is. `TN` and `SN` are the switch contacts. |
| Guitar Jack (6.35 mm stereo) | The same, with `R` and `RN` between | [Neutrik NMJ6HCD2](https://www.neutrik.com/en/product/nmj6hcd2). The ring pins are half a hole off the grid, so bent 1.27 mm onto it. |
| Dual Potentiometer | Two columns of three, 2.54 mm pitch | [Alps RK097](https://tech.alpsalpine.com/prod/e/pdf/potentiometer/rotarypotentiometers/rk097/rk097.pdf) dual, footprint from the KiCad library, shaft to the right. Its 2.5 mm pitch is formed to 2.54 mm. `A1`, `AW`, `A3` are one gang, `B1`, `BW`, `B3` the other, each with its wiper in the middle. |
| PCB Transformer (EI30) | Rows eight holes apart: `1 PRI`, `5 PRI` at the ends of one, `7 SEC`, `9 SEC` four holes apart on the other | [Era EI 30/23 drawing](http://www.eratransformers.com/downloads/030-7585.0.pdf), 27.6 × 32.6 mm. Labels keep the maker's pin numbers. Each pin is within 0.32 mm of a hole. **The primary is mains**: perfboard's holes are too close together for mains clearance unless the holes around those pins and traces are left empty, so keep them well away from everything else, fuse the input and enclose the board. Only build this if you know how to work safely with mains. |
| Stereo Amplifier (PAM8403) | Nine pins along one edge, in three groups: `R-`, `R+`, `L+`, `L-`; `GND`, `VCC`; `IN L`, `IN G`, `IN R` | The module with a volume pot, per the [AZ-Delivery datasheet](https://cdn.shopify.com/s/files/1/1509/1638/files/Mini-PAM8403_datasheet.pdf): 2.5–5.5 V, 3 W × 2 into 4 Ω, no overvoltage or short-circuit protection. Pad spacing is read from its photo against the 2.54 mm pads. The pot's shaft sticks out about 13 mm past the far edge. Outputs are bridged, so neither speaker lead goes to ground. Other PAM8403 boards are laid out differently. |

There's no part for a TPA3116D2 board: it's a roughly 92 × 68 mm board wired to with its own terminals, not one that sits on a perfboard, and no maker's layout was found. A custom part can stand in for one.


## Parts for the case

These are made to go on a case and be wired to the board (Parts off the board, in the user guide). Their pins are where the wires are soldered or plugged on, so how they sit on the grid matters for the drawing, not for drilling.

| Catalog part | Hole layout | Package reference and assumptions |
| --- | --- | --- |
| Footswitch (3PDT) | Three rows of three, two holes apart, numbered row by row; the middle row (`COM`) are the commons | A latching 3PDT stomp switch with solder lugs: a 17 × 19.6 mm body under an M12 bushing. Retailers give its lugs as 4.8 × 5.3 mm apart, close to the 5.08 mm grid. Each column is a pole: the middle row joins the top row in one position and the bottom row in the other. Wiring diagrams don't all number the lugs, or turn the switch, the same way: check yours with a meter. Representative, not a maker's drawing. |
| Rocker Switch (KCD1) | Two pins, three holes apart | KCD1-101 style snap-in on/off rocker, a 21 × 15 mm bezel. Its two solder tabs sit along its length; their spacing varies by maker. The circuit view draws it as a switch. |
| 9V Battery (PP3, with snap) | Two pins five holes apart, at the snap's lead ends: `+`, `−` | IEC 6LR61, 48.5 × 26.5 × 17.5 mm, lying flat with its snap on. Its studs, and so the snap's leads, are 12.7 mm apart; red is `+`. A power source, so the polarity checks know which side is which. |
| Micro Servo (SG90, 9 g) | Three pins in a column, one hole apart: `GND`, `VCC`, `PWM` | The SG90 and its look-alikes: a 22.5 × 12 mm case with ears 32 mm across, about 4.8–6 V. The pins are the ends of its cable's brown, red and orange wires, in its plug's order: wire them to a 1 × 3 pin header on the board, where the plug pushes on. Sizes vary by a millimetre or so between makers. |
| DC Motor (130 size) | Two pins four holes apart, at its solder tabs | The "130" hobby motor (Mabuchi FA-130 size), 3–6 V: a 20.1 mm can with flats 15.1 mm apart, 25.1 mm long, and a 2 mm shaft. Drawn lying on a flat. Its tabs aren't marked + and −: wired the other way round, it turns the other way. Tab spacing varies by maker. The circuit view draws it as a motor. |
| Stepper Motor (28BYJ-48, 5 V) | Five pins in a row, one hole apart: `BLU`, `PNK`, `YEL`, `ORG`, `+5V` | The 28BYJ-48 geared unipolar stepper: a 28 mm can, mounting ears 35 mm apart and a 5 mm double-D shaft 8 mm off its middle, seen from the shaft's side. The pins are the ends of its cable's wires in its plug's order; red (`+5V`) is both coils' common. Its plug fits a 5-pin JST XH header, as on the usual ULN2003 driver board. |
| Banana Jack (4 mm binding post, red and black) | One pin, its solder lug | A 5-way binding post, about 11 mm across its cap, that takes 4 mm banana plugs, bare wire or spade lugs. The red one's pin is labelled `+`, the black one's `−`. Representative. |
| Panel Push Button (red and black, momentary, 7 mm) | Two pins two holes apart, at its solder lugs | A PBS-110 style round push button, normally open, for a 7 mm hole: its cap on the thread, the hex nut that holds it to the case, about 12 mm across, and two solder lugs underneath. Lug spacing varies by maker; either way round. The circuit view draws it as a push button. Representative. |
| Rotary Switch (1P12T, 2P6T, 3P4T, 4P3T, Lorlin-style) | Twelve position tags on the holes nearest a circle 4 holes out, pins 1–12 clockwise from the top, then one common per pole inside, pins 13 on, named `A`–`D` | A Lorlin CK-style single-wafer switch, 30° a position, with a 27.5 mm body and a 6 mm D shaft, from above. Each pole takes the next run of tags (2P6T: `A1`–`A6` are tags 1–6, `B1`–`B6` tags 7–12) and its common sits inside, by them. A stop washer sets how many positions it turns to. Real switches put their tags and commons where they put them: check yours with a meter. Representative, not a maker's drawing. |
| Membrane Keypad (4 × 4 and 3 × 4) | One row, 2.54 mm pitch: `R1`–`R4`, then `C1`–`C4` (or `C1`–`C3`) | A membrane matrix keypad, about 70 × 77 × 1 mm, face up, its 85 mm ribbon tail drawn short; the pins are its 2.54 mm socket, which pushes onto a row of header pins on the board. A key joins its row to its column. This row-then-column order is the usual one (as on [Adafruit's 3 × 4](https://www.adafruit.com/product/419)), but some keypads mix rows and columns: check yours with a meter. It needs about 40 holes of room on its side of the board. |
| USB-C Power Breakout (5 V, 2-pin) | Two pins 5.08 mm apart | **Approximate.** The model assumes an 11 × 13 mm board with the socket facing up, VBUS on the left and GND on the right. Check the board dimensions, spacing, polarity and whether CC1 and CC2 each have a 5.1 kΩ pull-down. |

## Through-hole connectors, switches and sensors

The following layouts use the component-side view at zero rotation. Pin spacing is measured between hole centres. Check lead length and terminal order against your particular part before forming leads.

| Part | Grid placement | Package and orientation |
| --- | --- | --- |
| Right-angle male and female headers | Single row of 2, 3, 4, 5, 6, 8 or 10 adjacent holes | The mating end faces the bottom of the board. Leave room for the plug beyond the header. |
| Test point | One hole | A single-post loop with a red insulating collar. |
| Reed switch | 25.4 mm span | Normally open, 14 mm glass body. The footprint leaves space between the seals and the bends. |
| A3144 Hall switch | Three adjacent holes | With the marked face toward you, the leads run VCC, GND, OUT from left to right. [Allegro A3144](https://www.allegromicro.com/~/media/Files/Datasheets/A3141-2-3-4-Datasheet.ashx) |
| Phototransistor | Two adjacent holes | Generic 5 mm NPN package with emitter on the left and collector on the right. |
| Lever microswitch | 5.08 mm pitch | Representative formed SPDT terminals in COM, NC, NO order. |
| Songle SRD-05VDC-SL-C | 22 × 18 mm adapter under the relay | The bare relay has an off-grid drilling pattern. This model assumes a custom passive adapter. Relative to COM, A1 and A2 are at (1, 3) and (1, −3), NO and NC at (7, 3) and (7, −3) in grid steps. Positive rows run down the board. [Songle drilling and wiring diagram](https://www.circuitbasics.com/wp-content/uploads/2015/11/SRD-05VDC-SL-C-Datasheet.pdf) |
| TL431 | Three adjacent holes | With the flat side toward you, the terminals run REF, A, K from left to right. Pin 1 is K on the right. [TI LP package, page 4](https://www.ti.com/lit/ds/symlink/tl431.pdf) |
| Horizontal trimmer | Three adjacent holes, CCW, wiper and CW from left to right | [Bourns 3386T, page 2](https://www.bourns.com/docs/Product-Datasheets/3386.pdf#page=2). The pin row is 0.76 mm from the top edge of the 9.53 mm square body in this view. Older layouts used the opposite side of the row. Check clearance when reopening them. |
| Toroidal inductor, flat | 10.16 mm span | **Approximate.** Allow a 16 mm diameter and check the wound diameter and lead exits. |
| Toroidal inductor, upright | 5.08 mm span | **Approximate.** The model uses a 16 × 6.2 mm footprint. Check winding thickness and lead exits. |
| Air-core inductor | 12.7 mm span | **Approximate.** The model allows 13.7 × 6 mm including the formed leads. Measure the actual coil and bends. |
| Bicolor LED | Two or three adjacent holes | Two-pin red/green antiparallel pair with the red anode on the left, or three pins with red on the left, common in the middle and green on the right. Choose common anode or common cathode to match the LED. |
| JST-PH | Two adjacent holes | The mating contacts stay 2 mm apart. The model assumes tails spread to 2.54 mm. Check the battery cable polarity separately. [JST PH series](https://www.jst-mfg.com/product/index.php?lang=en&series=199) |
