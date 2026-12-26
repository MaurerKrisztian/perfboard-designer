// The hook: a board nobody has built, running in 3D. Its clock runs a little faster than the drawn one, so
// the light steps on the music's sixteenths (narration.json's `music`).
const ov = require("../../../lib/overlays.cjs");
const { stepped } = require("../../../lib/stepped.cjs");
const { narrator } = require("../../../lib/narrator.cjs");
const { options, chaser, start, boardAlone, turn } = require("./sim.cjs");

module.exports = async (d) => {
  const { page } = d;
  const film = await stepped(d);
  await d.open("LED chaser", chaser("47k"));
  await start(d);
  const mid = await boardAlone(d, 3);
  // Turned a little away first, so the shot turns it back towards us.
  await page.mouse.down({ button: "right" });
  await page.mouse.move(mid.x - 60, mid.y - 26, { steps: 12 });
  await page.mouse.up({ button: "right" });
  await d.wait(700);
  d.rollCamera();
  const n = narrator(d, "00-intro");
  await n.chapter("A board that doesn't exist yet");
  await turn(d, { x: mid.x - 60, y: mid.y }, { x: mid.x + 130, y: mid.y + 34 }, 21000);
  await d.wait(1100);
  await n.line("open_1", { gap: 700 });
  await n.line("open_2", { gap: 500 });
  await n.done();
  await ov.shade(page, "top");
  await ov.title(page, {
    title: "Circuit simulator",
    line: "Power it up before you solder it",
    tagList: ["Free", "Open source", "Runs in your browser"],
  });
  await n.line("open_3");
  await n.leaving(500);
  await ov.untitle(page);
  await ov.unshade(page, "top");
  await n.finish(1000);
  await film.end();
};
module.exports.options = { ...options, verify3d: true, filmsItself: true };
