// Slowed ten times, each clock pulse can be followed; the scope says the same; a resistor changed as it runs.
const { narrator } = require("../../../lib/narrator.cjs");
const { options, chaser, start, cam, zoomable, slide, probe, middle, panel } = require("./sim.cjs");

module.exports = async (d) => {
  const { page } = d;
  await zoomable(d);
  await d.open("LED chaser", chaser());
  await start(d);
  await probe(d, [[10, 8], [23, 15]]);
  await d.glideTo(620, 690, 1);
  await d.wait(900);
  d.rollCamera();
  const n = narrator(d, "02-slow");
  await n.chapter("Slow down time", { num: 2, sub: "Follow it a pulse at a time" });
  await d.wait(250);
  await n.line("slow_1");
  await d.wait(900);
  const speed = page.locator(".sim-speed input");
  await slide(d, speed, 5, 1100);
  if (!/10× slower/.test(await panel(d))) throw new Error("It isn't at a tenth of the speed");
  await n.line("slow_2");
  const leds = await d.hole(21, 15);
  await d.glideTo(700, 730, 18);
  await cam(d, { ...leds, scale: 1.55, ms: 1500 });
  await n.done(300);

  await n.line("slow_3");
  const channels = await page.locator(".sim-channel").evaluateAll((rows) => rows.map((r) => [r.innerText.replace(/\n/g, " "), getComputedStyle(r).getPropertyValue("--channel")]));
  if (!/CLK/.test(channels[0]?.[0]) || channels[0][1] !== "#ffb454" || channels[1]?.[1] !== "#5ad1ff") throw new Error(`Not the clock in orange and an output in blue: ${JSON.stringify(channels)}`);
  await cam(d);
  const screen = await middle(d, ".sim-screen");
  await cam(d, { x: screen.x, y: screen.y + 40, scale: 2.3, ms: 1100 });
  await n.done(500);

  await n.line("slow_4");
  await cam(d);
  await d.click(".sim-speed-text");
  await d.clickPart("R2");
  await d.click("#selectionBar [data-action=value]");
  await page.keyboard.press("Control+a");
  await page.keyboard.type("22k", { delay: 170 });
  await d.wait(350);
  await page.keyboard.press("Enter");
  await d.wait(300);
  await page.keyboard.press("Escape");
  await d.glideTo(700, 740, 12);
  await cam(d, { ...(await d.hole(21, 14)), scale: 1.4, ms: 1300 });
  await n.finish(3100);
};
module.exports.options = options;
