// The whole case prints, the board goes in, the lid clicks on; the three steps again, and where to find it.
const ov = require("../../../lib/overlays.cjs");
const { options, openStudio, BOARD, C, RGB } = require("./studio.cjs");

module.exports = async (d) => {
  const { s, start, end, fx, page } = await openStudio(d, "13-outro");
  await s(async (st, board, c, rgb) => {
    await st.add("a", board, { closure: "snap", mount: "edges", color: c.terracotta, grow: 0.2, lidTilt: 180, lidZ: 68, z: -34, board: 170, showBoard: 0 });
    st.lightUp("a", rgb, 60);
    const g = st.plan("a");
    st.lit({ size: 125, led: 1 });
    st.look({ az: 24, el: 32, dist: 370, y: 14 });
    st.print({ show: 1, y: 0.4, w: g.width - 2, d: g.depth - 2, oz: -34, speed: 2.6 });
  }, BOARD, C, RGB);
  const n = await start();
  await s((st) => {
    const { seam } = st.plan("a");
    st.to("a", { grow: seam }, 3000, { ease: "linear" });
    st.print({ y: seam }, 3000, { ease: "linear" });
    st.print({ y: 170 }, 700, { delay: 3000, ease: "in" });
    st.look({ az: 40 }, 6000, { ease: "soft" });
  });
  await d.wait(3100);
  await s((st) => {
    st.set("a", { grow: 1e6, showBoard: 1 });
    st.to("a", { lid: 62 }, 800);
    st.to("a", { lidTilt: 0, lidZ: 0, z: 0 }, 1000, { delay: 350 });
    st.to("a", { board: 0 }, 1000, { delay: 200, ease: "in" });
    st.to("a", { lid: 0 }, 450, { delay: 1750, ease: "in" });
    st.look({ dist: 330, shiftX: 0.2, y: 16, az: 30, el: 26 }, 2000, { delay: 700 });
  });
  fx("tap", 1190);
  fx("click", 2170);
  await d.wait(2400);
  await n.chapter("Outro");
  await s((st) => {
    st.look({ spin: 6 }, 800);
    st.steps(["Measure the real board", "Set it in “Your board”", "Pick your case"]);
  });
  await n.line("out_1", { gap: 700 });
  await d.wait(500);
  await s((st) => st.step(0));
  fx("tick");
  await d.wait(1650);
  await s((st) => st.step(1));
  fx("tick");
  await d.wait(1750);
  await s((st) => st.step(2));
  fx("tick");
  await n.done(200);
  await s((st) => {
    st.unsteps();
    st.look({ shiftX: 0, dist: 350 }, 1500);
  });
  await page.addStyleTag({ content: ".demo-shade.full { background: radial-gradient(ellipse at 50% 50%, rgba(9,17,14,.8) 0%, rgba(9,17,14,.86) 60%, rgba(9,17,14,.94) 100%) !important; }" });
  await ov.shade(page, "full");
  await ov.title(page, {
    place: "center", title: "Perfboard Designer", line: "Measure first. Then click Case.",
    tagList: ["Free", "Open source", "Runs in your browser"], url: "perfboarddesigner.com",
  });
  await n.line("out_2");
  await end(3600);
};
module.exports.options = options;
