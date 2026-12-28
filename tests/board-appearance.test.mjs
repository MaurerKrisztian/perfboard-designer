import assert from "node:assert/strict";
import {after, test} from "node:test";
import {createServer} from "vite";

const vite = await createServer({configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true}});
after(() => vite.close());
const {DEFAULT_PERFBOARD_GRID, boardSizeMm} = await vite.ssrLoadModule("/src/project-file/board-size.ts");
const {DEFAULT_APPEARANCES, BOARD_PRESETS} = await vite.ssrLoadModule("/src/project-file/board-appearance.ts");
const {readProjectFile} = await vite.ssrLoadModule("/src/project-file/read-project-file.ts");
const {edgePadLayout, mountingHoles} = await vite.ssrLoadModule("/src/board-render/board-surface.ts");

function loadBoard(board) {
  return readProjectFile({
    version: 3, board, pads: [], wires: [], placedIcs: [], placedAdvancedComponents: [],
    placedStandardComponents: [], customIcs: [],
  }).project.board;
}

test("The default Green FR-4 board is landscape with four mounting holes and no edge pads", () => {
  const appearance = DEFAULT_APPEARANCES.perfboard;
  assert.deepEqual(DEFAULT_PERFBOARD_GRID, {cols: 24, rows: 18});
  assert.deepEqual(appearance, {
    color: "#126346", finish: "tin", sides: "double", pads: "round", silk: "white",
    autoMargins: true, mounting: true, rounded: true,
  });
  assert.deepEqual(BOARD_PRESETS.perfboard.find(p => p.name === "Green FR-4").appearance, appearance);
  const board = {type: "perfboard", ...DEFAULT_PERFBOARD_GRID, appearance};
  const {width, height} = boardSizeMm(board);
  assert.equal(width, 70);
  assert.equal(height, 50);
  assert.equal(mountingHoles(board).length, 4);
  assert.equal(edgePadLayout(board, appearance), undefined);
  assert.deepEqual(loadBoard(board), board);
});

test("Older files inherit the new finish without changing the saved grid or strip cuts", () => {
  for (const board of [
    {type: "perfboard", cols: 20, rows: 15},
    {type: "stripboard", cols: 21, rows: 12, strips: "vertical", cuts: [[1, 2]]},
  ]) {
    const loaded = loadBoard(board);
    assert.deepEqual(loaded, {...board, appearance: DEFAULT_APPEARANCES[board.type]});
    assert.deepEqual(boardSizeMm(board), boardSizeMm(loaded));
    assert.deepEqual(loadBoard(loaded), loaded);
  }
});

test("Saved perfboards can keep square corners and omit mounting holes and edge pads", () => {
  const appearance = {
    color: "#126346", finish: "tin", sides: "double", pads: "round", silk: "auto",
    autoMargins: true, mounting: false, rounded: false,
  };
  const board = {type: "perfboard", cols: 32, rows: 22, appearance};
  assert.deepEqual(loadBoard(board), board);
  assert.equal(boardSizeMm(loadBoard(board)).expanded, false);
});
