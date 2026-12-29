// The first sketch: a Nano on its own, Blink, Run, then quicker.
const ov = require("../../../lib/overlays.cjs");
const { narrator } = require("../../../lib/narrator.cjs");
const { options, projects, run, running, warm, calm, cam, zoomable, retype, part } = require("./code.cjs");

module.exports = async (d) => {
  const { page } = d;
  await zoomable(d);
  await warm(d, projects.nano());
  await d.open("My first sketch", projects.nano());
  await calm(d);
  await d.glideTo(620, 640, 1);
  await d.wait(600);
  d.rollCamera();
  const n = narrator(d, "01-blink");
  await n.chapter("Blink", { num: 1, sub: "An Arduino Nano, and nothing else", showFor: 3600 });
  await d.wait(300);
  await n.line("blink_1");
  await n.leaving(2900);
  await d.glideToElement(page.locator("#programBtn"), 24);
  await n.leaving(1900);
  await page.click("#programBtn");
  await page.waitForSelector(".sketch-first");
  await d.wait(250);
  await d.glideToElement(page.locator(".sketch-first"), 18);
  await n.done(-350);
  await page.click(".sketch-first");

  await n.done(350);
  await n.line("blink_2");
  await run(d, { glide: 12, look: 700 });
  await running(d);
  const chip = await part(d, "U1");
  await d.glideTo(chip.x + 60, chip.y + 190, 20);
  await cam(d, { x: chip.x - 60, y: chip.y, scale: 2.3, ms: 1300 });
  await n.done(1500);
  await cam(d, { ms: 1000 });

  await n.line("blink_3");
  await retype(d, ["delay(", 0], "500", "80");
  await retype(d, ["delay(", 1], "500", "80");
  await page.locator(".program-status", { hasText: "Changed" }).waitFor({ timeout: 8000 });
  await d.wait(200);
  await run(d, { glide: 14 });
  await running(d);
  await d.glideTo(chip.x + 60, chip.y + 190, 18);
  await cam(d, { x: chip.x - 60, y: chip.y, scale: 2.3, ms: 1200 });
  await n.finish(1700);
};
module.exports.options = options;
