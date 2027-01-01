// What each fixed-pin part and dual-row board really measures, in mm, for tests/footprints.test.mjs: read
// from KiCad's footprints (kicad.json) or off the drawing named, never from the catalog. A part with a new
// or changed footprint gets its numbers here from its own source.
//
// Every entry's pins are in the catalog's pin order, seen from above. `formed`: how far a lead is bent to
// reach its hole at most, where the package isn't on a 2.54 mm grid.

const TO92 = "Package_TO_SOT_THT.pretty/TO-92_Inline_Wide";
const numbered = (count, from = 1) => Array.from({length: count}, (_, i) => String(from + i));

// id, KiCad footprint, quarter turns clockwise from KiCad's way round to the catalog's, and what differs:
// `pads` (the pad of each catalog pin, "1:1" the second pad numbered 1; by default 1, 2, 3…), `formed`,
// `loose` (how far an edge of the body may be off, over the usual 1 mm, and `why`), `open` (an edge KiCad
// draws further out, and why).
export const KICAD = [
  ...["transistor", "ds18b20", "lm35", "regulator-78l05"].map(id => ({id, footprint: TO92, turns: 0})),
  {id: "tl431", footprint: TO92, turns: 0, pads: ["3", "2", "1"]},
  ...["mosfet", "power-transistor", "regulator-7805", "regulator-7809", "regulator-7812", "regulator-7815", "regulator-7905", "regulator-7912",
    "regulator-7915", "regulator-lm317", "regulator-ld1117"].map(id => ({id, footprint: "Package_TO_SOT_THT.pretty/TO-220-3_Vertical", turns: 0})),
  ...["tda2030a", "tda2050", "lm1875", "tda2003"].map(id => ({
    id, footprint: "Package_TO_SOT_THT.pretty/TO-220-5_P3.4x3.7mm_StaggerOdd_Lead3.8mm_Vertical", turns: 0, formed: 1.8,
  })),
  {id: "tda7297", footprint: "Package_TO_SOT_THT.pretty/TO-220-15_P2.54x5.08mm_StaggerOdd_Lead4.58mm_Vertical", turns: 0, formed: 1.3},
  {id: "transistor-to126", footprint: "Package_TO_SOT_THT.pretty/TO-126-3_Vertical", turns: 0, formed: 0.6},
  {id: "potentiometer", footprint: "Potentiometer_THT.pretty/Potentiometer_Alps_RK163_Single_Horizontal", turns: 3,
    open: ["bottom", "KiCad's outline takes in the shaft, which is cut to suit"]},
  {id: "potentiometer-dual", footprint: "Potentiometer_THT.pretty/Potentiometer_Alps_RK097_Dual_Horizontal", turns: 2},
  {id: "trimmer", footprint: "Potentiometer_THT.pretty/Potentiometer_Bourns_3296W_Vertical", turns: 2},
  {id: "header-pins", footprint: "Connector_PinHeader_2.54mm.pretty/PinHeader_1x01_P2.54mm_Vertical", turns: 0},
  {id: "female-header", footprint: "Connector_PinSocket_2.54mm.pretty/PinSocket_1x01_P2.54mm_Vertical", turns: 0},
  ...[2, 3].map(n => ({id: `screw-terminal-${n}`, footprint: `TerminalBlock.pretty/TerminalBlock_MaiXu_MX126-5.0-0${n}P_1x0${n}_P5.00mm`, turns: 0})),
  ...[2, 3, 4].map(n => ({id: `screw-terminal-254-${n}`, footprint: `TerminalBlock_Phoenix.pretty/TerminalBlock_Phoenix_MPT-0,5-${n}-2.54_1x0${n}_P2.54mm_Horizontal`, turns: 0})),
  {id: "push-button", footprint: "Button_Switch_THT.pretty/SW_Tactile_Straight_KSA0Axx1LFTR", turns: 0, pads: ["1", "1:1", "2:1", "2"]},
  {id: "tactile-6x6", footprint: "Button_Switch_THT.pretty/SW_TH_Tactile_Omron_B3F-100x", turns: 0, pads: ["1", "1:1", "2:1", "2"], formed: 1.3},
  ...[[2, "7.26"], [4, "12.34"], [8, "22.5"]].map(([n, length]) => ({
    id: `dip-switch-${n}`, footprint: `Button_Switch_THT.pretty/SW_DIP_SPSTx0${n}_Slide_9.78x${length}mm_W7.62mm_P2.54mm`, turns: 3,
  })),
  {id: "relay-dpdt", footprint: "Relay_THT.pretty/Relay_DPDT_Omron_G5V-2", turns: 3, pads: ["1", "4", "6", "8", "9", "11", "13", "16"]},
  ...["rgb-led-cathode", "rgb-led-anode", "ws2812d-f5"].map(id => ({
    id, footprint: "LED_THT.pretty/LED_D5.0mm-4_RGB_Wide_Pins", turns: 0, formed: 1.3, loose: 1.9, why: "the outline takes in the spread leads",
  })),
  ...["ir-led", "phototransistor", "bicolor-led-2"].map(id => ({id, footprint: "LED_THT.pretty/LED_D5.0mm", turns: 0})),
  ...["bicolor-led-cc", "bicolor-led-ca"].map(id => ({id, footprint: "LED_THT.pretty/LED_D5.0mm-3", turns: 0})),
  {id: "crystal-hc49", footprint: "Crystal.pretty/Crystal_HC49-4H_Vertical", turns: 0},
  {id: "ceramic-resonator", footprint: "Crystal.pretty/Resonator_Murata_CSTLSxxxG-3Pin_W8.0mm_H3.0mm", turns: 0},
  {id: "film-capacitor", footprint: "Capacitor_THT.pretty/C_Rect_L7.2mm_W2.5mm_P5.00mm", turns: 0},
  {id: "supercapacitor", footprint: "Capacitor_THT.pretty/CP_Radial_D12.5mm_P5.00mm", turns: 0},
  {id: "tantalum-capacitor", footprint: "Capacitor_THT.pretty/CP_Radial_Tantal_D5.0mm_P2.50mm", turns: 0},
  ...["seven-segment-cc", "seven-segment-ca"].map(id => ({id, footprint: "Display_7Segment.pretty/7SegmentLED_LTS6760_LTS6780", turns: 3})),
  ...["seven-segment-4-cc", "seven-segment-4-ca"].map(id => ({id, footprint: "Display_7Segment.pretty/CA56-12EWA", turns: 3})),
  {id: "fuse-holder", footprint: "Fuse.pretty/Fuseholder_Cylinder-5x20mm_Schurter_0031_8201_Horizontal_Open", turns: 0, formed: 0.4},
  {id: "led-bargraph-10", footprint: "Display.pretty/HDSP-4830", turns: 3},
  {id: "lcd-1602", footprint: "Display.pretty/WC1602A", turns: 0},
  {id: "ir-receiver", footprint: "OptoDevice.pretty/Vishay_MINICAST-3Pin", turns: 0, loose: 1.05, why: "drawn 1.0 mm deeper at the back, on the safe side"},
  {id: "dht22", footprint: "Sensor.pretty/ASAIR_AM2302_P2.54mm_Vertical", turns: 0},
  {id: "dht11", footprint: "Sensor.pretty/Aosong_DHT11_5.5x12.0_P2.54mm", turns: 3},
  {id: "audio-jack-3-5mm", footprint: "Connector_Audio.pretty/Jack_3.5mm_CUI_SJ1-3523N_Horizontal", turns: 3, pads: ["S", "T", "R"]},
  {id: "phone-jack-mono", footprint: "Connector_Audio.pretty/Jack_6.35mm_Neutrik_NMJ4HCD2_Horizontal", turns: 2, pads: ["T", "S", "TN", "SN"], formed: 1},
  {id: "phone-jack-stereo", footprint: "Connector_Audio.pretty/Jack_6.35mm_Neutrik_NMJ6HCD2_Horizontal", turns: 2, pads: ["T", "R", "S", "TN", "RN", "SN"], formed: 1.7},
  ...[2, 3, 4, 5].map(n => ({id: `jst-xh-${n}`, footprint: `Connector_JST.pretty/JST_XH_B${n}B-XH-A_1x0${n}_P2.50mm_Vertical`, turns: 0})),
  {id: "jst-ph-2", footprint: "Connector_JST.pretty/JST_PH_B2B-PH-K_1x02_P2.00mm_Vertical", turns: 0, formed: 0.6},
  {id: "battery-2xaa", footprint: "Battery.pretty/BatteryHolder_Keystone_2462_2xAA", turns: 2, formed: 0.3},
  {id: "bridge-rectifier", footprint: "Diode_THT.pretty/Diode_Bridge_DIP-4_W7.62mm_P5.08mm", turns: 0},
  {id: "esp-01", footprint: "RF_Module.pretty/ESP-01", turns: 0},
  {id: "nrf24l01", footprint: "RF_Module.pretty/nRF24L01_Breakout", turns: 0},
  ...["a4988", "drv8825"].map(id => ({id, footprint: "Module.pretty/Pololu_Breakout-16_15.2x20.3mm", turns: 2, pads: [...numbered(8, 9), ...numbered(8)]})),
  ...["rp2040", "esp32-s3", "esp32-v2", "huzzah32", "m0-express", "m4-express", "nrf52840", "32u4-basic"]
    .map(id => ({id: `feather-${id}`, footprint: "Module.pretty/Adafruit_Feather", turns: 0})),
  {id: "sip-network", footprint: "Resistor_THT.pretty/R_Array_SIP8", turns: 0},
  // KiCad's right-angle header is drawn plugging in the other way, so it counts the row from the other end.
  // Its outline starts at the plastic, ours at the pins.
  ...[2, 3, 4, 5, 6, 8, 10].flatMap(n => [
    {id: `angled-male-${n}`, footprint: `Connector_PinHeader_2.54mm.pretty/PinHeader_1x${String(n).padStart(2, "0")}_P2.54mm_Horizontal`, turns: 1, pads: numbered(n).reverse()},
    {id: `angled-female-${n}`, footprint: `Connector_PinSocket_2.54mm.pretty/PinSocket_1x${String(n).padStart(2, "0")}_P2.54mm_Horizontal`, turns: 3},
  ]),
  // Off the grid, so named approximate: their pins have to be bent to reach their holes.
  ...["05", "03", "09", "12", "15", "24"].flatMap(volts => [
    {id: `hlk-2m${volts}`, footprint: "Converter_ACDC.pretty/Converter_ACDC_Hi-Link_HLK-2Mxx", turns: 0, formed: 1.2, approximate: true},
    {id: `hlk-5m${volts}`, footprint: "Converter_ACDC.pretty/Converter_ACDC_Hi-Link_HLK-5Mxx", turns: 0, formed: 1.2, approximate: true},
  ]),
  ...["r-78e3v3", "r-78e5v0", "r-78e12"].map(id => ({id, footprint: "Converter_DCDC.pretty/Converter_DCDC_RECOM_R-78E-0.5_THT", turns: 0})),
  ...["01", "03", "12"].map(id => ({id: `hlk-pm${id}`, footprint: "Converter_ACDC.pretty/Converter_ACDC_Hi-Link_HLK-PMxx", turns: 0, formed: 1.2, approximate: true})),
];

const row = (count, pitch = 2.54) => Array.from({length: count}, (_, i) => [i * pitch, 0]);
const column = (count, x = 0, from = 0) => Array.from({length: count}, (_, i) => [x, from + i * 2.54]);
// A body of this size round the middle of its pins.
const centred = (pins, width, depth) => {
  const middle = axis => (Math.min(...pins.map(pin => pin[axis])) + Math.max(...pins.map(pin => pin[axis]))) / 2;
  return [middle(0) - width / 2, middle(1) - depth / 2, middle(0) + width / 2, middle(1) + depth / 2];
};
const PROTO = "https://protosupplies.com/product/";

// Parts KiCad has no footprint for, from the maker's drawing: pins and body [left, top, right, bottom]
// measured from pin 1.
export const DRAWINGS = [
  {id: "slide-switch", source: "https://www.ckswitches.com/media/1422/js.pdf", pins: row(3, 2.5), body: centred(row(3, 2.5), 8.5, 3.5)},
  {id: "buzzer", source: "https://www.sameskydevices.com/product/resource/cem-1206s.pdf", pins: row(2, 6.5), body: [-2.75, -6, 9.25, 6], formed: 1.5},
  {id: "electret-mic", source: "https://www.sameskydevices.com/product/resource/cma-4544pf-w.pdf", pins: row(2), body: [-3.58, -6.85, 6.12, 2.85]},
  {id: "latching-switch", source: "https://cdn.shopify.com/s/files/1/0695/1347/8453/files/482793.pdf",
    pins: [...row(3, 2.5), ...row(3, 2.5).map(([x]) => [x, -6])], body: [-1.5, -7, 6.5, 1], formed: 1},
  {id: "rotary-encoder", source: "https://www.bourns.com/docs/Product-Datasheets/PEC11R.pdf",
    pins: [...row(3, 2.5), [0, -14.5], [5, -14.5]], body: centred([[0, 0], [5, -14.5]], 12.5, 13.4), formed: 0.8},
  {id: "dc-barrel-jack", source: "https://cdn.sparkfun.com/datasheets/Prototyping/18742.pdf", pins: [[0, 0], [5.8, 0], [3, -4.8]], body: [-0.9, -4.5, 13.6, 4.5], formed: 0.8},
  {id: "coin-cell-holder", source: "https://www.batteryholders.com/uploads/parts/BS-7/datasheets/BS-7.pdf", pins: row(2, 20), body: [-0.69, -11.175, 23.71, 11.175], formed: 0.4},
  {id: "battery-18650", source: "https://www.keyelco.com/userAssets/file/K75p29.pdf", pins: row(2, 71.6), body: [-2.75, -10.35, 74.35, 10.35], formed: 0.5},
  ...["black", "red", "white"].map(colour => ({
    id: `rca-jack-${colour}`, source: "https://www.sameskydevices.com/product/resource/rcj-04.pdf", pins: row(2, 4.5), body: [-1.5, -5, 17.9, 5], formed: 0.6,
  })),
  {id: "horizontal-trimmer", source: "https://www.bourns.com/docs/Product-Datasheets/3386.pdf#page=2", pins: row(3), body: [-2.225, -0.76, 7.305, 8.77]},
  {id: "transformer-ei30", source: "http://www.eratransformers.com/downloads/030-7585.0.pdf", pins: [[0, 0], [0, -20], [20, -15], [20, -5]], size: [27.6, 32.6], formed: 0.5},
  {id: "dfplayer-mini", source: "https://wiki.dfrobot.com/dfr0299", pins: [...column(8), ...column(8, 18.03).reverse()], order: "any", body: [-1.145, -1.27, 19.175, 19.05], formed: 0.3},
  {id: "arduino-pro-mini", source: "https://cdn.sparkfun.com/datasheets/Dev/Arduino/Boards/ProMini16MHzv1.pdf", pins: [...column(12), ...column(12, 15.24)], order: "any", size: [18, 33]},
  // Elechouse V3 manual, pp. 2–3. Header positions from https://github.com/suf-KiCAD/suf_module.pretty/blob/9299b5be48/PN532.kicad_mod
  {id: "pn532-v3", source: "https://www.elechouse.com/elechouse/images/product/PN532_module_V3/PN532_%20Manual_V3.pdf",
    labels: ["GND", "VCC", "SDA", "SCL", "SCK", "MISO", "MOSI", "SS", "VCC", "GND", "IRQ", "RSTO"],
    pins: [...column(4), ...row(8).map(([x]) => [x + 10.16, -10.16])], body: [-6.745, -16.39, 35.955, 24.01], formed: 0.01},
  // The two headers follow the DIP pin order. Board size from https://www.altronics.com.au/product/z6364-ttl-to-rs485-breakout-module
  {id: "max485-module", source: "https://github.com/bisteris/KiCAD/blob/4335fdefc7/RS485_module.kicad_mod",
    labels: ["RO", "RE", "DE", "DI", "GND", "A", "B", "VCC"],
    pins: [...column(4), ...column(4, 40.64).reverse()], size: [44, 14]},
  // Pololu's drawings: the header's holes from the board's edges.
  ...["b0505s-1wr3", "b0512s-1wr3"].map(id => ({id, source: "https://www.radiomag.com.de/datasheets/B05_S-1WR3.pdf#page=4", pins: row(4), body: [-1.99, -5.1, 9.61, 0.9]})),
  {id: "pololu-d24v22f5", source: "https://www.pololu.com/file/0J1031/d24v22fx-step-down-voltage-regulator-dimension-diagram.pdf", pins: row(5), body: [-1.27, -16.53, 16.53, 1.27]},
  {id: "pololu-u3v16f5", source: "https://www.pololu.com/file/0J1921/step-up-voltage-regulator-u3v16fx-dimensions.pdf", pins: row(3), body: [-1.52, -11.83, 6.58, 1.27]},
  {id: "pololu-s7v8f5", source: "https://www.pololu.com/file/0J1442/s7v8x-step-up-step-down-voltage-regulator-dimensions.pdf", pins: row(4), body: [-1.91, -15.23, 9.49, 1.27]},
];

// Breakout modules: a 2.54 mm header (or pads) on a board measured by a seller, `size` [across, along] as
// the catalog has it. Copies vary by a millimetre or two, so the board may be `loose` by that. The OLED has
// no `labels`: makers put GND and VCC either way round.
export const MODULES = [
  {id: "oled-ssd1306-i2c", source: PROTO + "oled-0-96-128x64-i2c-blue-display/", size: [28, 28]},
  {id: "hc-sr04", source: PROTO + "hc-sr04-ultrasonic-range-finder-module/", labels: ["VCC", "TRIG", "ECHO", "GND"], size: [45]},
  {id: "mpu6050-gy521", source: PROTO + "mpu-6050-gy-521-3-axis-accel-gryo-sensor-module/", labels: ["VCC", "GND", "SCL", "SDA", "XDA", "XCL", "AD0", "INT"], size: [21, 16]},
  {id: "bme280-i2c", source: PROTO + "bme280-i2c-pressure-humidity-temperature-sensor-module/", labels: ["VIN", "GND", "SCL", "SDA"], size: [10.5, 13]},
  {id: "bmp280-6pin", source: PROTO + "gy-bme280-pressure-humidity-temperature-sensor-module/", labels: ["VCC", "GND", "SCL", "SDA", "CSB", "SDO"], size: [15.5, 11.5]},
  {id: "pir-hc-sr501", source: PROTO + "hc-sr501-pir-motion-sensing-module/", labels: ["VCC", "OUT", "GND"], size: [33, 25], header: "top"},
  {id: "ads1115-module", source: PROTO + "ads1115-4-channel-16-bit-adc-module/", labels: ["VDD", "GND", "SCL", "SDA", "ADDR", "ALRT", "A0", "A1", "A2", "A3"], size: [27, 17]},
  {id: "hc-05", source: PROTO + "hc-05-zs-040-bluetooth-module/", labels: ["EN", "VCC", "GND", "TXD", "RXD", "STATE"], size: [16, 37], header: "top"},
  {id: "gps-neo6m", source: "https://components101.com/modules/neo-6mv2-gps-module", labels: ["VCC", "RX", "TX", "GND"], size: [25, 35], header: "top"},
  {id: "ds3231-module", source: PROTO + "ds3231-rtc-with-eeprom-module/", labels: ["32K", "SQW", "SCL", "SDA", "VCC", "GND"], size: [22, 38]},
  {id: "microsd-module", source: PROTO + "microsd-card-module-with-level-shifter/", labels: ["GND", "VCC", "MISO", "MOSI", "SCK", "CS"], size: [24, 41]},
  {id: "microsd-mini", source: PROTO + "microsd-card-module/", size: [18, 20]},
  {id: "micro-usb-breakout", source: PROTO + "usb-micro-b-to-2-54mm-header-breakout/", labels: ["VCC", "D-", "D+", "ID", "GND"], size: [16, 13], header: "top", loose: 2.3},
  {id: "w5500-lite", source: PROTO + "ethernet-module-w5500/", size: [23, 28], across: 20.32},
  // An HW-044, its names off the board in the photo there. Its size takes in the 6 mm its DB9 socket is out past the PCB's 29.
  {id: "max3232-module", source: "https://github.com/Bwooce/ZebSerialWifi/blob/534138fcfb/docs/images/max3232_pins.jpg", labels: ["GND", "TXD", "RXD", "VCC"], size: [32, 35], header: "bottom"},
  {id: "rc522-module", source: "https://github.com/miguelbalboa/rfid/tree/8894b3aed3/doc/fritzing", labels: ["SDA", "SCK", "MOSI", "MISO", "IRQ", "GND", "RST", "3.3V"], size: [40, 60], header: "bottom"},
  {id: "pam8403-module", source: PROTO + "pam8403-mini-stereo-audio-amp/", labels: ["R-", "R+", "L+", "L-", "GND", "VCC", "IN L", "IN G", "IN R"], size: [20, 29]},
  {id: "mp2315-module", source: PROTO + "mp2315-mini-adjustable-dc-dc-step-down-module/", labels: ["EN", "IN+", "GND", "VO+"], size: [11, 20], loose: 0.5},
  // Bare pads off the 2.54 mm grid, so only the board is held to its source, and which
  // edge IN+ and OUT+ are along with IN at the left (`plus`): the other way round is the supply in backwards.
  {id: "lm2596-module", source: PROTO + "lm2596s-adjustable-dc-dc-step-down-module/", labels: ["IN+", "IN-", "OUT+", "OUT-"], size: [43, 21], plus: "top", approximate: true},
  {id: "mp1584-module", source: PROTO + "mp1584-mini-adjustable-dc-dc-step-down-module/", labels: ["IN+", "IN-", "OUT+", "OUT-"], size: [23, 17], plus: "bottom", approximate: true},
  {id: "mt3608-module", source: "https://components101.com/modules/mt3608-2a-dc-dc-step-up-power-module", labels: ["IN+", "IN-", "OUT+", "OUT-"], size: [37, 17], plus: "bottom", approximate: true},
  {id: "mini360-module", source: "https://components101.com/modules/mini360-dc-dc-buck-converter-module", labels: ["IN+", "IN-", "OUT+", "OUT-"], size: [17, 11], plus: "bottom", approximate: true},
  {id: "xl4015-module", source: "https://components101.com/modules/xl4015-dc-dc-converter-module", labels: ["IN+", "IN-", "OUT+", "OUT-"], size: [54, 23], plus: "top", approximate: true},
  {id: "ltc3780-module", source: "https://www.jamtronic.com/wp-content/uploads/2022/07/LTC3780.pdf#page=3", labels: ["IN+", "IN-", "OUT+", "OUT-"], size: [81, 45], plus: "top", approximate: true},
  {id: "sen0262-module", source: "https://wiki.dfrobot.com/sen0262/", labels: ["I+", "I-", "GND", "VCC", "SIGNAL"], size: [30, 22], approximate: true},
  // Supplier wiring photo: https://ae01.alicdn.com/kf/S6146b483cbcb460dabdd027f02e77d09Q.jpg
  {id: "ctvib01-module", source: "https://www.485io.com/analog-io-module-c-1_31/ctvib01-5v-05v-to-420ma020ma-voltage-to-current-analog-io-module-transmitter-vi-linear-converter-for-plc-rs485-sensor-p-171.html", labels: ["VCC", "GND", "VI+", "VI-", "OUT"], size: [42, 21], approximate: true},
  {id: "xl6009-module", source: "https://components101.com/modules/xl6009-dc-dc-step-down-voltage-regulator-module", labels: ["IN+", "IN-", "OUT+", "OUT-"], size: [45, 20], plus: "top", approximate: true},
];

// Nothing measured to hold these to: made to a common pattern rather than one maker's drawing, or drawn as
// their pins' ends of a cable or their leads bent to suit. docs/component-footprints.md says what each assumes.
export const REPRESENTATIVE = {
  "generic, no one maker's part": [
    "jumper-cap", "ldr", "thermistor", "photodiode", "drum-inductor", "pptc", "ptc-thermistor", "tvs-diode", "ferrite-bead", "cement-resistor-5w", "cement-resistor-10w",
    "a3144", "limit-switch", "reed-switch", "test-loop", "toggle-spdt", "toggle-dpdt", "speaker-28", "speaker-40",
  ],
  "goes on the case, its pins where the wires are soldered or plugged on": [
    "footswitch-3pdt", "rocker-switch", "panel-button-red", "panel-button-black", "rotary-switch-1p12t", "rotary-switch-2p6t", "rotary-switch-3p4t", "rotary-switch-4p3t",
    "keypad-4x4", "keypad-3x4", "battery-9v", "binding-post-red", "binding-post-black", "servo-sg90", "dc-motor-130", "stepper-28byj48",
  ],
  "a module copied by many makers, in more than one size": ["oled-ssd1306-spi", "sim800l-evb", "relay-module"],
  "approximate, and says so in its name": [
    "tactile-2pin-6mm", "usb-c-power-breakout", "toroidal-inductor", "toroidal-inductor-upright", "air-core-inductor", "songle-srd-05vdc-sl-c", "tp4056-module",
  ],
};

// Dual-row boards: header centres across in mm, pins a side, and the name at each corner (pin 1, the last
// on the left, the first on the right from the bottom, the last pin).
export const BOARDS = [
  {id: "arduino-nano", across: 15.24, side: 15, corners: ["D13", "VIN", "TX1", "D12"], footprint: "Module.pretty/Arduino_Nano", turns: 2, source: "KiCad, turned half round: its pin 1 is TX1"},
  {id: "arduino-nano-33", across: 15.24, side: 15, corners: ["D13", "VIN", "TX1", "D12"], source: "https://docs.arduino.cc/resources/datasheets/ABX00027-datasheet.pdf"},
  {id: "arduino-micro", across: 15.24, side: 17, corners: ["D13", "SCK", "MOSI", "D12"], source: "https://docs.arduino.cc/resources/pinouts/A000053-full-pinout.pdf"},
  {id: "arduino-pro-micro", across: 15.24, side: 12, corners: ["TX", "D9", "D10", "RAW"], source: "https://github.com/sparkfun/Pro_Micro"},
  {id: "stm32-blue-pill", across: 15.24, side: 20, corners: ["B12", "3V3", "VBAT", "GND"], source: "https://stm32-base.org/boards/STM32F103C8T6-Blue-Pill"},
  {id: "stm32-black-pill", across: 15.24, side: 20, corners: ["B12", "3V3", "VBAT", "5V"], source: "https://github.com/WeActStudio/WeActStudio.MiniSTM32F4x1"},
  {id: "teensy-40", across: 15.24, side: 14, corners: ["GND", "D12", "D13", "VIN"], source: "https://www.pjrc.com/teensy/pinout.html"},
  {id: "seeed-xiao", across: 15.24, side: 7, corners: ["D0/A0", "D6/TX", "D7/RX", "5V"], source: "https://github.com/Seeed-Studio/OPL_Kicad_Library"},
  {id: "nodemcu-amica", across: 22.86, side: 15, corners: ["A0", "VIN", "3V3", "D0"], source: "https://github.com/nodemcu/nodemcu-devkit-v1.0"},
  {id: "nodemcu-lolin-v3", across: 27.94, side: 15, corners: ["A0", "VIN", "3V3", "D0"], source: "https://forum.fritzing.org/t/nodemcu-v3-parts-library/3422"},
  {id: "esp32-s3-devkitc", across: 22.86, side: 22, corners: ["3V3", "GND", "GND", "GND"], source: "https://github.com/espressif/kicad-libraries"},
  {id: "esp32-c3-devkitm", across: 22.86, side: 15, corners: ["GND", "GND", "GND", "GND"], footprint: "RF_Module.pretty/ESP32-C3-DevKitM-1", turns: 0, source: "KiCad"},
  {id: "esp32-devkitc-38", across: 25.4, side: 19, corners: ["3V3", "5V", "CLK", "GND"], source: "https://github.com/espressif/kicad-libraries"},
  {id: "esp32-devkit-v1-30", across: 25.4, side: 15, corners: ["EN", "VIN", "3V3", "D23"], source: "https://github.com/syauqibilfaqih/ESP32-DevKit-V1-DOIT"},
  {id: "esp32-devkit-v1-30-narrow", across: 22.86, side: 15, corners: ["EN", "VIN", "3V3", "D23"], source: "kept for boards from before the 25.4 mm one (tests/esp32-boards.test.mjs)"},
  {id: "raspberry-pi-pico", across: 17.78, side: 20, corners: ["GP0", "GP15", "GP16", "VBUS"], footprint: "Module.pretty/RaspberryPi_Pico_Common_THT", turns: 0, source: "KiCad"},
  {id: "wemos-d1-mini", across: 22.86, side: 8, corners: ["RST", "3V3", "5V", "TX"], footprint: "RF_Module.pretty/WEMOS_D1_mini_light", turns: 0, source: "KiCad"},
];

// Which way each opening, socket or shaft faces out of the board, from above in the catalog's way round:
// off the same drawings, and for modules their makers' photos.
export const FRONTS = {
  "potentiometer": "down", "potentiometer-dual": "right", "ir-receiver": "down", "dc-barrel-jack": "right", "audio-jack-3-5mm": "right",
  // At the sleeve pins' end, the far one from the tip pins.
  "phone-jack-mono": "left", "phone-jack-stereo": "left",
  ...Object.fromEntries(["black", "red", "white"].map(colour => [`rca-jack-${colour}`, "right"])),
  ...Object.fromEntries(["2", "3", "254-2", "254-3", "254-4"].map(n => [`screw-terminal-${n}`, "down"])),
  ...Object.fromEntries([2, 3, 4, 5, 6, 8, 10].flatMap(n => [[`angled-male-${n}`, "down"], [`angled-female-${n}`, "down"]])),
  ...Object.fromEntries(KICAD.filter(({id}) => id.startsWith("feather-")).map(({id}) => [id, "up"])),
  // Upright, its transducers away from the pins' bend.
  "hc-sr04": "down",
  "micro-usb-breakout": "down", "w5500-lite": "up", "microsd-module": "up", "microsd-mini": "up", "dfplayer-mini": "up", "pam8403-module": "right",
  // Its screw terminal opens toward its bus pins, and the DB9 is at the far end from its header.
  "max485-module": "right", "max3232-module": "up",
};
