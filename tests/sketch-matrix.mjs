import assert from "node:assert/strict";
import {test} from "node:test";
import {load} from "./simulation-bench.mjs";
import {build} from "./sketch-bench.mjs";

// A slower check for compiler, pack and example changes. Run with node --test tests/sketch-matrix.mjs.
// MATRIX=avr or MATRIX=esp32 checks only that kind of board: the two can run at once.
// Use the public entry header when the first header alphabetically is an implementation detail.
const {canCompile, kindOf, librariesFor} = await load("arduino/index");
const {MICROCONTROLLERS} = await load("parts/microcontrollers");
const {examplesFor, fittedSketch} = await load("sketches/examples");
const entry = new Map([
  ["Adafruit MCP23017 Arduino Library", "Adafruit_MCP23X17.h"], ["IRremote", "IRremote.hpp"],
  ["Keypad", "Keypad.h"], ["MPU6050", "MPU6050.h"],
]);

const TARGETS = [{board: "uno", mhz: 16, kind: "avr", called: "Uno"}, {board: "esp32", mhz: 240, kind: "esp32", called: "ESP32"}];
const wanted = kind => !process.env.MATRIX || process.env.MATRIX === kind;
for (const {board, mhz, kind, called} of TARGETS.filter(({kind}) => wanted(kind))) for (const {name, headers} of librariesFor(kind)) {
  test(`${called} includes and links ${name}`, async () => {
    const header = entry.get(name) ?? headers[0];
    const built = await build(`#include <${header}>\nvoid setup() {} void loop() {}`, {board, mhz});
    assert.ok(built.firmware, JSON.stringify(built.problems));
    assert.ok(built.libraries.some(library => library.name === name));
  });
}

for (const board of MICROCONTROLLERS.filter(({id}) => canCompile(id) && wanted(kindOf(id)))) {
  for (const example of examplesFor(board)) {
    test(`${board.name} builds ${example.name}`, async () => {
      const code = fittedSketch(example, [], board);
      const built = await build(code, {board: board.id, mhz: board.clocks[0]});
      assert.ok(built.firmware, JSON.stringify(built.problems));
    });
  }
}
