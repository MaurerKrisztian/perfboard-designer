// The one thing to do before anything else: calipers on the real board, its five measurements against the layout's.
const { options, openStudio, BOARD, REAL } = require("./studio.cjs");

module.exports = async (d) => {
  const { s, start, end, fx } = await openStudio(d, "02-measure");
  await s(async (st, board, real) => {
    await st.add("b", board, { showBase: 0, showLid: 0, ...real });
    const { boardY } = st.plan("b");
    st.set("b", { y: 5 - boardY, z: -st.plan("b").z });
    st.look({ az: 0, el: 52, dist: 270, x: 18, y: 0, z: -14, shiftY: -0.03 });
    st.measure({ show: 1, open: 100, x: -37.7 - 14, y: 1.2, z: -170 });
  }, BOARD, REAL);
  const n = await start();
  await n.chapter("Measure your real board first");
  await s((st) => {
    st.label("Do this first", "Measure the real board", "", true);
    st.look({ dist: 225 }, 5000, { ease: "soft" });
    st.measure({ z: -46 }, 1500, { ease: "out" });
  });
  fx("whoosh", 100);
  await d.wait(400);
  await n.line("meas_1", { gap: 250 });
  await n.done(-300);
  await s((st) => {
    st.label();
    st.look({ x: 22, z: -4, dist: 215, shiftY: -0.09 }, 1000);
    st.sheet([["Board width", "74.50", "75.40"], ["Board depth", "47.98", "48.50"], ["Hole spacing, width", "69.70", "70.50"], ["Hole spacing, depth", "43.18", "43.70"], ["Board thickness", "1.60", "1.20"]]);
    st.measure({ x: -37.7, open: 75.4 }, 1000);
  });
  await n.line("meas_2", { gap: 100 });
  await d.wait(980);
  fx("tick");
  await s((st) => st.tick(0));
  await d.wait(800);
  // Round to the side, for the depth.
  await s((st) => {
    st.measure({ z: -190 }, 450, { ease: "in" });
    st.look({ az: 62, el: 50, x: -20, z: -14, dist: 250, shiftY: -0.13 }, 1250);
  });
  await d.wait(460);
  await s((st) => {
    st.measure({ ry: 90, x: -200, z: 24.25 + 12, open: 74 });
    st.measure({ x: -59.7 }, 700, { ease: "out" });
    st.measure({ z: 24.25, open: 48.5 }, 650, { delay: 750 });
  });
  await n.line("meas_3", { gap: 100 });
  await d.wait(1400);
  fx("tick");
  await s((st) => st.tick(1));
  await d.wait(750);
  // The mounting holes, centre to centre.
  await s((st) => {
    st.measure({ x: -260 }, 500, { ease: "in" });
    st.look({ az: 0, el: 76, x: 0, z: 4, dist: 200, shiftY: -0.1 }, 1100);
  });
  await n.line("meas_4", { gap: 200 });
  await d.wait(800);
  await s((st) => {
    st.measure({ show: 0 });
    const y = st.plan("b").boardY + 0.2, z = st.plan("b").z;
    st.line("w", "b", [-35.25, y, 21.85 + z], [35.25, y, 21.85 + z]);
    st.tag("w", "70.5 mm", "b", [0, y, 21.85 + z], { dy: 34, tone: "hot" });
    st.tick(2);
  });
  fx("tick");
  await d.wait(1150);
  await s((st) => {
    const y = st.plan("b").boardY + 0.2, z = st.plan("b").z;
    st.line("d", "b", [35.25, y, 21.85 + z], [35.25, y, -21.85 + z]);
    st.tag("d", "43.7 mm", "b", [35.25, y, z], { dx: -52, tone: "hot" });
    st.tick(3);
  });
  fx("tick");
  await n.done(150);
  // On edge, for the thickness.
  await s((st) => {
    for (const id of ["w", "d"]) {
      st.line(id);
      st.tag(id);
    }
    st.to("b", { y: 46 - st.plan("b").boardY }, 900);
    st.look({ az: -6, el: 8, x: -30, y: 58, z: 10, dist: 165, shiftY: -0.09 }, 1100);
    const g = st.plan("b");
    // The board's underside, 1.2 mm below its top face, on the fixed jaw.
    st.measure({ show: 1, up: 1, x: -170, y: 46 - 1.2 - 9, z: 13, open: 24 });
    st.measure({ x: -37.7 - 33 }, 900, { ease: "out", delay: 350 });
    st.measure({ y: 46 - 1.2, open: 1.2 }, 700, { delay: 1300 });
  });
  await n.line("meas_5", { gap: 200 });
  await d.wait(2000);
  fx("tick");
  await s((st) => st.tick(4));
  await d.wait(900);
  await s((st) => st.look({ az: -26, el: 20, dist: 215, x: -18, y: 54 }, 7000, { ease: "soft" }));
  await n.line("meas_6", { gap: 200 });
  await end(300);
};
module.exports.options = options;
