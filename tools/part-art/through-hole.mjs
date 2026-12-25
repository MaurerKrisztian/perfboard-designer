import {circlePath} from "./kit.mjs";

export const angledHeader = {height: 2.8, pins: true, draw(a, {id, pins, height}) {
  const female = id.startsWith("angled-female");
  for (const {x, z} of pins) {
    a.rect(x, 0, 0.64, height - 0.12, {fill: a.metal("gold", 0)}, 0.24);
    a.rect(x, z + 0.14, 0.62, 0.74, {fill: a.metal("gold", 90)}, 0.16);
    a.block(x, female ? 1.05 : -1.95, 2.53, female ? 8.44 : 2.5, "#252932", {bevel: 0.24, r: 0.24});
    if (female) {
      a.rect(x, -1.82, 1.16, 1.53, {fill: "#101217"}, 0.1);
      a.rect(x, -1.95, 0.75, 0.87, {fill: a.metal("brass")}, 0.08);
      a.rect(x, 4.65, 2.19, 0.18, {fill: "#585e66"});
    } else a.rect(x, 4.98, 0.53, 0.45, {fill: a.metal("brass")}, 0.11);
  }
}};

const lens = {height: 10.8, draw(a, {id}) {
  const photo = id === "phototransistor";
  const edge = "M-2.5 -1.47A2.9 2.9 0 1 1 -2.5 1.47Z";
  a.path(edge, {fill: a.linear(photo ? ["#767987", "#181824"] : ["#f1f8fb", "#999fac"]), stroke: "#616171", w: 0.08});
  a.circle(0, 0, 2.48, {fill: photo ? a.radial(["#3c3c4c", "#0c0c18"]) : a.linear(["#f54040", "#f7e6cc", "#20b559"], 5)});
  if (photo) a.rect(0, 0, 1.82, 1.82, {fill: "#292337", stroke: "#977467"}, 0.12);
  else for (const x of [-0.85, 0.85]) a.rect(x, 0, 0.85, 0.85, {fill: x < 0 ? "#a82428" : "#12663a", stroke: "#f8dfa2"});
  a.circle(0, 0, 2.48, {fill: a.radial([[0, "#fff", 0.26], [0.7, "#fff", 0], [1, "#101320", 0.48]])});
  a.ellipse(-1.03, -1.45, 0.98, 0.35, {fill: "#fff", op: 0.83, transform: "rotate(-32 -1.03 -1.45)"});
  a.circle(1.46, 1.23, 0.24, {fill: "#fff", op: 0.57});
  return edge;
}};

export const THROUGH_HOLE_ART = {
  "test-loop": {height: 6.4, draw(a) {
    a.drum(0, 0, 1.57, "#ce2332");
    a.rect(0, 0, 2.68, 0.63, {fill: a.metal("nickel"), stroke: "#54484a", w: 0.06}, 0.31);
    return circlePath(0, 0, 1.6);
  }},
  "reed-switch": {height: 2.6, pins: true, draw(a) {
    for (const s of [-1, 1]) {
      a.rect(s * 8.8, 0, 8.6, 0.58, {fill: a.metal("tin", 90)}, 0.28);
      a.rect(s * 2.32, s * 0.19, 5.86, 0.33, {fill: "#4b514c"}, 0.13);
      a.rect(s * 5.7, 0, 1.3, 1.52, {fill: "#798578"}, 0.41);
    }
    a.rect(0, 0, 13.95, 2.13, {fill: a.linear([[0, "#33634e"], [0.27, "#dbffef", 0.54], [0.58, "#85b8a2", 0.35], [1, "#375c52"]]), stroke: "#385346", w: 0.09}, 0.95);
    a.rect(0, -0.57, 11.8, 0.19, {fill: "#fff", op: 0.8}, 0.09);
  }},
  a3144: {height: 7, draw(a, {pins}) {
    for (const {x} of pins) a.rect(x * 0.75, 0, 1.7, 0.43, {fill: a.metal("tin")});
    a.block(0, 0, 4.1, 1.63, "#272a31", {r: 0.19, bevel: 0.2});
    a.text("3144", 0, 0, 0.95);
  }},
  tl431: {height: 7.45, draw(a) {
    a.rect(0, 0.5, 5.52, 0.47, {fill: a.metal("tin")});
    const edge = "M-2.36 .5A2.36 2.36 0 0 1 2.36 .5L1.74 1.85H-1.74Z";
    a.path(edge, {fill: a.linear(["#666971", "#363841", "#141519"], 68), stroke: "#131314", w: 0.07});
    a.text("431", 0, 0.35, 1.31);
    return edge;
  }},
  phototransistor: lens, "bicolor-led-2": lens, "bicolor-led-cc": lens, "bicolor-led-ca": lens,
  "limit-switch": {height: 10, draw(a) {
    a.block(-0.9, 0, 12.8, 5.72, "#24252a", {r: 0.36});
    a.block(3, 0, 1.48, 3.6, "#d73527");
    a.rect(1, 0, 13.86, 3.15, {fill: a.metal("steel"), stroke: "#636970", w: 0.09}, 0.22);
    a.rect(-5, 0, 0.8, 2.76, {fill: a.metal("nickel", 0)});
    a.rect(7.5, 0, 0.6, 3.12, {fill: a.metal("nickel", 0)});
  }},
  "songle-srd-05vdc-sl-c": {height: 18, draw(a, {pins}) {
    a.block(0, 0, 21.9, 17.9, "#216956");
    for (const {x, z} of pins) a.joint(x, z, {r: 0.91});
    a.block(0, 0, 19.1, 15.5, "#176cc2", {r: 0.62, bevel: 0.55});
    a.text("SONGLE", 0, -3.72, 2.55, {spacing: 0.27});
    a.text("SRD-05VDC-SL-C", 0, 3.47, 1.75);
    a.text("5V DC    SPDT", 0, 0, 1.36);
    a.circle(-8, -6.1, 0.44, {fill: "#112f5d"});
  }},
  "horizontal-trimmer": {height: 5.4, draw(a) {
    a.block(0, 0, 9.41, 9.41, "#195397", {r: 1.1, bevel: 0.44});
    a.drum(0, 0, 4.19, "#113066");
    a.drum(0, 0, 3.82, "#fff7e2");
    a.group({turn: 28}, () => {
      a.rect(0, 0, 6.2, 1.13, {fill: "#827964"}, 0.15);
      a.rect(0, 0, 1.13, 4, {fill: "#827964"}, 0.15);
      a.poly([[2.9,-1.2],[3.58,0],[2.9,1.2]], {fill: "#534635"});
    });
  }},
  "jst-ph-2": {height: 6.8, pins: true, draw(a) {
    a.block(0, 0, 5.94, 4.44, "#ede7d4", {r: 0.24});
    a.rect(0, 0, 5.04, 3.5, {fill: a.linear(["#776f61", "#c5bca4"])}, 0.13);
    for (const x of [-1, 1]) {
      a.rect(x, -1.98, 0.88, 0.52, {fill: "#938b7c"});
      a.pin(x, 0, 0.52, "tin");
    }
  }},
};
