const ov = require("../../lib/overlays.cjs");

exports.scene = (d) => {
  const { page } = d;
  const xy = (x, y) => page.evaluate(([x, y]) => window.__perfboard.schematicToScreen(x, y), [x, y]);
  return {
    page, xy,
    sheet: () => page.evaluate(() => window.__perfboard.schematic()),
    async point(x, y, steps = 20) {
      const p = await xy(x, y);
      await d.glideTo(p.x, p.y, steps);
    },
    async shortcut(key, label, hold = 820) {
      await ov.keys(page, [key === "Escape" ? "Esc" : key.toUpperCase()], label);
      await d.wait(260);
      await d.key(key, hold);
      await ov.unkeys(page);
    },
    async click() {
      await page.mouse.down();
      await d.wait(125);
      await page.mouse.up();
      await d.wait(420);
    },
  };
};
