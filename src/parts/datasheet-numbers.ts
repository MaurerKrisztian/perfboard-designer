import {Datasheet, getDatasheet, infineon, microchip, onsemi, st, ti, vishay} from "./datasheet-links";

// Datasheets by part number: a plain "Transistor (TO-92)" has none of its own, but one whose value is
// "2N3904" does, and so does a chip of the user's own, or from an imported schematic, called "LM358N".
// Every number listed is in the datasheet it's listed with: check that before adding one.

interface NumberedSheet {
  // As printed on the part, less what makers add for the package and the packing: "BC547" is a
  // BC547B's and a BC547CTA's too.
  numbers: string[];
  // Or the catalog part whose datasheet it is.
  sheet: Datasheet | string;
  // What follows the number when it's a different part, with a datasheet of its own: an LM317L (100 mA,
  // other pins) isn't an LM317.
  not?: RegExp;
  // All that may follow it, where most of what does makes a different part: an IRF540N isn't an IRF540.
  only?: RegExp;
}

// "1N4001" to "1N4007".
const series = (prefix: string, first: number, last: number): string[] =>
  Array.from({length: last - first + 1}, (_, i) => `${prefix}${first + i}`);
const each = (prefix: string, endings: string): string[] => endings.split(" ").map(ending => prefix + ending);

// A letter after the number makes these another die: an IRF3205Z. An S or L is the same one in a
// surface-mount package, which has pins of its own.
const hexfet = (number: string): NumberedSheet => ({numbers: [number], sheet: infineon(number.toLowerCase()), not: /^[SLVZ]/});
const vishayMosfet = (number: string, file: string): NumberedSheet => ({numbers: [number], sheet: vishay(file), only: /^(PBF|-|$)/});

const liteOn8x7 = (page: number): Datasheet => ({
  url: "https://www.electronicoscaldas.com/datasheet/LTV-817-LTV-827-LTV-847_Lite-On.pdf", from: "Lite-On", page,
});

const NUMBERED: NumberedSheet[] = [
  // Small transistors (TO-92). The 2N2222A and 2N2907A are the metal cans: in plastic they're sold as the
  // PN2222A (E, B, C) and P2N2222A (C, B, E), which is how they come to be wired the wrong way round.
  {numbers: ["2N3904"], sheet: onsemi("2n3904")},
  {numbers: ["2N3906"], sheet: onsemi("2n3906")},
  {numbers: ["2N2222"], sheet: st("2n2222a")},
  {numbers: ["PN2222"], sheet: {url: "https://cdn-shop.adafruit.com/datasheets/PN2222A.pdf", from: "Fairchild"}},
  {numbers: ["P2N2222"], sheet: onsemi("p2n2222a")},
  {numbers: ["2N2907"], sheet: st("2n2907a")},
  {numbers: ["PN2907"], sheet: onsemi("pzt2907a", 2)},
  {numbers: series("BC", 546, 550), sheet: onsemi("bc550")},
  {numbers: series("BC", 556, 558), sheet: onsemi("bc556b")},
  {numbers: ["BC337", "BC338"], sheet: {url: "https://diotec.com/request/datasheet/bc337.pdf", from: "Diotec"}},
  {numbers: ["BC327"], sheet: onsemi("bc327")},
  {numbers: ["BC517"], sheet: onsemi("bc517-d74z")},
  {numbers: ["S8050"], sheet: {url: "https://vakits.com/sites/default/files/S8050%20Transistor.pdf", from: "Unisonic"}},
  {numbers: ["S8550"], sheet: {url: "https://vakits.com/sites/default/files/S8550%20Transistor.pdf", from: "Unisonic"}},
  {numbers: ["SS8050"], sheet: onsemi("ss8050")},
  {numbers: ["SS8550"], sheet: onsemi("ss8550")},
  {numbers: ["SS9014"], sheet: onsemi("ss9014", 2)},
  {numbers: ["2N4401"], sheet: onsemi("2n4401")},
  {numbers: ["2N4403"], sheet: onsemi("2n4403", 2)},
  {numbers: ["2N5551"], sheet: {url: "https://diotec.com/request/datasheet/2n5551.pdf", from: "Diotec"}},
  {numbers: ["2N5401"], sheet: onsemi("2n5401", 2)},
  {numbers: ["2N5088", "2N5089"], sheet: onsemi("2n5088", 2)},
  {numbers: ["MPSA13", "MPSA14"], sheet: onsemi("mpsa13")},
  {numbers: ["MPSA18"], sheet: onsemi("mpsa18", 2)},
  {numbers: ["MPSA42", "MPSA43"], sheet: onsemi("mpsa42", 2)},
  {numbers: ["2N7000"], sheet: onsemi("nds7002a")},
  {numbers: ["BS170"], sheet: onsemi("mmbf170")},
  {numbers: ["J111", "J112", "J113"], sheet: onsemi("mmbfj113")},
  {numbers: ["J201"], sheet: {url: "https://my.centralsemi.com/datasheets/J201.PDF", from: "Central Semiconductor", page: 2}},
  {numbers: ["2N5457", "2N5458"], sheet: onsemi("2n5457", 2)},
  {numbers: ["MPF102"], sheet: onsemi("mpf102")},

  // Power MOSFETs (TO-220)
  ...["IRLZ44N", "IRLZ34N", "IRLZ24N", "IRL540N", "IRL530N", "IRL520N", "IRL3803", "IRLB8721", "IRLB3034",
    "IRF540N", "IRF530N", "IRF520N", "IRF640N", "IRFZ44N", "IRFZ34N", "IRFZ24N", "IRF3205", "IRF1404",
    "IRF9540N", "IRF9530N", "IRF9Z34N", "IRF4905", "IRF5305"].map(hexfet),
  vishayMosfet("IRF510", "91015/irf510"),
  vishayMosfet("IRF520", "91017/irf520"),
  vishayMosfet("IRF530", "91019/irf530"),
  vishayMosfet("IRF540", "91021/irf540"),
  vishayMosfet("IRF640", "91036/irf640"),
  vishayMosfet("IRF740", "91054/91054"),
  vishayMosfet("IRF840", "91070/91070"),
  vishayMosfet("IRF9530", "91076/irf9530"),
  vishayMosfet("IRF9540", "91078/91078"),
  vishayMosfet("IRFZ44", "91291/irfz44"),
  vishayMosfet("IRLZ44", "91328/irlz44"),
  vishayMosfet("IRL540", "91300/irl540"),
  {numbers: ["FQP30N06L"], sheet: onsemi("fqp30n06l", 2)},
  {numbers: ["FQP27P06"], sheet: onsemi("fqp27p06")},
  {numbers: ["NDP6020P"], sheet: onsemi("ndp6020p")},
  {numbers: ["RFP30N06LE"], sheet: {url: "https://www.sparkfun.com/datasheets/Components/General/RFP30N06LE.pdf", from: "Fairchild"}},

  // Power transistors (TO-220, then TO-126)
  {numbers: each("TIP12", "0 1 2 5 6 7"), sheet: onsemi("tip120")},
  {numbers: ["TIP31", "TIP32"], sheet: onsemi("tip31a")},
  {numbers: ["TIP41", "TIP42"], sheet: onsemi("tip41a")},
  {numbers: ["MJE3055T", "MJE2955T"], sheet: onsemi("mje2955t")},
  {numbers: ["BD135", "BD137", "BD139"], sheet: onsemi("bd135")},
  {numbers: ["BD136", "BD138", "BD140"], sheet: onsemi("bd136")},
  {numbers: ["MJE340"], sheet: onsemi("mje340")},
  {numbers: ["MJE350"], sheet: onsemi("mje350", 2)},

  // Diodes. A W is the surface-mount one.
  {numbers: ["1N4148"], sheet: vishay("81857/1n4148")},
  {numbers: ["1N914", "1N4448"], sheet: onsemi("1n914"), not: /^W/},
  {numbers: ["1N4148W"], sheet: {url: "https://www.diodes.com/assets/Datasheets/ds30086.pdf", from: "Diodes Incorporated"}, not: /^[ST]/},
  {numbers: series("1N", 4001, 4007), sheet: vishay("88503/1n4001"), not: /^W/},
  {numbers: series("1N", 5400, 5408), sheet: vishay("88516/1n5400")},
  {numbers: series("UF", 4001, 4007), sheet: vishay("88755/uf4001")},
  {numbers: series("1N", 5817, 5819), sheet: vishay("88525/1n5817"), not: /^H?W/},
  {numbers: ["1N5819HW"], sheet: {url: "https://www.diodes.com/assets/Datasheets/1N5819HW.pdf", from: "Diodes Incorporated"}, not: /^1/},
  {numbers: series("1N", 5820, 5822), sheet: vishay("88526/1n5820")},
  {numbers: each("SB5", "20 30 40 50 60"), sheet: vishay("88721/sb520")},
  {numbers: ["BAT41"], sheet: st("bat41")},
  {numbers: ["BAT42", "BAT43"], sheet: vishay("85660/bat42"), not: /^W/},
  {numbers: ["BAT46"], sheet: st("bat46"), not: /^W/},
  {numbers: ["BAT48"], sheet: st("bat48")},
  {numbers: ["BAT85S"], sheet: vishay("85513/bat85s")},
  {numbers: series("1N", 4728, 4761), sheet: vishay("85816/1n4728a")},
  {numbers: series("1N", 5221, 5267), sheet: vishay("85588/1n5221")},
  {numbers: series("1N", 5333, 5375), sheet: onsemi("1n5333b")},
  {numbers: ["BZX55"], sheet: vishay("85604/bzx55")},
  {numbers: ["BZX85"], sheet: vishay("85607/bzx85")},
  {numbers: each("BZX79C", "2V4 2V7 3V3 3V6 3V9 4V3 4V7 5V1 5V6 6V2 6V8 7V5 8V2 9V1 10 11 12 13 15 16 18"), sheet: onsemi("bzx79c2v4")},
  {numbers: ["BZT52C"], sheet: {url: "https://www.diodes.com/assets/Datasheets/ds18004.pdf", from: "Diodes Incorporated"}, not: /S$/},
  {numbers: ["P6KE"], sheet: vishay("88369/p6ke")},
  {numbers: ["P4KE"], sheet: vishay("88365/p4ke")},
  {numbers: ["1.5KE"], sheet: vishay("88301/15ke")},

  // Light, seen and unseen
  {numbers: ["TSAL6100"], sheet: vishay("81009/tsal6100", 4)},
  {numbers: ["TSAL6200"], sheet: vishay("81010/tsal6200", 4)},
  {numbers: ["TSAL6400"], sheet: vishay("81011/tsal6400", 4)},
  {numbers: ["BPW34"], sheet: vishay("81521/bpw34", 4), not: /^F/},
  {numbers: ["BPW96"], sheet: vishay("81532/bpw96", 4)},
  {numbers: [...each("TSOP382", "30 33 36 38 40 56"), ...each("TSOP384", "30 33 36 38 40 56")], sheet: "ir-receiver"},
  {numbers: ["TSOP22", "TSOP24", "TSOP44", "TSOP48"].flatMap(family => each(family, "30 33 36 38 40 56")), sheet: vishay("82459/tsop48", 2)},

  // Regulators and references, whichever maker's
  {numbers: ["LM340", "LM7805", "LM7812", "LM7815"], sheet: "regulator-7805"},
  {numbers: each("L78", "05 06 08 09 12 15 18 24"), sheet: "regulator-7809"},
  {numbers: ["LM7905", "LM7912", "LM7915"], sheet: "regulator-7905"},
  {numbers: each("L79", "05 08 12 15"), sheet: st("l79", 3)},
  {numbers: ["UA78L"], sheet: "regulator-78l05"},
  {numbers: ["LM78L"], sheet: ti("lm78l", 3)},
  {numbers: each("L78L", "05 08 09 12 15"), sheet: st("l78l", 3)},
  {numbers: ["LM317"], sheet: "regulator-lm317", not: /^(M|HV)/},
  {numbers: ["LM317L"], sheet: ti("lm317l", 3)},
  {numbers: ["LM337"], sheet: ti("lm337", 3), not: /^(L|HV)/},
  {numbers: ["LM1117"], sheet: "regulator-ld1117"},
  {numbers: ["LD1117"], sheet: st("ld1117", 6)},
  {numbers: ["AMS1117"], sheet: {url: "http://www.advanced-monolithic.com/pdf/ds1117.pdf", from: "Advanced Monolithic Systems"}},
  {numbers: ["LM2940"], sheet: ti("lm2940-n", 3)},
  {numbers: ["LM2596"], sheet: ti("lm2596", 4)},
  {numbers: ["MP2307"], sheet: "mini360-module"},
  {numbers: ["MP2315"], sheet: "mp2315-module"},
  {numbers: ["XL4015"], sheet: "xl4015-module"},
  {numbers: ["B0505S-1WR3", "B0512S-1WR3"], sheet: "b0505s-1wr3"},
  {numbers: ["SEN0262"], sheet: "sen0262-module"},
  {numbers: ["XL6009"], sheet: "xl6009-module"},
  {numbers: ["TPS63060"], sheet: "pololu-s7v8f5"},
  {numbers: ["R-78E3.3", "R-78E5.0", "R-78E12"], sheet: "r-78e5v0"},
  {numbers: ["MC34063"], sheet: ti("mc34063a", 3)},
  {numbers: ["TL431", "TL432"], sheet: "tl431", not: /^LI/},

  // Timers, amplifiers and comparators
  {numbers: ["NE555", "SE555", "NA555", "SA555"], sheet: "ne555"},
  {numbers: ["LM555"], sheet: ti("lm555", 3)},
  {numbers: ["TLC555"], sheet: ti("tlc555", 3)},
  {numbers: ["LMC555"], sheet: ti("lmc555", 3)},
  {numbers: ["NE556", "SE556", "NA556", "SA556"], sheet: "ne556"},
  {numbers: ["TLC556"], sheet: ti("tlc556", 3)},
  {numbers: ["LM358", "LM258", "LM158", "LM2904"], sheet: "lm358", not: /^LV/},
  {numbers: ["LM324", "LM224", "LM124", "LM2902"], sheet: "lm324", not: /^LV/},
  {numbers: ["LM393", "LM293", "LM193", "LM2903"], sheet: "lm393", not: /^LV/},
  {numbers: ["LM339", "LM239", "LM139", "LM2901"], sheet: "lm339", not: /^LV/},
  {numbers: ["LM311", "LM211", "LM111"], sheet: ti("lm311", 3)},
  {numbers: ["LM386"], sheet: "lm386"},
  {numbers: ["LM741"], sheet: "lm741"},
  {numbers: ["UA741"], sheet: ti("ua741", 3)},
  {numbers: ["TL071"], sheet: ti("tl072", 3)},
  {numbers: ["TL072"], sheet: "tl072"},
  {numbers: ["TL074"], sheet: "tl074"},
  {numbers: ["TL081"], sheet: ti("tl082", 3)},
  {numbers: ["TL082"], sheet: ti("tl082", 5)},
  {numbers: ["TL084"], sheet: ti("tl082", 7)},
  {numbers: ["NE5532", "SA5532"], sheet: "ne5532"},
  {numbers: ["NE5534", "SA5534"], sheet: ti("ne5534", 3)},
  {numbers: ["OPA134", "OPA2134", "OPA4134"], sheet: ti("opa2134", 3)},
  {numbers: ["MCP6001", "MCP6002", "MCP6004"], sheet: "mcp6002"},
  {numbers: ["MCP601", "MCP602", "MCP603", "MCP604"], sheet: microchip("21314g")},
  {numbers: ["TDA2030A"], sheet: "tda2030a"},
  {numbers: ["TDA2030"], sheet: st("tda2030", 2)},
  {numbers: ["TDA2050"], sheet: "tda2050"},
  {numbers: ["LM1875"], sheet: "lm1875"},

  // Optocouplers and drivers
  {numbers: ["PC817"], sheet: "pc817"},
  {numbers: ["LTV-817"], sheet: liteOn8x7(3)},
  {numbers: ["LTV-827"], sheet: liteOn8x7(4)},
  {numbers: ["LTV-847"], sheet: liteOn8x7(5)},
  {numbers: ["4N35", "4N36", "4N37"], sheet: "4n35"},
  {numbers: series("4N", 25, 28), sheet: vishay("83725/4n25")},
  {numbers: ["6N137"], sheet: "6n137"},
  {numbers: series("MOC", 3020, 3023), sheet: onsemi("moc3023m")},
  {numbers: ["ULN2002", "ULN2003", "ULN2004"], sheet: "uln2003a", not: /^(LV|V)/},
  {numbers: ["ULN2803"], sheet: "uln2803a", only: /^(A|$)/},
  {numbers: ["L293"], sheet: "l293d"},
  {numbers: ["L298"], sheet: st("l298", 4)},
  {numbers: ["TB6612"], sheet: {url: "https://cdn.sparkfun.com/datasheets/Robotics/TB6612FNG.pdf", from: "Toshiba", page: 2}},
  {numbers: ["MAX7219", "MAX7221"], sheet: "max7219"},
  {numbers: ["MAX232"], sheet: "max232", not: /^[AE]/},
  {numbers: ["MAX3232"], sheet: ti("max3232", 3), not: /^E/},
  // The ESD-protected MAX485E has its own sheet. MAX485ESA uses E for the temperature range.
  {numbers: ["MAX481", "MAX483", "MAX485", "MAX487", "MAX1487"], sheet: "max485", not: /^E($|[CEM][SPU])/},

  // Logic
  ...["00", "02", "04", "08", "14", "32", "74", "86", "595"].map(type => ({numbers: [`74HC${type}`, `SN74HC${type}`], sheet: `74hc${type}`})),
  // TI names these two's pins its own way, and the catalog has Nexperia's.
  ...["138", "165"].flatMap(type => [{numbers: [`74HC${type}`], sheet: `74hc${type}`}, {numbers: [`SN74HC${type}`], sheet: ti(`sn74hc${type}`, 3)}]),
  {numbers: ["74HC125", "SN74HC125"], sheet: ti("sn74hc125", 3)},
  {numbers: ["74HC164", "SN74HC164"], sheet: ti("sn74hc164", 4)},
  {numbers: ["74HC245", "SN74HC245"], sheet: ti("sn74hc245", 3)},
  {numbers: ["74HC573", "SN74HC573"], sheet: ti("sn74hc573a", 3)},
  {numbers: ["74HC4051", "CD74HC4051"], sheet: ti("cd74hc4051", 3)},
  {numbers: ["74HC4052", "CD74HC4052"], sheet: ti("cd74hc4051", 4)},
  {numbers: ["74HC4053", "CD74HC4053"], sheet: ti("cd74hc4051", 5)},
  ...["4013", "4017", "4060", "4093", "4511"].map(type => ({numbers: [`CD${type}`], sheet: `cd${type}`})),
  {numbers: ["CD4051", "CD4052", "CD4053"], sheet: "cd4051"},
  {numbers: ["CD4001", "CD4002", "CD4025"], sheet: ti("cd4001b")},
  {numbers: ["CD4011", "CD4012", "CD4023"], sheet: ti("cd4011b")},
  {numbers: ["CD4020", "CD4024", "CD4040"], sheet: ti("cd4040b")},
  {numbers: ["CD4049", "CD4050"], sheet: ti("cd4049ub", 3)},
  {numbers: ["CD4066"], sheet: ti("cd4066b", 3)},
  {numbers: ["CD4069"], sheet: ti("cd4069ub", 3)},

  // Memory, converters, clocks, microcontrollers and sensors
  {numbers: ["MCP23017", "MCP23S17"], sheet: "mcp23017"},
  {numbers: ["PCF8574"], sheet: "pcf8574"},
  {numbers: ["PCF8574A"], sheet: ti("pcf8574a", 3)},
  {numbers: ["MCP3004", "MCP3008"], sheet: "mcp3008"},
  {numbers: ["MCP3204", "MCP3208"], sheet: microchip("21298e")},
  {numbers: ["24LC256", "24AA256", "24FC256"], sheet: "24lc256"},
  {numbers: ["DS1307"], sheet: "ds1307"},
  {numbers: ["MFRC522"], sheet: "rc522-module"},
  {numbers: ["PN532"], sheet: {url: "https://www.nxp.com/docs/en/nxp/data-sheets/PN532_C1.pdf", from: "NXP", page: 7}},
  {numbers: ["ATMEGA48", "ATMEGA88", "ATMEGA168", "ATMEGA328"], sheet: "atmega328p", not: /^PB/},
  {numbers: ["ATTINY25", "ATTINY45", "ATTINY85"], sheet: "attiny85"},
  {numbers: ["ATTINY24", "ATTINY44", "ATTINY84"], sheet: "attiny84", not: /^A/},
  {numbers: ["ATTINY2313"], sheet: "attiny2313", not: /^A/},
  {numbers: ["DS18B20"], sheet: "ds18b20", not: /^-PAR/},
  {numbers: ["LM35"], sheet: "lm35"},
  {numbers: ["LM335", "LM235", "LM135"], sheet: ti("lm335", 3)},
  {numbers: ["TMP35", "TMP36", "TMP37"], sheet: {url: "https://cdn.sparkfun.com/datasheets/Sensors/Temp/TMP35_36_37.pdf", from: "Analog Devices"}},
  {numbers: ["A1101", "A1102", "A1103", "A1104", "A1106"], sheet: {url: "https://www.allegromicro.com/~/media/Files/Datasheets/A110x-Datasheet.ashx", from: "Allegro", page: 3}},
];

const BY_NUMBER = new Map<string, NumberedSheet>();
for (const entry of NUMBERED) for (const number of entry.numbers) BY_NUMBER.set(number, entry);

const MAX_NUMBER_LENGTH = Math.max(...Array.from(BY_NUMBER.keys(), number => number.length));

const sheetOf = ({sheet}: NumberedSheet): Datasheet | undefined => typeof sheet === "string" ? getDatasheet(sheet) : sheet;

// The longest number a word starts with, so an "LM317L" isn't taken for an LM317, nor one digit of
// another number's: an "LM350" isn't an LM35.
function numberStarting(word: string): string | undefined {
  for (let end = Math.min(word.length, MAX_NUMBER_LENGTH); end > 1; end--) {
    const number = word.slice(0, end);
    const cutShort = /\d$/.test(number) && /\d/.test(word.charAt(end));
    if (BY_NUMBER.has(number) && !cutShort) return number;
  }
  return undefined;
}

// The datasheet of the first part number in a value or a name ("LM358N dual op amp"), and which number it
// was found by. One that's known to be another part has none, never that of the part it's nearly called.
export function datasheetByNumber(text: string): {number: string; sheet: Datasheet} | undefined {
  for (const word of text.toUpperCase().split(/[\s,;:/()]+/)) {
    const number = numberStarting(word);
    if (!number) continue;
    const entry = BY_NUMBER.get(number) as NumberedSheet;
    const rest = word.slice(number.length);
    const sheet = entry.not?.test(rest) || (entry.only && !entry.only.test(rest)) ? undefined : sheetOf(entry);
    return sheet && {number, sheet};
  }
  return undefined;
}

// Numbers people build with, for the box that asks what a plain part is: each has a datasheet here.
const COMMON_NUMBERS = new Map<string, string[]>(Object.entries({
  "transistor": ["2N3904", "2N3906", "PN2222A", "BC547", "BC557", "BC337", "BC327", "2N7000"],
  "mosfet": ["IRLZ44N", "IRLB8721", "IRF520N", "IRF540N", "IRFZ44N", "IRF9540N", "FQP30N06L"],
  "power-transistor": ["TIP120", "TIP122", "TIP127", "TIP31C", "TIP32C", "TIP41C", "TIP42C"],
  "transistor-to126": ["BD135", "BD136", "BD139", "BD140", "MJE340", "MJE350"],
  "diode": ["1N4148", "1N4001", "1N4004", "1N4007", "1N5408", "UF4007"],
  "schottky-diode": ["1N5817", "1N5819", "1N5822", "BAT43", "BAT46"],
  "zener-diode": ["1N4728A", "1N4733A", "1N4739A", "1N4742A", "BZX55C5V1", "BZX85C12"],
  "tvs-diode": ["P6KE6.8A", "P6KE15A", "1.5KE15A"],
  "diode-sod-123": ["1N4148W"],
  "schottky-diode-sod-123": ["1N5819HW"],
  "zener-diode-sod-123": ["BZT52C3V3", "BZT52C5V1", "BZT52C12"],
  "ir-led": ["TSAL6100", "TSAL6200", "TSAL6400"],
  "photodiode": ["BPW34"],
  "phototransistor": ["BPW96"],
  "ir-receiver": ["TSOP38238", "TSOP4838"],
}));

export const commonNumbers = (definitionId: string): string[] => COMMON_NUMBERS.get(definitionId) ?? [];

// Every number listed, and the parts with common ones, for the tests.
export const allNumbers = (): string[] => [...BY_NUMBER.keys()];
export const partsWithNumbers = (): string[] => [...COMMON_NUMBERS.keys()];

// Every number with a datasheet of its own rather than a catalog part's: for the link check.
export const numberedEntries = (): [string, Datasheet][] =>
  NUMBERED.flatMap(({numbers, sheet}) => typeof sheet === "string" ? [] : [[numbers[0], sheet] as [string, Datasheet]]);
