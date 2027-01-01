// The hook: a small heart nobody has seen, beating in the dark. It beats at the music's tempo (100 a minute).
const { stepped } = require("../../../lib/stepped.cjs");
const { narrator } = require("../../../lib/narrator.cjs");
const { start, turn } = require("../../05-circuit-simulator/scenes/sim.cjs");
const { site, options, upright } = require("./community.cjs");

module.exports = async (d) => {
  const film = await stepped(d);
  await d.open("LED heart", site.project("heart-v1"));
  await start(d);
  await upright(d);
  d.rollCamera();
  const n = narrator(d, "00-heart");
  await n.chapter("A heart nobody's seen");
  await turn(d, { x: 60, y: 500 }, { x: 130, y: 465 }, 9000);
  await d.wait(900);
  await n.line("open_1", { gap: 250 });
  await n.finish(250);
  await film.end();
};
module.exports.options = { ...options, verify3d: true, filmsItself: true };
