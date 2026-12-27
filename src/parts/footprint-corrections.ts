import {
  AdvancedComponentDefinition, getAdvancedComponentDefinition, moduleBoard, PinOffset, rectangularOutline,
} from "./advanced-component-definitions";

// Footprints this catalog had wrong, checked against the maker's drawing and corrected since. A placed
// fixed-pin part names only its definition, so correcting that alone would move the pins or the body of
// every part placed before, on boards already built. Instead a part placed from the corrected catalog says
// so (SavedAdvancedComponent.footprint), and one that doesn't keeps the footprint it was placed with, `was`
// here: same holes, same body, same picture. The board checks report it and the editor puts it
// right in one click (src/project-file/footprint-fix.ts), never by itself.
//
// Adding one: the definition gets the right numbers, `was` the old ones, and its old picture's drawing goes
// on under its `was-` name in tools/part-art/. Keep them for good: boards that have them stay.

// What a part placed with the catalog's corrected footprint says in the project file.
export const CORRECTED_FOOTPRINT = 2;

type Footprint = Pick<AdvancedComponentDefinition,
  "pinOffsets" | "bodyOutline" | "iconOffset" | "iconFillsBody" | "pinLabelOffset" | "pinLabelOffsets" | "front" | "iconFile" | "name">;

export interface FootprintCorrection {
  // What was wrong: the holes its pins go in, or only its body (its place, its size or which way round it is).
  wrong: "pins" | "body";
  // The orientation is wrong even though the numbered pins stay in the same holes.
  orientation?: true;
  // Its + and − ends were swapped as well, so the names a user gave its pins may already allow for that.
  polarity?: true;
  // The footprint before, over the definition as it is now.
  was: Partial<Footprint>;
  // What's wrong with the old one and what's right, in a sentence or two for people.
  problem: string;
  source: {title: string; url: string};
}

// KiCad's own footprints, at the version they were checked against.
const kicad = (footprint: string) =>
  `https://gitlab.com/kicad/libraries/kicad-footprints/-/blob/a2aff252521d9e11c0b157b3d99c910e47f3ccfc/${footprint}.kicad_mod`;
const corners = (across: number, down: number): PinOffset[] => [{dx: 0, dy: 0}, {dx: 0, dy: down}, {dx: across, dy: 0}, {dx: across, dy: down}];

const TO92: FootprintCorrection = {
  wrong: "body",
  was: {bodyOutline: rectangularOutline(-0.1, -0.44, 2.1, 0.44), iconOffset: undefined, pinLabelOffset: {dx: 0, dy: -0.68}, iconFile: "was-transistor.svg"},
  problem: "This older TO-92 is drawn 2.2 mm deep. The real one is 4.2 mm, its round back 2.5 mm behind the pins.",
  source: {title: "KiCad TO-92_Inline_Wide, from NXP SOT54", url: kicad("Package_TO_SOT_THT.pretty/TO-92_Inline_Wide")},
};

const TO220: FootprintCorrection = {
  wrong: "body",
  was: {bodyOutline: rectangularOutline(-0.95, -0.46, 2.95, 0.46), iconOffset: undefined, pinLabelOffset: {dx: 0, dy: -0.7}, iconFile: "was-mosfet.svg"},
  problem: "This older TO-220 is drawn 2.3 mm deep. The real one is 4.4 mm, its tab 3.15 mm behind the pins.",
  source: {title: "KiCad TO-220-3_Vertical, from Vishay TO-220", url: kicad("Package_TO_SOT_THT.pretty/TO-220-3_Vertical")},
};

const pentawatt = (id: string): FootprintCorrection => ({
  wrong: "body",
  was: {...moduleBoard(-0.1, -1.39, 4.1, 0.39), iconFile: `was-${id}.svg`},
  problem: "This older footprint has the body over the pins. It stands behind them: the tab is about 7 mm behind the front row.",
  source: {title: "KiCad TO-220-5 (Pentawatt), from Diodes TO220-5", url: kicad("Package_TO_SOT_THT.pretty/TO-220-5_P3.4x3.7mm_StaggerOdd_Lead3.8mm_Vertical")},
});

const jstXh = (count: number): FootprintCorrection => ({
  wrong: "body",
  was: {
    bodyOutline: rectangularOutline(-0.965, -1.38, count - 1 + 0.965, 0.88), iconOffset: {dx: (count - 1) / 2, dy: -0.25},
    pinLabelOffset: {dx: 0, dy: 1.15}, iconFile: `was-jst-xh-${count}.svg`,
  },
  problem: "This older header has its deep and shallow sides swapped. The slotted side is 2.35 mm from the pins, the plain side 3.4 mm.",
  source: {title: "JST XH drawing", url: "https://www.jst.com/wp-content/uploads/2021/01/eXH-new.pdf"},
});

const phoneJack = (id: string): FootprintCorrection => ({
  wrong: "body", orientation: true,
  was: {front: {side: "right", what: "plug opening"}, iconFile: `was-${id}.svg`},
  problem: "This older jack opens at the wrong end. Its plug goes in at the sleeve pins' end, not the tip pins'.",
  source: {title: "Neutrik NMJ4HCD2 drawing", url: "https://www.neutrik.com/media/15472/download/st-nmj4hcd2.PDF"},
});

// A module with its header right and its board on the wrong side of it.
const flipped = (id: string, was: Partial<Footprint>, problem: string, source: FootprintCorrection["source"]): FootprintCorrection =>
  ({wrong: "body", orientation: true, was: {...was, iconFile: `was-${id}.svg`}, problem, source});

export const FOOTPRINT_CORRECTIONS: Readonly<Record<string, FootprintCorrection>> = {
  ...Object.fromEntries(["transistor", "ds18b20", "lm35", "regulator-78l05"].map(id => [id, TO92])),
  ...Object.fromEntries([
    "mosfet", "power-transistor", "regulator-7805", "regulator-7809", "regulator-7812", "regulator-7815", "regulator-7905", "regulator-7912",
    "regulator-7915", "regulator-lm317", "regulator-ld1117",
  ].map(id => [id, TO220])),
  ...Object.fromEntries(["tda2030a", "tda2050", "lm1875", "tda2003"].map(id => [id, pentawatt(id)])),
  "tda7297": {
    wrong: "body",
    was: {...moduleBoard(-0.36, -1.95, 7.36, -0.05), iconFile: "was-tda7297.svg"},
    problem: "This older footprint has the body over the pins. It stands behind them: the tab is about 9.6 mm behind the front row.",
    source: {title: "KiCad TO-220-15 (Multiwatt), from ST L298", url: kicad("Package_TO_SOT_THT.pretty/TO-220-15_P2.54x5.08mm_StaggerOdd_Lead4.58mm_Vertical")},
  },
  ...Object.fromEntries([2, 3, 4, 5].map(count => [`jst-xh-${count}`, jstXh(count)])),
  "phone-jack-mono": phoneJack("phone-jack-mono"),
  "phone-jack-stereo": phoneJack("phone-jack-stereo"),
  "audio-jack-3-5mm": {
    wrong: "body",
    was: {bodyOutline: rectangularOutline(-3.74, -2.36, 1.77, 2.36), iconOffset: {dx: -0.985, dy: 0}, iconFile: "was-audio-jack-3-5mm.svg"},
    problem: "This older jack sits about 2 mm too far back. Its opening reaches 6.8 mm in front of the sleeve pin.",
    source: {title: "Same Sky SJ1-352xN drawing", url: "https://www.sameskydevices.com/product/resource/sj1-352xn.pdf"},
  },
  "potentiometer": {
    wrong: "body",
    was: {
      bodyOutline: [[-0.3, -1.3], [4.3, -1.3], [4.3, 0.3], [3.3, 0.3], [3.3, 2.3], [0.7, 2.3], [0.7, 0.3], [-0.3, 0.3]].map(([dx, dy]) => ({dx, dy})),
      iconOffset: {dx: 2, dy: 0.5}, iconFile: "was-potentiometer.svg",
    },
    problem: "This older potentiometer is drawn 11.7 mm wide. One with 5 mm between its pins is 16 to 18 mm wide and reaches 6.7 mm behind them.",
    source: {title: "KiCad Alps RK163, from Alps Alpine RK16", url: kicad("Potentiometer_THT.pretty/Potentiometer_Alps_RK163_Single_Horizontal")},
  },
  "dht22": {
    wrong: "body",
    was: {bodyOutline: rectangularOutline(-1.47, -1.52, 4.47, 1.52), iconOffset: undefined, pinLabelOffset: {dx: 0, dy: -1.8}, iconFile: "was-dht22.svg"},
    problem: "This older sensor is centred on its pins. The real one reaches 5.3 mm in front of them and 2.5 mm behind.",
    source: {title: "Aosong AM2302 drawing", url: "https://cdn-shop.adafruit.com/datasheets/Digital+humidity+and+temperature+sensor+AM2302.pdf"},
  },
  "fuse-holder": {
    wrong: "body",
    was: {bodyOutline: rectangularOutline(-0.6, -0.95, 9.6, 0.95), pinLabelOffset: {dx: 0, dy: -1.25}, iconFile: "was-fuse-holder.svg"},
    problem: "This older fuse holder is drawn 4.8 mm wide. The real one is 9.6 mm, or 10.8 mm with its cover.",
    source: {title: "Schurter OGN drawing, page 2", url: "https://assets.alliedelec.com/v1550318393/Datasheets/7dfee0eae2dee9b73b67fa290811ce30.pdf#page=2"},
  },
  "coin-cell-holder": {
    wrong: "body",
    was: {bodyOutline: rectangularOutline(-0.6, -4.53, 8.6, 4.53), iconOffset: undefined, iconFile: "was-coin-cell-holder.svg"},
    problem: "This older holder is centred on its pins. The real one reaches 3.7 mm past its − pin, 2 mm further than drawn, and 0.7 mm past its + pin.",
    source: {title: "MPD BS-7 drawing", url: "https://www.batteryholders.com/uploads/parts/BS-7/datasheets/BS-7.pdf"},
  },
  "electret-mic": {
    wrong: "body",
    // The same picture, in another place.
    was: {bodyOutline: rectangularOutline(-1.41, -1.91, 2.41, 1.91), iconOffset: undefined},
    problem: "This older microphone has its pins across its middle. The real one's are 2 mm to one side of it.",
    source: {title: "Same Sky CMA-4544PF-W drawing", url: "https://www.sameskydevices.com/product/resource/cma-4544pf-w.pdf"},
  },
  "hc-05": flipped("hc-05", {...moduleBoard(-0.55, -14.2, 5.55, 0.5), pinLabelOffset: {dx: 0, dy: -0.62}},
    "This older module has its board on the wrong side of the pins. As drawn, the real one's pins run from STATE to EN, not EN to STATE.",
    {title: "HC-05 pinout and dimensions", url: "https://components101.com/wireless/hc-05-bluetooth-module"}),
  "gps-neo6m": flipped("gps-neo6m", {...moduleBoard(-3.42, -13.28, 6.42, 0.5), pinLabelOffset: {dx: 0, dy: -0.62}},
    "This older module has its board on the wrong side of the pins. As drawn, the real one's pins run from GND to VCC, not VCC to GND.",
    {title: "GY-NEO6MV2 pinout and dimensions", url: "https://components101.com/modules/neo-6mv2-gps-module"}),
  "pir-hc-sr501": flipped("pir-hc-sr501", {...moduleBoard(-5.36, -8.47, 7.36, 1.1), pinLabelOffset: {dx: 0, dy: 0.62}},
    "This older sensor has its board on the wrong side of the pins. As drawn, the real one's VCC and GND are the other way round.",
    {title: "HC-SR501 pinout and dimensions", url: "https://components101.com/sensors/hc-sr501-pir-sensor"}),
  "micro-usb-breakout": flipped("micro-usb-breakout",
    {...moduleBoard(-1, -5.5, 5, 0.5), pinLabelOffset: {dx: 0, dy: -0.62}, front: {side: "up", what: "USB socket"}},
    "This older breakout has its board on the wrong side of the pins. As drawn, the real one's 5 V and GND are the other way round.",
    {title: "USB Micro-B breakout, photo and pinout", url: "https://protosupplies.com/product/usb-micro-b-to-2-54mm-header-breakout/"}),
  "battery-2xaa": {
    wrong: "pins",
    was: {
      pinOffsets: [{dx: 0, dy: 0}, {dx: 0, dy: -5}], bodyOutline: rectangularOutline(-22.13, -8.98, 1.3, 3.98),
      iconOffset: {dx: -10.415, dy: -2.5}, iconFile: "was-battery-2xaa.svg",
    },
    problem: "This older holder has its pins 5 holes apart. The Keystone 2462 terminals are 15 mm apart. Six grid intervals span 15.24 mm.",
    source: {title: "Keystone 2462 drawing", url: "https://www.keyelco.com/userAssets/file/M65p28.pdf"},
  },
  "mp1584-module": {
    wrong: "pins", polarity: true,
    was: {
      pinOffsets: corners(8, 5), ...moduleBoard(-0.33, -0.85, 8.33, 5.85), iconFile: "was-mp1584-module.svg",
      name: "Mini Buck Converter (MP1584, 8 × 5 holes)",
    },
    problem: "The older layout reverses + and − at both ends on the pictured module. The new 7 × 5 spacing approximates its outer holes. Check your board’s markings before connecting power.",
    source: {title: "MP1584 module, photos and pinout", url: "https://protosupplies.com/product/mp1584-mini-adjustable-dc-dc-step-down-module/"},
  },
  "mt3608-module": {
    wrong: "pins", polarity: true,
    was: {
      pinOffsets: corners(13, 5), ...moduleBoard(-0.586, -0.85, 13.586, 5.85), iconFile: "was-mt3608-module.svg",
      name: "Boost Converter (MT3608, 13 × 5 holes)",
    },
    problem: "The older layout reverses + and − at both ends on the pictured module. The new 12 × 3 spacing approximates its pads. Check your board’s markings before connecting power.",
    source: {title: "MT3608 module, dimensions and pinout", url: "https://components101.com/modules/mt3608-2a-dc-dc-step-up-power-module"},
  },
};

const before = new Map<string, AdvancedComponentDefinition>();

// The definition as it was before its footprint was corrected; the definition itself for any other part.
export function uncorrectedDefinition(def: AdvancedComponentDefinition): AdvancedComponentDefinition {
  const correction = FOOTPRINT_CORRECTIONS[def.id];
  if (!correction) return def;
  const known = before.get(def.id);
  if (known) return known;
  const old = {...def, ...correction.was};
  before.set(def.id, old);
  return old;
}

// Every definition as it was before its correction, for drawing their pictures (tools/part-art/).
export function uncorrectedDefinitions(): AdvancedComponentDefinition[] {
  return Object.keys(FOOTPRINT_CORRECTIONS).flatMap(id => {
    const def = getAdvancedComponentDefinition(id);
    return def ? [uncorrectedDefinition(def)] : [];
  });
}
