// Why it matters: standoffs made for the drawing under a board that's 2 mm off, then made for the board.
const { options, openStudio, BOARD, C } = require("./studio.cjs");

module.exports = async (d) => {
  const { s, start, end, fx } = await openStudio(d, "04-why");
  await s(async (st, board, color) => {
    await st.add("a", board, { closure: "rim", color, showLid: 0, board: 40, realW: 2, realD: 1.6, realHoleW: 2, realHoleD: 1.6, realT: 1.6, linked: true });
    st.look({ az: 30, el: 44, dist: 270, y: 12 });
  }, BOARD, C.slate);
  const n = await start();
  await s((st) => {
    st.look({ az: 16, el: 72, dist: 48, x: 29, y: 9, z: -17 }, 2300);
    st.to("a", { board: 0.05 }, 1300, { ease: "in", delay: 300 });
  });
  fx("tap", 1580);
  await n.line("why_1", { gap: 300 });
  await d.wait(2300);
  await s((st) => {
    const g = st.plan("a");
    const { x, z } = g.mounts[2], y = g.boardY + 0.2;
    st.ring("post", "a", [x, y, z], { r: 1.5, color: "#ff6b57" });
    st.ring("hole", "a", [x + 1, y, z - 0.8], { r: 1.5, color: "#ffffff" });
    st.tag("post", "Printed post", "a", [x - 1.6, y, z + 0.6], { dx: -110, dy: 34, tone: "bad" });
    st.tag("hole", "Your board's hole", "a", [x + 1, y, z - 2.6], { dx: -20, dy: -46 });
  });
  await n.done(100);
  await s((st) => {
    for (const id of ["post", "hole"]) {
      st.tag(id);
      st.ring(id);
    }
    st.to("a", { widthOffset: 2, depthOffset: 1.6, holeWidthOffset: 2, holeDepthOffset: 1.6 }, 900);
  });
  await d.wait(950);
  await s((st) => {
    const g = st.plan("a");
    st.tag("ok", "Measured, and it fits", "a", [g.mounts[2].x, g.boardY, g.mounts[2].z], { dx: -190, dy: 80, tone: "good" });
    st.ring("ok", "a", [g.mounts[2].x, g.boardY + 0.2, g.mounts[2].z], { r: 1.5, color: "#7fe0a4" });
    st.to("a", { pins: 0 }, 1300, { ease: "linear" });
    st.look({ dist: 100, el: 62, x: 20, z: -12 }, 1900);
  });
  fx("tick", 900);
  await d.wait(700);
  await s((st) => st.ring("ok"));
  await d.wait(1200);
  await end(200);
};
module.exports.options = options;
