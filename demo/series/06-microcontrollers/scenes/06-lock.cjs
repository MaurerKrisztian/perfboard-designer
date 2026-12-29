// A code lock: a wrong guess on the keypad, then the right one, read in its own sketch.
const { narrator } = require("../../../lib/narrator.cjs");
const { options, projects, startWithCode, cam, zoomable, part, control, inCode } = require("./code.cjs");

module.exports = async (d) => {
  const { page } = d;
  await zoomable(d);
  await d.open("Code lock", projects.lock());
  await startWithCode(d, { code: false });
  // The board as it looks, so nothing lies over the display.
  for (const name of ["Values", "Voltage", "Current"]) await page.locator(".sim-shows button", { hasText: name }).click();
  await d.glideTo(560, 740, 1);
  await d.wait(3000);
  const press = async (key, glide = 9) => {
    const at = await control(d, "lock", `SW1.key${key}`);
    await d.glideTo(at.x, at.y, glide);
    await page.mouse.down();
    await d.wait(150);
    await page.mouse.up();
    await d.wait(120);
  };
  const shows = () => page.locator(".sim-panel").innerText().catch(() => "");

  d.rollCamera();
  const n = narrator(d, "06-lock");
  await n.chapter("Guess the code", { num: 6, sub: "Displays, keypads and buttons", showFor: 3600 });
  await d.wait(300);
  await n.line("lock_1");
  await n.leaving(1500);
  for (const key of "1234") await press(key, 10);
  const lcd = await part(d, "DS1");
  await d.glideTo(lcd.x + 40, lcd.y + 175, 8);
  await cam(d, { x: lcd.x + 60, y: lcd.y + 40, scale: 1.7, ms: 700 });
  if (!/Nope/.test(await shows())) throw new Error(`The lock says nothing: ${(await shows()).slice(-600)}`);
  await n.done(300);

  await n.line("lock_2");
  await d.wait(500);
  await cam(d, { ms: 600 });
  await d.glideToElement(page.locator("#programBtn"), 18);
  await page.click("#programBtn");
  await d.wait(500);
  await cam(d, { x: 1130, y: 230, scale: 1.6, ms: 900 });
  const word = await inCode(d, ["String code"], '"2580"');
  await d.glideTo(word.x, word.y + 22, 14);
  await n.done(150);
  await cam(d, { ms: 700 });
  await page.keyboard.press("Escape");
  await page.locator(".program-close").click();
  await d.wait(500);
  for (const key of "2580") await press(key, 11);
  await d.wait(250);
  const shown = await page.evaluate(() => document.querySelector(".sim-panel")?.innerText ?? "");
  if (!/Open/.test(shown)) throw new Error("It didn't open");
  await n.line("lock_3");
  await d.glideTo(560, 740, 14);
  await cam(d, { x: lcd.x + 60, y: lcd.y + 40, scale: 1.7, ms: 900 });
  await n.finish(1300);
};
module.exports.options = options;
