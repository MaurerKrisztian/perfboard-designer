import assert from "node:assert/strict";
import {test} from "node:test";
import {load} from "./simulation-bench.mjs";
import {build} from "./sketch-bench.mjs";

// A slower check for compiler, pack and example changes. Run with node --test tests/sketch-matrix.mjs.
// Use the public entry header when the first header alphabetically is an implementation detail.
const {canCompile, LIBRARIES} = await load("arduino/index");
const {MICROCONTROLLERS} = await load("parts/microcontrollers");
const {examplesFor, fittedSketch} = await load("sketches/examples");
const entry = new Map([
  ["Adafruit MCP23017 Arduino Library", "Adafruit_MCP23X17.h"], ["IRremote", "IRremote.hpp"],
  ["Keypad", "Keypad.h"], ["MPU6050", "MPU6050.h"],
]);

for (const {name, headers} of LIBRARIES) {
  test(`Uno includes and links ${name}`, async () => {
    const header = entry.get(name) ?? headers[0];
    const built = await build(`#include <${header}>\nvoid setup() {} void loop() {}`);
    assert.ok(built.firmware, JSON.stringify(built.problems));
    assert.ok(built.libraries.some(library => library.name === name));
  });
}

for (const board of MICROCONTROLLERS.filter(board => canCompile(board.id))) {
  for (const example of examplesFor(board)) {
    test(`${board.name} builds ${example.name}`, async () => {
      const code = fittedSketch(example, [], board);
      const built = await build(code, {board: board.id, mhz: board.clocks[0]});
      assert.ok(built.firmware, JSON.stringify(built.problems));
    });
  }
}
