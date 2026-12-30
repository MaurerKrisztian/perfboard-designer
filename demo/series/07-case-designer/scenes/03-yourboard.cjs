// The measurements typed into Your board, and the case moving to fit them.
const { options, openDesigner } = require("./ui.cjs");
const { DEFAULTS } = require("./defaults.cjs");

module.exports = async (d) => {
  const ui = await openDesigner(d, "03-yourboard", { enclosure: { ...DEFAULTS, closure: "rim" } });
  const { page } = ui;
  await ui.view("Open").click();
  await page.mouse.move(700, 500);
  await d.wait(800);
  const n = await ui.start();
  const yours = ui.section("Your board");
  await n.chapter("Set it in “Your board”", { num: 2, atEdge: true, showFor: 3600 });
  await yours.evaluate((el) => el.classList.add("demo-lit"));
  await ui.zoomTo(yours, 1.6, 1300);
  await n.line("set_1", { gap: 300 });
  await d.wait(1500);
  await ui.type(ui.field("Board width"), "75.4", { steps: 16 });
  await ui.type(ui.field("Board depth"), "48.5");
  await ui.type(ui.field("Hole spacing, width"), "70.5");
  await ui.type(ui.field("Hole spacing, depth"), "43.7");
  await ui.type(ui.field("Board thickness"), "1.2");
  await n.done(100);
  await yours.evaluate((el) => el.classList.remove("demo-lit"));
  ui.zoomOut(1100);
  await n.line("set_2", { gap: 300 });
  await d.wait(1150);
  // Before and after, with the designer's own Undo and Redo.
  const undo = page.locator('[aria-label="Undo enclosure change"]');
  const steps = 5;
  await d.glideToElement(undo, 14);
  for (let i = 0; i < steps; i++) {
    await page.mouse.down();
    await page.mouse.up();
    await d.wait(110);
  }
  await d.wait(350);
  await d.glideToElement(page.locator('[aria-label="Redo enclosure change"]'), 5);
  for (let i = 0; i < steps; i++) {
    await page.mouse.down();
    await page.mouse.up();
    await d.wait(240);
  }
  await ui.click(ui.view("X-ray"));
  await ui.end(900);
};
module.exports.options = options;
