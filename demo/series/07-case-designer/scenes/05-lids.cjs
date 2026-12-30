// The four lids, each closed on camera, the snap-fit cut in half to see its hook work, the sliding one on its rails.
const { options, openStudio, BOARD, C } = require("./studio.cjs");

const STEP = 125;
module.exports = async (d) => {
  const { s, start, end, fx } = await openStudio(d, "05-lids");
  await s(async (st, board, c, step) => {
    await st.add("screws", board, { closure: "screws", color: c.slate, x: -step, lid: 60 });
    await st.add("rim", board, { closure: "rim", color: c.pine, lid: 60 });
    await st.add("snap", board, { closure: "snap", color: c.terracotta, x: step, lid: 60, engagement: 0.7 });
    await st.add("slide", board, { closure: "slide", color: c.lagoon, x: 2 * step, slide: 62 });
    st.slice("rim", "y");
    st.slice("snap", "y");
    st.lit({ size: 270, x: step / 2 });
    st.look({ x: step / 2, az: -14, el: 23, dist: 680, y: 30 });
  }, BOARD, C, STEP);
  const n = await start();
  await n.chapter("Four lids", { num: 3, atEdge: true, showFor: 3200 });
  await s((st) => {
    st.look({ az: 10, dist: 610 }, 4200, { ease: "soft" });
    ["screws", "rim", "snap"].forEach((id, i) => {
      st.to(id, { lid: 26 }, 500, { delay: 300 + i * 260, ease: "out" });
      st.to(id, { lid: 60 }, 600, { delay: 1100 + i * 260 });
    });
    st.to("slide", { slide: 24 }, 500, { delay: 1080, ease: "out" });
    st.to("slide", { slide: 62 }, 600, { delay: 1880 });
  });
  await n.line("lid_1", { gap: 200 });
  await n.done(0);
  // Screws.
  await s((st, x) => {
    st.only("screws");
    st.lit({ size: 115, x }, 1100);
    st.look({ x: x - 4, az: 26, el: 30, dist: 285, y: 26 }, 1300);
    st.label("Lid 1 of 4", "M3 screws", "Four posts, four screws");
    st.matrix("screws");
    st.to("screws", { lid: 0 }, 850, { delay: 700, ease: "in" });
    st.to("screws", { screws: 0 }, 3000, { delay: 1500, ease: "linear" });
  }, -STEP);
  fx("whoosh");
  fx("tap", 1540);
  for (const at of [2150, 2850, 3600, 4350]) fx("tick", at + 100);
  await n.line("lid_2", { gap: 300 });
  await d.wait(4800);
  await n.done(100);
  // The inset rim, sliced open as it closes.
  await s((st) => {
    st.only("rim");
    st.lit({ x: 0 }, 1100);
    st.look({ x: 4, az: 24, el: 20, dist: 265, y: 26 }, 1200);
    st.label("Lid 2 of 4", "Inset rim", "A lip inside the walls");
    st.matrix("rim");
    st.set("rim", { cut: -34 });
    st.to("rim", { lid: 14 }, 900, { delay: 500 });
    st.to("rim", { cut: 0 }, 1300, { delay: 900 });
    st.look({ x: 34, y: 25, az: 20, el: 12, dist: 84, shiftX: 0.2 }, 1500, { delay: 1500 });
    st.to("rim", { lid: 0 }, 1300, { delay: 3000 });
  });
  fx("whoosh");
  fx("tap", 4200);
  await n.line("lid_3", { gap: 300 });
  await d.wait(3900);
  await s((st) => {
    const g = st.plan("rim");
    st.tag("gap", "0.05 to 0.8 mm gap, your choice", "rim", [g.width / 2 - 2, g.seam - 1, 0], { dx: -170, dy: 74 });
    st.look({ dist: 70 }, 1800);
  });
  await d.wait(1500);
  await n.done(150);
  // Snap-fit.
  await s((st, x) => {
    const g = st.plan("snap");
    st.tag("gap");
    st.only("snap");
    st.lit({ x }, 1000);
    st.label("Lid 3 of 4", "Snap-fit", "No screws needed");
    st.matrix("snap");
    st.set("snap", { cut: -g.snaps[1].u - 28, lid: 30 });
    st.look({ x, az: 16, el: 17, dist: 270, y: 30, shiftX: 0 }, 1100);
    st.to("snap", { cut: -g.snaps[1].u }, 1300, { delay: 500 });
    st.to("snap", { lid: 19.5 }, 1200, { delay: 1000 });
    st.look({ x: x + g.width / 2 - 7, y: g.seam - 8, az: 9, el: 5, dist: 62, shiftX: 0.16 }, 1500, { delay: 1500 });
  }, STEP);
  fx("whoosh");
  await n.line("lid_4", { gap: 500 });
  await d.wait(1900);
  await s((st) => {
    st.label();
    st.matrix();
  });
  await d.wait(1200);
  // Down the wall on its ramp, slowly, then the last bit at once.
  await s((st) => st.to("snap", { lid: 0.9 }, 3000, { ease: "linear" }));
  await n.leaving(1000);
  await s((st) => st.to("snap", { lid: 0 }, 110, { ease: "in" }));
  fx("click", 60);
  await n.done(900);
  // Out again: whole, squeezed from both sides, and lifted.
  await s((st, x) => {
    st.set("snap", { cut: 1e6 });
    st.label("Lid 3 of 4", "Snap-fit", "Squeeze to open");
    st.matrix("snap");
    st.look({ x, y: 22, az: 30, el: 20, dist: 250, shiftX: 0 }, 900);
  }, STEP);
  await n.line("lid_5", { gap: 200 });
  await d.wait(900);
  await s((st) => {
    const g = st.plan("snap"), y = g.seam - 16;
    for (const [id, side, i] of [["l", -1, 0], ["r", 1, 1]]) {
      const z = g.snaps[i].u;
      st.line(id, "snap", [side * (g.width / 2 + 34), y, z], [side * (g.width / 2 + 3), y, z], { ends: false });
      st.tag(id, "Squeeze", "snap", [side * (g.width / 2 + 34), y, z], { dx: side * 46, tone: "hot" });
    }
    st.to("snap", { press: 0.85 }, 300, { delay: 400 });
    st.to("snap", { lid: 48 }, 1100, { delay: 900 });
  });
  fx("tick", 700);
  await d.wait(1700);
  await s((st) => ["l", "r"].forEach((id) => { st.line(id); st.tag(id); }));
  await d.wait(300);
  // The sliding lid: along its rails up close, then home against the back wall.
  await s((st, x) => {
    st.only("slide");
    st.lit({ x, size: 130 }, 1000);
    st.label("Lid 4 of 4", "Sliding lid", "In from the front, on rails");
    st.matrix("slide");
    st.set("slide", { slide: 96 });
    st.look({ x, z: 20, y: 20, az: 30, el: 30, dist: 320, shiftX: 0.1 }, 1100);
    st.to("slide", { slide: 40 }, 2600, { delay: 2300, ease: "soft" });
  }, 2 * STEP);
  fx("whoosh");
  await n.line("lid_6", { gap: 300 });
  await d.wait(4200);
  await s((st, x) => {
    const g = st.plan("slide");
    st.look({ x: x + g.width / 2 - 9, y: g.seam - 2, z: g.depth / 2 - 6, az: 27, el: 17, dist: 105, shiftX: 0.12 }, 1300);
  }, 2 * STEP);
  await d.wait(1000);
  await s((st) => {
    const g = st.plan("slide");
    st.tag("rail", "45\u00b0 rail", "slide", [g.width / 2 - 2.6, g.seam + 1.6, g.depth / 2 + 0.2], { dx: 62, dy: -46, tone: "hot" });
    st.to("slide", { slide: 24 }, 1800, { ease: "linear" });
  });
  await d.wait(1800);
  await s((st, x) => {
    st.tag("rail");
    st.look({ x, y: 20, z: 6, az: 24, el: 34, dist: 265, shiftX: 0.1 }, 1300);
    st.to("slide", { slide: 0 }, 1100, { delay: 500, ease: "in" });
    st.to("slide", { slide: 34 }, 1100, { delay: 5000 });
  }, 2 * STEP);
  fx("tap", 1580);
  await d.wait(3000);
  await s((st) => st.label("Lid 4 of 4", "Sliding lid", "No clips, no screws"));
  await d.wait(2000);
  await s((st) => {
    st.label("Lid 4 of 4", "Sliding lid", "Pull to open");
  });
  await d.wait(1500);
  await n.done(300);
  await s((st) => {
    st.to("slide", { slide: 0 }, 500, { ease: "in" });
  });
  fx("tap", 480);
  await end(700);
};
module.exports.options = options;
