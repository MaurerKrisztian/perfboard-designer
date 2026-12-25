// The schematic symbol a part is drawn as in the editor's circuit view
// (src/board-render/artists/symbols/), for the parts that have one: two-terminal parts, drawn
// between their two leads or pins, and a potentiometer's or a changeover switch's three pins in a
// row. A definition names its symbol (`symbol`); a part without one is drawn as a box with its name
// and its pins' names, the way a schematic draws a chip.

export type TwoTerminalSymbol =
  | "resistor"
  | "capacitor"
  // Which terminal is + comes from the part's lead or pin labels ("+", "-" or "−").
  | "polarized-capacitor"
  | "inductor"
  // The anode is the terminal labelled "A", the cathode "K".
  | "diode"
  | "photodiode"
  | "tvs"
  | "ferrite"
  | "led"
  | "crystal"
  | "fuse"
  // + and − from the pin labels, as for a polarized capacitor.
  | "battery"
  | "photoresistor"
  | "thermistor"
  | "buzzer"
  | "speaker"
  // An on/off switch: its lever, open.
  | "switch"
  // A momentary push button, normally open: its bridge held up over the two contacts.
  | "push-button"
  // A motor: an M in a circle.
  | "motor";

// Three pins in a row, the middle one the wiper or the common contact.
export type InlineThreeSymbol = "potentiometer" | "switch-spdt";

export type PartSymbol = TwoTerminalSymbol | InlineThreeSymbol;

const INLINE_THREE: readonly PartSymbol[] = ["potentiometer", "switch-spdt"];

export function isInlineThree(symbol: PartSymbol): symbol is InlineThreeSymbol {
  return INLINE_THREE.includes(symbol);
}

// Whether a two-terminal symbol is drawn the other way round from its terminals' order: a symbol
// is drawn with its anode or + end at the first terminal, so it turns round when the labels say the
// first terminal is the cathode or −. Unlabelled terminals keep the drawing as it is.
export function symbolReversed(symbol: TwoTerminalSymbol, firstLabel: string | undefined): boolean {
  const label = firstLabel?.trim() ?? "";
  if (symbol === "diode" || symbol === "led" || symbol === "photodiode" || symbol === "tvs") return label === "K";
  if (symbol === "polarized-capacitor" || symbol === "battery" || symbol === "buzzer" || symbol === "speaker") {
    return label === "-" || label === "−";
  }
  return false;
}
