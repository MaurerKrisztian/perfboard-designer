import assert from "node:assert/strict";
import {after, test} from "node:test";
import {createServer} from "vite";

const vite = await createServer({configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true}});
after(() => vite.close());
const {renderBoardSvg, renderSchematicSvg, SvgPainter} = await vite.ssrLoadModule("/src/board-render/index.ts");
const {readProjectFile} = await vite.ssrLoadModule("/src/project-file/read-project-file.ts");
const {drawTwoTerminal} = await vite.ssrLoadModule("/src/board-render/artists/symbols/two-terminal.ts");

const boxes = svg => (svg.match(/<rect /g) ?? []).length;

test("US symbols draw a resistor and a potentiometer with a zigzag, on the schematic and the circuit view", () => {
  const {project} = readProjectFile({
    version: 15, board: {type: "perfboard", cols: 12, rows: 8},
    placedStandardComponents: [{definitionId: "resistor", ref: "R1", from: [1, 1], to: [5, 1], value: "1k"}],
    placedAdvancedComponents: [{definitionId: "potentiometer", ref: "RV1", at: [3, 4]}],
    schematic: {wires: [], symbols: [
      {id: "r1", ref: "R1", at: [4, 4], rotation: 0, part: {kind: "standard-component", definitionId: "resistor"}},
      {id: "rv1", ref: "RV1", at: [12, 4], rotation: 0, part: {kind: "advanced-component", definitionId: "potentiometer"}},
    ]},
  });
  assert.equal(project.schematic.symbols.length, 2);
  for (const draw of [
    usSymbols => renderSchematicSvg(project.schematic, {view: {usSymbols}}),
    usSymbols => renderBoardSvg(project, {view: {style: "circuit", usSymbols}}),
  ]) {
    assert.equal(draw(false), draw(undefined));
    // Each of the two loses its box (a schematic's is a polygon or a rect, so count both).
    const count = svg => boxes(svg) + (svg.match(/<polygon /g) ?? []).length;
    assert.equal(count(draw(false)) - count(draw(true)), 2);
  }
});

test("A part without a symbol stays a box with US symbols on", () => {
  const drawn = usSymbols => {
    const painter = new SvgPainter();
    const paint = {line: "white", fill: "black", edge: "grey", lead: () => "white", usSymbols};
    drawTwoTerminal(painter, undefined, {x: 0, y: 0}, {x: 100, y: 0}, paint, {label: "X"});
    return painter.toSvg(100, 100);
  };
  assert.equal(drawn(true), drawn(false));
  assert.equal(boxes(drawn(true)), 1);
});
