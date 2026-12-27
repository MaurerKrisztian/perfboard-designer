import {circlePath, darker, lighter, METALS, roundRect} from "./kit.mjs";
import {thread} from "./modules.mjs";
import {hexNut} from "./packages.mjs";

// What wires and plugs go to: headers, terminals, sockets, jacks and binding posts.

/** A screw terminal of `count` ways, its wire openings toward +y (`front` 1) or -y (-1), its middle at x, y. */
export function terminal(art, x, y, count, color, {pitch = 5.08, depth = 8.13, front = 1, height = 8} = {}) {
  const w = count * pitch - 0.06, d = depth - 0.06;
  art.group({x, y}, () => {
    if (height) art.shade(0, 0, w, d, height, 0.3, 0.6);
    art.rect(0, 0, w, d, {fill: art.linear([lighter(color, 0.24), color, darker(color, 0.4)], 65), stroke: darker(color, 0.6), w: 0.1}, 0.25);
    // Its top, and the face sloping down to where the wires go in.
    const slope = d * 0.3, top = d - slope - 0.5;
    art.rect(0, -front * (slope / 2 - 0.1), w - 0.5, top, {fill: art.linear([lighter(color, 0.16), color, darker(color, 0.12)], 65)}, 0.15);
    art.rect(0, front * (d / 2 - slope / 2 - 0.12), w - 0.3, slope, {fill: art.linear([darker(color, 0.12), darker(color, 0.34)], front * 90)}, 0.12);
    art.rect(0, front * (d / 2 - slope - 0.16), w - 0.4, 0.12, {fill: "#fff", op: 0.35});
    for (let i = 0; i < count; i++) {
      const px = (i - (count - 1) / 2) * pitch;
      if (i) {
        art.rect(px - pitch / 2, 0, 0.16, d - 0.3, {fill: "#000", op: 0.4});
        art.rect(px - pitch / 2 + 0.15, 0, 0.1, d - 0.5, {fill: "#fff", op: 0.18});
      }
      const sy = -front * d * 0.13, r = pitch * 0.375;
      art.circle(px, sy, r + 0.16, {fill: art.linear([darker(color, 0.6), lighter(color, 0.3)], 60)});
      art.circle(px, sy, r, {fill: "#0b1210"});
      art.screw(px, sy, r * 0.88, "nickel", {turn: [38, -24, 63, 12][i % 4], height: 0});
      const oy = front * (d / 2 - slope * 0.5 - 0.1), [ow, oh] = [pitch * 0.62, slope * 0.68];
      art.rect(px, oy, ow, oh, {fill: art.linear(["#050807", darker(color, 0.72)], front * 90), stroke: lighter(color, 0.28), w: 0.07}, 0.18);
      art.rect(px, oy - front * oh * 0.2, ow * 0.72, oh * 0.34, {fill: art.metal("tin", 90), op: 0.85}, 0.08);
    }
  });
}

const GREEN = "#1f9d68";

// One way of a pin header: its plastic's corners cut, so a row of them shows where each ends.
const tile = (art, color) => {
  const h = 1.27, c = 0.42;
  const octagon = (r, k) => `M${-r + k} ${-r}L${r - k} ${-r}L${r} ${-r + k}L${r} ${r - k}L${r - k} ${r}L${-r + k} ${r}L${-r} ${r - k}L${-r} ${-r + k}Z`;
  art.path(octagon(h, c), {fill: art.linear([lighter(color, 0.3), color, darker(color, 0.5)], 60)});
  art.path(octagon(h - 0.2, c - 0.04), {fill: art.linear([lighter(color, 0.13), color, darker(color, 0.2)], 60)});
  // Joined to the next one either side, under the notches.
  return octagon(h, c);
};

const jst = {height: 7, pins: true, draw(art, {width: w, height: h, pins}) {
  const color = "#f3ead2";
  art.block(0, 0, w - 0.06, h - 0.06, color, {r: 0.3, bevel: 0.3, gloss: 0.45});
  // The well its plug goes down into, with the two gaps that key it.
  art.rect(0, 0.42, w - 1.5, h - 2, {fill: art.linear([darker(color, 0.52), darker(color, 0.28)], 80), stroke: darker(color, 0.5), w: 0.08}, 0.18);
  art.rect(0, h / 2 - 0.72, w - 1.6, 0.12, {fill: "#fff", op: 0.55});
  for (const side of [-1, 1]) art.rect(side * (w / 2 - 1.65), -h / 2 + 0.36, 0.95, 0.75, {fill: art.linear([darker(color, 0.34), darker(color, 0.16)], 90)}, 0.08);
  for (const pin of pins) art.pin(pin.x, pin.z, 0.72, "tin");
}};

const barrel = (art, x, w, h, kind, {ends = true} = {}) => {
  const [bright, own, second, dark, deep] = METALS[kind];
  art.rect(x + w / 2, 0, w, h, {fill: art.linear([[0, deep], [0.16, own], [0.34, bright], [0.52, second], [0.8, dark], [1, darker(deep, 0.35)]], 90), stroke: darker(deep, 0.5), w: 0.1}, 0.2);
  if (ends) art.rect(x + w - 0.22, 0, 0.3, h - 0.1, {fill: "#fff", op: 0.35});
};

const rca = color => ({height: 9, draw(art, {width: w, height: h}) {
  const split = 0.12;
  // The nickelled barrel, then the plastic body it's moulded in.
  barrel(art, split, w / 2 - split - 0.05, h * 0.83, "nickel");
  art.rect(split + 1.4, 0, 0.8, h * 0.88, {fill: art.linear(["#7d858d", "#ffffff", "#a7afb7", "#5e666e"], 90), stroke: "#4a5158", w: 0.07}, 0.12);
  art.rect(split + 5, 0, 0.14, h * 0.8, {fill: "#5e666e", op: 0.7});
  art.block(-w / 4, 0, w / 2 - 0.06, h - 0.06, color, {r: 0.4, bevel: 0.45, gloss: 0.25});
  art.shine(`M${-w / 2 + 0.7} ${-h / 2 + 0.7}h${w / 2 - 1.6}v1.3h${1.6 - w / 2}z`, 0.38, 90);
  art.circle(-w / 4, 0.3, 2, {stroke: darker(color, 0.4), w: 0.16, op: 0.7});
  art.circle(-w / 4 + 0.08, 0.38, 2, {stroke: "#fff", w: 0.09, op: 0.35});
  return roundRect(-w / 4, 0, w / 2, h, 0.4) + roundRect(w / 4, 0, w / 2, h * 0.85, 0.2);
}});

// Opening to the right, or to the `left`, its springs, ribs and light the same either way.
const phoneJack = (stereo, left = false) => ({height: 12, draw(art, {width: w, height: h, pins}) {
  // From its closed end to its nose, whichever way that is.
  const way = left ? -1 : 1, x = along => way * (along - w / 2);
  const bw = w * 0.777, face = 3 + bw;
  const nose = (from, length) => thread(art, left ? x(from + length) : x(from), 0, length, h * 0.5);
  art.block(x(1.7), 0, 3.3, h * 0.66, "#17191c", {r: 0.3, bevel: 0.35});
  nose(face - 0.1, w - face - 0.02);
  art.rect(x(face + 0.28), 0, 0.6, h * 0.6, {fill: art.linear(["#7d858d", "#ffffff", "#b0b8c0", "#5e666e"], 90), stroke: "#4a5158", w: 0.07}, 0.12);
  art.block(x(3 + bw / 2), 0, bw, h - 0.08, "#26292e", {r: 0.45, bevel: 0.55});
  // Ribs, and the window its springs show in.
  for (const side of [-1, 1]) art.rect(x(3 + bw / 2), side * h * 0.36, bw - 2, 0.5, {fill: art.linear(["#4b5057", "#16181a"], 90)}, 0.2);
  art.rect(x(3 + bw * 0.5), 0, bw - 3, h * 0.5, {fill: "#0d0f11", stroke: "#474c53", w: 0.1}, 0.4);
  const springs = stereo ? [-2.6, 0.2, 2.9] : [-2, 2.2];
  for (const y of springs) {
    art.line([[x(5.4), y], [x(3 + bw * 0.55), y * 0.75], [x(face - 3.1), y * 1.05]], "#7c5a1a", 0.95);
    art.line([[x(5.4), y], [x(3 + bw * 0.55), y * 0.75], [x(face - 3.1), y * 1.05]], "#e9c469", 0.72);
    art.line([[x(5.4), y - 0.16], [x(3 + bw * 0.55), y * 0.75 - 0.16]], "#fff4d0", 0.18);
  }
  // Printed between the names of the last two pins along its front edge.
  const [second, last] = pins.filter(pin => pin.z > 0).map(pin => pin.x).sort((a, b) => a - b).slice(-2);
  art.text(stereo ? "STEREO" : "MONO", (second + last) / 2, h * 0.36, 1.15, {color: "#aeb6be"});
  return roundRect(x(1.7), 0, 3.3, h * 0.66, 0.3) + roundRect(x(3 + bw / 2), 0, bw, h, 0.45) + roundRect(x(w - 1.3), 0, 2.6, h * 0.5, 0.2);
}});

const bindingPost = color => ({height: 16, draw(art, {width: w}) {
  const R = w / 2 - 0.08;
  const hex = [0, 60, 120, 180, 240, 300].map(a => [R * Math.cos(a * Math.PI / 180), R * Math.sin(a * Math.PI / 180)]);
  hexNut(art, hex, "nickel");
  const r = 5.45;
  art.shadeRound(0, 0, r, 7);
  // Its cap's ribs, each lit on one side.
  const ribs = 26, edge = Array.from({length: ribs * 2}, (_, i) => {
    const a = i / (ribs * 2) * Math.PI * 2, at = i % 2 ? r : r - 0.36;
    return [at * Math.cos(a), at * Math.sin(a)];
  });
  art.poly(edge, {fill: art.linear([lighter(color, 0.42), color, darker(color, 0.5)], 60), stroke: darker(color, 0.62), w: 0.09, join: "round"});
  art.drum(0, 0, 4.45, color, {bevel: 0.32, gloss: 0.24});
  art.path("M-3.65 -1.2A3.85 3.85 0 0 1 -0.7 -3.78L-0.5 -2.9A2.95 2.95 0 0 0 -2.8 -0.95Z", {fill: "#fff", op: 0.32});
  art.circle(0, 0, 2.5, {fill: art.metal("nickel", 60), stroke: "#4a5158", w: 0.1});
  art.circle(0, 0, 1.95, {fill: art.radial([[0, "#000000"], [0.7, "#0c0e10"], [1, "#2a2e33"]])});
  art.path("M-1.7 0.7A1.85 1.85 0 0 0 1.7 0.7", {stroke: "#c6ccd2", w: 0.16, op: 0.8});
  return circlePath(0, 0, r) + `M${hex.map(p => p.join(" ")).join("L")}Z`;
}});

export const CONNECTORS = {
  "header-pins": {height: 2.5, tile: true, draw(art) {
    tile(art, "#24272c");
    art.pin(0, 0, 0.74, "gold", {height: 6});
  }},
  "female-header": {height: 8.5, tile: true, draw(art) {
    tile(art, "#26292e");
    // Its socket, funnelled, the two leaves of its contact inside.
    art.rect(0, 0, 1.36, 1.36, {fill: art.linear(["#08090a", "#5a6068"], 60)}, 0.1);
    art.rect(0, 0, 0.98, 0.98, {fill: "#050607"});
    for (const side of [-1, 1]) art.rect(side * 0.31, 0, 0.2, 0.84, {fill: art.linear(["#f8dc92", "#b98a2e"], side > 0 ? 180 : 0)});
  }},
  "jumper-cap": {height: 8.5, draw(art, {width: w, height: h}) {
    art.block(0, 0, w - 0.08, h - 0.08, "#2a6ae0", {r: 0.35, bevel: 0.34, gloss: 0.28});
    art.rect(0, 0, w * 0.6, h * 0.42, {fill: art.linear(["#0c1f47", "#16387f"], 80), stroke: "#6b9cf0", w: 0.07}, 0.14);
    for (const side of [-1, 1]) art.rect(side * 1.02, 0, 0.62, 0.62, {fill: art.metal("gold", 55), stroke: "#6a4810", w: 0.05}, 0.05);
    art.rect(0, 0, 1.4, 0.3, {fill: art.metal("gold", 90)});
    art.shine(`M${-w / 2 + 0.5} ${-h / 2 + 0.34}h${w - 1.4}v0.34h${1 - w + 0.4}z`, 0.65, 90);
  }},
  "screw-terminal-2": {height: 10, draw: art => void terminal(art, 0, 0, 2, GREEN, {height: 0})},
  "screw-terminal-3": {height: 10, draw: art => void terminal(art, 0, 0, 3, GREEN, {height: 0})},
  "screw-terminal-254-2": {height: 8, draw: art => void terminal(art, 0, 0, 2, GREEN, {pitch: 2.54, depth: 6.35, height: 0})},
  "screw-terminal-254-3": {height: 8, draw: art => void terminal(art, 0, 0, 3, GREEN, {pitch: 2.54, depth: 6.35, height: 0})},
  "screw-terminal-254-4": {height: 8, draw: art => void terminal(art, 0, 0, 4, GREEN, {pitch: 2.54, depth: 6.35, height: 0})},
  "jst-xh-2": jst, "jst-xh-3": jst, "jst-xh-4": jst, "jst-xh-5": jst,
  "dc-barrel-jack": {height: 11, draw(art, {width: w, height: h}) {
    const mouth = 3.6, body = w - mouth;
    art.block(-w / 2 + body / 2, 0, body - 0.04, h - 0.06, "#24272b", {r: 0.35, bevel: 0.45});
    // The round of its barrel, standing up out of the box, and the square flange at its mouth.
    art.rect(-w / 2 + body / 2 + 0.6, 0, body - 2.4, h * 0.7, {fill: art.linear([[0, "#101214"], [0.18, "#3a3e44"], [0.36, "#7a818a"], [0.5, "#3f444a"], [0.85, "#17191c"], [1, "#0b0c0d"]], 90)}, 0.4);
    art.block(w / 2 - mouth / 2, 0, mouth - 0.06, h - 0.06, "#2c3035", {r: 0.3, bevel: 0.4});
    art.rect(w / 2 - 0.5, 0, 0.36, h * 0.66, {fill: "#050607"}, 0.15);
    art.rect(w / 2 - 0.42, 0, 0.3, 1.1, {fill: art.metal("nickel", 90)}, 0.1);
    art.line([[w / 2 - mouth, -h / 2 + 0.4], [w / 2 - mouth, h / 2 - 0.4]], "#000", 0.16, {op: 0.7});
    art.text("5.5×2.1", -w / 2 + body / 2 + 0.6, h * 0.415, 0.8, {color: "#8d959d"});
  }},
  "audio-jack-3-5mm": {height: 5, draw(art, {width: w, height: h}) {
    const mouth = 2.1, body = w - mouth;
    thread(art, w / 2 - mouth, 0, mouth - 0.05, h * 0.52);
    art.rect(w / 2 - 0.25, 0, 0.3, h * 0.3, {fill: "#07080a"}, 0.1);
    art.block(-mouth / 2, 0, body - 0.04, h - 0.06, "#24272b", {r: 0.3, bevel: 0.42});
    art.rect(-mouth / 2 + 0.6, 0, body - 3, h * 0.42, {fill: art.linear([[0, "#0f1113"], [0.2, "#41464c"], [0.38, "#838a93"], [0.55, "#43484e"], [0.88, "#17191c"], [1, "#0b0c0d"]], 90)}, 0.3);
    for (const side of [-1, 1]) {
      art.rect(-mouth / 2 - 1, side * h * 0.34, 4.6, 1, {fill: "#0a0b0d", stroke: "#4c5157", w: 0.07}, 0.2);
      art.rect(-mouth / 2 - 1, side * h * 0.34, 3.9, 0.46, {fill: art.metal("gold", 90)}, 0.12);
    }
    art.text("3.5", -w / 2 + 1.2, 0, 1.1, {color: "#aeb6be", turn: -90});
    return roundRect(-mouth / 2, 0, body, h, 0.3) + roundRect(w / 2 - mouth / 2, 0, mouth, h * 0.52, 0.1);
  }},
  "rca-jack-black": rca("#2b2e33"), "rca-jack-red": rca("#d0322c"), "rca-jack-white": rca("#ecebe6"),
  "phone-jack-mono": phoneJack(false, true), "phone-jack-stereo": phoneJack(true, true),
  "was-phone-jack-mono": phoneJack(false), "was-phone-jack-stereo": phoneJack(true),
  "binding-post-red": bindingPost("#d8322d"), "binding-post-black": bindingPost("#33373c"),
};
