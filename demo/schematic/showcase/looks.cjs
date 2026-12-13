const assert = require("node:assert/strict");
const { scene } = require("./scene.cjs");
const { closeUp } = require("../camera.cjs");
const { readExample } = require("../../lib/moves.cjs");
const { narrator } = require("../../lib/narrator.cjs");
const { save, options } = require("../project.cjs");

module.exports = async (d) => {
  const { page, point, sheet, click, shortcut } = scene(d);
  // Pick up after the repeated wiring, leaving the timing net for the viewer.
  const { version, board, schematic } = readExample("examples/perfboard-555-blinker.json");
  schematic.labels = schematic.labels.filter(label => label.name !== "TIMING");
  await d.open("555 LED blinker", {
    version, board, schematic, pads: [], wires: [],
    placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: [],
  });
  await page.click("#showSchematicBtn");
  await d.wait(450);
  await point(10, 17);
  d.rollCamera();
  const n = narrator(d, "looks");
  await n.chapter("Connect pins with net labels");
  await d.wait(550);
  await n.line("labels");
  await d.wait(2680);
  await point(19, 16, 32);
  await d.wait(1180);
  await point(38, 23, 45);
  await d.wait(1100);
  await point(19, 16, 39);
  await n.done(250);
  await n.line("name");
  await shortcut("l", "Net label", 540);
  await page.keyboard.type("TIMING", { delay: 170 });
  await shortcut("Enter", "Confirm label");
  await d.wait(820);
  await click();
  await point(38, 23, 57);
  await d.wait(500);
  await click();
  await n.leaving(1400);
  await shortcut("Escape", "Finish labeling");
  assert.equal((await sheet()).nets.length, 8);

  await n.line("highlight");
  await point(17.6, 16, 40);
  await click();
  await d.click(page.getByText("Highlight net", { exact: true }));
  await closeUp(d, 784, 435, 1.65, Math.max(n.left() - 1150, 1700));
  await d.click(page.getByText("Clear highlight", { exact: true }));
  await page.keyboard.press("Escape");
  await save(d, "drawing");

  await n.chapter("Preview a layout and paper view");
  await n.line("layout");
  await d.wait(900);
  await d.click('button[title="Arrange parts and route wires"]');
  const controls = page.locator(".schematic-layout-card select");
  async function option(i, value, label) {
    await d.glideToElement(controls.nth(i), 28);
    await d.wait(370);
    await controls.nth(i).selectOption(value);
    await d.wait(label);
  }
  await option(0, "arrange", 2020);
  await option(2, "top-to-bottom", 1860);
  await option(1, "prefer-wires", 1300);
  await n.done(320);
  await n.line("paper");
  await d.click(page.getByRole("button", {name: "Cancel", exact: true}));
  await d.wait(770);
  await d.click("#schematicPaperBtn");
  await point(32, 19);
  await n.done(1050);
  await d.click("#schematicPaperBtn");
  await n.finish(550);
};
module.exports.options = options;
