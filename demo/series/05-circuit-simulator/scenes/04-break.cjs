// The same board, given twelve volts: what gets too much, named in the panel and glowing on the board.
const { narrator } = require("../../../lib/narrator.cjs");
const { options, start, cam, zoomable, middle, panel } = require("./sim.cjs");

module.exports = async (d) => {
  const { page } = d;
  await zoomable(d);
  await d.open("Relay motor starter", "examples/relay-starter.json");
  await start(d);
  await page.locator(".sim-inputs .sim-shows button").last().click();
  await d.glideTo(620, 700, 1);
  await d.wait(1500);
  d.rollCamera();
  const n = narrator(d, "04-break");
  await n.chapter("Break it on purpose", { num: 4, sub: "Cheaper than breaking the real one" });
  await d.wait(250);
  await n.line("break_1");
  await d.wait(900);
  const field = page.locator(".sim-supply input[type=text]").first();
  await d.glideToElement(field, 28);
  await n.leaving(1900);
  await field.click({ clickCount: 3 });
  await d.wait(450);
  await page.keyboard.type("12", { delay: 230 });
  await n.done(-250);
  await page.keyboard.press("Enter");
  await d.wait(600);

  await n.line("break_2");
  await page.waitForSelector(".sim-problem");
  await d.glideTo(700, 700, 16);
  const text = await panel(d);
  if (!/M1 gets [\d.]+ V, more than/.test(text) || !/K1 gets too hot/.test(text)) throw new Error(`Not what's said: ${text.slice(0, 400)}`);
  const problems = await middle(d, ".sim-problems");
  await cam(d, { x: problems.x, y: problems.y, scale: 2.3, ms: 1000 });
  await d.wait(2300);
  const motor = await d.hole(17, 9);
  await cam(d, { ms: 700 });
  await cam(d, { ...(await d.hole(16, 9)), scale: 1.35, ms: 900 });
  await n.finish(1700);
};
module.exports.options = options;
