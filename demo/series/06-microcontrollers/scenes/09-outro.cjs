// The close: what else there is to try, over the gadget it began with, a word of care, and where to find it.
const ov = require("../../../lib/overlays.cjs");
const { stepped } = require("../../../lib/stepped.cjs");
const { narrator } = require("../../../lib/narrator.cjs");
const { options, projects, start, boardAlone, turn, lower } = require("./code.cjs");

const MORE = ["GPS", "Bluetooth", "Memory cards", "Infrared", "Motion sensors", "Real-time clocks", "MP3 players", "Steppers and relays"];

module.exports = async (d) => {
  const { page } = d;
  const film = await stepped(d);
  await d.open("Desk gadget", projects.gadget());
  await start(d);
  const mid = await boardAlone(d, 1);
  await lower(d, mid, 100);
  d.rollCamera();
  const n = narrator(d, "09-outro");
  await n.chapter("What else");
  await turn(d, { x: mid.x + 60, y: 780 }, { x: mid.x - 40, y: 790 }, 26000);
  await d.wait(500);
  await n.line("outro_1", { gap: 400 });
  for (let i = 0; i < MORE.length; i++) {
    await ov.pill(page, `pillMore${i}`, MORE[i], { x: 270 + (i % 4) * 300, y: i < 4 ? 44 : 96, tone: "music" });
    await d.wait(420);
  }
  await n.done(300);
  for (let i = 0; i < MORE.length; i++) await ov.unpill(page, `pillMore${i}`);
  await n.line("outro_2", { gap: 400 });
  await n.leaving(500);
  await page.addStyleTag({ content: ".demo-shade.full { background: rgba(9,17,14,.84) !important; }" });
  await ov.shade(page, "full");
  await ov.title(page, {
    place: "center",
    title: "Perfboard Designer",
    line: "Place a Nano, press U, and see what it does.",
    tagList: ["Free", "Open source", "Runs in your browser"],
    url: "perfboarddesigner.com",
  });
  await n.line("outro_3");
  await n.finish(4500);
  await film.end();
};
module.exports.options = { ...options, verify3d: true, filmsItself: true };
