import type {Microcontroller} from "../parts/microcontrollers";

// Sketches as they're written for an ESP32: it measures 0 to 4095, runs at 3.3 V, prints faster, and has
// a servo library of its own.

// What an example's comments say of its wiring and an ESP32 has otherwise. Each is on a line or two of its own.
const WIRING: [RegExp, string][] = [
  // What it measures mustn't be above its own supply.
  [/(potentiometer's outer legs to )5V/, "$13V3"], [/(light sensor from )5V/, "$13V3"],
  [/(its VDD to )5V/, "$13V3"], [/(from DATA to )5V/, "$13V3"], [/(its VCC to )5V(, and its SDA)/, "$13V3$2"],
  [/\n\/\/ trigPin and ECHO to echoPin\./, "\n// trigPin and ECHO through a 1 kΩ resistor to echoPin, with\n// another of 2 kΩ from echoPin to GND: ECHO is at 5 V, and an\n// ESP32's pins take 3.3 V."],
];

/** A sketch for an Uno, for an ESP32 board. */
export function forEsp32(code: string, {buses: {i2c}}: Microcontroller): string {
  const text = code
    .replace(/\bSerial\.begin\(9600\)/g, "Serial.begin(115200)")
    .replace(/<Servo\.h>/g, "<ESP32Servo.h>")
    .replace(/\b1023\b/g, "4095")
    // The night light's.
    .replace(/\b(dark|bright) = (\d+);/g, (_, name: string, level: string) => `${name} = ${Number(level) * 4};`)
    .replace(/\(A4 and A5 on an Uno or a Nano\)/, i2c?.[0] === "SDA" ? "(it's printed beside them)" : `(${i2c?.join(" and ")})`);
  return WIRING.reduce((so, [said, better]) => so.replace(said, better), text);
}
