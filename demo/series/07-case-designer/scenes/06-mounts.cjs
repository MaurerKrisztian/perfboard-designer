// The first way to hold the board: standoffs, and the screws they take. 06-posts moves one, 06-supports has the other two.
const { options, openStudio, BOARD, C } = require("./studio.cjs");

module.exports = async (d) => {
  const { s, start, end, fx } = await openStudio(d, "06-mounts");
  await s(async (st, board, c) => {
    await st.add("a", board, { closure: "rim", mount: "standoffs", color: c.lagoon, showLid: 0, board: 62 });
    st.look({ az: 24, el: 48, dist: 290, y: 24, shiftX: 0.1 });
  }, BOARD, C);
  const n = await start();
  await n.chapter("Three ways to hold the board", { num: 4, atEdge: true, showFor: 3200 });
  await s((st) => {
    st.label("Mount 1 of 3", "Standoffs", "Under the mounting holes");
    st.matrix(undefined, "standoffs");
    st.look({ az: 34, el: 42, dist: 260 }, 6500, { ease: "soft" });
    st.to("a", { board: 0 }, 900, { delay: 2700, ease: "in" });
    st.to("a", { pins: 0 }, 2100, { delay: 3600, ease: "linear" });
  });
  fx("tap", 3590);
  for (const at of [4150, 4650, 5150, 5650]) fx("tick", at);
  await d.wait(200);
  await n.line("hold_1", { gap: 300 });
  await d.wait(5700);
  await n.done(0);
  // The board away, and its four screws over their posts: another size, another pilot hole.
  await s((st) => {
    const g = st.plan("a"), at = g.sites[3];
    st.label();
    st.matrix();
    st.to("a", { board: 120 }, 700, { ease: "in" });
    st.set("a", { hover: 0 });
    st.to("a", { hover: 13 }, 700, { ease: "out" });
    st.look({ x: g.x + at.x + 9, y: g.boardY + 4, z: g.z + at.z + 5, az: 24, el: 38, dist: 88, shiftX: 0.14 }, 1300);
  });
  fx("whoosh");
  await n.line("screw_1", { gap: 100 });
  await d.wait(900);
  await s((st) => st.set("a", { showBoard: 0 }));
  await d.wait(1250);
  for (const [name, pilot] of [["M2", "1.6"], ["M2.5", "2.05"], ["M3", "2.5"]]) {
    await s((st, name, pilot) => {
      st.set("a", { boardScrew: name });
      st.label("Board screws", name, `${pilot} mm pilot hole`);
      st.set("a", { hover: 15 });
      st.to("a", { hover: 12 }, 320, { ease: "out" });
    }, name, pilot);
    fx("tick");
    await d.wait(name === "M2.5" ? 1250 : 1150);
  }
  await s((st) => {
    st.set("a", { boardScrew: 2.5 });
    st.label("Board screws", "Custom", "Your own pilot and post size");
    st.to("a", { boardScrew: 3.4, postDiameter: 7.5 }, 1300);
  });
  fx("tick");
  await d.wait(1500);
  await s((st) => st.to("a", { hover: 0 }, 900, { ease: "in" }));
  await n.done(100);
  await end(500);
};
module.exports.options = options;
