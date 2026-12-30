// The other two ways to hold the board: edge supports (on a stripboard, which has no holes to screw through), none.
const { options, openStudio, BOARD, C } = require("./studio.cjs");

const STEP = 150;
module.exports = async (d) => {
  const { s, start, end, fx } = await openStudio(d, "06-supports");
  await s(async (st, board, c, step) => {
    await st.add("b", "stripboard-555-blinker", { closure: "snap", mount: "edges", color: c.pine, x: step, board: 55, lid: 150, showLid: 0 });
    await st.add("c", board, { closure: "rim", mount: "none", color: c.graphite, x: 2 * step, showLid: 0, board: 45 });
    st.slice("b", "y");
    st.only("b", 0);
    st.lit({ x: step, size: 90 });
    st.look({ x: step, az: 38, el: 44, dist: 250, y: 24, shiftX: 0.12 });
  }, BOARD, C, STEP);
  const n = await start();
  await s((st, x) => {
    st.label("Mount 2 of 3", "Edge supports", "Ledges below, pegs above");
    st.matrix(undefined, "edges");
    st.look({ x, az: 28, el: 40, dist: 225, y: 22, shiftX: 0.12 }, 1300);
    st.to("b", { board: 0 }, 900, { delay: 2300, ease: "in" });
  }, STEP);
  fx("tap", 3180);
  await n.line("hold_2", { gap: 300 });
  await d.wait(3300);
  // The lid's pegs, the case sliced through two of them.
  await s((st, x) => {
    const g = st.plan("b");
    const front = Math.max(...g.pegs.map((p) => p.z));
    st.set("b", { showLid: 1, lid: 110, cut: -(g.depth / 2) - 1 });
    st.to("b", { lid: 13 }, 900, { ease: "out" });
    st.to("b", { cut: -front }, 1100, { delay: 500 });
    st.look({ az: 12, el: 11, dist: 178, y: 20 }, 1300);
    st.to("b", { lid: 0 }, 700, { delay: 1650, ease: "in" });
  }, STEP);
  fx("click", 2330);
  await d.wait(2500);
  await s((st) => {
    const g = st.plan("b");
    const right = Math.max(...g.pegs.map((p) => p.x)), z = Math.max(...g.pegs.map((p) => p.z));
    st.tag("peg", "Peg", "b", [right, (g.seam + g.boardY) / 2, z], { dx: -52, tone: "hot" });
    st.tag("ledge", "Ledge", "b", [right, g.boardY - 4, z], { dx: -58, dy: 6, tone: "hot" });
  });
  await n.done(300);
  await s((st, x) => {
    st.tag("peg");
    st.tag("ledge");
    st.only("c");
    st.label("Mount 3 of 3", "None", "Bring your own supports");
    st.matrix(undefined, "none");
    st.lit({ x, size: 110 }, 1100);
    st.look({ x, az: 34, el: 40, dist: 275, y: 22 }, 1200);
    st.to("c", { board: 20 }, 2600);
  }, 2 * STEP);
  fx("whoosh");
  await n.line("hold_3", { gap: 300 });
  await end(500);
};
module.exports.options = options;
