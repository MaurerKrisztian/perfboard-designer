// The close: the chaser running quickly in 3D behind the closing card.
const ov = require("../../../lib/overlays.cjs");
const { stepped } = require("../../../lib/stepped.cjs");
const { narrator } = require("../../../lib/narrator.cjs");
const { options, chaser, start, boardAlone, turn } = require("./sim.cjs");

module.exports = async (d) => {
  const { page } = d;
  const film = await stepped(d);
  await d.open("LED chaser", chaser("47k"));
  await start(d);
  const mid = await boardAlone(d, 2);
  await d.wait(500);
  d.rollCamera();
  const n = narrator(d, "08-outro");
  await n.chapter("Outro");
  await turn(d, { x: mid.x + 60, y: mid.y }, { x: mid.x - 20, y: mid.y + 12 }, 18000);
  await d.wait(500);
  await n.line("outro_1", { gap: 500 });
  await n.leaving(700);
  // Darker than the other videos' closing card: the board behind this one shines.
  await page.addStyleTag({ content: ".demo-shade.full { background: rgba(9,17,14,.84) !important; }" });
  await ov.shade(page, "full");
  await ov.title(page, {
    place: "center",
    title: "Perfboard Designer",
    line: "Press O, and see what happens.",
    tagList: ["Free", "Open source", "Runs in your browser"],
    url: "perfboarddesigner.com",
  });
  await n.line("outro_2");
  await n.done(300);
  await n.finish(5000);
  await film.end();
};
module.exports.options = { ...options, verify3d: true, filmsItself: true };
