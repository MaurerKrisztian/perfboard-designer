// The real thing: Case on the tool rail, the case it starts with, and the section to go to first.
const { options, openDesigner } = require("./ui.cjs");

module.exports = async (d) => {
  const ui = await openDesigner(d, "01-open", { closed: true });
  const { page, fx } = ui;
  await page.mouse.move(420, 420);
  const n = await ui.start();
  await n.chapter("It starts from your layout", { num: 1, atEdge: true, showFor: 4000 });
  await d.wait(300);
  await n.line("fit_1", { gap: 350 });
  await d.wait(900);
  await ui.click(page.locator(".rail-btn", { hasText: "Case" }), { steps: 30, after: 900 });
  fx("whoosh");
  await page.locator(".case-host canvas").first().waitFor();
  await d.wait(900);
  await ui.orbit(-150, -20, 2600);
  await ui.click(ui.view("Closed"));
  await n.done(-200);
  await n.line("fit_2", { gap: 300 });
  await ui.orbit(130, 16, 2600);
  await d.wait(500);
  await ui.zoomTo(ui.section("Your board"), 1.75, 1600);
  await ui.section("Your board").evaluate((el) => el.classList.add("demo-lit"));
  await d.wait(1500);
  await ui.end(700);
};
module.exports.options = options;
