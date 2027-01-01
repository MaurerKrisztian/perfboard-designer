// Where a part's datasheet is: a PDF from whoever makes the part, or for an unbranded module from
// whoever sells and documents it, opened where they keep it rather than copied here (they're
// copyrighted, change, and most makers' sites refuse to be shown in a frame). Generic parts have separate
// examples or footprint drawings (datasheet-references.ts).
//
// `npm run check-datasheets` says which links have gone, and which ids aren't a part's.

export interface Datasheet {
  url: string;
  // Who wrote it: "Texas Instruments".
  from: string;
  // The page with its pins, where that isn't the first: the link opens there (datasheetAddress()).
  // Makers revise their datasheets at the same address, so it may come to be a page out.
  page?: number;
  // What it's about, where that isn't the part itself: the chip on a module, "MPU-6050".
  about?: string;
  // Its pins on a page or two, for a board whose maker has no longer datasheet.
  pinout?: true;
  // A representative model for a generic part. Never use its ratings as the user's own.
  example?: string;
  // A supplier's dimensional drawing for an example package.
  drawing?: true;
}

// A maker's datasheets, all kept the same way: ti("lm358", 3) is the LM358's, its pins on page 3.
const maker = (from: string, address: (file: string) => string) => (file: string, page?: number): Datasheet => ({url: address(file), from, ...(page && {page})});

export const ti = maker("Texas Instruments", file => `https://www.ti.com/lit/ds/symlink/${file}.pdf`);
export const st = maker("STMicroelectronics", file => `https://www.st.com/resource/en/datasheet/${file}.pdf`);
export const analog = maker("Analog Devices", file => `https://www.analog.com/media/en/technical-documentation/data-sheets/${file}.pdf`);
export const microchip = maker("Microchip", file => `https://ww1.microchip.com/downloads/en/DeviceDoc/${file}.pdf`);
export const vishay = maker("Vishay", file => `https://www.vishay.com/docs/${file}.pdf`);
export const nexperia = maker("Nexperia", file => `https://assets.nexperia.com/documents/data-sheet/${file}.pdf`);
export const espressif = maker("Espressif", file => `https://www.espressif.com/sites/default/files/documentation/${file}_datasheet_en.pdf`);
export const sameSky = maker("Same Sky", file => `https://www.sameskydevices.com/product/resource/${file}.pdf`);
export const kingbright = maker("Kingbright", file => `https://www.kingbrightusa.com/images/catalog/SPEC/${file}.pdf`);
export const onsemi = maker("onsemi", file => `https://www.onsemi.com/pdf/datasheet/${file}-d.pdf`);
export const infineon = maker("Infineon", file => `https://www.infineon.com/assets/row/public/documents/24/49/infineon-${file}-datasheet-en.pdf`);
export const bosch = maker("Bosch Sensortec", file => `https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/${file}.pdf`);

const ESP8266: Datasheet = {...espressif("0a-esp8266ex", 9), about: "ESP8266EX"};
const ESP32_WROOM: Datasheet = {...espressif("esp32-wroom-32", 8), about: "ESP32-WROOM-32"};
const SSD1306: Datasheet = {url: "https://cdn-shop.adafruit.com/datasheets/SSD1306.pdf", from: "Solomon Systech", page: 13, about: "SSD1306"};
const adafruit = maker("Adafruit", file => `https://cdn-learn.adafruit.com/downloads/pdf/${file}.pdf`);
const JST_XH: Datasheet = {url: "https://www.jst-mfg.com/product/pdf/eng/eXH.pdf", from: "JST"};
const MORNSUN_B05: Datasheet = {url: "https://www.radiomag.com.de/datasheets/B05_S-1WR3.pdf", from: "MORNSUN", page: 4};
const RECOM_R78E: Datasheet = {url: "https://recom-power.com/pdf/Innoline/R-78E-0.5.pdf", from: "RECOM", page: 3};
// Match the drawings used in docs/component-footprints.md. Other PM revisions have different pin spacing.
const HLK_2M: Datasheet = {url: "https://evelta.com/content/datasheets/098-HLK-2MX.pdf", from: "Hi-Link", page: 15};
const HLK_PM: Datasheet = {url: "https://hilinkpower.com/Uploads/ProductClass/rj1rtkksoadx5.pdf", from: "Hi-Link", page: 12};
const HLK_5M: Datasheet = {url: "https://agelectronica.lat/pdfs/textos/H/HLK-5M05.PDF", from: "Hi-Link", page: 15};
const RCA_JACK = sameSky("rcj-04", 2);
const LORLIN_CK: Datasheet = {url: "https://www.farnell.com/datasheets/4633463.pdf", from: "Lorlin", page: 2};
const MTS_TOGGLE: Datasheet = {url: "https://www.rcscomponents.kiev.ua/datasheets/MTSSeries.pdf", from: "Massuse", page: 2};

// By the part's id in the catalog.
const DATASHEETS = new Map<string, Datasheet>(Object.entries({
  // Chips
  "ne555": ti("ne555", 3),
  "ne556": ti("ne556", 2),
  "lm358": ti("lm358", 3),
  "lm324": ti("lm324", 3),
  "lm386": ti("lm386", 3),
  "lm393": ti("lm393", 3),
  "lm339": ti("lm339", 4),
  "lm741": ti("lm741", 3),
  "tl072": ti("tl072", 5),
  "tl074": ti("tl074", 8),
  "ne5532": ti("ne5532", 2),
  "mcp6002": microchip("MCP6001-1R-1U-2-4-1-MHz-Low-Power-Op-Amp-DS20001733L"),
  "pc817": {url: "https://global.sharp/products/device/lineup/data/pdf/datasheet/PC817XxNSZ1B_e.pdf", from: "Sharp", page: 2},
  "4n35": vishay("81181/4n35"),
  "6n137": vishay("84732/6n137"),
  "uln2003a": ti("uln2003a", 3),
  "uln2803a": st("uln2803a", 4),
  "l293d": ti("l293d", 3),
  "max7219": analog("max7219-max7221"),
  "74hc00": ti("sn74hc00", 3),
  "74hc02": ti("sn74hc02", 3),
  "74hc04": ti("sn74hc04", 3),
  "74hc08": ti("sn74hc08", 3),
  "74hc14": ti("sn74hc14", 3),
  "74hc32": ti("sn74hc32", 3),
  "74hc74": ti("sn74hc74", 3),
  "74hc86": ti("sn74hc86", 3),
  // Nexperia's, whose pin names the catalog's chip has (TI names them otherwise).
  "74hc138": nexperia("74HC_HCT138", 3),
  "74hc165": nexperia("74HC_HCT165", 3),
  "74hc595": ti("sn74hc595", 3),
  "cd4013": ti("cd4013b", 3),
  "cd4017": ti("cd4017b"),
  "cd4051": ti("cd4051b", 3),
  "cd4060": ti("cd4060b", 4),
  "cd4093": ti("cd4093b"),
  "cd4511": ti("cd4511b"),
  "mcp23017": microchip("20001952c"),
  "pcf8574": ti("pcf8574", 3),
  "mcp3008": microchip("21295d"),
  "24lc256": microchip("21203m"),
  "ds1307": analog("ds1307"),
  "max232": ti("max232", 3),
  "max485": analog("MAX1487-MAX491", 7),
  "atmega328p": microchip("ATmega48A-PA-88A-PA-168A-PA-328-P-DS-DS40002061B", 12),
  "attiny85": microchip("atmel-2586-avr-8-bit-microcontroller-attiny25-attiny45-attiny85_datasheet", 2),
  "attiny84": microchip("doc8006", 2),
  "attiny2313": microchip("Atmel-2543-AVR-ATtiny2313_Datasheet", 2),

  // Dev boards
  "arduino-nano": {url: "https://docs.arduino.cc/resources/datasheets/A000005-datasheet.pdf", from: "Arduino", page: 9},
  "arduino-nano-33": {url: "https://docs.arduino.cc/resources/datasheets/ABX00027-datasheet.pdf", from: "Arduino", page: 10},
  "arduino-micro": {url: "https://docs.arduino.cc/resources/pinouts/A000053-full-pinout.pdf", from: "Arduino", pinout: true},
  "arduino-pro-micro": {url: "https://cdn.sparkfun.com/datasheets/Dev/Arduino/Boards/ProMicro16MHzv1.pdf", from: "SparkFun", pinout: true},
  "arduino-pro-mini": {url: "https://cdn.sparkfun.com/datasheets/Dev/Arduino/Boards/ProMini16MHzv1.pdf", from: "SparkFun", pinout: true},
  "feather-rp2040": adafruit("adafruit-feather-rp2040-pico", 14),
  "feather-esp32-s3": adafruit("adafruit-esp32-s3-feather", 13),
  "feather-esp32-v2": adafruit("adafruit-esp32-feather-v2", 10),
  "feather-huzzah32": adafruit("adafruit-huzzah32-esp32-feather", 9),
  "feather-m0-express": adafruit("adafruit-feather-m0-express-designed-for-circuit-python-circuitpython", 13),
  "feather-m4-express": adafruit("adafruit-feather-m4-express-atsamd51", 18),
  "feather-nrf52840": adafruit("introducing-the-adafruit-nrf52840-feather", 23),
  "feather-32u4-basic": adafruit("adafruit-feather-32u4-basic-proto", 6),
  "stm32-blue-pill": {...st("stm32f103c8", 26), about: "STM32F103C8"},
  "stm32-black-pill": {...st("stm32f411ce", 35), about: "STM32F411CE"},
  "teensy-40": {url: "https://www.pjrc.com/teensy/card10a_rev2_web.pdf", from: "PJRC", pinout: true},
  "nodemcu-amica": ESP8266,
  "nodemcu-lolin-v3": ESP8266,
  "wemos-d1-mini": ESP8266,
  "esp32-s3-devkitc": {...espressif("esp32-s3-wroom-1_wroom-1u", 10), about: "ESP32-S3-WROOM-1"},
  "esp32-c3-devkitm": {...espressif("esp32-c3-mini-1", 10), about: "ESP32-C3-MINI-1"},
  "esp32-devkit-v1-30": ESP32_WROOM,
  "esp32-devkit-v1-30-narrow": ESP32_WROOM,
  "esp32-devkitc-38": ESP32_WROOM,
  "raspberry-pi-pico": {url: "https://datasheets.raspberrypi.com/pico/pico-datasheet.pdf", from: "Raspberry Pi", page: 5},

  // Regulators, amplifiers and other power parts
  "regulator-7805": ti("lm340", 3),
  "regulator-7809": st("l78", 3),
  "regulator-7812": ti("lm340", 3),
  "regulator-7815": ti("lm340", 3),
  "regulator-7905": ti("lm79"),
  "regulator-7912": ti("lm79"),
  "regulator-7915": ti("lm79"),
  "regulator-lm317": ti("lm317", 5),
  "regulator-ld1117": ti("lm1117", 3),
  "regulator-78l05": ti("ua78l", 3),
  "horizontal-trimmer": {url: "https://www.bourns.com/docs/Product-Datasheets/3386.pdf", from: "Bourns", page: 2},
  "tl431": ti("tl431", 4),
  "bridge-rectifier": vishay("88571/dfm"),
  "tda2003": st("tda2003a", 6),
  "tda2030a": st("tda2030a", 2),
  "tda2050": st("tda2050", 2),
  "tda7297": st("tda7297", 2),
  "lm1875": ti("lm1875"),

  // Modules: mostly the datasheet of the chip on them
  "oled-ssd1306-i2c": SSD1306,
  "oled-ssd1306-spi": SSD1306,
  "lcd-1602": {url: "https://cdn.sparkfun.com/assets/9/5/f/7/b/HD44780.pdf", from: "Hitachi", page: 8, about: "HD44780U"},
  "hc-sr04": {url: "https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf", from: "ElecFreaks"},
  "mpu6050-gy521": {url: "https://cdn.sparkfun.com/datasheets/Components/General%20IC/PS-MPU-6000A.pdf", from: "InvenSense", page: 21, about: "MPU-6050"},
  "bme280-i2c": {...bosch("bst-bme280-ds002", 38), about: "BME280"},
  "bmp280-6pin": {...bosch("bst-bmp280-ds001", 34), about: "BMP280"},
  "ads1115-module": {...ti("ads1115", 3), about: "ADS1115"},
  "esp-01": ESP8266,
  "nrf24l01": {url: "https://cdn.sparkfun.com/assets/3/d/8/5/1/nRF24L01P_Product_Specification_1_0.pdf", from: "Nordic Semiconductor", page: 11, about: "nRF24L01+"},
  "rc522-module": {url: "https://www.nxp.com/docs/en/data-sheet/MFRC522.pdf", from: "NXP", page: 6, about: "MFRC522"},
  "pn532-v3": {url: "https://www.elechouse.com/elechouse/images/product/PN532_module_V3/PN532_%20Manual_V3.pdf", from: "Elechouse", page: 3},
  "max485-module": {...analog("MAX1487-MAX491", 7), about: "MAX485"},
  "max3232-module": {...ti("max3232", 3), about: "MAX3232"},
  "gps-neo6m": {url: "https://content.u-blox.com/sites/default/files/products/documents/NEO-6_DataSheet_%28GPS.G6-HW-09005%29.pdf", from: "u-blox", page: 12, about: "NEO-6M"},
  "w5500-lite": {url: "https://docs.wiznet.io/img/products/w5500/W5500_ds_v110e.pdf", from: "WIZnet", page: 7, about: "W5500"},
  "ds3231-module": {...analog("ds3231", 9), about: "DS3231"},
  "hlk-2m03": HLK_2M,
  "hlk-2m05": HLK_2M,
  "hlk-2m09": HLK_2M,
  "hlk-2m12": HLK_2M,
  "hlk-2m15": HLK_2M,
  "hlk-2m24": HLK_2M,
  "hlk-pm01": HLK_PM,
  "hlk-pm03": HLK_PM,
  "hlk-pm12": HLK_PM,
  "hlk-5m03": HLK_5M,
  "hlk-5m05": HLK_5M,
  "hlk-5m09": HLK_5M,
  "hlk-5m12": HLK_5M,
  "hlk-5m15": HLK_5M,
  "hlk-5m24": HLK_5M,
  "lm2596-module": {...ti("lm2596", 4), about: "LM2596"},
  "mp1584-module": {url: "https://docs.rs-online.com/b924/A700000013716646.pdf", from: "Monolithic Power Systems", page: 4, about: "MP1584"},
  "mt3608-module": {url: "https://www.olimex.com/Products/Breadboarding/BB-PWR-3608/resources/MT3608.pdf", from: "Aerosemi", page: 2, about: "MT3608"},
  "mini360-module": {url: "https://cdn-shop.adafruit.com/datasheets/MP2307_r1.9.pdf", from: "Monolithic Power Systems", page: 5, about: "MP2307"},
  "mp2315-module": {url: "https://www.monolithicpower.cn/cn/documentview/productdocument/index/version/2/document_type/Datasheet/lang/EN/sku/MP2315", from: "Monolithic Power Systems", page: 8, about: "MP2315"},
  "xl4015-module": {url: "https://www.xlsemi.com/datasheet/XL4015-EN.pdf", from: "XLSEMI", page: 2, about: "XL4015"},
  "ltc3780-module": {url: "https://www.jamtronic.com/wp-content/uploads/2022/07/LTC3780.pdf", from: "Delta", page: 3},
  "sen0262-module": {url: "https://raw.githubusercontent.com/DFRobot/Wiki/master/SEN0262/res/%5BSEN0262%5D(V1.0)%20Schematic.pdf", from: "DFRobot", about: "SEN0262 schematic"},
  "b0505s-1wr3": MORNSUN_B05,
  "b0512s-1wr3": MORNSUN_B05,
  "xl6009-module": {url: "https://components101.com/sites/default/files/component_datasheet/XL6009-Datasheet_0.pdf", from: "XLSEMI", page: 2, about: "XL6009"},
  "r-78e3v3": RECOM_R78E,
  "r-78e5v0": RECOM_R78E,
  "r-78e12": RECOM_R78E,
  "pololu-s7v8f5": {...ti("tps63060", 4), about: "TPS63060"},
  "tp4056-module": {url: "https://dlnmh9ip6v2uc.cloudfront.net/datasheets/Prototyping/TP4056.pdf", from: "NanJing Top Power", about: "TP4056"},
  "a4988": {url: "https://www.allegromicro.com/-/media/files/datasheets/a4988-datasheet.pdf", from: "Allegro", page: 18, about: "A4988"},
  "drv8825": {...ti("drv8825", 3), about: "DRV8825"},
  "dfplayer-mini": {url: "https://image.dfrobot.com/image/data/DFR0299/DFPlayer%20Mini%20Manul.pdf", from: "DFRobot", page: 2},
  "pam8403-module": {url: "https://cdn.shopify.com/s/files/1/1509/1638/files/Mini-PAM8403_datasheet.pdf", from: "AZ-Delivery", page: 4},
  "hc-05": {url: "https://www.hc01.com/downloads/HC-05%20english%20datasheet.pdf", from: "Guangzhou HC", page: 6, about: "HC-05 radio"},
  "sim800l-evb": {url: "https://www.electrokit.com/upload/product/41018/41018214/SIM800L-SIMCom.pdf", from: "SIMCom", page: 15, about: "SIM800L"},
  "microsd-module": {url: "https://www.rotorama.com/assets/docs/5de974100ab559ba2d14033dab40d0a1/50233-1/manual-en-ctecka-microsd.pdf", from: "Rotorama", page: 4},
  "microsd-mini": {url: "https://www.joy-it.net/files/files/Produkte/COM-MSD/COM-MSD_Manual_2022-07-05.pdf", from: "Joy-IT", page: 2},
  "relay-module": {url: "https://www.handsontec.com/dataspecs/relay/1Ch-relay.pdf", from: "Handson Technology", page: 3},

  // Sensors
  "ds18b20": analog("ds18b20"),
  "lm35": ti("lm35", 3),
  "ir-receiver": vishay("82491/tsop382", 2),
  "dht22": {url: "https://cdn-shop.adafruit.com/datasheets/Digital+humidity+and+temperature+sensor+AM2302.pdf", from: "Aosong", page: 2},
  "dht11": {url: "https://akizukidenshi.com/goodsaffix/DHT11_20180119.pdf", from: "Aosong", page: 3},
  "a3144": {url: "https://www.allegromicro.com/~/media/Files/Datasheets/A3141-2-3-4-Datasheet.ashx", from: "Allegro", page: 2},
  "electret-mic": sameSky("cma-4544pf-w"),
  "ldr": {url: "https://www.advancedphotonix.com/wp-content/uploads/2015/07/DS-PDV-P8103.pdf", from: "Advanced Photonix"},
  "thermistor": vishay("29049/ntcle100"),
  "pir-hc-sr501": {url: "https://handsontec.com/dataspecs/sensor/PIR%20SR501%20Motion%20Sensor.pdf", from: "Handson Technology", page: 3},

  // Displays and lights
  "seven-segment-cc": kingbright("SC56-11EWA"),
  "seven-segment-ca": kingbright("SA56-11EWA"),
  "led-bargraph-10": kingbright("DC10EWA"),
  "seven-segment-4-cc": {url: "https://www.xlitx.com/datasheet/5641AS.pdf", from: "XLITX", page: 2},
  "seven-segment-4-ca": {url: "https://www.xlitx.com/datasheet/5641BS.pdf", from: "XLITX", page: 2},
  "rgb-led-cathode": {url: "https://cdn.sparkfun.com/assets/0/0/d/6/e/YSL-R596CR3G4B5C-C10.pdf", from: "China Young Sun", page: 2},
  "rgb-led-anode": {url: "https://cdn.sparkfun.com/datasheets/Components/LED/YSL-R596AR3G4B5C-C10.pdf", from: "China Young Sun", page: 2},
  "ws2812d-f5": {url: "https://learn.watterott.com/kb/ws281x/WS2812D-F5_LED.pdf", from: "Worldsemi", page: 2},

  // Switches, controls and outputs
  "push-button": {url: "https://www.farnell.com/datasheets/2872546.pdf", from: "C&K", page: 3},
  "slide-switch": {url: "https://www.ckswitches.com/media/1422/js.pdf", from: "C&K", page: 5},
  "tactile-6x6": {url: "https://omronfs.omron.com/en_US/ecb/products/pdf/en-b3f.pdf", from: "Omron", page: 4},
  "rotary-encoder": {url: "https://www.bourns.com/docs/Product-Datasheets/PEC11R.pdf", from: "Bourns", page: 2},
  "trimmer": {url: "https://www.bourns.com/docs/Product-Datasheets/3296.pdf", from: "Bourns"},
  "potentiometer-dual": {url: "https://static.chipdip.ru/lib/941/DOC017941049.pdf", from: "Alps Alpine", page: 3},
  "toggle-spdt": MTS_TOGGLE,
  "toggle-dpdt": {...MTS_TOGGLE, page: 3},
  "rotary-switch-1p12t": LORLIN_CK,
  "rotary-switch-2p6t": LORLIN_CK,
  "rotary-switch-3p4t": LORLIN_CK,
  "rotary-switch-4p3t": LORLIN_CK,
  "keypad-4x4": {url: "https://www.ece.nus.edu.sg/ee3032/html/Common/4x4MembraneKeypad.pdf", from: "Parallax", page: 2},
  "buzzer": sameSky("cem-1206s", 2),
  "relay-dpdt": {url: "https://omronfs.omron.com/en_US/ecb/products/pdf/en-g5v_2.pdf", from: "Omron", page: 4},
  "songle-srd-05vdc-sl-c": {url: "https://www.circuitbasics.com/wp-content/uploads/2015/11/SRD-05VDC-SL-C-Datasheet.pdf", from: "Songle"},

  // Motors
  "servo-sg90": {url: "https://akizukidenshi.com/goodsaffix/SG90_a.pdf", from: "Tower Pro", page: 2},
  "stepper-28byj48": {url: "https://components101.com/sites/default/files/component_datasheet/28byj48-step-motor-datasheet.pdf", from: "Kiatronics"},
  "dc-motor-130": {url: "https://www.pololu.com/file/0J11/fa_130ra.pdf", from: "Mabuchi"},

  // Connectors, holders and the rest
  "audio-jack-3-5mm": sameSky("sj1-352xn", 2),
  "phone-jack-mono": {url: "https://www.neutrik.com/media/15472/download/st-nmj4hcd2.PDF", from: "Neutrik", pinout: true},
  "phone-jack-stereo": {url: "https://www.neutrik.com/media/8582/download/st-nmj6hcd2.PDF", from: "Neutrik", pinout: true},
  "rca-jack-black": RCA_JACK,
  "rca-jack-red": RCA_JACK,
  "rca-jack-white": RCA_JACK,
  "dc-barrel-jack": {url: "https://cdn.sparkfun.com/datasheets/Prototyping/18742.pdf", from: "4UCON"},
  "jst-xh-2": JST_XH,
  "jst-xh-3": JST_XH,
  "jst-xh-4": JST_XH,
  "jst-xh-5": JST_XH,
  "jst-ph-2": {url: "https://www.jst-mfg.com/product/pdf/eng/ePH.pdf", from: "JST"},
  "battery-2xaa": {url: "https://www.keyelco.com/userAssets/file/M65p28.pdf", from: "Keystone"},
  "battery-18650": {url: "https://www.keyelco.com/userAssets/file/K75p29.pdf", from: "Keystone"},
  "coin-cell-holder": {url: "https://www.batteryholders.com/uploads/parts/BS-7/datasheets/BS-7.pdf", from: "MPD"},
  "fuse-holder": {url: "https://assets.alliedelec.com/v1550318393/Datasheets/7dfee0eae2dee9b73b67fa290811ce30.pdf", from: "Schurter", page: 2},
  "film-capacitor": {url: "https://www.wima.de/wp-content/uploads/media/e_WIMA_MKS_2.pdf", from: "WIMA"},
  "ceramic-resonator": {url: "https://www.farnell.com/datasheets/3797173.pdf", from: "Murata"},
  "transformer-ei30": {url: "https://www.eratransformers.com/downloads/030-7585.0.pdf", from: "Era"},
}));

export function getDatasheet(definitionId: string): Datasheet | undefined {
  return DATASHEETS.get(definitionId);
}

// Every one, with the id it's for: for the link check.
export const datasheetEntries = (): [string, Datasheet][] => [...DATASHEETS];
