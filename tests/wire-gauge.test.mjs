import assert from "node:assert/strict";
import {after, test} from "node:test";
import {createServer} from "vite";

const vite = await createServer({configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true}});
after(() => vite.close());
const load = name => vite.ssrLoadModule(`/src/project-file/${name}.ts`);
const {wireGauge, WIRE_GAUGES} = await load("wire-gauge");
const {readAutorouteOptions} = await load("autoroute/options");
const {readProjectFile} = await load("read-project-file");
const {wireList, wireListCsv, wireListTotals} = await load("wire-list");

test("Saved widths identify solid conductor sizes, including the implicit default", () => {
  assert.deepEqual(WIRE_GAUGES, [
    {width: 2, awg: 30, diameterMm: 0.255},
    {width: 2.5, awg: 28, diameterMm: 0.321},
    {width: 3.2, awg: 26, diameterMm: 0.405},
    {width: 4, awg: 24, diameterMm: 0.511},
    {width: 5, awg: 22, diameterMm: 0.644},
    {width: 7, awg: 20, diameterMm: 0.812},
  ]);
  assert.deepEqual(wireGauge(), wireGauge(4));
  assert.equal(wireGauge(6), undefined);
});

test("New wires default to 22 AWG on breadboards and 24 AWG on soldered boards", async () => {
  const {BoardState} = await vite.ssrLoadModule("/src/state/BoardState.ts");
  const {ToolState} = await vite.ssrLoadModule("/src/state/ToolState.ts");
  const setup = BoardState.setup;
  try {
    for (const [type, awg] of [["perfboard", 24], ["breadboard", 22], ["stripboard", 24]]) {
      BoardState.setup = {...setup, type};
      assert.equal(wireGauge(ToolState.selectedWireWidth).awg, awg);
      assert.equal(readAutorouteOptions({}, type).width, ToolState.selectedWireWidth);
      assert.equal(readAutorouteOptions({width: 2.5}, type).width, 2.5);
    }
    ToolState.selectedWireWidth = 3.2;
    BoardState.setup = {...setup, type: "breadboard"};
    assert.equal(wireGauge(ToolState.selectedWireWidth).awg, 22);
    BoardState.setup = {...setup, type: "stripboard"};
    assert.equal(wireGauge(ToolState.selectedWireWidth).awg, 26);
  } finally {
    BoardState.setup = {...setup, type: "stripboard"};
    ToolState.selectedWireWidth = 4;
    BoardState.setup = setup;
  }
});

test("The cut list separates gauges of one colour and leaves custom widths and solder paths unrated", () => {
  const {project} = readProjectFile({
    version: 5, board: {type: "perfboard", cols: 10, rows: 10},
    pads: [], placedIcs: [], placedAdvancedComponents: [], placedStandardComponents: [], customIcs: [],
    wires: [
      ...[2, 2.5, 3.2, 4, 5, 7, undefined, 6].map((width, row) => ({from: [0, row], to: [4, row], color: "#ff0000", width})),
      {from: [0, 8], to: [4, 8], kind: "solder"},
    ],
  });
  const rows = wireList(project);
  const byIndex = [...rows].sort((a, b) => a.index - b.index);
  assert.deepEqual(byIndex.map(row => row.length.awg), [30, 28, 26, 24, 22, 20, 24, undefined, undefined]);
  assert.match(byIndex[0].cutText, /30 AWG/);
  for (const row of byIndex.slice(-2)) assert.doesNotMatch(row.cutText, /AWG/);
  const reels = wireListTotals(rows);
  assert.equal(reels.length, 8);
  assert.equal(reels.find(reel => reel.awg === 24).count, 2);
  const csv = wireListCsv(byIndex).trim().split("\r\n").map(line => line.split(",")[2]);
  assert.deepEqual(csv, ["AWG", "30", "28", "26", "24", "22", "20", "24", "", ""]);
});

test("New jumpers follow the view unless a side is chosen, and stay on top on breadboards", async () => {
  const {BoardState} = await vite.ssrLoadModule("/src/state/BoardState.ts");
  const {ToolState} = await vite.ssrLoadModule("/src/state/ToolState.ts");
  const {ViewState} = await vite.ssrLoadModule("/src/state/ViewState.ts");
  const setup = BoardState.setup;
  const {solderSide, board3d, board3dFromBelow} = ViewState;
  const {wireSide} = ToolState;
  try {
    BoardState.setup = {...setup, type: "perfboard"};
    assert.equal(ToolState.wireSide, "auto");
    assert.equal(ToolState.newWireSide, "top");
    ToolState.wireSide = "bottom";
    assert.equal(ToolState.newWireSide, "bottom");
    ViewState.solderSide = true;
    ToolState.wireSide = "top";
    assert.equal(ToolState.newWireSide, "top");
    ToolState.wireSide = "auto";
    assert.equal(ToolState.newWireSide, "bottom");
    ViewState.solderSide = false;
    ViewState.board3d = true;
    ViewState.board3dFromBelow = true;
    assert.equal(ToolState.newWireSide, "bottom");
    ViewState.board3dFromBelow = false;
    assert.equal(ToolState.newWireSide, "top");
    ToolState.wireSide = "bottom";
    assert.equal(ToolState.newWireSide, "bottom");
    BoardState.setup = {...setup, type: "breadboard"};
    assert.equal(ToolState.newWireSide, "top");
  } finally {
    BoardState.setup = setup;
    ToolState.wireSide = wireSide;
    Object.assign(ViewState, {solderSide, board3d, board3dFromBelow});
  }
});
