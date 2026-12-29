// The hook: a little gadget that isn't there, its sketch running it. Then what the video's about.
const ov = require("../../../lib/overlays.cjs");
const { stepped } = require("../../../lib/stepped.cjs");
const { narrator } = require("../../../lib/narrator.cjs");
const { options, projects, start, boardAlone, turn, lower } = require("./code.cjs");

module.exports = async (d) => {
  const { page } = d;
  const film = await stepped(d);
  await d.open("Desk gadget", projects.gadget());
  await start(d);
  const mid = await boardAlone(d, 1);
  await page.mouse.down({ button: "right" });
  await page.mouse.move(mid.x - 60, mid.y - 20, { steps: 12 });
  await page.mouse.up({ button: "right" });
  await lower(d, mid, 90);
  d.rollCamera();
  const n = narrator(d, "00-intro");
  await n.chapter("A real sketch");
  await turn(d, { x: mid.x - 60, y: 780 }, { x: mid.x + 90, y: 800 }, 20000);
  await d.wait(1200);
  await n.line("open_1", { gap: 600 });
  await n.line("open_2", { gap: 500 });
  await n.done();
  await ov.shade(page, "top");
  await ov.title(page, {
    title: "Microcontroller simulation",
    line: "Your Arduino sketch, running in your circuit",
    tagList: ["Free", "Open source", "Runs in your browser"],
  });
  await n.line("open_3");
  await n.leaving(400);
  await ov.untitle(page);
  await ov.unshade(page, "top");
  await n.finish(900);
  await film.end();
};
module.exports.options = { ...options, verify3d: true, filmsItself: true };
