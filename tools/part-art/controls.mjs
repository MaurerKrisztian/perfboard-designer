import {circlePath, darker, lighter, roundRect} from "./kit.mjs";
import {knurled, thread} from "./modules.mjs";
import {hexNut} from "./packages.mjs";

// What's pressed, turned and switched.

const hexagon = (r, turn = 0) => [0, 60, 120, 180, 240, 300].map(a => [r * Math.cos((a + turn) * Math.PI / 180), r * Math.sin((a + turn) * Math.PI / 180)]);
const pathOf = points => `M${points.map(p => p.join(" ")).join("L")}Z`;

// A round of small teeth: a knurled edge seen from its end.
function toothed(art, r, teeth, depth, style) {
  const points = Array.from({length: teeth * 2}, (_, i) => {
    const a = i / (teeth * 2) * Math.PI * 2, at = i % 2 ? r : r - depth;
    return [at * Math.cos(a), at * Math.sin(a)];
  });
  return art.poly(points, {join: "round", ...style});
}

// A steel plate over a black base, riveted at its corners.
function plate(art, size, {rivet = 0.36, at = size * 0.38, r = 0.35} = {}) {
  art.rect(0, 0, size, size, {fill: "#15171a", stroke: "#08090a", w: 0.08}, r);
  art.rect(0, 0, size - 0.3, size - 0.3, {fill: art.linear([[0, "#fbfcfd"], [0.28, "#c4cad0"], [0.5, "#eef0f2"], [0.76, "#b3bac1"], [1, "#939ba3"]], 52), stroke: "#707880", w: 0.07}, r * 0.8);
  art.rect(0, 0, size - 0.62, size - 0.62, {stroke: "#fff", w: 0.08, op: 0.65}, r * 0.6);
  for (const x of [-at, at]) for (const y of [-at, at]) {
    art.circle(x, y, rivet, {fill: art.radial([[0, "#4d5359"], [0.7, "#22252a"], [1, "#0f1113"]], {x: 0.36, y: 0.3, r: 0.75})});
  }
}

/** A domed push cap. */
function cap(art, r, color, {height = 1.5, rim = 0.16} = {}) {
  if (height) art.shadeRound(0, 0, r, height);
  art.circle(0, 0, r, {fill: art.linear([lighter(color, 0.38), color, darker(color, 0.48)], 60), stroke: darker(color, 0.62), w: 0.09});
  art.circle(0, 0, r * (1 - rim), {fill: art.radial([[0, lighter(color, 0.42)], [0.5, color], [1, darker(color, 0.22)]], {x: 0.36, y: 0.3, r: 0.82})});
  art.ellipse(-r * 0.3, -r * 0.38, r * 0.36, r * 0.2, {fill: art.radial([[0, "#fff", 0.72], [1, "#fff", 0]]), transform: `rotate(-35 ${Math.round(-r * 30) / 100} ${Math.round(-r * 38) / 100})`});
}

function toggle(art, {width: w, height: h}) {
  // The case under its steel frame.
  art.block(0, 0, w - 0.06, h - 0.06, "#1d4c94", {r: 0.3, bevel: 0.35, gloss: 0.18});
  const frame = [w - 0.9, h - 1.3];
  art.rect(0, 0, ...frame, {fill: art.linear([[0, "#fbfcfd"], [0.25, "#c4cad0"], [0.5, "#eef0f2"], [0.78, "#adb4bc"], [1, "#8d959d"]], 40), stroke: "#59616a", w: 0.09}, 0.25);
  art.rect(0, 0, frame[0] - 0.4, frame[1] - 0.4, {stroke: "#fff", w: 0.09, op: 0.6}, 0.18);
  for (const side of [-1, 1]) art.circle(side * (frame[0] / 2 - 0.9), 0, 0.42, {fill: "#3a3f45", stroke: "#fff", w: 0.06});
  // Nut, bushing, and the bat leaning to the right.
  art.shadeRound(0, 0, 3.3, 2);
  hexNut(art, hexagon(3.55), "nickel");
  art.circle(0, 0, 2.65, {fill: art.metal("nickel", 60), stroke: "#4a5158", w: 0.1});
  for (const r of [2.4, 2.1]) art.circle(0, 0, r, {stroke: "#6d757e", w: 0.1, op: 0.8});
  art.circle(0, 0, 1.85, {fill: art.radial([[0, "#0c0e10"], [0.75, "#1b1e21"], [1, "#555c64"]])});
  const bat = "M-0.75 -0.7L3.4 -1.02A1.02 1.02 0 0 1 3.4 1.02L-0.75 0.7A0.75 0.75 0 0 1 -0.75 -0.7Z";
  art.group({x: 0.55, y: 1.05, op: 0.32}, () => art.path(bat, {fill: "#000"}));
  art.path(bat, {fill: art.linear([[0, "#8a929b"], [0.22, "#f7f8f9"], [0.42, "#ffffff"], [0.6, "#c6ccd2"], [1, "#6d757e"]], 90), stroke: "#4a5158", w: 0.09});
  art.circle(3.4, 0, 0.72, {fill: art.radial([[0, "#ffffff"], [0.6, "#e3e6e9", 0.8], [1, "#c6ccd2", 0]], {x: 0.4, y: 0.34})});
}

function dipSwitch(count) {
  return {height: 5.5, draw(art, {width: w, height: h}) {
    const red = "#cf2f36";
    art.block(0, 0, w - 0.06, h - 0.06, red, {r: 0.35, bevel: 0.4, gloss: 0.2});
    art.rect(0, 0.05, w - 0.95, 4.5, {fill: darker(red, 0.45), stroke: darker(red, 0.65), w: 0.07}, 0.2);
    for (let i = 0; i < count; i++) {
      const x = (i - (count - 1) / 2) * 2.54;
      art.rect(x, 0.05, 1.5, 3.9, {fill: art.linear(["#050607", "#2a2e33"], 90)}, 0.14);
      // Every other one on, as if someone had set it.
      const y = i % 3 === 1 ? -0.95 : 1.05;
      art.rect(x + 0.1, y + 0.18, 1.2, 1.6, {fill: "#000", op: 0.5}, 0.14);
      art.block(x, y, 1.18, 1.56, "#f2eddf", {r: 0.14, bevel: 0.2, gloss: 0.5});
      art.rect(x, y, 0.62, 0.12, {fill: "#8f8a78", op: 0.8});
    }
    art.text("ON", 0, -h / 2 + 1.16, 0.85, {color: "#fff2f0"});
  }};
}

function keypad(rows) {
  const cols = rows[0].length;
  return {height: 0.9, draw(art, {width: w, height: h, pins}) {
    // The ribbon out of its bottom edge, and the socket it ends in.
    const face = 76.8, top = -h / 2, faceY = top + face / 2;
    const [ribbon, foot] = [pins.length * 2.54 - 0.8, h / 2];
    art.rect(0, top + face + (h - face) / 2 - 1.5, ribbon, h - face, {fill: art.linear(["#4c535b", "#767e87", "#5a626a"], 0), stroke: "#2b2f34", w: 0.12});
    for (const pin of pins) art.line([[pin.x, top + face], [pin.x, foot - 5]], "#d5dadf", 0.8, {op: 0.75, cap: "butt"});
    art.block(0, foot - 3.8, pins.length * 2.54, 7.5, "#1f2226", {r: 0.4, bevel: 0.5});
    // Its face: graphite, a hairline round it, the keys' plates raised off it.
    art.rect(0, faceY, w - 0.1, face - 0.1, {fill: art.linear(["#3c4249", "#23272c", "#17191d"], 60), stroke: "#0c0e10", w: 0.16}, 1.6);
    art.rect(0, faceY, w - 2, face - 2, {stroke: "#7f8790", w: 0.18, op: 0.65}, 1.1);
    const pitchX = cols === 4 ? 15.8 : 20, keyW = cols === 4 ? 13.2 : 17, pitchY = 17.4, keyH = 13.75;
    rows.forEach((row, r) => [...row].forEach((key, c) => {
      const x = (c - (cols - 1) / 2) * pitchX, y = faceY + (r - 1.5) * pitchY;
      const color = /[A-D]/.test(key) ? "#d8433b" : /[*#]/.test(key) ? "#2f74d8" : "#eceff1";
      const dark = color === "#eceff1";
      art.shade(x, y, keyW, keyH, 3.5, 1);
      art.rect(x, y, keyW, keyH, {fill: art.linear([lighter(color, 0.3), color, darker(color, 0.16)], 65), stroke: darker(color, 0.45), w: 0.14}, 1.2);
      art.rect(x, y, keyW - 0.9, keyH - 0.9, {stroke: "#fff", w: 0.16, op: dark ? 0.95 : 0.4}, 0.9);
      art.text(key, x, y, 6.4, {color: dark ? "#1d2024" : "#ffffff"});
    }));
    return roundRect(0, faceY, w, face, 1.6) + roundRect(0, (top + face + foot) / 2, pins.length * 2.54, h - face);
  }};
}

export const CONTROLS = {
  potentiometer: {height: 18, draw(art, {width: w, height: h}) {
    // Alps's RK163, lying down: 10.5 mm of case, then its M7 bushing, turned to lie down the page.
    const top = -h / 2, house = 10.5, long = h - house;
    art.group({y: top + house, turn: 90}, () => {
      thread(art, 0.3, 0, long - 0.35, 6.9);
      art.rect(0.3, 0, 0.7, 8.4, {fill: art.linear(["#7d858d", "#fbfcfd", "#aab1b9", "#5e666e"], 90), stroke: "#4a5158", w: 0.08}, 0.15);
      // Its shaft's end, which goes on as long as it's cut.
      art.rect(long - 0.35, 0, 0.6, 5.9, {fill: art.linear([[0, "#7d858d"], [0.2, "#dfe3e7"], [0.4, "#ffffff"], [0.62, "#c4cad0"], [1, "#6d757e"]], 90), stroke: "#4a5158", w: 0.08}, 0.12);
    });
    // From the back: the steel can, the wafer its pins are riveted to, the plastic front.
    art.rect(0, top + house / 2, w - 0.06, house - 0.06, {fill: art.linear(["#4c5157", "#2a2d31", "#121416"], 78), stroke: "#08090a", w: 0.09}, 0.8);
    art.rect(0, top + 2.95, w - 0.3, 5.5, {fill: art.linear([[0, "#8d959d"], [0.14, "#e9ecef"], [0.4, "#bfc6cc"], [0.55, "#f7f8f9"], [0.8, "#b5bcc3"], [1, "#7a828a"]], 0), stroke: "#4a5158", w: 0.09}, 0.6);
    art.rect(0, top + 0.75, w - 1.8, 0.16, {fill: "#fff", op: 0.75});
    art.rect(0, top + 6.2, w - 0.4, 1, {fill: art.linear(["#a4743c", "#6d4820"], 90), stroke: "#3f280f", w: 0.06}, 0.15);
    for (const side of [-1, 1]) art.rect(side * 6, top + 5.9, 2.1, 2.5, {fill: art.linear(["#dfe3e7", "#9aa2aa"], 90), stroke: "#4a5158", w: 0.07}, 0.2);
    return roundRect(0, top + house / 2, w, house, 0.8) + roundRect(0, top + house + long / 2, 7, long, 0.1);
  }},
  "was-potentiometer": {height: 9, draw(art, {width: w, height: h}) {
    const top = -h / 2, house = 4.02;
    // The shaft and bushing out of its front, turned to lie down the page.
    art.group({y: top + house, turn: 90}, () => {
      thread(art, 0.3, 0, 2.55, 4.05);
      art.rect(4.05, 0, 2.55 - 0.1, 2.44, {fill: art.linear([[0, "#7d858d"], [0.2, "#dfe3e7"], [0.4, "#ffffff"], [0.62, "#c4cad0"], [1, "#6d757e"]], 90), stroke: "#4a5158", w: 0.09}, 0.18);
      let grooves = "";
      for (let i = 0; i < 7; i++) grooves += `M2.95 ${-0.93 + i * 0.31}L4.9 ${-0.93 + i * 0.31}`;
      art.path(grooves, {stroke: "#5e666e", w: 0.09, op: 0.8});
      art.rect(5.16, 0, 0.16, 2.2, {fill: "#fff", op: 0.7});
      art.rect(0.28, 0, 0.6, 4.85, {fill: art.linear(["#7d858d", "#fbfcfd", "#aab1b9", "#5e666e"], 90), stroke: "#4a5158", w: 0.08}, 0.15);
    });
    // The can's edge at the back, the case, its wafer at the front.
    const y = top + house / 2;
    art.rect(0, y, w - 0.06, house - 0.06, {fill: art.linear(["#4c5157", "#2a2d31", "#121416"], 78), stroke: "#08090a", w: 0.09}, 0.6);
    art.rect(0, top + 0.55, w - 0.3, 0.98, {fill: art.linear([[0, "#8d959d"], [0.14, "#e9ecef"], [0.4, "#bfc6cc"], [0.55, "#f7f8f9"], [0.8, "#b5bcc3"], [1, "#7a828a"]], 0), stroke: "#4a5158", w: 0.07}, 0.42);
    art.rect(0, top + 0.3, w - 1.4, 0.13, {fill: "#fff", op: 0.75});
    art.rect(4.5, top + 0.55, 0.85, 0.98, {fill: "#5e666e"}, 0.08);
    art.rect(0, top + house - 0.62, w - 0.5, 0.75, {fill: art.linear(["#a4743c", "#6d4820"], 90), stroke: "#3f280f", w: 0.06}, 0.15);
    return roundRect(0, y, w, house, 0.6) + roundRect(0, top + house + 1.3, 4.6, 2.7) + roundRect(0, h / 2 - 1.4, 2.45, 2.75);
  }},
  "potentiometer-dual": {height: 11, draw(art, {width: w, height: h}) {
    const left = -w / 2;
    // From the left: its two wafers' case, the steel can round them, bushing, shaft.
    const [front, bushing] = [left + 9.6, 7.1];
    thread(art, front - 0.1, 0, bushing, 7);
    knurled(art, front + bushing, 0, w / 2 - front - bushing - 0.05, 6);
    let grooves = "";
    for (let i = 0; i < 13; i++) grooves += `M${front + bushing + 0.8} ${-2.7 + i * 0.45}L${w / 2 - 0.9} ${-2.7 + i * 0.45}`;
    art.path(grooves, {stroke: "#5e666e", w: 0.1, op: 0.55});
    // The split across its end that lets a push-on knob grip.
    art.rect(w / 2 - 3.6, 0, 7, 0.5, {fill: "#4a5158"});
    art.block(left + 2.7, 0, 5.3, h - 0.06, "#26292e", {r: 0.35, bevel: 0.4});
    art.rect(left + 1.7, 0, 0.75, h - 0.9, {fill: art.linear(["#a4743c", "#6d4820"], 0), stroke: "#3f280f", w: 0.06});
    art.rect(left + 4.2, 0, 0.75, h - 0.9, {fill: art.linear(["#a4743c", "#6d4820"], 0), stroke: "#3f280f", w: 0.06});
    art.rect(left + 7.4, 0, 4.3, h - 0.06, {fill: art.metal("nickel", 90), stroke: "#4a5158", w: 0.1}, 0.3);
    art.rect(left + 9.35, 0, 0.36, h - 0.3, {fill: "#fff", op: 0.6});
    for (const side of [-1, 1]) art.rect(left + 6.4, side * 3, 1.4, 0.8, {fill: "#7d858d", stroke: "#fff", w: 0.05}, 0.1);
    return roundRect(left + 4.8, 0, 9.6, h, 0.3) + roundRect((left + 9.6 + w / 2) / 2, 0, w - 9.6, 6.4, 0.2);
  }},
  trimmer: {height: 10, draw(art, {width: w, height: h}) {
    art.block(0, 0, w - 0.06, h - 0.06, "#2a6bd4", {r: 0.3, bevel: 0.34, gloss: 0.22});
    art.shine(`M${-w / 2 + 0.6} ${-h / 2 + 0.4}h${w - 1.6}v0.55h${1.6 - w}z`, 0.4, 90);
    const x = -w / 2 + 1.85;
    art.circle(x, 0.1, 1.52, {fill: art.linear(["#0f2c5e", "#4d86e2"], 60)});
    art.screw(x, 0.1, 1.24, "brass", {turn: -32, height: 0});
    art.text("3296W", 1.55, 1.2, 1.15, {color: "#eef4ff"});
  }},
  "rotary-encoder": {height: 7, draw(art, {width: w, height: h, pins}) {
    for (const pin of pins) art.rect(pin.x, pin.z - Math.sign(pin.z) * 0.6, 0.95, 1.6, {fill: art.metal("tin", 0), stroke: "#565e66", w: 0.06}, 0.1);
    const [W, H] = [w - 0.1, h - 1.6];
    art.shade(0, 0, W, H, 3, 0.4, 0.7);
    art.rect(0, 0, W, H, {fill: "#26292e", stroke: "#08090a", w: 0.1}, 0.45);
    art.rect(0, 0, W - 0.5, H - 0.7, {fill: art.linear([[0, "#fbfcfd"], [0.25, "#c0c6cd"], [0.5, "#edf0f2"], [0.78, "#a9b1b9"], [1, "#8a929b"]], 48), stroke: "#59616a", w: 0.09}, 0.35);
    art.rect(0, 0, W - 1, H - 1.2, {stroke: "#fff", w: 0.1, op: 0.55}, 0.25);
    for (const x of [-1, 1]) for (const y of [-1, 1]) art.circle(x * (W / 2 - 1.15), y * (H / 2 - 1.25), 0.42, {fill: art.radial([[0, "#3a3f45"], [1, "#15171a"]]), stroke: "#fff", w: 0.05});
    // The threaded bushing, and the knurled shaft standing out of it.
    art.shadeRound(0, 0, 3.7, 4);
    art.turned(0, 0, 3.7, "nickel", {rim: 0.09});
    for (const r of [3.2, 2.95]) art.circle(0, 0, r, {stroke: "#59616a", w: 0.1, op: 0.7});
    art.shadeRound(0, 0, 2.65, 7);
    toothed(art, 2.75, 30, 0.24, {fill: art.linear(["#ffffff", "#c6ccd2", "#7a828a"], 60), stroke: "#4a5158", w: 0.07});
    art.turned(0, 0, 2.3, "aluminium", {rim: 0.1});
    art.rect(0, 0, 4.4, 0.55, {fill: "#4a5158"}, 0.1);
    art.rect(0, 0.3, 4.3, 0.1, {fill: "#fff", op: 0.7});
    return roundRect(0, 0, W, h, 0.4);
  }},
  "slide-switch": {height: 4, draw(art, {width: w, height: h}) {
    art.rect(0, 0, w - 0.06, h - 0.06, {fill: art.linear([[0, "#fbfcfd"], [0.25, "#c4cad0"], [0.5, "#eef0f2"], [0.78, "#a9b1b9"], [1, "#838b94"]], 60), stroke: "#4a5158", w: 0.09}, 0.32);
    art.rect(0, 0, w - 0.5, h - 0.5, {stroke: "#fff", w: 0.08, op: 0.6}, 0.22);
    art.rect(0, 0, 6.5, 2.2, {fill: art.linear(["#050607", "#23272b"], 90), stroke: "#4a5158", w: 0.08}, 0.2);
    // Its knob, to the left, ribbed for a fingernail.
    art.rect(-1.35, 0.22, 2.9, 1.95, {fill: "#000", op: 0.55}, 0.15);
    art.block(-1.55, 0, 2.75, 1.86, "#33383e", {r: 0.18, bevel: 0.2, gloss: 0.22});
    for (let i = 0; i < 5; i++) {
      art.rect(-2.35 + i * 0.4, 0, 0.13, 1.2, {fill: "#0c0e10"});
      art.rect(-2.23 + i * 0.4, 0, 0.09, 1.2, {fill: "#8d959d", op: 0.8});
    }
  }},
  "push-button": {height: 6, draw(art, {width: w, height: h, pins}) {
    for (const pin of pins) art.rect(pin.x + Math.sign(pin.x) * 0.1, pin.z, 1.15, 1.1, {fill: art.metal("tin", 90), stroke: "#565e66", w: 0.06}, 0.1);
    art.block(0, 0, w - 0.9, h - 0.1, "#24272b", {r: 0.45, bevel: 0.3});
    art.rect(0, 0, w - 1.7, h - 0.8, {fill: art.linear([[0, "#fbfcfd"], [0.28, "#c4cad0"], [0.5, "#eef0f2"], [0.76, "#b3bac1"], [1, "#939ba3"]], 52), stroke: "#59616a", w: 0.08}, 0.35);
    art.rect(0, 0, w - 2.1, h - 1.2, {stroke: "#fff", w: 0.09, op: 0.6}, 0.25);
    for (const x of [-1, 1]) for (const y of [-1, 1]) art.circle(x * 2.95, y * 2.55, 0.36, {fill: art.radial([[0, "#4d5359"], [1, "#15171a"]])});
    art.circle(0, 0, 2.5, {fill: "#121416"});
    cap(art, 2.15, "#e0392f", {height: 3.5});
    return roundRect(0, 0, w - 0.9, h - 0.1, 0.45);
  }},
  "tactile-6x6": {height: 4.3, draw(art, {pins}) {
    for (const pin of pins) {
      const side = Math.sign(pin.x);
      art.rect(pin.x - side * 0.4, pin.z, 1.1, 0.75, {fill: art.metal("tin", 90), stroke: "#565e66", w: 0.06}, 0.12);
    }
    plate(art, 6);
    art.circle(0, 0, 2.02, {fill: "#15171a"});
    cap(art, 1.75, "#f0e9d2", {height: 2.5});
    return roundRect(0, 0, 6, 6, 0.35);
  }},
  "tactile-2pin-6mm": {height: 4.3, draw(art, {width: w}) {
    plate(art, w - 0.06, {rivet: 0.46, at: w * 0.36});
    art.circle(0, 0, 1.82, {fill: "#111315"});
    cap(art, 1.55, "#33373d", {height: 2.5});
    return roundRect(0, 0, w, w, 0.35);
  }},
  "latching-switch": {height: 9, draw(art, {width: w, height: h}) {
    art.block(0, 0, w - 0.06, h - 0.06, "#1f5fb8", {r: 0.35, bevel: 0.42, gloss: 0.2});
    for (const x of [-1, 1]) for (const y of [-1, 1]) art.circle(x * 3.1, y * 3.1, 0.34, {fill: "#123a73", stroke: "#86b0ec", w: 0.06});
    art.rect(0, 0, 4.6, 4.6, {fill: art.linear(["#0c2449", "#3a78d2"], 60)}, 0.3);
    art.rect(0, 0, 4.1, 4.1, {fill: "#0a1526"}, 0.2);
    art.block(0, 0, 3.6, 3.6, "#f0f1f0", {r: 0.3, bevel: 0.38, height: 5.5, gloss: 0.6});
    art.rect(0, 0, 1.5, 0.3, {fill: "#9aa0a6"}, 0.15);
  }},
  "toggle-spdt": {height: 9, draw: (art, size) => void toggle(art, size)},
  "toggle-dpdt": {height: 9, draw: (art, size) => void toggle(art, size)},
  "footswitch-3pdt": {height: 14, draw(art, {width: w, height: h}) {
    art.block(0, 0, w - 0.08, h - 0.08, "#1f5cb4", {r: 0.6, bevel: 0.5, gloss: 0.2});
    const steel = w - 1.3;
    art.shade(0, 0, steel, steel, 4, 0.4, 0.8);
    art.rect(0, 0, steel, steel, {fill: art.linear([[0, "#fbfcfd"], [0.25, "#bcc3ca"], [0.5, "#e9ecef"], [0.78, "#a4acb4"], [1, "#838b94"]], 50), stroke: "#4a5158", w: 0.1}, 0.45);
    art.rect(0, 0, steel - 0.7, steel - 0.7, {stroke: "#fff", w: 0.12, op: 0.6}, 0.35);
    for (const x of [-1, 1]) for (const y of [-1, 1]) art.circle(x * 6.75, y * 6.75, 0.5, {fill: art.radial([[0, "#5a626a"], [1, "#22252a"]]), stroke: "#fff", w: 0.07});
    art.shadeRound(0, 0, 7, 5);
    hexNut(art, hexagon(7.65, 0), "nickel", 0.92);
    art.circle(0, 0, 5.85, {fill: art.metal("nickel", 60), stroke: "#4a5158", w: 0.1});
    for (const r of [5.5, 5.15]) art.circle(0, 0, r, {stroke: "#59616a", w: 0.13, op: 0.75});
    art.shadeRound(0, 0, 4.75, 9);
    // Its cap, polished and domed.
    art.circle(0, 0, 4.75, {fill: art.linear(["#ffffff", "#bcc3ca", "#6d757e"], 60), stroke: "#4a5158", w: 0.1});
    art.circle(0, 0, 4.2, {fill: art.radial([[0, "#ffffff"], [0.3, "#eff1f3"], [0.62, "#b9c0c7"], [0.82, "#dfe3e6"], [1, "#8d959d"]], {x: 0.36, y: 0.32, r: 0.8})});
    art.ellipse(-1.5, -1.8, 1.7, 1, {fill: art.radial([[0, "#fff"], [1, "#fff", 0]]), transform: "rotate(-38 -1.5 -1.8)"});
  }},
  "rocker-switch": {height: 12, draw(art, {width: w, height: h}) {
    art.block(0, 0, w - 0.08, h - 0.08, "#24272b", {r: 0.9, bevel: 0.7, gloss: 0.16});
    const [iw, ih] = [w - 2.9, h - 2.9];
    art.rect(0, 0, iw + 0.3, ih + 0.3, {fill: "#060708"}, 0.5);
    // Two halves meeting in a shallow V: the I side pressed down in shade, the O side up in the light.
    art.path(`M${-iw / 2} ${-ih / 2}L0 ${-ih / 2}L0 ${ih / 2}L${-iw / 2} ${ih / 2}Z`, {fill: art.linear(["#17191c", "#26292d", "#3a3e44"], 0)});
    art.path(`M0 ${-ih / 2}L${iw / 2} ${-ih / 2}L${iw / 2} ${ih / 2}L0 ${ih / 2}Z`, {fill: art.linear(["#33383d", "#555b62", "#7a818a"], 0)});
    art.rect(0, 0, 0.18, ih, {fill: "#0a0b0c"});
    art.rect(iw / 2 - 0.35, 0, 0.4, ih - 0.4, {fill: "#fff", op: 0.42}, 0.15);
    art.rect(iw / 4, -ih / 2 + 0.3, iw / 2 - 0.6, 0.18, {fill: "#fff", op: 0.4});
    art.rect(-iw * 0.27, 0, 0.62, 4.1, {fill: "#ffffff"}, 0.2);
    art.circle(iw * 0.27, 0, 1.65, {stroke: "#ffffff", w: 0.58});
  }},
  "rotary-switch": {height: 11, draw(art, {width: w}) {
    const r = w / 2 - 0.08;
    art.drum(0, 0, r, "#282b30", {bevel: 0.75});
    art.circle(0, 0, r - 1.6, {stroke: "#0d0f11", w: 0.2});
    art.circle(0, 0, r - 1.78, {stroke: "#565c63", w: 0.1, op: 0.7});
    art.block(0, -10.8, 2.8, 3.2, "#1b1d20", {r: 0.35, bevel: 0.35});
    // The stop washer with its tab, the nut, the bushing, the D shaft.
    art.shadeRound(0, 0, 8.2, 1);
    art.group({turn: -38.6}, () => art.rect(9, 0, 3.6, 1.55, {fill: art.metal("steel", 90), stroke: "#4a5158", w: 0.1}, 0.2));
    art.turned(0, 0, 8.2, "steel", {rim: 0.05});
    art.shadeRound(0, 0, 7, 3);
    hexNut(art, hexagon(8.05), "nickel", 0.9);
    art.circle(0, 0, 4.75, {fill: art.metal("nickel", 60), stroke: "#4a5158", w: 0.1});
    for (const at of [4.42, 4.08]) art.circle(0, 0, at, {stroke: "#59616a", w: 0.13, op: 0.75});
    art.shadeRound(0, 0, 3, 8);
    const shaft = "M1.5 -2.6A3 3 0 1 0 1.5 2.6Z";
    art.path(shaft, {fill: art.linear(["#ffffff", "#c6ccd2", "#8d959d"], 60), stroke: "#4a5158", w: 0.1});
    art.path("M1.25 -2.25A2.6 2.6 0 1 0 1.25 2.25Z", {fill: art.linear([[0, "#cfd4d9"], [0.4, "#f3f5f7"], [0.7, "#cfd4d9"], [1, "#a9b1b9"]], 110)});
    return circlePath(0, 0, r);
  }},
  "panel-button-red": {height: 9, draw: (art, size) => panelButton(art, size, "#dc332c")},
  "panel-button-black": {height: 9, draw: (art, size) => panelButton(art, size, "#33373c")},
  "dip-switch-2": dipSwitch(2), "dip-switch-4": dipSwitch(4), "dip-switch-8": dipSwitch(8),
  "keypad-4x4": keypad(["123A", "456B", "789C", "*0#D"]), "keypad-3x4": keypad(["123", "456", "789", "*0#"]),
};

function panelButton(art, {width: w}, color) {
  const hex = hexagon(w / 2 - 0.08);
  hexNut(art, hex, "nickel");
  art.circle(0, 0, 4.95, {fill: art.metal("nickel", 60), stroke: "#4a5158", w: 0.1});
  art.circle(0, 0, 4.6, {fill: "#1b1e21"});
  cap(art, 4.25, color, {height: 5, rim: 0.14});
  return pathOf(hex);
}
