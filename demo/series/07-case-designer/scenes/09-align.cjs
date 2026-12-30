// Cutouts lined up with parts by the designer: the LED, the three knobs, the terminal.
const { options, openDesigner } = require("./ui.cjs");
const { DEFAULTS } = require("./defaults.cjs");

module.exports = async (d) => {
  const ui = await openDesigner(d, "09-align", { enclosure: { ...DEFAULTS, closure: "snap", edges: true, color: "#c76134" } });
  const { page } = ui;
  await ui.view("Closed").click();
  await page.mouse.move(760, 420);
  await d.wait(800);
  const n = await ui.start();
  await n.chapter("Cutouts", { num: 8, atEdge: true, showFor: 3200 });
  await n.line("cut_1", { gap: 400 });
  await ui.click(page.locator(".case-tabs button", { hasText: "Cutouts" }), { steps: 18, after: 300 });
  const pick = page.locator('select[aria-label="Add cutout linked to a part"]');
  for (const [i, ref] of ["D1", "RV1", "RV2", "RV3", "J1"].entries()) {
    await d.glideToElement(pick, i ? 4 : 14);
    const value = await pick.locator("option", { hasText: `${ref} ·` }).getAttribute("value");
    await pick.selectOption(value);
    ui.fx("tap");
    await d.wait(i ? 620 : 1500);
  }
  await ui.click(page.locator(".case-angles button", { hasText: "3D" }), { steps: 14, after: 300 });
  await ui.orbit(120, 10, 1300);
  await ui.end(400);
};
module.exports.options = options;
