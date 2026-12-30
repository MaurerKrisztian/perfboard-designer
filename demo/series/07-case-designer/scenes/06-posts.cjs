// A standoff dragged to where its hole really is, in the designer, and another switched off.
const { options, openDesigner } = require("./ui.cjs");
const { DEFAULTS } = require("./defaults.cjs");

module.exports = async (d) => {
  const ui = await openDesigner(d, "06-posts", { enclosure: { ...DEFAULTS, closure: "rim", color: "#1665ad" } });
  const { page, fx } = ui;
  await ui.view("Open").click();
  await page.locator('[aria-label="Show board"]').click();
  const posts = ui.section("Standoff positions");
  await posts.evaluate((el) => el.scrollIntoView({ block: "center" }));
  // Seen from higher up, so that all four posts show.
  await ui.orbit(0, 95, 600);
  await page.mouse.move(640, 470);
  await d.wait(800);
  const n = await ui.start();
  await n.line("screw_2", { gap: 200 });
  await ui.zoomTo(posts, 1.2, 1100);
  await d.wait(1300);
  const post = (i) => posts.locator("svg g[transform]", { hasText: String(i) });
  await d.glideToElement(post(1), 16);
  await d.wait(250);
  const box = await post(1).boundingBox();
  const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.mouse.down();
  for (let i = 1; i <= 30; i++) {
    const t = i / 30, e = t * t * (3 - 2 * t);
    await page.mouse.move(from.x + 9 * e, from.y + 6.5 * e);
    await d.wait(1000 / 30);
  }
  await page.mouse.up();
  fx("tap");
  await d.wait(700);
  await ui.click(post(2), { steps: 14, after: 200 });
  await ui.click(posts.locator("label", { hasText: "Enabled" }), { steps: 12, after: 500 });
  await n.done(300);
  await ui.end(500);
};
module.exports.options = options;
