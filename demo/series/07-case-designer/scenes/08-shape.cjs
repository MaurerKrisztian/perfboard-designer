// The shell: every size swept from one end to the other, the case built again at every step.
const { options, openStudio, BOARD, C } = require("./studio.cjs");

module.exports = async (d) => {
  const { s, start, end, fx } = await openStudio(d, "08-shape");
  await s(async (st, board, c) => {
    await st.add("a", board, { closure: "rim", mount: "standoffs", color: c.slate, wall: 1.2, radius: 4, gap: 4, vents: 7, lid: 150, showLid: 0, pins: 0 });
    st.look({ az: 26, el: 48, dist: 280, y: 14, shiftX: 0.07 });
  }, BOARD, C);
  const n = await start();
  await n.chapter("Shape and color", { num: 7, atEdge: true, showFor: 3200 });
  await n.line("shape_1", { gap: 250 });
  await d.wait(900);
  await s((st) => {
    st.dial("Wall thickness", "a", "wall");
    st.to("a", { wall: 5 }, 1300);
    st.to("a", { wall: 2 }, 900, { delay: 1500 });
  });
  await d.wait(2500);
  await s((st) => {
    st.dial("Corner radius", "a", "radius");
    st.set("a", { showLid: 1, lid: 60 });
    st.to("a", { lid: 0 }, 500, { ease: "in" });
    st.to("a", { radius: 0 }, 700, { delay: 200 });
    st.to("a", { radius: 14 }, 1200, { delay: 1300 });
    st.look({ az: 40, el: 40 }, 2600);
  });
  fx("tap", 480);
  await n.done(500);
  await s((st) => {
    st.to("a", { radius: 6 }, 600);
    st.dial("Vent slots", "a", "vents", 0, "");
    st.to("a", { vents: 0 }, 900);
    st.look({ el: 52, az: 18 }, 1500);
  });
  await n.line("shape_2", { gap: 250 });
  await d.wait(1900);
  await s((st) => {
    st.dial("Side clearance", "a", "gap");
    st.set("a", { vents: 4 });
    st.to("a", { gap: 14 }, 700);
    st.to("a", { gap: 3 }, 600, { delay: 750 });
    st.look({ el: 34, dist: 300, az: 30 }, 1400);
  });
  await d.wait(1400);
  await s((st) => {
    st.dial("Top clearance", "a", "headroom");
    st.to("a", { headroom: 24 }, 600);
    st.to("a", { headroom: 3 }, 500, { delay: 650 });
    st.look({ el: 18 }, 1200);
  });
  await d.wait(1200);
  await s((st) => {
    st.dial("Board lift", "a", "lift");
    st.to("a", { lift: 22 }, 600);
    st.to("a", { lift: 5 }, 500, { delay: 750 });
  });
  await n.done(500);
  await n.line("shape_3", { gap: 300 });
  const names = [["Slate", C.slate], ["Graphite", C.graphite], ["Chalk", C.chalk], ["Pine", C.pine], ["Lagoon", C.lagoon], ["Terracotta", C.terracotta], ["Your own", "#e2b13c"]];
  await s((st) => st.look({ az: 70, el: 28, dist: 265 }, 5200, { ease: "soft" }));
  for (const [name, color] of names) {
    await s((st, name, color) => {
      st.label("Preview color", name);
      st.to("a", { color }, 260, { ease: "linear" });
    }, name, color);
    fx("tick");
    await d.wait(640);
  }
  await end(300);
};
module.exports.options = options;
