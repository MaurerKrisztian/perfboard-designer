// A relay motor starter in 3D: its switch thrown on the board, then the motor given some work to do.
const { slowDrag } = require("../../../lib/moves.cjs");
const { stepped } = require("../../../lib/stepped.cjs");
const { narrator } = require("../../../lib/narrator.cjs");
const { options, start, slide, panel, scrollPanel, middle, turn } = require("./sim.cjs");

module.exports = async (d) => {
  const { page } = d;
  const film = await stepped(d);
  await d.open("Relay motor starter", "examples/relay-starter.json");
  await start(d);
  await page.click("#open3dViewBtn");
  await page.waitForSelector(".board3d-host canvas");
  await d.wait(1200);
  await scrollPanel(d, ".sim-scope-section", 130);
  const mid = await middle(d, ".board3d-host canvas");
  await page.mouse.move(mid.x, mid.y);
  for (let i = 0; i < 2; i++) {
    await page.mouse.wheel(0, -120);
    await d.wait(160);
  }
  const away = { x: mid.x - 250, y: mid.y - 230 };
  await slowDrag(page, away, { x: away.x - 70, y: away.y - 10 }, 400, "right");
  await d.wait(800);
  d.rollCamera();
  const n = narrator(d, "03-relay");
  await n.chapter("Flip a switch", { num: 3, sub: "Switches, buttons and knobs all work" });
  await d.wait(250);
  await n.line("relay_1");
  await turn(d, { x: away.x - 70, y: away.y }, { x: away.x + 50, y: away.y + 24 }, 3300);
  await n.line("relay_2");
  const sw = await page.evaluate(() => window.__perfboard.partToScreen("SW1"));
  await d.glideTo(sw.x, sw.y, 24);
  await d.wait(750);
  await page.mouse.down();
  await page.mouse.up();
  await d.wait(700);
  await d.glideTo(mid.x - 40, mid.y + 250, 22);
  await n.done(200);
  if (!/pulled in/.test(await panel(d)) || !/turning/.test(await panel(d))) throw new Error("The motor isn't running");

  await n.line("relay_3");
  await d.wait(250);
  await slide(d, page.locator(".sim-inputs input[aria-label=Load]"), 150, 1500);
  const motor = await page.evaluate(() => window.__perfboard.partToScreen("M1"));
  await d.glideTo(motor.x + 20, motor.y + 30, 24);
  await n.done(900);
  console.log("Loaded:", (await panel(d)).match(/gives [^\n]*|turning [^\n]*/g).join(", "));
  if (await page.locator(".sim-problem").count()) throw new Error("Nothing should be wrong yet");
  await n.finish(1100);
  await film.end();
};
module.exports.options = { ...options, verify3d: true, filmsItself: true };
