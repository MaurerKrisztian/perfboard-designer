import {circlePath, darker, lighter} from "./kit.mjs";

function axial(height, draw) {
  return {height, pins: true, draw(a, box) {
    const span = box.width - 1;
    const gap = box.id === "air-core-inductor" ? 9.45 : 0;
    for (const side of [-1, 1]) a.rect(side * (span + gap) / 4, 0, (span - gap) / 2 + 0.8, 0.8, {fill: a.metal("tin", 90)}, 0.4);
    for (const {x} of box.pins) a.circle(x, 0, 0.39, {fill: a.metal("nickel")});
    draw(a, box);
  }};
}

function cement(length, watts) {
  return axial(watts === 5 ? 10 : 11, (a, {height: d}) => {
    a.block(0, 0, length, d - 0.1, "#eae6d9", {r: 0.48, bevel: 0.56, gloss: 0.04});
    for (const s of [-1, 1]) a.rect(s * (length / 2 - 0.8), 0, 0.3, d - 1, {fill: "#c5bdaf"});
    a.text(watts + "W", 0, 0, 3.8, {color: "#454442", spacing: 0.28});
  });
}

function dipped(height, color, mark, ink) {
  return {height, draw(a, {width, height: d}) {
    const x = width / 2 - 0.05, z = d / 2 - 0.05;
    const edge = `M${-x} 0A${x} ${z} 0 1 1 ${x} 0A${x} ${z} 0 1 1 ${-x} 0Z`;
    a.path(edge, {fill: a.linear([darker(color, 0.22), lighter(color, 0.42), color, darker(color, 0.45)], 85), stroke: darker(color, 0.5), w: 0.08});
    a.ellipse(-x * 0.28, -z * 0.59, x * 0.38, 0.13, {fill: "#fff", op: 0.52});
    a.text(mark, mark === "+" ? -1.15 : 0, 0.05, 1.45, {color: ink});
    return edge;
  }};
}

/** A coil wound on a ring standing on its rim, seen from above: 15.8 mm across. */
export function standingRing(a) {
  a.block(0, 0, 14.5, 4.8, "#d9af32", {r: 0.75, bevel: 0.68});
  // A half-circle of turns seen from above, foreshortened at both ends.
  const wire = a.linear(["#6a2a0a", "#da762f", "#ffcb81", "#bf551a", "#652406"], 0);
  const sheen = a.linear([[0, "#552008", 0.6], [0.21, "#fff3c1", 0.72], [0.5, "#ffc673", 0.12], [1, "#552008", 0.65]]);
  for (let i = 0; i < 16; i++) {
    const angle = (i + 0.5) * Math.PI / 16;
    const x = 7.59 * Math.cos(angle), inset = 1.48 * Math.cos(angle), twist = 0.35 * Math.sin(angle);
    const path = `M${x - inset + twist} -2.73 Q${x + twist} -2.73 ${x + twist / 2} -1.65 L${x - twist / 2} 1.65 Q${x - twist} 2.73 ${x - inset - twist} 2.73`;
    for (const [stroke, w] of [["#6f310e", 0.66], [wire, 0.59], [sheen, 0.57]]) {
      a.path(path, {stroke, w, cap: "round"});
    }
  }
  return "M-6 -3.05H6Q7.94 -3.05 7.94 -1.6V1.6Q7.94 3.05 6 3.05H-6Q-7.94 3.05 -7.94 1.6V-1.6Q-7.94 -3.05 -6 -3.05Z";
}

export const DISCRETE_ART = {
  "ir-led": {height: 10.8, draw(a) {
    const rim = "M-2.5 -1.47A2.9 2.9 0 1 1 -2.5 1.47Z";
    a.path(rim, {fill: a.linear(["#8094c5", "#253164", "#0c1238"], 40)});
    a.circle(0, 0, 2.49, {fill: a.radial(["#708ccd", "#334691", "#101134"], {x: 0.4, y: 0.35, r: 0.64})});
    a.rect(-0.74, 0, 1.9, 1.9, {fill: "#c3dbff", op: 0.36}, 0.4);
    a.circle(-0.32, 0, 0.69, {fill: "#192656", stroke: "#8491bf"});
    a.path("M-.3 0 Q.4 -.8 1.4 0", {stroke: "#edceaa", w: 0.07});
    a.ellipse(-1.1, -1.46, 0.89, 0.34, {fill: "#fff", op: 0.84, transform: "rotate(-32 -1.1 -1.46)"});
    a.circle(1.38, 1.29, 0.26, {fill: "#9dbdff"});
    return rim;
  }},
  photodiode: {height: 3, draw(a) {
    a.block(0, 0, 5.94, 4.94, "#a9bdc6", {r: 0.32, bevel: 0.32});
    a.rect(0, 0, 5.2, 3.9, {fill: a.metal("nickel")}, 0.16);
    a.rect(-0.25, 0, 3.2, 3.2, {fill: a.linear(["#201c2b", "#704531", "#281f30"], 55), stroke: "#b78d5a"});
    for (let i = -3; i <= 3; i++) a.rect(-0.25, i * 0.38, 3, 0.034, {fill: "#d0ac83"});
    a.path("M1 0Q1.5 -.55 2.26 0", {stroke: "#b88f3f"});
    a.rect(-2.61, 0, 0.36, 3.65, {fill: "#343642"});
    a.shine("M-2.6 -2.1H2.6L-2.6 .1Z", 0.44, 80);
  }},
  "drum-inductor": {height: 10, draw(a) {
    a.drum(0, 0, 3.99, "#343337", {bevel: 0.42});
    a.circle(0, 0, 3.38, {fill: a.linear(["#49494b", "#28282a"], 50), stroke: "#151517"});
    a.circle(-2.08, -1.77, 0.35, {fill: "#c7b9a3"});
    return circlePath(0, 0, 4);
  }},
  "cement-resistor-5w": cement(22, 5),
  "cement-resistor-10w": cement(35, 10),
  pptc: dipped(11, "#eaa921", "PPTC", "#613510"),
  "ptc-thermistor": dipped(10, "#3396ae", "PTC", "#efffff"),
  "tantalum-capacitor": dipped(8, "#de6b19", "+", "#351604"),
  "sip-network": {height: 5.6, draw(a, {width, pins}) {
    a.block(0, 0, width - 0.06, 2.43, "#8b3126", {bevel: 0.38, r: 0.65});
    a.circle(pins[0].x, 0, 0.48, {fill: "#fff1bd"});
    a.text("7×R", 0, 0, 1.5, {color: "#f8ddbc"});
  }},
  "tvs-diode": axial(4, a => {
    a.rect(0, 0, 7.5, 3.6, {fill: a.metal("black", 90)}, 0.32);
    a.rect(2.48, 0, 0.92, 3.6, {fill: a.metal("tin", 90)});
    a.text("TVS", -0.65, 0, 1.36);
  }),
  "ferrite-bead": axial(4, a => {
    a.rect(0, 0, 6, 3.5, {fill: a.linear(["#17191c", "#68696c", "#363638", "#19191c"])}, 0.22);
    for (const s of [-1, 1]) a.rect(s * 2.84, 0, 0.16, 3.26, {fill: "#141417", op: 0.56});
  }),
  supercapacitor: {height: 20.5, draw(a) {
    a.drum(0, 0, 6.24, "#34618f", {bevel: 0.44});
    a.path("M-5.3 -3.2A6.2 6.2 0 0 0 -5.3 3.2Z", {fill: "#e1e9ed"});
    a.rect(-5.65, 0, 0.78, 0.28, {fill: "#233b5f"});
    a.turned(0, 0, 5.1);
    for (const turn of [60, 180, 300]) a.group({turn}, () => a.line([[0, 0], [0, 4.5]], "#757a81", 0.18));
    return circlePath(0, 0, 6.25);
  }},
  "toroidal-inductor-upright": {height: 16.8, draw: standingRing},
  "toroidal-inductor": {height: 7, draw(a) {
    a.circle(0, 0, 5.35, {stroke: "#d8af35", w: 3.8});
    const enamel = a.linear(["#612508", "#e3893b", "#ffdfaa", "#c86123", "#703215"], 0);
    for (let i = 0; i < 31; i++) a.group({turn: (i + 1) * 360 / 32 - 90}, () => {
      a.path("M-.32 -2.75Q-.21 -5.6 .38 -7.97", {stroke: "#592408", w: 0.72});
      a.path("M-.62 -2.77Q-.47 -5.6 -.08 -7.96L.78 -7.9Q.12 -5.4 -.05 -2.76Z", {fill: enamel});
      a.ellipse(0.25, -7.08, 0.27, 0.48, {fill: "#fff6da", op: 0.68});
    });
    return circlePath(0, 0, 8);
  }},
  "air-core-inductor": axial(6.6, a => {
    for (let i = 0; i < 9; i++) {
      const x = (i - 4) * 1.05;
      a.line([[x - 0.53, 2.55], [x, -2.55]], "#783713", 0.86);
    }
    for (let i = 0; i < 9; i++) a.group({x: (i - 4) * 1.05, turn: -6}, () => {
      a.rect(0.26, 0, 0.87, 5.94, {fill: a.metal("copper", 0)}, 0.42);
      a.rect(0.26, -0.85, 0.78, 2.5, {fill: a.linear([[0, "#fff", 0], [0.5, "#fff", 0.7], [1, "#fff", 0]])});
    });
  }),
};
