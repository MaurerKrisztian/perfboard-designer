import {circlePath, darker, METALS, roundRect} from "./kit.mjs";

// The parts that only stand there: transistors and regulators, capacitors, crystals, sensors. Each is
// drawn in mm round its body's middle, its pins (`pins`, x and z mm) where its definition has them, and
// answers with the edge of what it drew where that isn't its whole box: what throws its shadow. A picture is
// every such part's, so it never says a value (10K, 16 MHz): the board does, below the part.

const PLASTIC = "#24272b";

/** Leads from each pin in under the body, tinned, with the light along them. */
export function leads(art, pins, to = () => [0, 0], width = 0.5) {
  for (const pin of pins) {
    const [x, y] = to(pin);
    art.line([[pin.x, pin.z], [x, y]], "#6d757e", width);
    art.line([[pin.x, pin.z], [x, y]], "#cfd5da", width * 0.72);
    art.line([[pin.x, pin.z - width * 0.12], [x, y - width * 0.12]], "#ffffff", width * 0.22);
  }
}

// A plastic package on a metal tab, standing up, seen from above: the tab's edge along the top.
function tabbed(art, {width: w, height: h}, {tab = 0.7, name, notch = true} = {}) {
  const top = -h / 2;
  art.rect(0, top + tab / 2 + 0.08, w - 0.1, tab + 0.16, {fill: art.linear([[0, "#8f979f"], [0.12, "#e9ecef"], [0.4, "#c2c9cf"], [0.55, "#f8f9fa"], [0.78, "#bcc3ca"], [1, "#7e868e"]], 0), stroke: "#4c535a", w: 0.08}, 0.12);
  art.rect(0, top + 0.16, w - 0.5, 0.12, {fill: "#fff", op: 0.75});
  const bh = h - tab - 0.04, y = h / 2 - bh / 2 - 0.02;
  const r = 0.24;
  art.rect(0, y, w - 0.04, bh, {fill: art.linear(["#555b62", "#2a2d31", "#0f1113"], 80), stroke: "#090a0b", w: 0.08}, r);
  art.rect(0, y, w - 0.6, bh - 0.46, {fill: art.linear(["#3d4146", "#292c30", "#212327"], 65)}, r * 0.5);
  art.rect(-w * 0.12, y - bh / 2 + 0.36, w * 0.6, 0.09, {fill: "#fff", op: 0.22});
  if (notch) for (const side of [-1, 1]) art.rect(side * (w / 2 - 0.3), y - bh / 2 + 0.2, 0.62, 0.42, {fill: "#0d0f11"}, 0.06);
  if (name) art.text(name, 0, y + 0.06, Math.min(1.35, bh * 0.52), {color: "#cfd5da", width: w * 0.72});
}

const amplifier = name => (art, size) => tabbed(art, size, {tab: size.height * 0.24, name});

// The same standing where it really does, behind its pins: `width` × `depth` mm at the back of its box, its
// leads bent out to the holes in front of it.
const formedAmplifier = (name, width, depth, tab) => ({height: 9, draw(art, {height: h, pins}) {
  const y = -h / 2 + depth / 2, front = y + depth / 2;
  const out = pins.filter(pin => pin.z > front - 0.4), pitch = width * 0.68 / (pins.length - 1);
  leads(art, out, pin => [(pins.indexOf(pin) - (pins.length - 1) / 2) * pitch, front - 0.3], 0.7);
  art.group({y}, () => tabbed(art, {width, height: depth}, {tab}));
  // On its tab, as the back row's names are printed over its epoxy.
  art.text(name, 0, -h / 2 + tab / 2 + 0.02, tab * 0.8, {color: "#2f353c"});
  return roundRect(0, y, width, depth, 0.2) + out.map(pin => roundRect(pin.x, (front + pin.z) / 2, 0.7, pin.z - front + 0.4, 0.2)).join("");
}});

// A round can or a capsule's metal rim.
const ring = (art, x, y, r, inner, kind = "aluminium") => {
  art.circle(x, y, r, {fill: art.metal(kind, 55), stroke: darker(METALS[kind][4], 0.45), w: 0.1});
  art.circle(x, y, inner, {fill: "#000", op: 0.35});
};

const speaker = (art, {width, height, pins}) => {
  const r = Math.min(width, height) / 2 - 0.06;
  ring(art, 0, 0, r, r * 0.925, "steel");
  art.circle(0, 0, r * 0.955, {stroke: "#fff", w: r * 0.012, op: 0.65});
  // The surround's roll, then the cone falling away to the dust cap.
  art.circle(0, 0, r * 0.915, {fill: art.radial([[0, "#17191c"], [0.84, "#17191c"], [0.89, "#3d4147"], [0.935, "#565b62"], [0.97, "#2a2d31"], [1, "#101214"]])});
  art.circle(0, 0, r * 0.78, {fill: art.radial([[0, "#0c0d0f"], [0.4, "#1c1e21"], [0.85, "#33373c"], [1, "#24272b"]], {x: 0.54, y: 0.56})});
  let ribs = "";
  for (let i = 0; i < 40; i++) {
    const a = i / 40 * Math.PI * 2;
    ribs += `M${r * 0.36 * Math.cos(a)} ${r * 0.36 * Math.sin(a)}L${r * 0.76 * Math.cos(a)} ${r * 0.76 * Math.sin(a)}`;
  }
  art.path(ribs, {stroke: "#4a4f55", w: r * 0.012, op: 0.5});
  for (const at of [0.48, 0.6, 0.7]) art.circle(0, 0, r * at, {stroke: "#000", w: r * 0.012, op: 0.35});
  art.path(`M0 0L${-r * 0.77} ${-r * 0.12}A${r * 0.78} ${r * 0.78} 0 0 1 ${-r * 0.32} ${-r * 0.71}Z`, {fill: "#fff", op: 0.05});
  art.shadeRound(0, 0, r * 0.33, 2.4);
  art.circle(0, 0, r * 0.33, {fill: art.radial([[0, "#7b828a"], [0.35, "#3c4046"], [0.8, "#1d1f22"], [1, "#0e0f11"]], {x: 0.36, y: 0.32, r: 0.72}), stroke: "#08090a", w: 0.12});
  art.ellipse(-r * 0.1, -r * 0.13, r * 0.09, r * 0.055, {fill: "#fff", op: 0.3});
  // Its two tags, on a strip of board riveted to the frame.
  const z = pins[0].z;
  art.rect(0, z, pins[1].x * 2 + 3.4, 2.5, {fill: art.linear(["#c69a5b", "#8d6630"], 90), stroke: "#5b3f1b", w: 0.1}, 0.4);
  for (const pin of pins) art.joint(pin.x, pin.z, {r: 1.05});
  art.text("+", 0 - pins[1].x + 2.1, z, 1.9, {color: "#fff4df"});
  art.text("−", pins[1].x - 2.1, z, 1.9, {color: "#fff4df"});
  return circlePath(0, 0, r);
};

const dht = (color, slotColor, name) => (art, {width: w, height: h}) => {
  art.block(0, 0, w - 0.06, h - 0.06, color, {r: 0.4, bevel: 0.32, gloss: 0.34});
  // The grille's slots along its face's edge, and its flange.
  const step = 1.02, count = Math.floor((w - 1.8) / step);
  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) / 2) * step;
    art.rect(x, h * 0.32, 0.56, h * 0.2, {fill: art.linear([darker(slotColor, 0.55), slotColor], 90)}, 0.14);
    art.rect(x + 0.3, h * 0.32, 0.07, h * 0.2, {fill: "#fff", op: 0.45});
  }
  art.rect(0, h * 0.16, w - 0.9, 0.09, {fill: darker(color, 0.4), op: 0.7});
  art.rect(0, h * 0.16 + 0.09, w - 0.9, 0.08, {fill: "#fff", op: 0.5});
  art.text(name, 0, -h * 0.27, h * 0.19, {color: darker(slotColor, 0.35)});
};

export const PACKAGES = {
  transistor: {height: 4.6, draw(art, {height: h, pins}) {
    leads(art, pins);
    // TO-92, its real 2.4 mm round about the pins' row: flat 1.75 mm in front of it, its top's edge lit.
    const z = pins[0].z, r = 2.3, flat = h / 2 - 0.04;
    const shape = (radius, front) => {
      const half = Math.sqrt(radius ** 2 - (front - z) ** 2);
      return `M${-half} ${front}A${radius} ${radius} 0 1 1 ${half} ${front}Z`;
    };
    const body = shape(r, flat);
    art.path(body, {fill: art.linear(["#5d636b", "#2b2e33", "#0f1113"], 65), stroke: "#08090a", w: 0.08, join: "round"});
    art.path(shape(r - 0.3, flat - 0.3), {fill: art.linear(["#43484e", "#2a2d31", "#1d1f22"], 65)});
    art.path(`M${-r * 0.66} ${z - r * 0.5}A${r * 0.83} ${r * 0.83} 0 0 1 ${r * 0.25} ${z - r * 0.79}`, {stroke: "#ffffff", w: 0.1, op: 0.35, cap: "round"});
    return body;
  }},
  "was-transistor": {height: 4.6, draw(art, {pins}) {
    leads(art, pins);
    // TO-92: flat to the front, round behind, its top's edge lit.
    const body = "M-1.62 0.98A1.9 1.9 0 0 1 -1.3 -0.72Q-0.7 -1.09 0 -1.09Q0.7 -1.09 1.3 -0.72A1.9 1.9 0 0 1 1.62 0.98Q1.6 1.07 1.45 1.07L-1.45 1.07Q-1.6 1.07 -1.62 0.98Z";
    art.path(body, {fill: art.linear(["#5d636b", "#2b2e33", "#0f1113"], 65), stroke: "#08090a", w: 0.08});
    art.path("M-1.32 0.8A1.6 1.6 0 0 1 -1.02 -0.56Q-0.55 -0.83 0 -0.83Q0.55 -0.83 1.02 -0.56A1.6 1.6 0 0 1 1.32 0.8Z", {fill: art.linear(["#43484e", "#2a2d31", "#1d1f22"], 65)});
    art.line([[-0.95, -0.52], [0, -0.74], [0.5, -0.68]], "#ffffff", 0.09, {op: 0.35});
    return body;
  }},
  mosfet: {height: 9, draw: (art, size) => void tabbed(art, size, {tab: 1.27})},
  "was-mosfet": {height: 9, draw: (art, size) => void tabbed(art, size)},
  "transistor-to126": {height: 8, draw: (art, size) => void tabbed(art, size, {tab: 0.5, notch: false})},
  ...Object.fromEntries(["TDA2030A", "TDA2050", "LM1875", "TDA2003"].map(name => [name.toLowerCase(), formedAmplifier(name, 10, 4.4, 1.27)])),
  tda7297: formedAmplifier("TDA7297", 20.2, 5, 1.6),
  ...Object.fromEntries(["TDA2030A", "TDA2050", "LM1875", "TDA2003", "TDA7297"].map(name =>
    [`was-${name.toLowerCase()}`, {height: 9, draw: (art, size) => void amplifier(name)(art, size)}])),
  "bridge-rectifier": {height: 3, draw(art, {width: w, height: h, pins}) {
    for (const pin of pins) {
      art.rect(Math.sign(pin.x) * (w / 2 + 0.1), pin.z, 1.6, 1.1, {fill: art.metal("tin", 90), stroke: "#565e66", w: 0.07}, 0.1);
    }
    art.block(0, 0, w - 0.06, h - 0.06, PLASTIC, {r: 0.35, bevel: 0.42});
    for (const [text, x, y] of [["+", -1.95, -2.95], ["−", -1.95, 2.95], ["~", 1.95, 3.05], ["~", 1.95, -2.75]]) art.text(text, x, y, 1.3, {color: "#d0d6db"});
    art.text("DF10M", 0, -1.75, 0.95, {color: "#d0d6db"});
    // The bridge itself, printed on it.
    art.path("M0 -1L1.35 0.35L0 1.7L-1.35 0.35Z", {stroke: "#9aa2aa", w: 0.14});
    for (const [x, y, turn] of [[0.68, -0.33, 225], [-0.68, -0.33, 135 + 180], [0.68, 1.03, 315 + 180], [-0.68, 1.03, 45 + 180]]) {
      art.group({x, y, turn}, () => art.path("M-0.26 -0.28L0.26 0L-0.26 0.28Z M0.26 -0.3L0.36 -0.3L0.36 0.3L0.26 0.3Z", {fill: "#d0d6db"}));
    }
  }},
  "crystal-hc49": {height: 3.6, draw(art, {width: w, height: h}) {
    const [W, H] = [w - 0.08, h - 0.08];
    art.rect(0, 0, W, H, {fill: art.linear(["#e4e8eb", "#939ba3", "#5f676f"], 70), stroke: "#454c53", w: 0.09}, H / 2);
    art.rect(0, 0, W - 0.7, H - 0.7, {fill: art.linear([[0, "#8f979f"], [0.12, "#ffffff"], [0.34, "#cdd3d8"], [0.58, "#f1f3f5"], [1, "#9aa2aa"]], 90), stroke: "#7d858d", w: 0.06}, H / 2);
    art.rect(-0.3, -H * 0.27, W - H - 0.4, 0.2, {fill: "#fff", op: 0.95}, 0.1);
    art.text("XTAL", 0, 0.06, 1.3, {color: "#4c535a"});
    return roundRect(0, 0, W, H, H / 2);
  }},
  "ceramic-resonator": {height: 5.5, draw(art, {width: w, height: h}) {
    art.block(0, 0, w - 0.06, h - 0.06, "#e08a2a", {r: 0.75, bevel: 0.38, gloss: 0.3});
    art.shine(`M${-w / 2 + 0.6} ${-h / 2 + 0.35}h${w - 1.6}v0.5h${1.2 - w}z`, 0.5, 90);
    return roundRect(0, 0, w, h, 0.75);
  }},
  ldr: {height: 2.2, draw(art, {width: w}) {
    const r = w / 2 - 0.05;
    art.circle(0, 0, r, {fill: art.linear(["#fbeccb", "#e2c088", "#b98f52"], 60), stroke: "#83602c", w: 0.09});
    art.circle(0, 0, r * 0.84, {fill: art.radial([[0, "#dc7c33"], [0.7, "#c2612a"], [1, "#8f431a"]], {x: 0.42, y: 0.38, r: 0.68})});
    // The cadmium sulphide's track, between two silver combs.
    const track = "M-1.42 -1.2L0.95 -1.2A0.34 0.34 0 0 1 0.95 -0.52L-0.95 -0.52A0.34 0.34 0 0 0 -0.95 0.16L0.95 0.16A0.34 0.34 0 0 1 0.95 0.84L-0.95 0.84A0.34 0.34 0 0 0 -0.95 1.5L0.8 1.5";
    art.path(track, {stroke: "#6e2f10", w: 0.42, cap: "round", op: 0.6});
    art.path(track, {stroke: "#fbe9bf", w: 0.25, cap: "round"});
    for (const side of [-1, 1]) art.circle(side * r * 0.72, side * 0.18, 0.28, {fill: "#eef1f3", stroke: "#8d6a36", w: 0.06});
    art.ellipse(-0.75, -1.05, 1.1, 0.62, {fill: art.radial([[0, "#fff", 0.65], [1, "#fff", 0]]), transform: "rotate(-35 -.75 -1.05)"});
    return circlePath(0, 0, r);
  }},
  thermistor: {height: 3, draw(art, {width: w, height: h}) {
    const [a, b] = [w / 2 - 0.05, h / 2 - 0.05];
    const body = `M${-a} 0A${a} ${b} 0 0 1 ${a} 0A${a} ${b} 0 0 1 ${-a} 0Z`;
    art.path(body, {fill: art.radial([[0, "#6f757c"], [0.5, "#3c4046"], [1, "#17191c"]], {x: 0.38, y: 0.3, r: 0.78}), stroke: "#0d0f11", w: 0.08});
    art.ellipse(0.1, 0.12, a * 0.4, b * 0.42, {fill: "#2f7dd1", stroke: "#1b4f8a", w: 0.07});
    art.ellipse(-0.6, -0.72, 0.65, 0.24, {fill: "#fff", op: 0.5});
    return body;
  }},
  "film-capacitor": {height: 6, draw(art, {width: w, height: h}) {
    art.block(0, 0, w - 0.06, h - 0.06, "#c8323a", {r: 0.28, bevel: 0.3, gloss: 0.22});
    art.shine(`M${-w / 2 + 0.4} ${-h / 2 + 0.32}h${w - 1.4}v0.45h${1 - w}z`, 0.55, 90);
    art.text("MKS 2", 0, 0.12, 1.1, {color: "#fff0ee"});
  }},
  "ir-receiver": {height: 6, draw(art, {width: w, height: h}) {
    // The box, its corners cut, and the lens bulging out of its front.
    const t = -h / 2 + 0.05, front = h * 0.22;
    const box = `M${-w / 2 + 0.55} ${t}L${w / 2 - 0.55} ${t}L${w / 2 - 0.05} ${t + 0.5}L${w / 2 - 0.05} ${front}L${-w / 2 + 0.05} ${front}L${-w / 2 + 0.05} ${t + 0.5}Z`;
    const lens = `M-1.85 ${front - 0.4}A1.85 1.92 0 0 0 1.85 ${front - 0.4}Z`;
    art.path(lens, {fill: art.radial([[0, "#5b4660"], [0.5, "#33283a"], [1, "#0d0b10"]], {x: 0.36, y: 0.3, r: 0.8}), stroke: "#070608", w: 0.09});
    art.ellipse(-0.62, front + 0.5, 0.55, 0.32, {fill: "#fff", op: 0.42});
    art.path(box, {fill: art.linear(["#565b62", "#292c31", "#0f1113"], 62), stroke: "#08090a", w: 0.09});
    art.rect(0, (t + front) / 2 + 0.05, w - 1.1, front - t - 0.85, {fill: art.linear(["#3e4248", "#292c30", "#1f2125"], 62)}, 0.12);
    art.circle(0, -0.95, 0.55, {fill: "#1b1d20", stroke: "#4c5157", w: 0.07});
    art.line([[-w / 2 + 0.8, t + 0.28], [w / 2 - 1.4, t + 0.28]], "#fff", 0.1, {op: 0.3});
    return `${box} ${lens}`;
  }},
  dht22: {height: 9, draw: (art, size) => void dht("#eceae3", "#8f8c80", "DHT22")(art, size)},
  dht11: {height: 6, draw: (art, size) => void dht("#3b92dc", "#1c5f9c", "DHT11")(art, size)},
  "speaker-28": {height: 6, draw: speaker}, "speaker-40": {height: 6, draw: speaker},
  "electret-mic": {height: 6.5, draw(art, {width: w}) {
    const r = w / 2 - 0.06;
    ring(art, 0, 0, r, r * 0.86);
    art.circle(0, 0, r * 0.94, {stroke: "#fff", w: 0.12, op: 0.75});
    // Black felt, its fibres catching the light, over the hole.
    art.circle(0, 0, r * 0.82, {fill: art.radial([[0, "#3b3e43"], [0.6, "#26282c"], [1, "#101113"]], {x: 0.4, y: 0.36, r: 0.72})});
    let fibres = "";
    for (let i = 0; i < 90; i++) {
      const a = i * 2.39996, d = Math.sqrt(i / 90) * r * 0.74;
      const [x, y] = [d * Math.cos(a), d * Math.sin(a)];
      fibres += `M${x} ${y}l${0.24 * Math.cos(a * 3)} ${0.24 * Math.sin(a * 3)}`;
    }
    art.path(fibres, {stroke: "#9298a0", w: 0.07, op: 0.42, cap: "round"});
    return circlePath(0, 0, r);
  }},
  buzzer: {height: 8.5, draw(art, {width: w}) {
    const r = w / 2 - 0.06;
    art.drum(0, 0, r, "#26292d", {bevel: 0.5});
    art.circle(0, 0, r - 0.95, {stroke: "#0d0f11", w: 0.16});
    art.circle(0, 0, r - 1.1, {stroke: "#5a6067", w: 0.08, op: 0.6});
    // Light off its lid.
    art.path(`M${-r * 0.76} ${-r * 0.22}A${r * 0.79} ${r * 0.79} 0 0 1 ${-r * 0.1} ${-r * 0.78}L${-r * 0.05} ${-r * 0.44}A${r * 0.44} ${r * 0.44} 0 0 0 ${-r * 0.43} ${-r * 0.12}Z`, {fill: art.linear([[0, "#fff", 0.13], [0.55, "#fff", 0.05], [1, "#fff", 0]], 40)});
    art.circle(0, 0, 1.28, {fill: art.linear(["#0b0c0e", "#43484e"], 60)});
    art.circle(0, 0, 1, {fill: art.radial([[0, "#000000"], [0.7, "#0a0b0c"], [1, "#1b1d20"]])});
    art.text("+", -2.54, -2.9, 3.1, {color: "#e8ecef"});
    art.text("REMOVE SEAL", 0, 3.3, 0.86, {color: "#8d959d"});
    return circlePath(0, 0, r);
  }},
  "spacer-brass-m3": {height: 5, draw(art, {width: w, height: h}) {
    const hex = [0, 60, 120, 180, 240, 300].map(a => [w / 2 * 0.985 * Math.cos(a * Math.PI / 180), h / 2 * 0.985 * Math.sin(a * Math.PI / 180) / Math.sin(Math.PI / 3)]);
    hexNut(art, hex, "brass");
    art.circle(0, 0, 1.62, {fill: art.linear(["#7c5617", "#fff0bd"], 60), stroke: "#6a4810", w: 0.08});
    art.circle(0, 0, 1.36, {fill: art.radial([[0, "#0c0906"], [0.72, "#1d130a"], [1, "#4c3111"]])});
    for (const r of [1.22, 1.06]) art.path(`M${-r * 0.9} ${r * 0.42}A${r} ${r} 0 0 0 ${r * 0.9} ${r * 0.42}`, {stroke: "#d9ac4c", w: 0.08, op: 0.75});
    return `M${hex.map(p => p.join(" ")).join("L")}Z`;
  }},
};

/** A hex nut's or standoff's faced top: each corner's bevel catching the light its own way. */
export function hexNut(art, points, kind = "nickel", inset = 0.9) {
  const [bright, own, second, dark, deep] = METALS[kind];
  art.poly(points, {fill: own, stroke: darker(deep, 0.45), w: 0.1, join: "round"});
  const inner = points.map(([x, y]) => [x * inset, y * inset]);
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length], [c, d] = [inner[(i + 1) % points.length], inner[i]];
    const lit = -((a[0] + b[0]) * 0.45 + (a[1] + b[1]) * 0.9) / Math.hypot(a[0] + b[0], a[1] + b[1]);
    art.poly([a, b, c, d], {fill: lit > 0.6 ? bright : lit > 0 ? second : lit > -0.6 ? dark : deep});
  });
  const r = Math.hypot(...inner[0]) * 0.985;
  art.poly(inner, {fill: art.linear([bright, own, second, dark], 55)});
  // Its face turned round, where the corners' bevels start.
  art.circle(0, 0, r * 0.88, {stroke: "#fff", w: 0.1, op: 0.45});
}
