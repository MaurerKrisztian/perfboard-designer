// All twelve at once, then into the ones without a single screw: edge supports with a snap-fit lid, or with a sliding one.
const { options, openStudio, BOARD, C, RGB } = require("./studio.cjs");

const DX = 132, DZ = 112;
// Where the two screwless ones stand.
const SNAP = 0.5 * DZ, SLIDE = 1.5 * DZ;
module.exports = async (d) => {
  const { s, start, end, fx } = await openStudio(d, "07-twelve");
  await s(async (st, board, c, rgb, DX, DZ) => {
    const lids = ["screws", "rim", "snap", "slide"], mounts = ["standoffs", "edges", "none"];
    const colors = [c.slate, c.lagoon, c.graphite, c.pine, c.chalk, "#e2b13c", "#7a4f8f", c.terracotta, "#8c9a3b", "#b8473f", c.pine, "#6f7f8c"];
    let i = 0;
    for (const [r, closure] of lids.entries())
      for (const [k, mount] of mounts.entries())
        await st.add(`${closure}-${mount}`, board, { closure, mount, color: colors[i++], x: (k - 1) * DX, z: (r - 1.5) * DZ, screws: closure === "screws" ? 0 : 90, pins: mount === "standoffs" ? 0 : 60, scale: 0.001 });
    st.lightUp("snap-edges", rgb, 60);
    st.lightUp("slide-edges", rgb, 60);
    st.lit({ size: 340 });
    st.look({ az: -20, el: 42, dist: 1060, y: 8, z: 30, x: -18 });
  }, BOARD, C, RGB, DX, DZ);
  const n = await start();
  await n.chapter("All twelve combinations", { num: 5, atEdge: true, showFor: 3600 });
  await s((st, DX, DZ) => {
    st.look({ az: 9, el: 48, dist: 1000, z: 44 }, 7600, { ease: "soft" });
    const lids = ["screws", "rim", "snap", "slide"], mounts = ["standoffs", "edges", "none"];
    lids.forEach((l, r) => mounts.forEach((m, k) => {
      const id = `${l}-${m}`, at = (r + k) * 130;
      st.to(id, { scale: 1 }, 550, { delay: 100 + at, ease: "back" });
      if (l === "screws") st.to(id, { screws: 34 }, 700, { delay: 1300 + at });
      if (l === "slide") return st.to(id, { slide: 42 }, 900, { delay: 1700 + at });
      st.to(id, { lid: 40 }, 800, { delay: 1700 + at });
      st.to(id, { board: 14 }, 800, { delay: 1800 + at });
      if (m === "standoffs") st.to(id, { pins: 60 }, 400, { delay: 1500 + at });
    }));
  }, DX, DZ);
  for (let i = 0; i < 6; i++) fx("tick", 500 + i * 130);
  await d.wait(900);
  await s((st, DX, DZ) => {
    [["Standoffs", -1], ["Edge supports", 0], ["None", 1]].forEach(([t, k]) => st.tag(`m${k}`, t, undefined, [k * DX, 0, 2.2 * DZ], { dy: 4 }));
    [["M3 screws", -1.5], ["Inset rim", -0.5], ["Snap-fit", 0.5], ["Sliding lid", 1.5]].forEach(([t, r]) => st.tag(`l${r}`, t, undefined, [-1.6 * DX, 0, r * DZ], { dx: -34 }));
  }, DX, DZ);
  await n.line("nine_1", { gap: 300 });
  await n.done(-100);
  // Into the one with no screws.
  await n.chapter("No screws at all", { num: 6, atEdge: true, showFor: 3600 });
  await s((st, z) => {
    for (const k of [-1, 0, 1]) st.tag(`m${k}`);
    for (const r of [-1.5, -0.5, 0.5, 1.5]) st.tag(`l${r}`);
    for (const id of st.cases.keys()) if (id !== "snap-edges") st.to(id, { scale: 0.001 }, 700, { delay: 250, ease: "in" });
    st.lit({ size: 120, z, led: 1 }, 1500);
    st.look({ x: 0, z, y: 34, az: 32, el: 25, dist: 300, shiftX: 0.15 }, 1700);
    st.matrix("snap", "edges");
    st.slice("snap-edges", "y");
  }, SNAP);
  fx("whoosh");
  await n.line("free_1", { gap: 250 });
  await d.wait(1300);
  await s((st) => st.label("The screwless setup", "Edges + snap-fit", ""));
  await n.done(0);
  await n.line("free_2", { gap: 300 });
  await s((st) => {
    st.to("snap-edges", { lid: 56 }, 700, { ease: "out" });
    st.to("snap-edges", { board: 0 }, 650, { delay: 750, ease: "in" });
    st.to("snap-edges", { lid: 0 }, 750, { delay: 2350, ease: "in" });
  });
  fx("tap", 1390);
  fx("click", 3080);
  await d.wait(3300);
  await s((st) => {
    const g = st.plan("snap-edges");
    const front = Math.max(...g.pegs.map((p) => p.z));
    st.set("snap-edges", { cut: -(g.depth / 2) - 1 });
    st.to("snap-edges", { cut: -front }, 900);
    st.look({ az: 14, el: 12, dist: 235, y: 18 }, 1200);
  });
  await d.wait(1000);
  await s((st) => {
    const g = st.plan("snap-edges");
    const z = Math.max(...g.pegs.map((p) => p.z));
    for (const [id, i] of [["p1", 0], ["p2", 1]]) {
      const x = [Math.min(...g.pegs.map((p) => p.x)), Math.max(...g.pegs.map((p) => p.x))][i];
      st.tag(id, "Peg", "snap-edges", [x, (g.seam + g.boardY) / 2 + 3, z], { dx: i ? -52 : 52, tone: "hot" });
    }
  });
  await n.done(500);
  await s((st) => {
    st.tag("p1");
    st.tag("p2");
    const g = st.plan("snap-edges");
    st.to("snap-edges", { cut: -(g.depth / 2) - 1 }, 700);
    st.look({ az: 34, el: 24, dist: 300, y: 34, spin: 0 }, 1500);
    st.label("The screwless setup", "0 screws", "Just click it together");
  });
  await n.line("free_3", { gap: 300 });
  await d.wait(750);
  await s((st) => st.set("snap-edges", { cut: 1e6 }));
  await n.leaving(2100);
  await s((st) => {
    st.to("snap-edges", { lid: 52 }, 800, { ease: "out" });
    st.to("snap-edges", { board: 16 }, 800, { ease: "out" });
  });
  await d.wait(700);
  await s((st) => {
    const g = st.plan("snap-edges");
    st.tag("base", "Base", "snap-edges", [g.width / 2, 8, 0], { dx: 58, tone: "hot" });
    st.tag("lid", "Lid", "snap-edges", [g.width / 2, g.height + 50, 0], { dx: 50, tone: "hot" });
  });
  await n.done(300);
  await s((st) => {
    st.tag("base");
    st.tag("lid");
    st.to("snap-edges", { board: 0 }, 350, { ease: "in" });
    st.to("snap-edges", { lid: 0 }, 500, { delay: 150, ease: "in" });
  });
  fx("click", 630);
  await d.wait(950);
  // The other one: a sliding lid, over a frame that holds the board down.
  await s((st, z) => {
    st.set("slide-edges", { slide: 84, frame: 58, screws: 90 });
    st.slice("slide-edges", "y");
    st.only("slide-edges", 700);
    st.lit({ z, size: 130 }, 1100);
    st.look({ z: z + 12, y: 32, az: 32, el: 29, dist: 325, shiftX: 0.15 }, 1300);
    st.label("Screwless, without clips", "Edges + sliding lid", "");
    st.matrix("slide", "edges");
  }, SLIDE);
  fx("whoosh");
  await n.line("free_4", { gap: 300 });
  await d.wait(3600);
  await s((st) => st.to("slide-edges", { frame: 0 }, 1100, { ease: "in" }));
  fx("tap", 1080);
  await d.wait(2250);
  await s((st, z) => {
    st.to("slide-edges", { slide: 0 }, 1700, { ease: "soft" });
    st.look({ az: 26, dist: 290, z }, 1800);
  }, SLIDE);
  fx("tap", 1660);
  await d.wait(1850);
  await s((st) => {
    const g = st.plan("slide-edges"), front = Math.max(...g.pegs.map((p) => p.z));
    st.set("slide-edges", { cut: -(g.depth / 2) - 1 });
    st.to("slide-edges", { cut: -front }, 900);
    st.look({ az: 14, el: 12, dist: 235, y: 18 }, 1100);
  });
  await d.wait(1000);
  await s((st) => {
    const g = st.plan("slide-edges");
    const right = Math.max(...g.pegs.map((p) => p.x)), z = Math.max(...g.pegs.map((p) => p.z));
    st.tag("foot", "Frame", "slide-edges", [right, (g.seam + g.boardY) / 2 + 2, z], { dx: -58, tone: "hot" });
  });
  await n.done(900);
  await s((st, z) => {
    st.tag("foot");
    const g = st.plan("slide-edges");
    st.to("slide-edges", { cut: -(g.depth / 2) - 1 }, 600);
    st.look({ az: 34, el: 27, dist: 340, y: 34, z: z + 12 }, 1200);
    st.label("Screwless, without clips", "0 screws", "Three printed parts");
  }, SLIDE);
  await n.line("free_5", { gap: 200 });
  await d.wait(620);
  await s((st) => {
    st.set("slide-edges", { cut: 1e6 });
    st.to("slide-edges", { slide: 74 }, 900);
    st.to("slide-edges", { frame: 44 }, 800, { delay: 500, ease: "out" });
  });
  await d.wait(1250);
  await s((st) => {
    const g = st.plan("slide-edges");
    st.tag("base", "Base", "slide-edges", [g.width / 2, 10, 0], { dx: 58, tone: "hot" });
    st.tag("frame", "Frame", "slide-edges", [g.width / 2, g.seam + 43, 0], { dx: 60, tone: "hot" });
    st.tag("lid", "Lid", "slide-edges", [g.width / 2, g.seam, g.depth / 2 + 60], { dx: 44, tone: "hot" });
  });
  await n.done(600);
  await s((st) => {
    ["base", "frame", "lid"].forEach((id) => st.tag(id));
    st.to("slide-edges", { frame: 0 }, 450, { ease: "in" });
    st.to("slide-edges", { slide: 0 }, 700, { delay: 420 });
  });
  fx("tap", 440);
  fx("tap", 1090);
  await end(1500);
};
module.exports.options = options;
