// The snap test box: printed layer by layer, then clicked shut.
const { options, openStudio, C } = require("./studio.cjs");

module.exports = async (d) => {
  const { s, start, end, fx } = await openStudio(d, "11-test");
  await s(async (st, c) => {
    await st.add("t", "stripboard-555-blinker", { test: true, closure: "snap", linked: false, color: c.terracotta, wall: 2, grow: 0.2, lidTilt: 180, lidZ: 34, z: -14 });
    const g = st.plan("t");
    st.lit({ size: 60 });
    st.look({ az: 26, el: 26, dist: 140, y: 13, shiftX: 0.07 });
    st.print({ show: 1, y: 0.4, w: g.width - 2, d: g.depth - 2, oz: -14, speed: 2.3 });
    st.label("Before the real thing", "Print the test box", "Same walls, same clips, a few minutes");
  }, C);
  const n = await start();
  await n.chapter("Print it", { num: 9, atEdge: true, showFor: 3200 });
  await s((st) => {
    const { seam, height } = st.plan("t");
    st.to("t", { grow: seam }, 3600, { ease: "linear" });
    st.print({ y: seam }, 3600, { ease: "linear" });
    st.print({ y: 90 }, 600, { delay: 3600, ease: "in" });
    st.look({ az: 38 }, 7000, { ease: "soft" });
  });
  await d.wait(250);
  await n.line("print_1", { gap: 300 });
  await d.wait(3900);
  await s((st) => {
    st.set("t", { grow: 1e6 });
    st.to("t", { lid: 34 }, 800);
    st.to("t", { lidTilt: 0, lidZ: 0 }, 900, { delay: 350 });
    st.to("t", { z: 0 }, 900, { delay: 350 });
    st.to("t", { lid: 0 }, 420, { delay: 1500, ease: "in" });
  });
  fx("click", 1890);
  await d.wait(2300);
  await s((st) => {
    st.to("t", { press: 0.6 }, 160);
    st.to("t", { lid: 22 }, 420, { delay: 160, ease: "out" });
    st.to("t", { press: 0 }, 100, { delay: 600 });
    st.to("t", { lid: 0 }, 350, { delay: 800, ease: "in" });
  });
  fx("click", 1130);
  await d.wait(1250);
  await end(300);
};
module.exports.options = options;
