import {analogName, canDim, type Microcontroller} from "../parts/microcontrollers";
import {colorSaid} from "./wiring";
import type {Device, Role} from "./devices";
import blink from "./examples/blink.ino?raw";
import button from "./examples/button.ino?raw";
import codeLock from "./examples/code-lock.ino?raw";
import digit from "./examples/digit.ino?raw";
import distance from "./examples/distance.ino?raw";
import fade from "./examples/fade.ino?raw";
import i2cScanner from "./examples/i2c-scanner.ino?raw";
import knob from "./examples/knob.ino?raw";
import lcd from "./examples/lcd.ino?raw";
import melody from "./examples/melody.ino?raw";
import morse from "./examples/morse.ino?raw";
import nightLight from "./examples/night-light.ino?raw";
import oled from "./examples/oled.ino?raw";
import rainbow from "./examples/rainbow.ino?raw";
import reaction from "./examples/reaction.ino?raw";
import servo from "./examples/servo.ino?raw";
import starts from "./examples/starts.ino?raw";
import talk from "./examples/talk.ino?raw";
import trafficLight from "./examples/traffic-light.ino?raw";
import twoAtOnce from "./examples/two-at-once.ino?raw";
import waves from "./examples/waves.ino?raw";
import weather from "./examples/weather.ino?raw";

// Sketches ready to run (examples/*.ino). Each says at its top what to wire, naming its pins by their
// constants, and put into a circuit that has those parts it takes the pins they're on: a button on 7
// there has the sketch's buttonPin be 7.

interface PinWanted {
  role: Role;
  // Which of the part's pins it's on, for one that takes several.
  by?: string;
  // An LED of that color.
  color?: string;
  // What the pin has to be able to do.
  as?: "dim" | "measure";
}

export interface SketchExample {
  id: string;
  name: string;
  about: string;
  group: "First steps" | "Sound and motion" | "Sensors" | "Displays" | "Serial and memory";
  code: string;
  // What each of its constants for a pin is for. A list's are in order.
  pins?: Record<string, PinWanted | PinWanted[]>;
  // The parts it can't do without, to say what a circuit hasn't got. `any`: nothing at all.
  needs: string[];
  // Smallest ATtiny flash size in KiB this example fits in. Omit for larger boards only.
  tiny?: 2 | 8;
}

const LED: PinWanted = {role: "led"}, BUTTON: PinWanted = {role: "button"};
const on = (role: Role, ...pins: string[]): PinWanted[] => pins.map(by => ({role, by}));

export const SKETCH_EXAMPLES: readonly SketchExample[] = [
  {id: "blink", name: "Blink", about: "An LED goes on and off: the first thing every board does.", group: "First steps", code: blink, needs: [], tiny: 2},
  {id: "fade", name: "Fade", about: "An LED breathes, brighter and darker.", group: "First steps", code: fade, pins: {ledPin: {...LED, as: "dim"}}, needs: ["an LED"], tiny: 2},
  {id: "button", name: "Button", about: "One press turns an LED on, the next one off.", group: "First steps", code: button, pins: {buttonPin: BUTTON, ledPin: LED}, needs: ["a button", "an LED"], tiny: 2},
  {id: "knob", name: "Knob", about: "A potentiometer dims an LED, drawn in the plotter.", group: "First steps", code: knob, pins: {knobPin: {role: "knob"}, ledPin: {...LED, as: "dim"}}, needs: ["a potentiometer", "an LED"]},
  {id: "two-at-once", name: "Two things at once", about: "Two LEDs, each at its own pace, without delay().", group: "First steps", code: twoAtOnce, pins: {firstPin: LED, secondPin: LED}, needs: ["2 LEDs"], tiny: 2},
  {id: "traffic-light", name: "Traffic light", about: "Red, yellow and green, as on the street.", group: "First steps", code: trafficLight, pins: {redPin: {...LED, color: "red"}, yellowPin: {...LED, color: "yellow"}, greenPin: {...LED, color: "green"}}, needs: ["a red, a yellow and a green LED"], tiny: 2},
  {id: "reaction", name: "Reaction game", about: "How fast do you press when the LED lights?", group: "First steps", code: reaction, pins: {buttonPin: BUTTON, ledPin: LED}, needs: ["a button", "an LED"]},
  {id: "melody", name: "Melody", about: "Ode to Joy. Turn on the sound to hear it.", group: "Sound and motion", code: melody, pins: {buzzerPin: {role: "buzzer"}}, needs: ["a buzzer or a speaker"], tiny: 8},
  {id: "servo", name: "Servo", about: "Turns from one side to the other and back.", group: "Sound and motion", code: servo, pins: {servoPin: {role: "servo"}}, needs: ["a servo"]},
  {id: "night-light", name: "Night light", about: "An LED that comes on when it gets dark.", group: "Sensors", code: nightLight, pins: {lightPin: {role: "light"}, ledPin: LED}, needs: ["a light sensor", "an LED"]},
  {id: "distance", name: "Distance", about: "How far away something is, by its echo.", group: "Sensors", code: distance, pins: {trigPin: {role: "distance", by: "TRIG"}, echoPin: {role: "distance", by: "ECHO"}}, needs: ["an HC-SR04"]},
  {id: "weather", name: "Weather", about: "Temperature and humidity from a DHT22.", group: "Sensors", code: weather, pins: {dhtPin: {role: "dht"}}, needs: ["a DHT22 or DHT11"]},
  {id: "digit", name: "Digit", about: "Counts from 0 to 9 on a 7-segment display.", group: "Displays", code: digit, pins: {segmentPins: on("digits", "A", "B", "C", "D", "E", "F", "G")}, needs: ["a 7-segment display"]},
  {id: "lcd", name: "LCD", about: "Two lines of 16 letters.", group: "Displays", code: lcd, pins: {rs: {role: "lcd", by: "RS"}, e: {role: "lcd", by: "E"}, d4: {role: "lcd", by: "D4"}, d5: {role: "lcd", by: "D5"}, d6: {role: "lcd", by: "D6"}, d7: {role: "lcd", by: "D7"}}, needs: ["a 16 × 2 LCD"]},
  {id: "oled", name: "OLED", about: "A ball bounces round a small display.", group: "Displays", code: oled, needs: ["an SSD1306 OLED"]},
  {id: "rainbow", name: "Rainbow", about: "Colors running along a chain of NeoPixels.", group: "Displays", code: rainbow, pins: {pixelPin: {role: "pixels"}}, needs: ["WS2812 LEDs"], tiny: 8},
  {id: "waves", name: "Waves", about: "Three curves for the plotter, nothing to wire.", group: "Serial and memory", code: waves, needs: []},
  {id: "talk", name: "Talk to it", about: "Type on or off, and it does as you say.", group: "Serial and memory", code: talk, needs: []},
  {id: "morse", name: "Morse code", about: "Blinks what you type.", group: "Serial and memory", code: morse, needs: []},
  {id: "code-lock", name: "Code lock", about: "Opens for the right code on a keypad.", group: "Serial and memory", code: codeLock, pins: {ledPin: LED, rowPins: on("keypad", "R1", "R2", "R3", "R4"), columnPins: on("keypad", "C1", "C2", "C3")}, needs: ["a keypad", "an LED"]},
  {id: "starts", name: "How many starts", about: "Remembers how often it was started.", group: "Serial and memory", code: starts, needs: []},
  {id: "i2c-scanner", name: "I2C scanner", about: "Finds everything on the I2C bus.", group: "Serial and memory", code: i2cScanner, needs: ["something on I2C"]},
];

// Said by those that need nothing but the LED on the board itself.
const OWN_LED = "// Nothing to wire: this is the small LED on the board itself.\n";

/** The examples as a board has them. Its own LED may go by another name, and on a chip that has none those
 *  that light it need one. */
export function examplesFor({id, led, pins}: Microcontroller): SketchExample[] {
  const flash = id === "attiny2313" ? 2 : 8;
  const offered = id.startsWith("attiny") ? SKETCH_EXAMPLES.filter(({tiny}) => tiny && tiny <= flash) : SKETCH_EXAMPLES;
  if (led?.startsWith("LED_BUILTIN_")) return offered.map(example => ({...example, code: example.code.replace(/\bLED_BUILTIN\b/g, led)}));
  if (led) return [...offered];
  const own = new Set([...pins.values()].map(({sketch}) => sketch));
  return offered.map(example => example.code.includes(OWN_LED) ? {
    ...example, pins: {...example.pins, ledPin: LED}, needs: ["an LED", ...example.needs],
    code: example.code.replace(OWN_LED, "// Wire an LED from ledPin through a 220 Ω resistor to GND.\n").replace(/\bLED_BUILTIN\b/g, own.has("13") ? "13" : "1"),
  } : example);
}

// The parts those whose pins aren't their own to choose need.
const ON_BUS: Record<string, Role[]> = {oled: ["oled"], "i2c-scanner": ["oled", "mpu6050", "bme280", "bmp280", "clock", "ads1115"]};

/** Whether a circuit has all that an example works. */
export function fitsCircuit({id, pins = {}, needs}: SketchExample, devices: readonly Device[], board: Microcontroller): boolean {
  if (ON_BUS[id]) return devices.some(({role}) => ON_BUS[id].includes(role));
  if (!needs.length) return true;
  const used = new Set<Device>();
  return Object.values(pins).flat().every(wanted => !!found(wanted, devices, used, board));
}

// The device for a pin: each LED or button is only for one of them.
function found(wanted: PinWanted, devices: readonly Device[], used: Set<Device>, board: Microcontroller): string | undefined {
  const {role, by, color, as} = wanted;
  const device = devices.find(item => {
    if (item.role !== role || (!by && used.has(item))) return false;
    // The examples' LEDs light on HIGH and their buttons go to ground.
    if ((role === "led" && item.low) || (role === "button" && !item.low)) return false;
    return (!color || colorSaid(item.part) === color) && (as !== "dim" || canDim(board, Object.values(item.pins)[0]));
  });
  if (!device) return undefined;
  if (!by) used.add(device);
  return by ? device.pins[by] : Object.values(device.pins)[0];
}

/** An example's sketch on the pins a circuit has its parts on. */
export function fittedSketch({code, pins = {}}: SketchExample, devices: readonly Device[], board: Microcontroller): string {
  const used = new Set<Device>();
  const taken = new Set<string>();
  const own = [...board.pins.values()].map(({sketch}) => sketch);
  const pinFor = (wanted: PinWanted, usual: string) => {
    const wired = found(wanted, devices, used, board);
    // A chip without the usual pin has another that can do the same.
    const usable = !taken.has(usual) && (wanted.as !== "dim" || canDim(board, usual));
    const pin = wired ?? (usable && (own.includes(usual) || own.some(name => analogName(board, name) === usual)) ? usual
      : own.flatMap(name => (wanted.as === "measure" || /^(?:knob|light)$/.test(wanted.role) ? analogName(board, name) : wanted.as === "dim" && !canDim(board, name) ? undefined : name) ?? [])
        .find(name => !taken.has(name)) ?? usual);
    taken.add(pin);
    return pin;
  };
  let text = code;
  for (const [name, wanted] of Object.entries(pins)) {
    if (Array.isArray(wanted)) {
      text = text.replace(new RegExp(`(\\b${name}\\[\\d*\\] = \\{)([^}]*)(\\})`), (_, before, list, after) =>
        `${before}${(list as string).split(", ").map((usual, i) => wanted[i] ? pinFor(wanted[i], usual) : usual).join(", ")}${after}`);
    } else text = text.replace(new RegExp(`(\\b${name} = )(\\w+)`), (_, before, usual) => `${before}${pinFor(wanted, usual)}`);
  }
  return text;
}
