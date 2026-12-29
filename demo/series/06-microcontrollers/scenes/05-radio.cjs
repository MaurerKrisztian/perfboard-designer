// Two boards that only talk by radio, in 3D: the knob on one turned, the servo on the other following.
const { stepped } = require("../../../lib/stepped.cjs");
const { narrator } = require("../../../lib/narrator.cjs");
const { options, projects, start, bare, middle, part, turn, lower } = require("./code.cjs");

module.exports = async (d) => {
  const { page } = d;
  const film = await stepped(d);
  await d.open("Radio remote", projects.radio());
  await start(d);
  // The boards share no ground, so one's voltages mean nothing to the other.
  for (const name of ["Values", "Voltage"]) await page.locator(".sim-shows button", { hasText: name }).click();
  await page.click("#open3dViewBtn");
  await page.waitForSelector(".board3d-host canvas");
  await d.wait(900);
  await page.keyboard.press("f");
  await bare(page);
  await d.wait(900);
  const mid = await middle(d, ".board3d-host canvas");
  await lower(d, mid, 70);
  await d.glideTo(mid.x, mid.y + 330, 2);
  await d.wait(500);
  d.rollCamera();
  const n = narrator(d, "05-radio");
  await n.chapter("No wires", { num: 5, sub: "Two boards, two sketches, two radios", showFor: 4200, atEdge: true });
  await d.wait(300);
  await n.line("radio_1");
  await turn(d, { x: mid.x - 30, y: mid.y + 330 }, { x: mid.x + 25, y: mid.y + 330 }, 5200);
  await n.leaving(1600);
  const knob = await part(d, "RV1");
  await d.glideTo(knob.x, knob.y, 24);
  await n.done(-200);
  await n.line("radio_2");
  await page.mouse.down();
  const go = async (from, to, ms) => {
    const steps = Math.round(ms / 33.4);
    for (let i = 1; i <= steps; i++) {
      const e = 0.5 - Math.cos((Math.PI * i) / steps) / 2;
      await page.mouse.move(knob.x + from + (to - from) * e, knob.y);
      await d.wait(1000 / 30);
    }
  };
  await go(0, 80, 1500);
  await go(80, -80, 2400);
  await go(-80, 60, 1800);
  await page.mouse.up();
  await n.finish(900);
  await film.end();
};
module.exports.options = { ...options, verify3d: true, filmsItself: true };
