// (The first demo's demo/scenes/07-custom.cjs, as chapter 14.) Custom parts: a part the library doesn't have (an INA219 current sensor board) made with Custom part…
// as a module, its size, its pins along the bottom row and their names, saved and placed next to an
// Arduino Nano; then a plain 4-pin header's own pin names (5V, GND, SDA, SCL), which its pin shows when
// pointed at and a wire from it puts on its net in the Nets panel.
const ov = require("../../../lib/overlays.cjs");
const { narrator } = require("../../../lib/narrator.cjs");

const PINS = ["VCC", "GND", "SCL", "SDA", "VIN-", "VIN+"];
const HEADER = ["5V", "GND", "SDA", "SCL"];

module.exports = async (d) => {
  const { page } = d;
  // Off camera: the board so far, an Arduino Nano on it.
  await d.blank("Power monitor", 28, 18);
  await d.place("nano", [2, 2]);
  await d.key("Escape", 200);
  await page.fill("#catalogSearch", "");
  await page.locator("#catalogSearch").blur();
  await d.settled();
  await d.glideTo(760, 420, 1);
  await d.wait(600);
  d.rollCamera();
  const n = narrator(d, "12-custom");
  const card = page.locator(".custom-part-card");
  const typeSlowly = (text) => page.keyboard.type(text, { delay: 90 });
  // Pin names into a dialog's name fields: the first clicked, then Tab from one to the next.
  const typeNames = async (inputs, list) => {
    await d.click(inputs.first());
    for (let i = 0; i < list.length; i++) {
      if (i) await page.keyboard.press("Tab");
      await page.keyboard.type(list[i], { delay: 75 });
      await d.wait(120);
    }
  };

  await n.chapter("Custom parts", { num: 14, sub: "Your own modules and pin names" });
  await n.line("custom_1");
  await d.click(page.locator(".catalog-row", { hasText: "Custom part" }).first());
  await d.wait(1600);
  await d.click(page.locator(".custom-kind", { has: page.locator(".custom-kind-name", { hasText: "Module, pins anywhere" }) }));
  await page.waitForSelector("#customPartName");

  // Its name, its size, its pins along the bottom row, and their names.
  // Filled in from the keyboard, Tab from field to field, as quickly as a person would.
  await n.line("custom_2");
  await d.click("#customPartName");
  await typeSlowly("INA219");
  await page.keyboard.press("Tab");
  for (const value of ["6", "4"]) {
    await page.keyboard.press("Tab");
    await page.keyboard.press("Control+a");
    await typeSlowly(value);
    await d.wait(150);
  }
  await page.keyboard.press("Tab");
  await d.click(card.locator("button", { hasText: "Clear" }));
  await d.click(card.locator("button", { hasText: "Bottom row" }));
  const names = page.locator(".custom-part-pins input");
  await typeNames(names, PINS);
  await d.wait(400);

  // Saved, and placed by its pin 1.
  await n.line("custom_3");
  await d.click(card.locator("button", { hasText: "Save Module" }));
  await d.wait(500);
  const spot = await d.hole(14, 8);
  await d.glideTo(spot.x, spot.y, 20);
  await d.wait(300);
  await d.clickHole(14, 8);
  await d.key("Escape", 500);
  // In the parts list now (Recently used, and Modules › Custom).
  const listed = page.locator(".catalog-row", { hasText: "INA219" }).first();
  if (await listed.isVisible()) await d.glideToElement(listed, 18);
  await n.done(-200);

  // A plain header, its pins named.
  await n.line("custom_4");
  await d.place("header pins", [22, 10], [22, 13]);
  await d.click("#selectionBar [data-action=pin-names]");
  await page.waitForSelector(".custom-part-pins input");
  await typeNames(names, HEADER);
  await d.click(card.locator("button", { hasText: "Save Names" }));
  await d.key("Escape", 300);

  // The names where the pins are: pointed at, and on the net a wire from one makes.
  await n.line("custom_5");
  const sda = await d.hole(22, 12);
  await d.glideTo(sda.x, sda.y, 16);
  await d.wait(1400);
  await ov.keys(page, ["W"], "Wire");
  setTimeout(() => ov.unkeys(page).catch(() => {}), 1400);
  await d.wire([22, 12], [17, 12], [17, 8]);
  await d.glideToElement(page.locator(".nets-panel .net").first(), 18);
  await d.wait(600);
  await n.finish(1400);
};
module.exports.options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
