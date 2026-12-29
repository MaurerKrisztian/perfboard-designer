import type {Terminal} from "../engine/circuit";
import {Amplifier, AMPLIFIER_FARADS, OnOffDevice} from "../engine/devices";
import type {PartModel} from "./part-builder";
import {quantity} from "./values";

// Eletechsup CTVIB01, calibrated for 0–5 V. The loop current comes from VCC.
// Approximate compliance with a 100 Ω output path near the supply rail.
class LoopTransmitter extends OnOffDevice {
  low = 0.004;
  high = 0.020;

  constructor(terminals: Terminal[]) {
    super(terminals, false);
  }

  /** Moves one of its endpoints. */
  set(id: "low" | "high", amps: number) {
    this.alter(() => { this[id] = amps; });
  }

  protected evaluate(v: Float64Array) {
    const input = v[2] - v[3];
    const gain = (this.high - this.low) / 5;
    const target = this.low + gain * Math.max(0, Math.min(5, input));
    // At the zero endpoint of a 0–20 mA loop there is no current to supply.
    const level = target > 0 ? Math.max(0, v[0] - v[1]) / (100 * target) : 0;
    const fraction = Math.tanh(level);
    const slope = 1 - fraction * fraction;
    const bySupply = target > 0 && v[0] >= v[1] ? slope / 100 : 0;
    const byInput = input > 0 && input < 5 ? gain * (fraction - level * slope) : 0;
    this.amps[0] = target * fraction;
    this.amps[1] = -this.amps[0];
    this.slopes.set([bySupply, -bySupply, byInput, -byInput, -bySupply, bySupply, -byInput, byInput]);
    return false;
  }
}

const transmitter: PartModel = {
  build(b) {
    const vcc = b.pin(1), ground = b.pin(2), plus = b.input(3), minus = b.input(4), out = b.pin(5);
    b.resistor(plus, minus, 100e3);
    const loop = b.device(new LoopTransmitter([vcc, out, plus, minus]));
    // Model the two calibrated endpoints directly, in amps.
    for (const id of ["low", "high"] as const) {
      const low = id === "low";
      loop[id] = b.control({
        id, kind: "slider", label: low ? "LOW at 0 V" : "HIGH at 5 V", unit: "A",
        min: low ? 0 : 0.010, max: low ? 0.008 : 0.020, value: loop[id],
      }, value => loop.set(id, value));
    }
    b.supply(vcc, ground, {least: 7, most: 30}, powered => loop.turn(powered));
    b.limit("voltage", 5, now => now[plus.node] - now[minus.node], {where: "its signal input"});
    b.status(now => loop.on ? `sending ${quantity(loop.current(0, now), "A")}` : "no supply");
  },
  power: () => ({takes: [{plus: 1, minus: 2, volts: 12, least: 7, most: 30}]}),
};

// DFRobot SEN0262 schematic V1.0, R4 and the four matched 100 kΩ resistors.
// The differential input has a finite path to ground through the amplifier network.
const receiver: PartModel = {
  build(b) {
    const plus = b.pin(1), minus = b.pin(2), ground = b.pin(3), vcc = b.pin(4), out = b.pin(5);
    const supply = b.supply(vcc, ground, {least: 3.3, most: 5.5});
    const shunt = b.resistor(plus, minus, 120);
    const pos = b.inside(), neg = b.inside(), stage = b.inside();
    b.resistor(plus, pos, 100e3);
    b.resistor(pos, ground, 100e3);
    b.resistor(minus, neg, 100e3);
    b.resistor(neg, out, 100e3);
    b.capacitor(stage, b.reference, AMPLIFIER_FARADS, 0, "fair");
    b.device(new Amplifier(pos, neg, stage, out, vcc, ground, b.reference, {
      gain: 1e5, bandwidth: 1e6, slewRate: 0.5e6, fromPositive: 0.01, fromNegative: 0.01,
      ohms: 50, sourceLimit: 0.02, sinkLimit: 0.02,
    }));
    b.limit("current", 0.025, now => Math.abs(shunt.current(now)), {where: "its current input"});
    b.status(now => supply.powered ? `${quantity(shunt.current(now), "A")} in, ${quantity(now[out.node] - now[ground.node], "V")} out` : "no supply");
  },
  power: () => ({takes: [{plus: 4, minus: 3, volts: 5, least: 3.3, most: 5.5}]}),
};

export const CURRENT_LOOP: Record<string, PartModel> = {
  "ctvib01-module": transmitter,
  "sen0262-module": receiver,
};
