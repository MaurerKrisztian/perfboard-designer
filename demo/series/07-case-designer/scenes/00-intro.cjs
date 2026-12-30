// The hook: a case prints itself round a board, the board drops in, the lid clicks on. Then a run through what it can be.
const ov = require("../../../lib/overlays.cjs");
const { options, openStudio, BOARD, C, RGB } = require("./studio.cjs");

module.exports = async (d) => {
  const { s, start, end, fx, page } = await openStudio(d, "00-intro");
  await s(async (st, board, color, rgb) => {
    await st.add("a", board, { closure: "snap", mount: "edges", color, board: 46, lid: 190, showBase: 0, showLid: 0, boardTilt: 9 });
    st.lightUp("a", rgb, 60);
    st.lit({ led: 1, size: 120 });
    st.look({ az: 18, el: 17, dist: 215, y: 58, spin: 5 });
  }, BOARD, C.terracotta, RGB);
  const n = await start();
  await n.chapter("A case for your board");
  await s((st) => {
    st.look({ dist: 290, y: 36, el: 24 }, 4200);
    st.to("a", { boardTilt: 0 }, 2600);
  });
  await d.wait(500);
  await n.line("open_1", { gap: 100 });
  await d.wait(900);
  // The base prints itself up from the bench.
  await s((st) => {
    st.set("a", { showBase: 1, grow: 0.3 });
    st.to("a", { grow: 40 }, 1900, { ease: "linear" });
  });
  await d.wait(1700);
  await s((st) => {
    st.set("a", { grow: 1e6, showLid: 1 });
    st.to("a", { board: 0 }, 750, { ease: "in" });
    st.to("a", { lid: 26 }, 900, { ease: "out", delay: 350 });
    st.to("a", { lid: 0 }, 420, { ease: "in", delay: 1300 });
  });
  fx("tap", 740);
  fx("click", 1700);
  await d.wait(2100);
  await n.line("open_2");
  // What it can be, a change on every beat.
  const looks = [
    ["screws", "standoffs", { color: C.slate, radius: 2, screws: 0 }],
    ["rim", "standoffs", { color: C.chalk, radius: 8, vents: 0 }],
    ["snap", "edges", { color: C.pine, radius: 5, vents: 7 }],
    ["screws", "edges", { color: C.graphite, radius: 0, wall: 3, headroom: 8 }],
    ["slide", "edges", { color: "#7a4f8f", radius: 5, wall: 2, headroom: 3, vents: 9 }],
    ["rim", "none", { color: C.lagoon, radius: 6, wall: 2, headroom: 3, vents: 3 }],
    ["snap", "standoffs", { color: "#e2b13c", radius: 5, gap: 6, vents: 9 }],
    ["snap", "edges", { color: C.terracotta, radius: 5, gap: 2, vents: 7 }],
  ];
  await ov.shade(page, "top");
  await ov.title(page, { title: "3D Case Designer", line: "A printable case, fitted to your board", tagList: ["Free", "Open source", "Runs in your browser"] });
  await s((st) => st.look({ y: 52, dist: 330, el: 20 }, 1600));
  await d.wait(1250);
  for (const [closure, mount, p] of looks) {
    await s((st, closure, mount, p) => {
      st.kind("a", closure, mount);
      const slides = closure === "slide";
      st.set("a", { ...p, lid: slides ? 0 : 13, slide: slides ? 48 : 0 });
      st.to("a", slides ? { slide: 0 } : { lid: 0 }, 330, { ease: "in" });
    }, closure, mount, p);
    fx("tick", 320);
    await d.wait(1000);
  }
  await ov.untitle(page);
  await ov.unshade(page, "top");
  await end(500);
};
module.exports.options = options;
