import {
  advancedChoice, blockChoice, catalogChip, catalogChipChoice, chip, guess, leaveOut, madeRowChoice, packageChoice, PartFacts, regulator,
  standard, Suggestion, sure,
} from "../part-choices";
import {CATALOG_ICS} from "../../parts/ic-definitions";

// What a KiCad part is here, by KiCad's own names: its libraries' footprints ("Resistor_THT",
// "CP_Radial_D6.3mm", "DIP-8_W7.62mm", "TO-92", "PinHeader_2x05", terminal blocks…) and symbols
// ("Device:R", "Q_NMOS_GDS", "Conn_01x04"). What these don't settle is left to the shared rules
// (../part-choices.ts's fallbackSuggestion: a chip its value names, its ref's letters, its pads).

const SMD_NOTE = "Surface-mount in KiCad: the through-hole part is placed.";
const isSmd = (f: PartFacts) => /_smd$|^package_so$|^package_to_sot_smd$|^package_dfn|^package_qfp|^package_qfn|^package_bga/.test(f.fpLib);

// The pins a footprint's name counts: "DIP-8_W7.62mm" 8, "PinHeader_2x05_P2.54mm" 10; 0 when it
// doesn't say. `fp` is in lower case.
export function kicadFootprintPins(fp: string): number {
  const dip = fp.match(/^(?:dip|pdip|cerdip|soic|sop|so|tssop|ssop|msop)-(\d+)/);
  if (dip) return Number(dip[1]);
  const block = fp.match(/^pin(?:header|socket)_(\d+)x(\d+)/);
  return block ? Number(block[1]) * Number(block[2]) : 0;
}

// A KiCad net's name as a required net's: none for the ones KiCad makes up ("Net-(R1-Pad2)").
export function kicadNetName(name: string): string | undefined {
  let label = name.trim();
  if (!label || /^(net-\(|unconnected-\(|n\$\d)/i.test(label)) return undefined;
  if (label.startsWith("/")) label = label.slice(1);
  return label.slice(0, 100) || undefined;
}

// The electrolytic whose can is at least `diameter` mm across (the 5 mm one without a size).
function electrolyticFor(f: PartFacts): string {
  const diameter = Number(f.fp.match(/_d(\d+(?:\.\d+)?)mm/)?.[1] ?? 0);
  const sizes: [number, string][] = [[5, "electrolytic-capacitor"], [6.3, "electrolytic-capacitor-6.3mm"], [8, "electrolytic-capacitor-8mm"],
    [10, "electrolytic-capacitor-10mm"], [12.5, "electrolytic-capacitor-12.5mm"], [16, "electrolytic-capacitor-16mm"]];
  return (sizes.find(([mm]) => mm >= diameter - 0.01) ?? sizes[sizes.length - 1])[1];
}

export function suggestKicadPart(f: PartFacts): Suggestion | undefined {
  const {fpLib, fp, sym, prefix, count} = f;
  const smd = isSmd(f) ? SMD_NOTE : undefined;

  // A footprint in KiCad's own libraries is known by its library ("Resistor_THT"); one copied into a
  // project's library keeps its name ("R_Axial_..."), so both are looked at.
  const is = (lib: string, name: RegExp) => fpLib.startsWith(lib) || name.test(fp);
  const value = f.part.value.toLowerCase().replace(/[^a-z]/g, "");

  // Things on a PCB with nothing to place on a perfboard.
  if (f.part.properties.exclude_from_board !== undefined) return leaveOut("KiCad leaves it off the board.");
  if (is("mountinghole", /^mountinghole/) || sym.startsWith("mountinghole") || value === "mountinghole") return leaveOut("A mounting hole: nothing to place.");
  if (is("fiducial", /^fiducial/) || sym.startsWith("fiducial")) return leaveOut("A fiducial mark: nothing to place.");
  if (fpLib === "symbol" || sym.startsWith("logo")) return leaveOut("Board artwork: nothing to place.");
  if (is("heatsink", /^heatsink/) || sym.startsWith("heatsink")) return leaveOut("A heatsink: nothing to wire.");
  if (is("testpoint", /^testpoint/) || sym.startsWith("testpoint")) return leaveOut("A test point: wire to the pin itself, or pick header pins.");
  if (is("nettie", /^nettie/) || sym.startsWith("nettie")) return leaveOut("A net tie: join its nets with a wire.");
  if (fp.startsWith("solderjumper") || sym.startsWith("solderjumper")) return leaveOut("A solder jumper: close it with a wire if it should be closed.");
  // No pins: the shared rules leave it out.
  if (!f.pins) return undefined;

  const two = count <= 2;
  const symIs = (...names: string[]) => names.some(name => sym === name || sym.startsWith(`${name}_`));

  // Two-lead parts. Resistors that sense something come first: their symbols (R_Photo), and their
  // footprints (OptoDevice's R_LDR_…, or a thermistor on a Resistor_THT one), are a resistor's to
  // the rule after them.
  if (two && (sym.startsWith("r_photo") || sym.startsWith("ldr") || fp.startsWith("r_ldr"))) return sure(advancedChoice(f, "ldr"));
  if (two && sym.startsWith("thermistor")) return sure(advancedChoice(f, "thermistor"));
  if (two && (is("resistor_", /^r_(axial|box|bare|radial|\d)/) || symIs("r"))) return sure(standard(f, "resistor"), smd);
  if (two && (fp.startsWith("cp_") || symIs("cp", "c_polarized"))) return sure(standard(f, electrolyticFor(f)), smd);
  if (two && fp.startsWith("c_rect")) return sure(advancedChoice(f, "film-capacitor"));
  if (two && (is("capacitor_", /^c_(disc|axial|radial|\d)/) || symIs("c"))) return sure(standard(f, "ceramic-capacitor"), smd);
  if (two && (is("inductor_", /^l_(axial|radial|toroid|\d)/) || symIs("l"))) return sure(standard(f, "inductor"), smd);
  if (is("led_", /^led_/) || sym.startsWith("led")) {
    if (two) return sure(standard(f, /_d3(\.0)?mm/.test(fp) ? "led-3mm" : "led"), smd);
    if (count === 4) return guess(advancedChoice(f, f.pads.some(pad => pad.name === "K") ? "rgb-led-cathode" : "rgb-led-anode"));
  }
  if (fp.startsWith("diode_bridge") || sym.startsWith("d_bridge")) return sure(advancedChoice(f, "bridge-rectifier"));
  // Schottky diodes by part number (BAT85, BAT46), not a battery's symbol (Battery, Battery_Cell).
  if (two && (is("diode_", /^d_(do-|a-|sod|sm[abc]|melf|minimelf|5w|\d)/) || symIs("d", "d_schottky", "d_zener") || sym.startsWith("1n4") || /^bat\d/.test(sym))) return sure(standard(f, "diode"), smd);
  if (is("crystal", /^(crystal|resonator)/) || sym.startsWith("crystal") || sym.startsWith("resonator")) {
    if (count === 3) return sure(advancedChoice(f, "ceramic-resonator"));
    if (two) return sure(advancedChoice(f, "crystal-hc49"));
  }
  if (two && (is("buzzer_beeper", /^(buzzer|magneticbuzzer)/) || sym.startsWith("buzzer"))) return sure(advancedChoice(f, "buzzer"));
  if (two && sym.startsWith("speaker")) return guess(advancedChoice(f, "speaker-28"));
  if (two && (is("fuse", /^fuse/) || sym.startsWith("fuse") || sym.startsWith("polyfuse"))) return sure(advancedChoice(f, "fuse-holder"));
  if (two && (is("battery", /^battery/) || sym.startsWith("battery"))) {
    const holder = /cr20|coin/.test(f.text) ? "coin-cell-holder" : /18650/.test(f.text) ? "battery-18650" : /\b9v\b|pp3/.test(f.text) ? "battery-9v" : /\baa\b/.test(f.text) ? "battery-2xaa" : undefined;
    return holder ? sure(advancedChoice(f, holder)) : guess(advancedChoice(f, "battery-9v"));
  }
  if (two && sym.startsWith("motor")) return guess(advancedChoice(f, "dc-motor-130"));

  // Chips.
  const dip = fp.match(/^(?:dip|pdip|cerdip)-(\d+)_w(\d+(?:\.\d+)?)mm/);
  if (dip) return chip(f, Math.round(Number(dip[2]) / 2.54) + 1);
  const so = fp.match(/^(?:soic|sop|so|tssop|ssop|msop|vssop)-(\d+)/);
  if (so) return guess(chip(f, 4).choice, SMD_NOTE);
  if (fpLib === "module") {
    const def = catalogChip(f) ?? CATALOG_ICS.find(d => d.heightPin * 2 === count && fp.replace(/[^a-z0-9]/g, "").includes(d.id.replace(/[^a-z0-9]/g, "")));
    if (def) return sure(catalogChipChoice(def));
  }

  // Three-pin packages.
  if (fp.startsWith("to-92") || (fp.startsWith("sot-23") && count === 3)) {
    const note = fp.startsWith("sot-23") ? SMD_NOTE : undefined;
    if (/78l0?5/.test(f.text)) return sure(advancedChoice(f, "regulator-78l05"), note);
    if (/\blm35/.test(f.text)) return sure(advancedChoice(f, "lm35"), note);
    if (/ds18b20/.test(f.text)) return sure(advancedChoice(f, "ds18b20"), note);
    if (/tsop|ir.?receiver/.test(f.text)) return sure(advancedChoice(f, "ir-receiver"), note);
    if (count === 3) return sure(packageChoice(f, "transistor"), note);
  }
  if (fp.startsWith("to-220") && count === 3) {
    const id = regulator(f);
    if (id) return sure(advancedChoice(f, id));
    if (sym.startsWith("q_nmos") || sym.startsWith("q_pmos") || /^(irf|irl|irlz|irlb|fqp|stp\d)/.test(f.part.value.toLowerCase())) return sure(packageChoice(f, "mosfet"));
    return (sym.startsWith("q_") || /^(tip|bd|2n3055|mje)/.test(f.part.value.toLowerCase()) ? sure : guess)(packageChoice(f, "power-transistor"));
  }
  if (fp.startsWith("to-126") && count === 3) return sure(packageChoice(f, "transistor-to126"));
  if (count === 3 && (sym.startsWith("q_") || prefix === "Q")) return (sym.startsWith("q_") ? sure : guess)(packageChoice(f, "transistor"));
  if (count === 3 && regulator(f)) return sure(advancedChoice(f, regulator(f) as string));

  // Pots.
  if (is("potentiometer_", /^potentiometer/) || sym.startsWith("r_pot")) {
    if (count === 6) return sure(advancedChoice(f, "potentiometer-dual"));
    if (count === 3) return sure(advancedChoice(f, /trim|3296|3386|bourns_32/.test(f.text) ? "trimmer" : "potentiometer"));
  }

  // Connectors.
  const header = fp.match(/^pin(header|socket)_(\d+)x(\d+)_p(\d+(?:\.\d+)?)mm/);
  if (header) {
    const block = blockChoice(header[1] === "header" ? "header-pins" : "female-header", Number(header[2]), Number(header[3]));
    if (!block) return guess(madeRowChoice(f, "suggested"));
    return Number(header[4]) === 2.54 ? sure(block) : guess(block, `${header[4]} mm pitch in KiCad: placed at 2.54 mm.`);
  }
  if (fp.includes("jst_xh") && count >= 2 && count <= 5) return sure(advancedChoice(f, `jst-xh-${count}`));
  if (is("terminalblock", /terminalblock|^altech_ak|^phoenix|mkds|^ak\d{3}/) || sym.startsWith("screw_terminal")) {
    const pitch = Number(fp.match(/_p(\d+(?:\.\d+)?)mm/)?.[1] ?? 5.08);
    if (pitch < 3 && count >= 2 && count <= 4) return sure(advancedChoice(f, `screw-terminal-254-${count}`));
    if (count === 2 || count === 3) return sure(advancedChoice(f, `screw-terminal-${count}`));
  }
  if (is("connector_barreljack", /barreljack/) || sym.startsWith("barrel_jack")) return sure(advancedChoice(f, "dc-barrel-jack"));
  if (fpLib === "connector_audio" && /3\.5mm/.test(fp)) return guess(advancedChoice(f, "audio-jack-3-5mm"));
  if (count === 2 && (sym.startsWith("conn_coaxial") || /\brca\b/.test(f.text))) {
    const colour = /\bred\b/.test(f.text) ? "red" : /\bwhite\b/.test(f.text) ? "white" : "black";
    return guess(advancedChoice(f, `rca-jack-${colour}`));
  }
  const conn = sym.match(/^conn_(\d+)x(\d+)/);
  if (conn && (conn[1] === "01" || sym.includes("odd_even"))) return guess(blockChoice("header-pins", Number(conn[1]), Number(conn[2])) ?? madeRowChoice(f, "suggested"));

  // Switches.
  if (is("button_switch_tht", /^sw_(push|tact)/) || sym.startsWith("sw_")) {
    if (/sw_push_6mm|tactile|sw_tact/.test(fp) && count <= 4) return sure(advancedChoice(f, "tactile-6x6"));
    if (fp.startsWith("sw_push") && count <= 4) return sure(advancedChoice(f, "push-button"));
    const dipSwitch = sym.match(/^sw_dip_x(\d+)/);
    if (dipSwitch && [2, 4, 8].includes(Number(dipSwitch[1]))) return sure(advancedChoice(f, `dip-switch-${Number(dipSwitch[1])}`));
    if (count === 3 && /slide/.test(f.text)) return sure(advancedChoice(f, "slide-switch"));
    if (count === 3) return guess(advancedChoice(f, "toggle-spdt"));
    if (count === 6) return guess(advancedChoice(f, "toggle-dpdt"));
    if (two) return guess(advancedChoice(f, "tactile-6x6"));
  }
  if (fpLib === "rotary_encoder" || sym.startsWith("rotary_encoder")) return sure(advancedChoice(f, "rotary-encoder"));
  if (fpLib === "relay_tht" && /g5v-2/.test(fp)) return sure(advancedChoice(f, "relay-dpdt"));
  if (/ssd1306|oled/.test(f.text) && (count === 4 || count === 7)) return guess(advancedChoice(f, count === 4 ? "oled-ssd1306-i2c" : "oled-ssd1306-spi"));
  if (/1602|hd44780/.test(f.text) && count === 16) return guess(advancedChoice(f, "lcd-1602"));
  if (fpLib === "display_7segment" && count === 10) return guess(advancedChoice(f, /\bca\b|anode/.test(f.text) ? "seven-segment-ca" : "seven-segment-cc"));
  return undefined;
}
