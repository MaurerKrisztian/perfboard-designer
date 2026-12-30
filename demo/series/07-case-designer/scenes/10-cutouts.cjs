// Cutouts of your own: every shape, on every side, moved and sized.
const { options, openStudio, BOARD, C } = require("./studio.cjs");

module.exports = async (d) => {
  const { s, start, end, fx } = await openStudio(d, "10-cutouts");
  await s(async (st, board, c) => {
    const tiny = { width: 0.4, height: 0.4 };
    await st.add("a", board, {
      closure: "rim", color: c.lagoon, linked: false, lenient: true, showBoard: 0, vents: 0, gap: 12,
      openings: [
        { face: "front", shape: "round", u: -22, v: 15, ...tiny },
        { face: "front", shape: "rectangle", u: 18, v: 15, ...tiny },
        { face: "right", shape: "slot", u: 0, v: 15, ...tiny },
        { face: "back", shape: "round", u: 20, v: 15, ...tiny },
        { face: "back", shape: "rectangle", u: -20, v: 15, ...tiny },
        { face: "left", shape: "rectangle", u: 0, v: 15, ...tiny },
        { face: "lid", shape: "rectangle", u: 0, v: 0, ...tiny },
      ],
    });
    st.fill("a");
    st.look({ az: 8, el: 20, dist: 285, y: 12, shiftX: 0.06 });
  }, BOARD, C);
  const n = await start();
  await n.line("cut_2", { gap: 300 });
  await d.wait(1000);
  await s((st) => {
    st.label("Cutouts", "Round");
    st.hole("a", 0, { width: 13, height: 13 }, 420, { ease: "back" });
  });
  fx("tap", 200);
  await d.wait(650);
  await s((st) => {
    st.label("Cutouts", "Rectangle");
    st.hole("a", 1, { width: 30, height: 13 }, 420, { ease: "back" });
    st.look({ az: 78 }, 1200, { delay: 250 });
  });
  fx("tap", 200);
  await d.wait(850);
  await s((st) => {
    st.label("Cutouts", "Slot");
    st.hole("a", 2, { width: 30, height: 8 }, 420, { ease: "back" });
    st.look({ az: 186 }, 1500, { delay: 600 });
    st.hole("a", 3, { width: 15, height: 15 }, 420, { delay: 1000, ease: "back" });
    st.hole("a", 4, { width: 26, height: 10 }, 420, { delay: 1150, ease: "back" });
    st.look({ az: 282 }, 1300, { delay: 2100 });
    st.hole("a", 5, { width: 26, height: 14 }, 420, { delay: 2300, ease: "back" });
  });
  fx("tap", 200);
  fx("tap", 1200);
  fx("tap", 1350);
  fx("tap", 2500);
  await d.wait(2300);
  await s((st) => st.label("Cutouts", "Any wall"));
  await d.wait(1000);
  await s((st) => {
    st.label("Cutouts", "Or the lid");
    st.look({ az: 382, el: 50 }, 1500);
    st.hole("a", 6, { width: 44, height: 24 }, 450, { delay: 500, ease: "back" });
    st.hole("a", 6, { u: 18 }, 600, { delay: 1300 });
    st.hole("a", 6, { u: -18, v: -8 }, 700, { delay: 2000 });
    st.hole("a", 6, { u: 0, v: 0, width: 62, height: 34 }, 700, { delay: 2800 });
  });
  fx("tap", 700);
  await d.wait(3600);
  await end(300);
};
module.exports.options = options;
