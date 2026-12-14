// Power, labels and layout: the blinker's whole drawing (examples/perfboard-555-blinker.json's schematic)
// but for its two TIMING labels and the ground on its bottom wire, as if drawn on from 01-draw.cjs. The
// power ports and grounds pointed at, the missing ground placed with G, the TIMING label placed at both
// ends with L, the net found with Ctrl+F, then Layout's previews and the Paper look.
const assert = require("node:assert/strict");
const ov = require("../../../lib/overlays.cjs");
const { narrator } = require("../../../lib/narrator.cjs");
const { readExample } = require("../../../lib/moves.cjs");
const { scene } = require("../../../schematic/showcase/scene.cjs");

module.exports = async (d) => {
  const { page, point, sheet, shortcut, click } = scene(d);
  const { version, board, schematic } = readExample("examples/perfboard-555-blinker.json");
  schematic.labels = schematic.labels.filter((l) => l.name !== "TIMING" && !(l.kind === "ground" && l.at[0] === 24 && l.at[1] === 30));
  await d.open("555 blinker", {
    version, board, schematic, pads: [], wires: [],
    placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: [],
  });
  await page.click("#showSchematicBtn");
  await d.wait(500);
  await d.key("0", 400);
  await point(16, 22, 1);
  await d.wait(500);
  d.rollCamera();
  const n = narrator(d, "02-labels");

  await n.chapter("Power, labels and layout", { num: 2, sub: "Tidy the drawing, check it" });
  await d.wait(300);
  // ---- Power ports and grounds, and a ground placed with G ----
  await n.line("label_1");
  await d.wait(900);
  for (const [x, y] of [[30, 4], [18, 21], [11, 12]]) {
    await point(x, y, 26);
    await d.wait(700);
  }
  await n.leaving(2600);
  await shortcut("g", "Ground", 500);
  await point(24, 30, 30);
  await d.wait(300);
  await click();
  await d.key("Escape", 300);
  await n.done(200);

  // ---- A net label at both ends ----
  await n.line("label_2");
  await d.wait(400);
  await shortcut("l", "Net label", 450);
  await page.keyboard.type("TIMING", { delay: 150 });
  await d.wait(250);
  await d.key("Enter", 500);
  await point(19, 16, 28);
  await click();
  await point(38, 23, 45);
  await click();
  await shortcut("Escape", "Done", 300);
  const nets = (await sheet()).nets.length;
  assert.equal(nets, 8, `The drawing has ${nets} nets, not the example's 8`);
  await n.done(200);

  // ---- Find: the TIMING net lit up ----
  await n.line("label_3");
  await ov.keys(page, ["Ctrl", "F"], "Find");
  await d.wait(350);
  await d.key("Control+f", 300);
  await ov.unkeys(page);
  await page.locator(".schematic-picker input").waitFor();
  await page.keyboard.type("TIMING", { delay: 140 });
  await d.wait(600);
  await d.key("Enter", 600);
  await point(30, 20, 30);
  await n.done(900);
  await d.key("Escape", 300);

  // ---- Layout's previews, then Paper ----
  await n.line("label_4");
  await d.click('button[title="Arrange parts and route wires"]');
  const controls = page.locator(".schematic-layout-card select");
  await controls.first().waitFor();
  for (const [i, value, hold] of [[0, "arrange", 1700], [2, "top-to-bottom", 1500]]) {
    await d.glideToElement(controls.nth(i), 24);
    await d.wait(300);
    await controls.nth(i).selectOption(value);
    await d.wait(hold);
  }
  await d.click(page.getByRole("button", { name: "Cancel", exact: true }));
  await d.wait(400);
  await d.click("#schematicPaperBtn");
  await point(32, 19, 20);
  await n.done(1200);
  await d.click("#schematicPaperBtn");
  await n.finish(600);
};
module.exports.options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
