// A sketch written for what's wired: a button, a knob, an LED and a servo, each worked on the board.
const { narrator } = require("../../../lib/narrator.cjs");
const { options, projects, run, running, warm, calm, cam, zoomable, part, control, dial, drag } = require("./code.cjs");

module.exports = async (d) => {
  const { page } = d;
  await zoomable(d);
  await warm(d, projects.starter());
  await d.open("Knob and servo", projects.starter());
  await calm(d);
  await page.keyboard.press("u");
  await page.waitForSelector(".sketch-first");
  await d.glideTo(560, 740, 1);
  await d.wait(700);
  d.rollCamera();
  const n = narrator(d, "02-wired");
  await n.chapter("It reads your wiring", { num: 2, sub: "A first sketch, written for your circuit", showFor: 3800 });
  await d.wait(300);
  await n.line("wired_1");
  await d.wait(700);
  for (const ref of ["SW1", "RV1", "D1", "M1"]) {
    const at = await part(d, ref);
    await d.glideTo(at.x, at.y, 12);
    await d.wait(180);
  }
  await n.leaving(3400);
  await d.glideToElement(page.locator(".sketch-first"), 20);
  await n.leaving(1700);
  await page.click(".sketch-first");
  await d.wait(300);
  await cam(d, { x: 1180, y: 250, scale: 1.45, ms: 900 });
  await n.done(1700);
  await cam(d, { ms: 800 });

  await n.line("wired_2");
  await run(d, { glide: 12, look: 500 });
  await running(d);
  const knob = await control(d, "starter", "RV1.turn");
  const middle = { x: 480, y: 540 };
  await d.glideTo(knob.x, knob.y, 14);
  await cam(d, { ...middle, scale: 1.35, ms: 700 });
  const seen = await control(d, "starter", "RV1.turn");
  await dial(d, seen, 75, 1000, { glide: 4, keep: true });
  await drag(d, seen, -80, 1500, 75);
  await drag(d, seen, 40, 1100, -80);
  await page.mouse.up();
  await n.done(100);
  const said = await page.evaluate(() => document.querySelector(".program .lower-body")?.innerText ?? "");
  if (!/knob:/.test(said)) throw new Error("The sketch printed nothing");

  await n.line("wired_3", { gap: 200 });
  await cam(d, { ms: 700 });
  const button = await control(d, "starter", "SW1.press");
  await d.glideTo(button.x, button.y, 14);
  for (let i = 0; i < 2; i++) {
    await page.mouse.down();
    await d.wait(650);
    await page.mouse.up();
    await d.wait(350);
  }
  await n.finish(900);
};
module.exports.options = options;
