// The way out: how it lies on the print bed, and Download STL.
const { options, openDesigner } = require("./ui.cjs");
const { DEFAULTS } = require("./defaults.cjs");

module.exports = async (d) => {
  const project = require("../../../../examples/rgb-mixer.json");
  const parts = [...project.placedStandardComponents, ...project.placedAdvancedComponents];
  const id = (ref) => parts.find((p) => p.ref === ref).instanceId ?? ref;
  const hole = (ref, face, shape, width, height) => ({ face, shape, width, height, u: 0, v: 0, follow: id(ref) });
  const openings = [hole("D1", "lid", "round", 5.5, 5.5), ...["RV1", "RV2", "RV3"].map((r) => hole(r, "front", "round", 8, 8))];
  const ui = await openDesigner(d, "12-stl", { enclosure: { ...DEFAULTS, closure: "snap", edges: true, color: "#c76134", openings } });
  const { page } = ui;
  await ui.view("Closed").click();
  await page.mouse.move(640, 300);
  await d.wait(800);
  const n = await ui.start();
  await ui.click(ui.view("Print"), { steps: 12, after: 200 });
  await n.line("print_2", { gap: 200 });
  const button = page.locator(".case-print button", { hasText: "Download STL" });
  ui.zoomTo(button, 1.35, 1200);
  await d.wait(1250);
  await ui.click(button, { steps: 14, after: 300 });
  await ui.end(300);
};
module.exports.options = options;
