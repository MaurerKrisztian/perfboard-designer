// The close: the heart with its knob, beating, and what this was all about.
const ov = require("../../../lib/overlays.cjs");
const { stepped } = require("../../../lib/stepped.cjs");
const { narrator } = require("../../../lib/narrator.cjs");
const { start, turn, slide } = require("../../05-circuit-simulator/scenes/sim.cjs");
const { site, options, upright } = require("./community.cjs");

module.exports = async (d) => {
  const { page } = d;
  const film = await stepped(d);
  await d.open("LED heart", site.project("heart-v2"));
  await start(d);
  // As fast as the music.
  await slide(d, page.locator(".sim-panel input[type=range]").last(), 61, 300);
  await upright(d);
  d.rollCamera();
  const n = narrator(d, "10-end");
  await n.chapter("Worth sharing");
  await turn(d, { x: 130, y: 500 }, { x: 60, y: 470 }, 19000);
  await d.wait(500);
  await n.line("end_1", { gap: 500 });
  await n.done();
  await page.addStyleTag({ content: ".demo-shade.full { background: rgba(9,17,14,.78) !important; } .demo-card h1 { max-width: 17em; }" });
  await ov.shade(page, "full");
  await ov.title(page, {
    place: "center", title: "Your build doesn't have to be finished to be worth sharing.", line: "Share › Community, in Perfboard Designer",
    tagList: ["Free", "Open source", "Photos optional"], url: "builds.perfboarddesigner.com",
  });
  await n.line("end_2", { gap: 500 });
  await n.line("end_3");
  await n.finish(4500);
  await film.end();
};
module.exports.options = { ...options, verify3d: true, filmsItself: true };
