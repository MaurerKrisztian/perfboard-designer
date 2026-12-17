// The 555 blinker (examples/perfboard-555-blinker.json) built on camera from an empty board, the way a
// person would: each part found in the parts search and clicked into its holes, its value typed, each
// wire clicked hole by hole, the notes added. The scenes build it in two halves (design: a few parts and
// wires, told about; fast: the rest, sped up) and end on exactly the example's board, which the scenes
// after open, so the cut from one to the next shows nothing change.
const { readExample } = require("./moves.cjs");

// The example as the scenes open it. Its link under the chip is #facc15, a yellow the wire palette only
// offers once a board uses it, so it's built in the palette's own yellow instead.
const LINK_YELLOW = "#eab308";
function blinkerFile() {
  const file = readExample("examples/perfboard-555-blinker.json");
  for (const wire of file.wires) if (wire.color === "#facc15") wire.color = LINK_YELLOW;
  return file;
}

// What to type in the parts search for each part: the first result is the part.
const QUERY = {
  resistor: "resistor",
  "ceramic-capacitor": "ceramic capacitor",
  "electrolytic-capacitor": "electrolytic",
  diode: "diode",
  led: "led",
  "screw-terminal-2": "screw terminal 5.08",
};

// A placed part gets the lowest free ref of its kind, so parts go in in ref order (C1 before C2), to
// end up with the example's refs.
const refOrder = (a, b) => {
  const [, pa, na] = a.ref.match(/^([A-Z]+)(\d+)$/);
  const [, pb, nb] = b.ref.match(/^([A-Z]+)(\d+)$/);
  return pa === pb ? Number(na) - Number(nb) : pa < pb ? -1 : 1;
};

// A wire of the example by the two holes it runs between, as its index in the file: if the example is
// laid out again, the scene asking for it stops instead of drawing some other wire.
function wireBetween(a, b, file = blinkerFile()) {
  const index = file.wires.findIndex(
    (w) => (sameHole(w.from, a) && sameHole(w.to, b)) || (sameHole(w.from, b) && sameHole(w.to, a))
  );
  if (index < 0) throw new Error(`The blinker example has no wire from [${a}] to [${b}] any more`);
  return index;
}
const sameHole = (a, b) => a[0] === b[0] && a[1] === b[1];

// What the design scene builds, told about: the chip, two resistors, the link under the chip (pin to pin,
// bending at empty holes) and the solder path from U1.7 over R2's lead to R1's. The fast scene builds the
// rest.
const DESIGN_PARTS = ["U1", "R1", "R2"];
const DESIGN_WIRES = [wireBetween([10, 7], [13, 8]), wireBetween([13, 7], [15, 6])];

/** Every part as a step, in ref order: {ref, query, holes (in click order), value?, color?, turns?}. */
function partSteps(file = blinkerFile()) {
  return [
    ...file.placedIcs.map((p) => ({ ref: p.ref, query: "555", holes: [p.at] })),
    ...file.placedStandardComponents.map((p) => ({
      ref: p.ref,
      id: p.definitionId,
      query: QUERY[p.definitionId],
      holes: [p.from, p.to],
      value: p.value,
      color: p.color,
    })),
    ...file.placedAdvancedComponents.map((p) => ({
      ref: p.ref,
      id: p.definitionId,
      query: QUERY[p.definitionId],
      holes: [p.at],
      turns: Math.round((p.rotation ?? 0) / 90),
    })),
  ].sort(refOrder);
}

/** Every wire as a step: {index, tool ("w" jumper, "s" solder path), holes, color?, side?}. */
function wireSteps(file = blinkerFile()) {
  return file.wires.map((w, index) => ({
    index,
    tool: w.kind === "solder" ? "s" : "w",
    holes: [w.from, ...(w.via ?? []), w.to],
    color: w.color,
    side: w.side,
  }));
}

/** Every note as a step: {at, note}. */
function noteSteps(file = blinkerFile()) {
  return file.pads.filter((p) => p.note).map((p) => ({ at: p.at, note: p.note }));
}

// Whether hole `at` holds a pin or a wire's end now: a wire clicked there ends, unless Shift-clicked.
function holdsSomething(d, at) {
  return d.page.evaluate((at) => {
    const pb = window.__perfboard;
    const same = (a, b) => a[0] === b[0] && a[1] === b[1];
    const pins = pb.parts().some((p) => p.pins.some((pin) => same(pin.at, at)));
    const ends = pb.project().wires.some((w) => same(w.from, at) || same(w.to, at));
    return pins || ends;
  }, at);
}

/**
 * Places a part step: picks it in the parts search, turns it while it's armed, clicks its holes, then
 * types its value or picks its LED colour with the selection bar (it's selected once placed).
 * `fast` glides quicker, for the sped-up build. `onValue` runs before the value is typed (a keycap).
 */
async function placePart(d, step, { fast = false } = {}) {
  const { page } = d;
  await d.pickPart(step.query);
  const first = await d.hole(...step.holes[0]);
  await d.glideTo(first.x, first.y, fast ? 10 : 18);
  for (let i = 0; i < (step.turns ?? 0); i++) await d.key("r", 250);
  for (const [c, r] of step.holes) await d.clickHole(c, r);
  if (step.value) {
    await d.click("#selectionBar [data-action=value]");
    await page.keyboard.press("Control+a");
    await page.keyboard.type(step.value, { delay: fast ? 60 : 110 });
    await d.wait(fast ? 150 : 350);
    await d.key("Enter", fast ? 300 : 700);
  }
  if (step.color) {
    await d.click("#selectionBar [data-action=color]");
    await d.click(page.locator("#ledColorMenu button", { hasText: step.color[0].toUpperCase() + step.color.slice(1) }));
  }
  await d.key("Escape", fast ? 150 : 300);
}

/**
 * Draws a wire step with its tool: the colour picked first for a jumper, each bend clicked (Shift-clicked
 * where the hole holds something, which would end the wire), the end clicked (twice on an empty hole).
 * A jumper for the solder side is selected and moved there.
 */
async function drawWire(d, step) {
  const { page } = d;
  if (step.tool === "w" && step.color) await d.wireColor(step.color);
  await page.keyboard.press("Escape");
  await d.key(step.tool, 300);
  const [start, ...rest] = step.holes;
  await d.clickHole(...start);
  for (let i = 0; i < rest.length; i++) {
    const at = rest[i];
    const last = i === rest.length - 1;
    const busy = await holdsSomething(d, at);
    if (!last && busy) {
      await page.keyboard.down("Shift");
      await d.clickHole(...at);
      await page.keyboard.up("Shift");
    } else await d.clickHole(...at);
    if (last && !busy) await d.clickHole(...at);
  }
  // The wire just placed is selected: one for the solder side goes there (a wire under a chip can't be
  // clicked to select it later, the chip's in the way).
  if (step.side === "bottom") await d.click("#selectionBar [data-action=to-bottom]");
  await page.keyboard.press("Escape");
  await d.key("Escape", 250);
}

/** Adds a note to a hole with the Note tool: click the hole, type the note, Enter. */
async function addNote(d, { at, note }, { fast = false } = {}) {
  const { page } = d;
  await d.click(page.locator(".rail-btn", { hasText: "Note" }));
  await d.clickHole(...at);
  await page.waitForSelector(".ask-input");
  await page.keyboard.type(note, { delay: fast ? 60 : 110 });
  await d.key("Enter", fast ? 200 : 400);
  await d.key("Escape", 150);
}

/** Back to how a freshly opened board looks: Select, nothing selected, and, if the tools panel is pinned, the
 * blue wire colour and nothing searched. */
async function tidyUp(d) {
  const { page } = d;
  await page.keyboard.press("Escape");
  // Escape leaves a placing tool, not the Note tool: Select on the tool rail does.
  await d.click(page.locator(".rail-btn", { hasText: "Select" }));
  if (!(await page.locator("#catalogSearch").isVisible())) return;
  await d.wireColor("#3b82f6");
  await page.fill("#catalogSearch", "");
  await page.locator("#catalogSearch").blur();
}

/**
 * The differences between the board the editor holds and `file` (parts, their values and colours, wires,
 * notes), as lines of text: none when they're the same board.
 */
async function differences(d, file = blinkerFile()) {
  const now = await d.page.evaluate(() => window.__perfboard.project());
  const key = (o) => JSON.stringify(o);
  // A value as typed or as the editor writes it back: "1k" and "1kΩ", "100u" and "100µF" are the same.
  const value = (v) => (v == null ? null : String(v).replace("µ", "u").replace(/[ΩF]$/, ""));
  const parts = (f) => [
    ...f.placedIcs.map((p) => key({ ref: p.ref, name: p.name, at: p.at })),
    ...f.placedStandardComponents.map((p) =>
      key({
        ref: p.ref,
        id: p.definitionId,
        from: p.from,
        to: p.to,
        // An LED's colour picked from the menu is its value too ("Red"), shown the same as none.
        value: p.definitionId === "led" && value(p.value)?.toLowerCase() === p.color ? null : value(p.value),
        color: p.color ?? null,
      })
    ),
    ...f.placedAdvancedComponents.map((p) => key({ ref: p.ref, id: p.definitionId, at: p.at, rotation: p.rotation ?? 0 })),
  ];
  const wires = (f) =>
    f.wires.map((w) =>
      key({ from: w.from, to: w.to, via: w.via ?? [], kind: w.kind ?? "jumper", color: w.color ?? null, side: w.side ?? "top" })
    );
  const pads = (f) => f.pads.filter((p) => p.note).map((p) => key({ at: p.at, note: p.note }));
  const diff = (label, want, have) => [
    ...want.filter((x) => !have.includes(x)).map((x) => `${label} missing: ${x}`),
    ...have.filter((x) => !want.includes(x)).map((x) => `${label} extra:   ${x}`),
  ];
  const size = (f) => `${f.board.type} ${f.board.cols}x${f.board.rows}`;
  return [
    ...(size(now) === size(file) ? [] : [`board: ${size(now)}, not ${size(file)}`]),
    ...diff("part", parts(file), parts(now)),
    ...diff("wire", wires(file), wires(now)),
    ...diff("note", pads(file), pads(now)),
  ];
}

module.exports = { DESIGN_PARTS, DESIGN_WIRES, blinkerFile, wireBetween, partSteps, wireSteps, noteSteps, placePart, drawWire, addNote, tidyUp, differences, sameHole };
