import {circlePath, darker, lighter, roundRect} from "./kit.mjs";

// What powers a board, what switches its loads, and what moves or shows something: batteries, a fuse, a
// relay, a transformer, motors, speakers, LED displays.

// A tube lying along x: `stops` are its own colour from its top edge to its bottom one.
const tube = color => [[0, darker(color, 0.55)], [0.14, darker(color, 0.12)], [0.3, lighter(color, 0.5)], [0.42, lighter(color, 0.12)], [0.7, darker(color, 0.18)], [1, darker(color, 0.62)]];

// A cell lying along x, its positive end toward `plus` (1 right, -1 left).
function cell(art, x, y, length, d, plus, {color = "#1f8a4c", name, text = "#ffffff", wrap = 0.72, cap = "#c9a24a"} = {}) {
  art.group({x, y}, () => {
    art.rect(0, 0, length, d, {fill: art.linear(tube("#c8ced4"), 90), stroke: "#33383d", w: 0.12}, d * 0.06);
    art.rect(plus * (length / 2 + 0.55), 0, 1.3, d * 0.36, {fill: art.linear(tube("#d5dade"), 90), stroke: "#33383d", w: 0.1}, 0.3);
    const wide = length - 1.6;
    art.rect(-plus * 0.3, 0, wide, d - 0.1, {fill: art.linear(tube(color), 90)}, 0.4);
    art.rect(plus * (wide / 2 - wide * (1 - wrap) / 2 - 0.3), 0, wide * (1 - wrap), d - 0.1, {fill: art.linear(tube(cap), 90)}, 0.4);
    if (name) art.text(name, -plus * length * 0.13, 0.2, d * 0.32, {color: text, width: length * 0.52});
    art.text("+", plus * (length / 2 - length * 0.11), 0, d * 0.42, {color: "#2a2208"});
    art.text("−", -plus * (length / 2 - length * 0.07), 0, d * 0.42, {color: text});
    art.rect(0, -d * 0.24, length - 3, d * 0.07, {fill: "#fff", op: 0.42}, d * 0.035);
  });
}

const spring = (art, x, y, d) => {
  let coil = `M${x} ${y - d / 2}`;
  for (let i = 1; i <= 7; i++) coil += `L${x + (i % 2 ? 1.6 : 0)} ${y - d / 2 + d * i / 7}`;
  art.path(coil, {stroke: "#4a5158", w: 0.62, join: "round", cap: "round"});
  art.path(coil, {stroke: "#eef1f4", w: 0.36, join: "round", cap: "round"});
};

const wire = (art, d, color, w = 1.2) => {
  art.path(d, {stroke: darker(color, 0.6), w: w + 0.18, cap: "round", join: "round"});
  art.path(d, {stroke: color, w, cap: "round", join: "round"});
  art.group({y: -w * 0.2}, () => art.path(d, {stroke: lighter(color, 0.55), w: w * 0.24, cap: "round", join: "round", op: 0.8}));
};
const bareEnd = (art, points) => {
  art.line(points, "#59616a", 0.66);
  art.line(points, "#e3e6e9", 0.44);
};

const SEGMENTS = {a: [0, -1, 0], b: [1, -0.5, 1], c: [1, 0.5, 1], d: [0, 1, 0], e: [-1, 0.5, 1], f: [-1, -0.5, 1], g: [0, 0, 0]};
// One digit of a seven-segment display round x, its segments `s` mm of the way out.
function digit(art, x, lit) {
  const [hw, hh, t] = [3.1, 6.05, 1.3], lean = -0.13;
  const shape = (cx, cy, long, up) => {
    const [l, w] = [long / 2 - 0.16, t / 2];
    const points = [[-l, 0], [-l + w, -w], [l - w, -w], [l, 0], [l - w, w], [-l + w, w]].map(([a, b]) => up ? [b, a] : [a, b]);
    return points.map(([a, b]) => [x + cx + a + (cy + b) * lean, cy + b]);
  };
  for (const [name, [sx, sy, up]] of Object.entries(SEGMENTS)) {
    const points = shape(sx * hw, sy * hh, up ? hh : hw * 2, up);
    const on = lit.includes(name);
    if (on) art.poly(points, {stroke: "#ff3b30", w: 0.95, op: 0.2, join: "round"});
    art.poly(points, on ? {fill: art.radial([[0, "#ffd0c4"], [0.35, "#ff6a58"], [1, "#f0261d"]], {r: 0.75}), stroke: "#ff8a7c", w: 0.1, join: "round"} : {fill: "#3f1b1d", stroke: "#573033", w: 0.06, join: "round"});
  }
  const [dx, dy] = [x + 4.35, hh + 0.1];
  if (lit.includes(".")) art.circle(dx, dy, 1.15, {fill: "#ff3b30", op: 0.22});
  art.circle(dx, dy, 0.72, lit.includes(".") ? {fill: art.radial([[0, "#ffd0c4"], [0.45, "#ff5a48"], [1, "#f0261d"]])} : {fill: "#3f1b1d", stroke: "#573033", w: 0.06});
}

const sevenSegment = digits => ({height: 8, draw(art, {width: w, height: h}) {
  art.block(0, 0, w - 0.08, h - 0.08, "#e9e6df", {r: 0.35, bevel: 0.32, gloss: 0.5});
  const face = 13.6;
  art.rect(0, 0, w - 0.9, face + 0.9, {fill: art.linear(["#34363b", "#1b1c1f", "#101113"], 60), stroke: "#08090a", w: 0.1}, 0.3);
  digits.forEach((lit, i) => digit(art, (i - (digits.length - 1) / 2) * 12.6 - 0.5, lit));
  // Its face is glossy: a wide pale band over the digits.
  art.shine(`M${-w / 2 + 0.5} ${-face / 2 - 0.4}L${-w / 2 + w * 0.42} ${-face / 2 - 0.4}L${-w / 2 + w * 0.2} ${face / 2 + 0.4}L${-w / 2 + 0.5} ${face / 2 + 0.4}Z`, 0.1, 30);
}});

export function hiLink({hiLink: {height, rating, inline}, fallbackLabel, bodyColor, pinLabels}) {
  return {height, draw(art, {width: w, height: h, pins}) {
    art.block(0, 0, w, h, bodyColor, {r: 0.6, bevel: 0.55});
    const color = "#f3f2ee", y = inline ? -2.7 : 0;
    art.text("Hi-Link", 0, y - 2.2, 3.4, {color});
    art.rect(0, y, 16, 0.16, {fill: color});
    art.text(rating, 0, y + 1.5, 1.7, {color});
    art.text(fallbackLabel, 0, y + 4, 2, {color});
    pins.forEach(({x, z}, i) => {
      const row = inline ? 6 : z;
      art.circle(x, row, 0.42, {fill: color});
      art.text(pinLabels[i], inline ? x : x - Math.sign(x) * 2.4, inline ? row - 1.7 : row, inline ? 1.1 : 1.25, {color});
    });
    return roundRect(0, 0, w, h, 0.6);
  }};
}

// RECOM's little potted box: its name is on its front, and only the maker's stands out of its top.
const recomR78e = {height: 10.4, draw(art, {width: w, height: h, label}) {
  art.block(0, 0, w, h, "#26282c", {r: 0.35, bevel: 0.32, gloss: 0.1});
  art.rect(0, -2.65, 8.2, 1.8, {stroke: "#4c5057", w: 0.14}, 0.1);
  art.text("RECOM", 0, -2.65, 1.35, {color: "#5a5f67", width: 7.4});
  art.text(label, 0, -0.75, 1.45, {color: "#e2e6ea", width: w - 1.4});
  return roundRect(0, 0, w, h, 0.35);
}};

const mornsun = {height: 10.16, draw(art, {width: w, height: h, label}) {
  art.block(0, 0, w, h, "#232732", {r: 0.3, bevel: 0.3});
  art.text("MORNSUN", 0, -1.65, 1.3, {color: "#bec5ce", width: 8});
  art.text(label, 0, -0.05, 1.2, {color: "#f4f4eb", width: w - 1.2});
  return roundRect(0, 0, w, h, 0.3);
}};

export const POWER = {
  "b0505s-1wr3": mornsun,
  "b0512s-1wr3": mornsun,
  "r-78e3v3": recomR78e,
  "r-78e5v0": recomR78e,
  "r-78e12": recomR78e,
  "seven-segment": sevenSegment(["abcdefg."]),
  "seven-segment-4": sevenSegment(["bc", "abged.", "abcdg", "bcfg"]),
  "led-bargraph-10": {height: 8, draw(art, {width: w, height: h}) {
    art.block(0, 0, w - 0.06, h - 0.06, "#2a2d32", {r: 0.3, bevel: 0.35});
    // A corner cut off marks pin 1.
    art.poly([[-w / 2, h / 2], [-w / 2 + 1.1, h / 2], [-w / 2, h / 2 - 1.1]], {fill: "#9aa2aa"});
    for (let i = 0; i < 10; i++) {
      const x = (i - 4.5) * 2.54, color = i < 6 ? "#35d070" : i < 8 ? "#ffc130" : "#ff4a3c";
      art.rect(x, 0, 2.05, 5.6, {fill: color, op: 0.2}, 0.4);
      art.rect(x, 0, 1.52, 5.08, {fill: art.radial([[0, lighter(color, 0.75)], [0.5, lighter(color, 0.12)], [1, darker(color, 0.12)]], {r: 0.72}), stroke: darker(color, 0.45), w: 0.07}, 0.12);
      art.rect(x - 0.42, -0.3, 0.2, 3.6, {fill: "#fff", op: 0.4}, 0.1);
    }
  }},
  "rgb-led": {height: 8.6, draw(art, {height: h, pins}) {
    for (const pin of pins) {
      const x = Math.sign(pin.x) * 0.9;
      art.line([[pin.x, pin.z], [x, 0]], "#6d757e", 0.5);
      art.line([[pin.x, pin.z], [x, 0]], "#d5dade", 0.34);
    }
    const r = h / 2 - 0.05, flat = -r * 0.82;
    const flange = `M${flat} ${-Math.sqrt(r * r - flat * flat)}A${r} ${r} 0 1 1 ${flat} ${Math.sqrt(r * r - flat * flat)}Z`;
    art.path(flange, {fill: art.linear(["#ffffff", "#dfe4ea", "#a4adb8"], 60), stroke: "#7d8792", w: 0.09, op: 0.96});
    const dome = r * 0.84;
    art.circle(0, 0, dome, {fill: "#eef2f6"});
    // Three dice glowing through the diffused dome, mixing in its middle.
    for (const [x, y, color] of [[0, -0.95, "#ff3b3b"], [-0.95, 0.72, "#2fe07a"], [0.95, 0.72, "#3f8cff"]]) {
      art.circle(x, y, dome * 0.72, {fill: art.radial([[0, color, 0.95], [0.5, color, 0.55], [1, color, 0]])});
    }
    art.circle(0, 0, dome, {fill: art.radial([[0, "#ffffff", 0.85], [0.28, "#ffffff", 0.18], [0.75, "#ffffff", 0], [1, "#5b6b80", 0.4]])});
    art.circle(0, 0, dome, {stroke: "#fff", w: 0.12, op: 0.8});
    art.ellipse(-0.85, -1.15, 0.85, 0.46, {fill: art.radial([[0, "#fff", 0.95], [1, "#fff", 0]]), transform: "rotate(-38 -.85 -1.15)"});
    return flange;
  }},
  // The holder's floor between its insulating side walls, open at the ends, where its contacts come out.
  "fuse-holder": {height: 12.7, draw(art, {width: w, height: h}) {
    art.block(0, 0, w - 0.08, h - 0.08, "#24272b", {r: 0.4, bevel: 0.35});
    art.rect(0, 0, w - 1.4, h - 2.2, {fill: "#0d0f11"}, 0.3);
    art.rect(0, 0, 9, h - 2.2, {fill: art.linear(["#1a1c20", "#0a0b0d"], 90)}, 0.2);
    // The glass, its wire and the filler's shimmer, between two nickelled caps in their clips.
    art.rect(0, 0, 15.6, 3.1, {fill: art.linear([[0, "#5d7280"], [0.18, "#cfe3ee"], [0.32, "#ffffff"], [0.46, "#bcd3e0"], [0.8, "#7f97a6"], [1, "#43535f"]], 90), op: 0.9});
    art.line([[-7.6, 0.1], [-3, 0.35], [2.5, -0.05], [7.6, 0.15]], "#3f454b", 0.22);
    art.rect(0, -0.85, 14.6, 0.36, {fill: "#fff", op: 0.9}, 0.18);
    for (const side of [-1, 1]) {
      art.rect(side * 8.6, 0, 4.2, 6.2, {fill: art.linear(tube("#aeb5bb"), 90), stroke: "#4a5158", w: 0.09}, 0.3);
      art.rect(side * 8.2, 0, 4.6, 5.2, {fill: art.linear(tube("#d3d8dd"), 90), stroke: "#4a5158", w: 0.09}, 0.3);
      art.rect(side * 8.4, 0, 1.6, 6.4, {fill: art.linear(tube("#cfd5da"), 90), stroke: "#4a5158", w: 0.09}, 0.25);
      art.rect(side * 10.85, 0, 0.7, 3, {fill: art.metal("tin", 90), stroke: "#4a5158", w: 0.08}, 0.15);
    }
  }},
  "was-fuse-holder": {height: 8, draw(art, {width: w, height: h}) {
    art.block(0, 0, w - 0.08, h - 0.08, "#24272b", {r: 0.4, bevel: 0.4});
    art.rect(0, 0, w - 5.4, h - 1.5, {fill: "#0d0f11"}, 0.3);
    // The glass, its wire and the filler's shimmer, between two nickelled caps in their clips.
    art.rect(0, 0, 15.6, 3.1, {fill: art.linear([[0, "#5d7280"], [0.18, "#cfe3ee"], [0.32, "#ffffff"], [0.46, "#bcd3e0"], [0.8, "#7f97a6"], [1, "#43535f"]], 90), op: 0.9});
    art.line([[-7.6, 0.1], [-3, 0.35], [2.5, -0.05], [7.6, 0.15]], "#3f454b", 0.22);
    art.rect(0, -0.85, 14.6, 0.36, {fill: "#fff", op: 0.9}, 0.18);
    for (const side of [-1, 1]) {
      art.rect(side * 9, 0, 3.6, 3.5, {fill: art.linear(tube("#d3d8dd"), 90), stroke: "#4a5158", w: 0.09}, 0.25);
      art.rect(side * 8.6, 0, 1.5, h - 0.7, {fill: art.linear(tube("#cfd5da"), 90), stroke: "#4a5158", w: 0.09}, 0.2);
      art.rect(side * 11.4, 0, 1.1, h - 1.6, {fill: art.metal("tin", 90), stroke: "#4a5158", w: 0.08}, 0.15);
    }
  }},
  // A round holder, the cell in it, its clip up from the + pin on a tab at the left. The − pin is under the cell.
  "coin-cell-holder": {height: 9, draw(art, {width: w, height: h}) {
    const r = h / 2 - 0.08, x = w / 2 - h / 2, edge = -w / 2 + 0.08, tab = 3.75;
    const outline = `M${edge} ${-tab}L${x - Math.sqrt(r * r - tab * tab)} ${-tab}A${r} ${r} 0 1 1 ${x - Math.sqrt(r * r - tab * tab)} ${tab}L${edge} ${tab}Z`;
    art.path(outline, {fill: art.linear(["#4a4d52", "#26292e", "#151719"], 60), stroke: "#0f1012", w: 0.1, join: "round"});
    art.circle(x, 0, 10.25, {fill: "#0a0b0d"});
    art.turned(x, 0, 10, "nickel", {height: 1.6, rim: 0.07});
    art.circle(x, 0, 8.6, {stroke: "#8a929b", w: 0.16, op: 0.75});
    art.text("+", x, -5.2, 4.4, {color: "#555d65"});
    art.text("CR2032", x + 1.6, 0.2, 2.5, {color: "#555d65"});
    art.text("3V LITHIUM", x + 0.8, 3.7, 1.5, {color: "#6d757e"});
    // The contact spring over its edge.
    const tip = x - 5.8;
    art.group({x: 0.4, y: 0.6, op: 0.35}, () => art.path(`M${edge + 0.3} -1.7L${tip - 2.2} -1.7L${tip} 0L${tip - 2.2} 1.7L${edge + 0.3} 1.7Z`, {fill: "#000"}));
    art.path(`M${edge + 0.2} -1.8L${tip - 2.2} -1.8L${tip} 0L${tip - 2.2} 1.8L${edge + 0.2} 1.8Z`, {fill: art.linear(tube("#ccd2d8"), 90), stroke: "#4a5158", w: 0.11, join: "round"});
    art.circle(tip - 1.6, 0, 0.5, {fill: "#7d858d", stroke: "#fff", w: 0.07});
    return outline;
  }},
  "was-coin-cell-holder": {height: 5.5, draw(art, {width: w, height: h}) {
    const r = h / 2 - 0.08;
    art.drum(0, 0, r, "#26292e", {bevel: 0.7});
    art.circle(0.6, 0, 10.25, {fill: "#0a0b0d"});
    art.turned(0.6, 0, 10, "nickel", {height: 1.6, rim: 0.07});
    art.circle(0.6, 0, 8.6, {stroke: "#8a929b", w: 0.16, op: 0.75});
    art.text("+", 0.6, -5.2, 4.4, {color: "#555d65"});
    art.text("CR2032", 2.2, 0.2, 2.5, {color: "#555d65"});
    art.text("3V LITHIUM", 1.4, 3.7, 1.5, {color: "#6d757e"});
    // The contact spring over its edge.
    art.group({x: 0.4, y: 0.6, op: 0.35}, () => art.path(`M${-w / 2 + 0.2} -1.7L-7.2 -1.7L-5 0L-7.2 1.7L${-w / 2 + 0.2} 1.7Z`, {fill: "#000"}));
    art.path(`M${-w / 2 + 0.1} -1.8L-7.4 -1.8L-5.2 0L-7.4 1.8L${-w / 2 + 0.1} 1.8Z`, {fill: art.linear(tube("#ccd2d8"), 90), stroke: "#4a5158", w: 0.11, join: "round"});
    art.circle(-6.8, 0, 0.5, {fill: "#7d858d", stroke: "#fff", w: 0.07});
    art.rect(w / 2 - 1.1, 0, 1.9, 3.2, {fill: art.metal("nickel", 90), stroke: "#4a5158", w: 0.1}, 0.2);
    return circlePath(0, 0, r);
  }},
  "battery-2xaa": {height: 15, pins: true, draw(art, {width: w, height: h, pins}) {
    art.block(0, 0, w - 0.1, h - 0.1, "#1f2226", {r: 0.8, bevel: 0.8});
    for (const [y, plus] of [[-7.85, -1], [7.85, 1]]) {
      art.rect(-1.6, y, w - 6.4, 14.9, {fill: art.linear(["#050607", "#2a2e33"], 90)}, 0.8);
      cell(art, -2.3, y, 48.6, 13.9, plus, {name: "AA 1.5V", color: "#24282d", wrap: 0.7, cap: "#cf8f3a"});
      spring(art, plus < 0 ? 22.4 : -28.2, y, 7.6);
      art.rect(plus < 0 ? -28.4 : 23.6, y, 0.7, 8, {fill: art.metal("nickel", 90)}, 0.2);
    }
    // Its own two leads out to the board.
    for (const [pin, color] of [[pins[0], "#d63a32"], [pins[1], "#2b2e33"]]) {
      art.joint(pin.x, pin.z, {r: 1.05});
      art.text(color === "#d63a32" ? "+" : "−", pin.x, pin.z + 2.4, 2.2, {color: "#dfe3e7"});
    }
  }},
  "battery-18650": {height: 19, draw(art, {width: w, height: h, pins}) {
    art.block(0, 0, w - 0.1, h - 0.1, "#1f2226", {r: 0.7, bevel: 0.8});
    art.rect(0, 0, w - 7, h - 1.9, {fill: art.linear(["#050607", "#2a2e33"], 90)}, 0.8);
    cell(art, 0.6, 0, 64.6, 18, -1, {name: "18650  3.7V", color: "#7a43c2", wrap: 0.95, cap: "#d9dde1"});
    spring(art, 33.2, 0, 8);
    for (const pin of pins) art.rect(pin.x, 0, 2.4, 7, {fill: art.metal("nickel", 90), stroke: "#4a5158", w: 0.1}, 0.3);
    art.text("+", -w / 2 + 3, -7, 2.6, {color: "#dfe3e7"});
    art.text("−", w / 2 - 3, -7, 2.6, {color: "#dfe3e7"});
  }},
  "battery-9v": {height: 17, draw(art, {width: w, height: h, pins}) {
    const left = -w / 2, body = 48.3;
    for (const [pin, color] of [[pins[0], "#d8362e"], [pins[1], "#2f3338"]]) {
      wire(art, `M${left + 55} ${pin.z}L${left + 58.2} ${pin.z}`, color, 1.7);
      bareEnd(art, [[left + 58.6, pin.z], [pin.x + 0.6, pin.z]]);
    }
    art.rect(left + body / 2, 0, body - 0.1, h - 0.1, {fill: art.linear([[0, "#4a5158"], [0.08, "#c3c9cf"], [0.2, "#f7f8f9"], [0.5, "#ccd2d7"], [0.85, "#9aa2aa"], [1, "#4a5158"]], 90), stroke: "#33383d", w: 0.16}, 1.2);
    // Its printed jacket: dark, a copper-coloured end, a bolt.
    const jacket = [left + 1.5, body - 3];
    const dark = [[0, "#07090c"], [0.12, "#232a35"], [0.24, "#56627a"], [0.36, "#2b3342"], [0.8, "#141922"], [1, "#050608"]];
    art.rect(jacket[0] + jacket[1] / 2, 0, jacket[1], h - 0.2, {fill: art.linear(dark, 90)});
    art.rect(jacket[0] + 5.6, 0, 11.2, h - 0.2, {fill: art.linear(tube("#c9803a"), 90)});
    art.rect(jacket[0] + 11.6, 0, 0.5, h - 0.2, {fill: "#f3c98f", op: 0.9});
    art.text("9V", left + 25, 0.2, 13, {color: "#ffffff"});
    art.path(`M${left + 8.6} -7.2L${left + 4.6} 1.1L${left + 7} 1.1L${left + 5.8} 7.4L${left + 10.4} -1.6L${left + 7.8} -1.6Z`, {fill: "#ffffff", op: 0.95, join: "round"});
    art.text("ALKALINE", left + 25, 9.2, 2, {color: "#aeb8c8", spacing: 0.3});
    art.text("+", left + 44, -6.35, 4.2, {color: "#ffffff"});
    art.text("−", left + 44, 6.35, 4.2, {color: "#ffffff"});
    // The snap over its terminals.
    const sx = left + body + 4.1;
    art.shade(sx, 0, 8, h - 2.6, 5, 0.8, 0.8);
    art.block(sx, 0, 8, h - 2.6, "#1c1f23", {r: 1, bevel: 0.7});
    art.rect(sx, 0, 5.4, h - 5.6, {stroke: "#4c5157", w: 0.16, op: 0.7}, 0.6);
    return roundRect(left + body / 2, 0, body, h, 1.2) + roundRect(sx, 0, 8, h - 2.6, 1);
  }},
  "relay-dpdt": {height: 11.5, draw(art, {width: w, height: h}) {
    art.block(0, 0, w - 0.06, h - 0.06, "#e8862a", {r: 0.4, bevel: 0.45, gloss: 0.24});
    art.shine(`M${-w / 2 + 0.7} ${-h / 2 + 0.6}h${w - 1.8}v0.9h${1.8 - w}z`, 0.45, 90);
    const ink = "#3b1c03";
    art.rect(-w / 2 + 1.2, 3.8, 0.4, 1.7, {fill: ink});
    art.text("G5V-2", -4.4, -2.4, 2.5, {color: ink});
    art.text("DC5V", 4.9, -2.4, 1.9, {color: ink});
  }},
  "transformer-ei30": {height: 24, draw(art, {width: w, height: h, pins}) {
    art.block(0, 0, w - 0.1, h - 0.1, "#23262a", {r: 0.6, bevel: 0.7});
    for (const pin of pins) art.circle(pin.x, pin.z, 1.1, {fill: "#0c0e10", stroke: "#4c5157", w: 0.1});
    // The core's laminations, on edge, round a winding wrapped in yellow tape.
    const [cw, ch] = [w - 3.6, 21];
    art.shade(0, 0, cw, ch, 5, 0.3, 0.8);
    art.rect(0, 0, cw, ch, {fill: art.linear(["#aab1b9", "#7b838c", "#59616a"], 60), stroke: "#33383d", w: 0.12}, 0.3);
    let sheets = "";
    for (let x = -cw / 2 + 0.6; x < cw / 2 - 0.3; x += 0.55) sheets += `M${x} ${-ch / 2 + 0.2}L${x} ${ch / 2 - 0.2}`;
    art.path(sheets, {stroke: "#33383d", w: 0.14, op: 0.6});
    art.block(0, 0, cw - 5.5, ch - 4.4, "#e9b93a", {r: 0.6, bevel: 0.7, height: 6, gloss: 0.3});
    art.text("EI 30/23", 0, -4.6, 2.7, {color: "#4a3505"});
    art.text("PRI 230V~", 0, 0.4, 2, {color: "#4a3505"});
    art.text("SEC 9V~ 2.8VA", 0, 3.9, 1.8, {color: "#4a3505"});
    art.rect(0, -1.9, 13, 0.16, {fill: "#4a3505", op: 0.7});
  }},
  // Standing on its pins, as it's used: its board on edge along the top, the two cans out of its front.
  "hc-sr04": {height: 20, pins: true, draw(art, {width: w, height: h, pins}) {
    const top = -h / 2, board = 2.35;
    for (const [side, letter] of [[-1, "T"], [1, "R"]]) {
      const x = side * 13, [d, depth] = [16, h - board - 0.15], y = top + board + depth / 2;
      art.rect(x, y, d, depth, {fill: art.linear([[0, "#59616a"], [0.1, "#aeb6be"], [0.26, "#ffffff"], [0.42, "#d3d8dd"], [0.6, "#eceff1"], [0.86, "#8d959d"], [1, "#4a5158"]], 0), stroke: "#33383d", w: 0.12}, 0.5);
      // Its rim rolled over the black mesh at its mouth.
      art.rect(x, h / 2 - 1.45, d - 0.15, 0.2, {fill: "#4a5158", op: 0.7});
      art.rect(x, h / 2 - 1.2, d - 0.15, 0.16, {fill: "#fff", op: 0.7});
      art.rect(x, h / 2 - 0.42, d - 1, 0.62, {fill: "#15171a"}, 0.2);
      art.rect(x, top + board + 0.75, d + 0.3, 1.4, {fill: art.linear([[0, "#4a5158"], [0.28, "#f3f5f6"], [0.6, "#c4cad0"], [1, "#4a5158"]], 0), stroke: "#33383d", w: 0.08}, 0.2);
      art.text(letter, x, y - 0.1, 4.2, {color: "#626a72"});
    }
    // The crystal's can between them.
    art.group({y: top + board + 1.9}, () => {
      art.rect(0, 0, 9.4, 3.6, {fill: art.linear([[0, "#7d858d"], [0.25, "#ffffff"], [0.6, "#c6ccd2"], [1, "#6d757e"]], 90), stroke: "#4a5158", w: 0.1}, 0.9);
      art.text("4.000", 0, 0.1, 1.7, {color: "#59616a"});
    });
    // The board seen on edge: its mask, the laminate's cut edge, the pins' joints.
    art.rect(0, top + board / 2 + 0.03, w - 0.1, board, {fill: art.linear(["#3f74c8", "#1a4fa0", "#123a78"], 90), stroke: "#0b2348", w: 0.1}, 0.25);
    art.rect(0, top + board - 0.16, w - 0.5, 0.16, {fill: "#cfd9a8", op: 0.55});
    pins.forEach((pin, i) => art.joint(pin.x, pin.z, {square: i === 0, r: 0.95}));
    return roundRect(0, top + board / 2, w, board, 0.2) + roundRect(-13, board / 2, 16, h - board, 0.4) + roundRect(13, board / 2, 16, h - board, 0.4);
  }},
  "servo-sg90": {height: 22, draw(art, {width: w, height: h, pins}) {
    const left = -w / 2, blue = "#2f78e8";
    // Its cable, from the case's end to three pins.
    [["#7a4522", pins[0]], ["#dc322b", pins[1]], ["#f1922a", pins[2]]].forEach(([color, pin], i) => {
      const from = (i - 1) * 1.02;
      wire(art, `M${left + 26} ${from}L${left + 30.2} ${from}C${left + 32} ${from} ${left + 32} ${pin.z} ${left + 33.4} ${pin.z}`, color, 0.95);
      bareEnd(art, [[left + 33.5, pin.z], [pin.x + 0.3, pin.z]]);
    });
    // The two ears it's screwed down by, the case between them.
    art.block(left + 16.1, 0, 32, h - 0.1, darker(blue, 0.14), {r: 0.35, bevel: 0.35, gloss: 0.2});
    for (const x of [left + 2.45, left + 29.8]) {
      art.circle(x, 0, 1.05, {fill: "#07101f", stroke: lighter(blue, 0.4), w: 0.09});
      art.rect(x < 0 ? x - 1.3 : x + 1.3, 0, 2, 0.8, {fill: "#07101f"});
    }
    art.shade(left + 16.1, 0, 22.4, h - 0.2, 4, 0.5, 0.8);
    art.block(left + 16.1, 0, 22.4, h - 0.1, blue, {r: 0.5, bevel: 0.5, gloss: 0.28});
    art.text("SG90", left + 23.4, -4.1, 1.7, {color: "#e6efff"});
    art.text("9g", left + 24.7, 4.1, 1.5, {color: "#e6efff"});
    art.group({x: left + 10.76}, () => {
      art.drum(6.4, 0, 2.7, blue, {bevel: 0.35, height: 2, gloss: 0.3});
      art.drum(0, 0, 5.6, blue, {bevel: 0.45, height: 3, gloss: 0.3});
      // The horn on its splined shaft, its row of holes.
      const horn = "M0 -2.8L15 -1.6A1.6 1.6 0 0 1 15 1.6L0 2.8A2.8 2.8 0 1 1 0 -2.8Z";
      art.group({x: 0.6, y: 1, op: 0.3}, () => art.path(horn, {fill: "#000"}));
      art.path(horn, {fill: art.linear(["#ffffff", "#f1f3f4", "#c9ced4"], 80), stroke: "#9aa2aa", w: 0.1, join: "round"});
      art.path("M0.6 -2.35L14.8 -1.25", {stroke: "#fff", w: 0.16, cap: "round"});
      for (let i = 0; i < 6; i++) art.circle(4.4 + i * 2, 0, 0.42, {fill: "#56606c", stroke: "#fff", w: 0.06});
      art.circle(0, 0, 2.2, {fill: art.linear(["#c9ced4", "#ffffff"], 60)});
      art.screw(0, 0, 1.25, "steel", {cross: true, turn: 20, height: 0});
    });
    return roundRect(left + 16.1, 0, 32, h, 0.4);
  }},
  "dc-motor-130": {height: 16, draw(art, {width: w, height: h, pins}) {
    const left = -w / 2;
    art.rect(left + 3.3, 0, 6.4, 2, {fill: art.linear(tube("#d5dade"), 90), stroke: "#4a5158", w: 0.1}, 0.4);
    art.rect(left + 7.2, 0, 1.8, 6.1, {fill: art.linear(tube("#c6ccd2"), 90), stroke: "#4a5158", w: 0.1}, 0.3);
    for (const pin of pins) {
      art.rect(pin.x - 1.1, pin.z, 3.6, 1.3, {fill: art.metal("brass", 90), stroke: "#5b3f1b", w: 0.08}, 0.2);
      art.circle(pin.x, pin.z, 0.42, {fill: "#241806"});
    }
    // The can: flat top and bottom rolling away to its sides.
    art.rect(left + 18.1, 0, 20.3, h - 0.1, {fill: art.linear([[0, "#3f454b"], [0.1, "#9098a0"], [0.17, "#c6ccd2"], [0.2, "#e9ecef"], [0.34, "#ffffff"], [0.5, "#d3d8dd"], [0.8, "#b5bcc3"], [0.83, "#8d959d"], [0.93, "#626a72"], [1, "#2b2f34"]], 90), stroke: "#33383d", w: 0.12}, 0.6);
    art.rect(left + 8.6, 0, 0.5, h - 1.4, {fill: "#59616a", op: 0.65}, 0.2);
    for (const y of [-4.2, 4.2]) art.rect(left + 12.5, y, 2.2, 1, {fill: "#22252a", stroke: "#fff", w: 0.06}, 0.4);
    art.text("130", left + 20, -0.2, 3.2, {color: "#626a72"});
    art.text("3–6V", left + 20, 3.2, 1.7, {color: "#717981"});
    art.block(left + 30.6, 0, 4.9, h - 1, "#eee9d9", {r: 0.5, bevel: 0.5, gloss: 0.4});
    art.rect(left + 30.6, 0, 1, 4, {fill: "#4a4d50", stroke: "#fff", w: 0.06}, 0.3);
    return roundRect(left + 18.1, 0, 20.3, h, 0.6) + roundRect(left + 30.6, 0, 4.9, h - 1, 0.4) + roundRect(left + 4, 0, 8, 2, 0.4);
  }},
  "stepper-28byj48": {height: 19, draw(art, {width: w, height: h, pins}) {
    const cy = 14 - h / 2, steel = "#ccd2d8";
    const colors = ["#2f6fdb", "#f28bb0", "#f2c623", "#f08a24", "#d63a32"];
    pins.forEach((pin, i) => {
      const x = (i - 2) * 1.2;
      wire(art, `M${x} 12L${x} 13.4C${x} 15 ${pin.x} 14.2 ${pin.x} 15.7L${pin.x} 16.2`, colors[i], 1);
      bareEnd(art, [[pin.x, 16.5], [pin.x, pin.z + 0.3]]);
    });
    art.block(0, 9.9, 17, 7.1, "#2f6fdb", {r: 0.9, bevel: 0.6, gloss: 0.26});
    // Its two ears, riveted to the can.
    art.rect(0, cy, w - 0.15, 7, {fill: art.linear(tube(steel), 90), stroke: "#4a5158", w: 0.12}, 3.5);
    for (const side of [-1, 1]) art.circle(side * 17.5, cy, 2.08, {fill: "#0a0f0d", stroke: "#4a5158", w: 0.12});
    const r = 13.9;
    art.turned(0, cy, r, "steel", {height: 3, rim: 0.05});
    art.circle(0, cy, r * 0.9, {stroke: "#59616a", w: 0.14, op: 0.55});
    art.circle(0, cy, r * 0.885, {stroke: "#fff", w: 0.1, op: 0.55});
    for (const [x, y] of [[-6.8, 5.6], [6.8, 5.6], [-9, -3.5], [9, -3.5]]) art.circle(x, cy + y, 0.8, {fill: art.radial([[0, "#ffffff"], [0.6, "#a4acb4"], [1, "#59616a"]], {x: 0.36, y: 0.32, r: 0.7})});
    art.text("28BYJ-48", 0, cy + 6, 2.3, {color: "#454c53"});
    art.text("5V DC", 0, cy + 8.8, 1.6, {color: "#59616a"});
    // The boss off its middle, and the flatted shaft.
    const sy = cy - 8;
    art.turned(0, sy, 4.45, "nickel", {height: 2, rim: 0.12});
    art.shadeRound(0, sy, 2.4, 6);
    art.path(`M-1.5 ${sy - 1.95}A2.48 2.48 0 0 1 1.5 ${sy - 1.95}L1.5 ${sy + 1.95}A2.48 2.48 0 0 1 -1.5 ${sy + 1.95}Z`, {fill: art.linear(tube("#e0b75c"), 60), stroke: "#6a4810", w: 0.1});
    return circlePath(0, cy, r) + roundRect(0, cy, w, 7, 3.5) + roundRect(0, 9.9, 17, 7.1, 0.9);
  }},
};
