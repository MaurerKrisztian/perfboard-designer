import assert from "node:assert/strict";
import {test} from "node:test";
import {load} from "./simulation-bench.mjs";

const {LabelSheet} = await load("simulation-view/draw-labels");

test("switching voltage keeps the badge, unit and neighbouring label in place", () => {
  const circuit = {nets: [{pins: [[], []]}, {pins: [[], []]}]};
  const places = [[{x: 30, y: 10}], [{x: 83, y: 10}]];
  for (const [value, expected] of [[0, "0.00 V"], [4.99, "4.99 V"], [0.005, "  5 mV"], [0.618, "618 mV"], [0, "0.00 V"]]) {
    const boxes = [], labels = [];
    const marks = {
      beginPath() {}, fill() {}, stroke() {},
      roundRect(x, y, width) { boxes.push([x, y, width]); },
      fillText(text) { labels.push(text); },
    };
    const sheet = new LabelSheet({canvases: {marks}, onScreen() {}, toScreen: point => point});
    const volts = [value, 3.3];
    sheet.putVoltages(places, circuit, {volts, low: volts, high: volts, hertz: [0, 0]}, {low: 0, high: 5});
    assert.deepEqual(labels, [expected, "3.30 V"]);
    assert.deepEqual(boxes, [[5, 1.5, 50], [58, 1.5, 50]]);
  }
});
