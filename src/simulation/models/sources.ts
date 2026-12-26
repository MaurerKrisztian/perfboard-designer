import {ADVANCED_COMPONENT_DEFINITIONS} from "../../parts/advanced-component-definitions";
import {type PartModel, type PowerRole, type PowerSource, pinNamed} from "./part-builder";
import {voltsOf} from "./values";

// What a circuit runs from, and what leads elsewhere: batteries, jacks, and the connectors a supply
// (or anything else) is wired to. Between its pins none of them has anything to work out: a supply is
// put in where it's found for the whole circuit (src/simulation/run/supplies.ts), and what these say
// is what tells it where.

const nothing = () => undefined;

// What it gives, by its value if that says another voltage.
const battery = (source: Omit<PowerSource, "plus" | "minus" | "kind">): PartModel => ({
  build: nothing,
  power: part => ({
    source: {...source, kind: "battery", plus: pinNamed(part, "+") ?? 1, minus: pinNamed(part, "-") ?? 2, volts: voltsOf(part.value) ?? source.volts},
  }),
});

const connector: PartModel = {build: nothing, power: () => ({connector: true})};

// What a supply plugs into, whatever is written beside it.
const inlet = (plus: string[], minus: string[], usual: [number, number], source: Omit<PowerSource, "plus" | "minus">): PartModel => ({
  build: nothing,
  power: (part): PowerRole => ({
    connector: true,
    source: {...source, plus: pinNamed(part, ...plus) ?? usual[0], minus: pinNamed(part, ...minus) ?? usual[1], volts: voltsOf(part.value) ?? source.volts},
  }),
});

// A guitar jack's switched contacts rest on its tip, ring and sleeve until a plug goes in.
const switchedJack = (pairs: [string, string][]): PartModel => ({
  build(b) {
    const contacts = pairs.map(([a, c]) => b.contact(b.pin(pinNamed(b.part, a) ?? 1), b.pin(pinNamed(b.part, c) ?? 2), true));
    const plug = (value: number) => contacts.forEach(contact => contact.set(!value));
    plug(b.control({id: "plug", kind: "switch", label: "Plug", value: 0, positions: ["Out", "In"]}, plug));
  },
  power: () => ({connector: true}),
});

// A computer's port gives half an ampere; what a power breakout is plugged into is more often a
// phone's charger.
export const USB: Omit<PowerSource, "plus" | "minus"> = {kind: "usb", what: "USB, 5 V", volts: 5, ohms: 0.15, amps: 3, fair: 0.5};

// DC equivalent only. Leave both AC terminals open. Approximate a 1% drop at
// rated load and clamp at 125% so sustained overloads trigger the supply warning.
function hiLink(volts: number, watts: number): PartModel {
  const fair = watts / volts;
  return {
    build(b) {
      b.assume("assumes AC power is present. Only the DC output is simulated, leaving both AC pins open");
    },
    power: () => ({
      source: {kind: "ac-dc", what: `a ${volts} V, ${watts} W DC supply`, plus: 4, minus: 3,
        volts, fair, amps: 1.25 * fair, ohms: 0.01 * volts / fair},
    }),
  };
}

export const SOURCES: Record<string, PartModel> = {
  ...Object.fromEntries(ADVANCED_COMPONENT_DEFINITIONS.flatMap(({id, hiLink: rating}) =>
    rating ? [[id, hiLink(rating.volts, rating.watts)]] : [])),
  "coin-cell-holder": battery({what: "a 3 V coin cell", volts: 3, ohms: 15, amps: 0.2, fair: 0.015}),
  "battery-2xaa": battery({what: "two AA batteries, 3 V", volts: 3.1, ohms: 0.35, amps: 8, fair: 1.5}),
  "battery-18650": battery({what: "an 18650 cell, 3.7 V", volts: 3.7, ohms: 0.05, amps: 25, fair: 5}),
  "battery-9v": battery({what: "a 9 V battery", volts: 9, ohms: 1.7, amps: 5, fair: 0.4}),
  "dc-barrel-jack": inlet(["CTR"], ["SLV"], [1, 2], {kind: "jack", what: "a plug-in supply", volts: 9, ohms: 0.1, amps: 3, fair: 2}),
  "usb-c-power-breakout": inlet(["VBUS"], ["GND"], [1, 2], {...USB, fair: 1.5}),
  "micro-usb-breakout": inlet(["VCC"], ["GND"], [1, 5], {...USB, fair: 1}),
  ...Object.fromEntries([
    ...[2, 3, 4, 5, 6, 8, 10].flatMap(n => [`angled-male-${n}`, `angled-female-${n}`]),
    "jst-ph-2", "test-loop", "header-pins", "female-header", "screw-terminal-2", "screw-terminal-3", "screw-terminal-254-2", "screw-terminal-254-3", "screw-terminal-254-4",
    "jst-xh-2", "jst-xh-3", "jst-xh-4", "jst-xh-5", "binding-post-red", "binding-post-black",
    "audio-jack-3-5mm", "rca-jack-black", "rca-jack-red", "rca-jack-white",
  ].map(id => [id, connector])),
  "phone-jack-mono": switchedJack([["T", "TN"], ["S", "SN"]]),
  "phone-jack-stereo": switchedJack([["T", "TN"], ["R", "RN"], ["S", "SN"]]),
};
