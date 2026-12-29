import {analogName, canDim, isEsp32, type Microcontroller} from "../parts/microcontrollers";
import type {SimNetlist, SimPart} from "../simulation";
import {type Device, devicesOn, type Role} from "./devices";
import {forEsp32} from "./esp32";
import {colorSaid, partSaid, type WiredPin, wiredPins, wiredTo} from "./wiring";

// A sketch written for a circuit: every part a program can work does something in it at once, worked by
// whatever there is to work it with. A knob turns the servo, buttons play the buzzer, a light sensor dims
// the LED; with nothing to work them they take turns by themselves. It's to start from, so it's written as
// a person would for a beginner to read: short, each step saying what it does.

/** What the loop has read, for the outputs to go by. */
interface Source {
  kind: "pressed" | "motion" | "level" | "distance" | "degrees" | "turned" | "tilt" | "key";
  // What it's called there: "knob", "pressed[1]".
  value: string;
  // How a person would call it: "the knob".
  said: string;
  // More of it is a smaller number.
  falls?: boolean;
}

interface Reading {
  name: string;
  value: string;
  unit?: string;
  // Whole numbers have nothing after a point.
  whole?: boolean;
  // Something that only happens: it's printed when it does.
  when?: string;
}

// What a sketch is put together from.
class Draft {
  readonly includes = new Set<string>();
  readonly constants: string[] = [];
  readonly things: string[] = [];
  readonly setup: string[] = [];
  readonly reads: string[] = [];
  // Read once in a while, as they take their time.
  readonly slow: string[] = [];
  readonly acts: string[][] = [];
  readonly functions: string[][] = [];
  readonly sources: Source[] = [];
  readonly readings: Reading[] = [];
  private readonly names = new Set<string>();

  /** `printed`: what each of the sketch's pins is called on the part itself. */
  constructor(private readonly printed: ReadonlyMap<string, string>) {}

  /** A name nothing has yet: "led", "led2". */
  name(wanted: string): string {
    let name = wanted;
    for (let n = 2; this.names.has(name); n++) name = `${wanted}${n}`;
    this.names.add(name);
    return name;
  }

  /** A constant for a pin: "const int ledPin = 9;", with what's on it. */
  pin(wanted: string, pin: string, what?: string): string {
    const name = this.name(`${wanted}Pin`);
    // A bare chip's pins have other names on its drawing.
    const printed = this.printed.get(pin);
    const said = [printed, what].filter(Boolean).join(", ");
    this.constants.push(`const int ${name} = ${pin};${said ? `  // ${said}` : ""}`);
    return name;
  }

  source(...wanted: Source["kind"][]): Source | undefined {
    for (const kind of wanted) {
      const found = this.sources.find(item => item.kind === kind);
      if (found) return found;
    }
    return undefined;
  }
}

const indented = (lines: readonly string[], by = "  ") => lines.map(line => line ? by + line : line);

// --- What's read ---

type Recipe<R extends Role> = (draft: Draft, devices: Device[], board: Microcontroller, role: R) => void;

// What a pin measures up to, in volts: the chip's own supply.
const supply = ({id}: Microcontroller) => /^(?:uno|nano|mega|micro|pro-m|atm|attiny)/.test(id) ? "5.0" : "3.3";
const most = (board: Microcontroller) => isEsp32(board) ? 4095 : 1023;

function level(draft: Draft, {part, pins, falls}: Device, wanted: string, said: string, board: Microcontroller) {
  const pin = draft.pin(wanted, Object.values(pins)[0], partSaid(part));
  const value = draft.name(wanted);
  draft.reads.push(`int ${value} = analogRead(${pin});  // 0 to ${most(board)}`);
  draft.sources.push({kind: "level", value, said, ...(falls ? {falls} : {})});
  draft.readings.push({name: value, value, whole: true});
}

const READS: Partial<Record<Role, Recipe<Role>>> = {
  button(draft, buttons) {
    const low = !!buttons[0].low;
    const alike = buttons.length > 1 && buttons.every(item => !!item.low === low);
    const mode = (item: Device) => item.pullup ? "INPUT_PULLUP" : "INPUT";
    if (alike) {
      draft.constants.push(`const int buttonPins[] = {${buttons.map(({pins}) => pins.pin).join(", ")}};  // ${buttons.map(({part}) => part.ref).join(", ")}`, `const int buttons = ${buttons.length};`);
      draft.setup.push(`for (int pin : buttonPins) pinMode(pin, ${buttons.some(item => item.pullup) ? "INPUT_PULLUP" : "INPUT"});`);
      draft.reads.push("bool pressed[buttons];", `for (int i = 0; i < buttons; i++) pressed[i] = digitalRead(buttonPins[i]) == ${low ? "LOW" : "HIGH"};`);
      draft.name("buttons");
      draft.name("pressed");
      buttons.forEach((_, i) => draft.sources.push({kind: "pressed", value: `pressed[${i}]`, said: i ? `button ${i + 1}` : "the first button"}));
      return;
    }
    for (const button of buttons) {
      const pin = draft.pin("button", button.pins.pin, partSaid(button.part));
      const value = draft.name("pressed");
      draft.setup.push(`pinMode(${pin}, ${mode(button)});`);
      draft.reads.push(`bool ${value} = digitalRead(${pin}) == ${button.low ? "LOW" : "HIGH"};`);
      draft.sources.push({kind: "pressed", value, said: buttons.length > 1 ? `button ${button.part.ref}` : "the button"});
    }
  },
  switch(draft, switches) {
    for (const item of switches) {
      const pin = draft.pin("switch", item.pins.pin, partSaid(item.part));
      const value = draft.name("switched");
      draft.setup.push(`pinMode(${pin}, ${item.pullup ? "INPUT_PULLUP" : "INPUT"});`);
      draft.reads.push(`bool ${value} = digitalRead(${pin}) == ${item.low ? "LOW" : "HIGH"};`);
      draft.sources.push({kind: "pressed", value, said: "the switch"});
    }
  },
  motion(draft, [{part, pins}]) {
    const pin = draft.pin("motion", pins.OUT, partSaid(part));
    const value = draft.name("moving");
    draft.setup.push(`pinMode(${pin}, INPUT);`);
    draft.reads.push(`bool ${value} = digitalRead(${pin}) == HIGH;`);
    draft.sources.push({kind: "motion", value, said: "the motion sensor"});
    draft.readings.push({name: value, value, whole: true});
  },
  knob: (draft, knobs, board) => knobs.forEach(knob => level(draft, knob, "knob", knobs.length > 1 ? knob.part.ref : "the knob", board)),
  light: (draft, sensors, board) => sensors.forEach(sensor => level(draft, sensor, "light", "the light sensor", board)),
  warmth: (draft, sensors, board) => sensors.forEach(sensor => level(draft, sensor, "warmth", "the thermistor", board)),
  lm35(draft, [{part, pins}], board) {
    const pin = draft.pin("sensor", pins.OUT, partSaid(part));
    const value = draft.name("temperature");
    draft.reads.push(`float ${value} = ${isEsp32(board) ? `analogReadMilliVolts(${pin}) / 10.0` : `analogRead(${pin}) * ${supply(board)} / ${most(board)} * 100`};  // 10 mV for each °C`);
    draft.sources.push({kind: "degrees", value, said: "the temperature"});
    draft.readings.push({name: value, value, unit: "C"});
  },
  distance(draft, [{part, pins}]) {
    const trig = draft.pin("trig", pins.TRIG, partSaid(part));
    const echo = draft.pin("echo", pins.ECHO);
    const value = draft.name("distance");
    draft.setup.push(`pinMode(${trig}, OUTPUT);`, `pinMode(${echo}, INPUT);`);
    draft.reads.push(`float ${value} = measureDistance();  // in cm`);
    draft.functions.push([
      "// How far away what's in front of the sensor is: the time its echo takes, 58 microseconds for each cm.",
      "float measureDistance() {", `  digitalWrite(${trig}, HIGH);`, "  delayMicroseconds(10);", `  digitalWrite(${trig}, LOW);`,
      `  unsigned long echo = pulseIn(${echo}, HIGH, 30000);`, "  return echo ? echo / 58.0 : 400;  // nothing came back", "}",
    ]);
    draft.sources.push({kind: "distance", value, said: "the distance"});
    draft.readings.push({name: value, value, unit: "cm"});
  },
  dht(draft, [{part, pins}]) {
    draft.includes.add("DHT.h");
    const pin = draft.pin("dht", pins.DATA, partSaid(part));
    draft.things.push(`DHT dht(${pin}, ${part.definitionId === "dht11" ? "DHT11" : "DHT22"});`);
    draft.setup.push("dht.begin();");
    slowly(draft, "temperature", "dht.readTemperature()", "C");
    slowly(draft, "humidity", "dht.readHumidity()", "%");
  },
  ds18b20(draft, [{part, pins}]) {
    draft.includes.add("OneWire.h");
    draft.includes.add("DallasTemperature.h");
    const pin = draft.pin("sensor", pins.DQ, partSaid(part));
    draft.things.push(`OneWire oneWire(${pin});`, "DallasTemperature sensors(&oneWire);");
    draft.setup.push("sensors.begin();");
    draft.slow.push("sensors.requestTemperatures();");
    slowly(draft, "temperature", "sensors.getTempCByIndex(0)", "C");
  },
  bme280(draft) {
    draft.includes.add("Adafruit_BME280.h");
    draft.things.push("Adafruit_BME280 bme;");
    draft.setup.push("bme.begin(0x76);");
    slowly(draft, "temperature", "bme.readTemperature()", "C");
    slowly(draft, "humidity", "bme.readHumidity()", "%");
    slowly(draft, "pressure", "bme.readPressure() / 100", "hPa");
  },
  bmp280(draft) {
    draft.includes.add("Adafruit_BMP280.h");
    draft.things.push("Adafruit_BMP280 bmp;");
    draft.setup.push("bmp.begin(0x76);");
    slowly(draft, "temperature", "bmp.readTemperature()", "C");
    slowly(draft, "pressure", "bmp.readPressure() / 100", "hPa");
  },
  mpu6050(draft) {
    draft.includes.add("Wire.h");
    draft.includes.add("MPU6050_light.h");
    draft.things.push("MPU6050 mpu(Wire);");
    draft.setup.push("Wire.begin();", "mpu.begin();", "mpu.calcOffsets();  // keep it still for this");
    const value = draft.name("tilt");
    draft.reads.push("mpu.update();", `float ${value} = mpu.getAngleX();  // in degrees`);
    draft.sources.push({kind: "tilt", value, said: "the tilt"});
    draft.readings.push({name: value, value});
  },
  clock(draft) {
    draft.includes.add("RTClib.h");
    draft.things.push("RTC_DS3231 rtc;");
    draft.setup.push("rtc.begin();");
    draft.reads.push("DateTime now = rtc.now();");
    draft.readings.push({name: "hour", value: "now.hour()", whole: true}, {name: "minute", value: "now.minute()", whole: true}, {name: "second", value: "now.second()", whole: true});
  },
  encoder(draft, [{part, pins}]) {
    draft.includes.add("Encoder.h");
    draft.things.push(`Encoder encoder(${pins.A}, ${pins.B});  // ${partSaid(part)}`);
    const value = draft.name("turned");
    draft.reads.push(`int ${value} = encoder.read() / 4;  // clicks, either way`);
    draft.sources.push({kind: "turned", value, said: "the encoder"});
    draft.readings.push({name: value, value, whole: true});
  },
  keypad(draft, [{part, pins}]) {
    const columns = pins.C4 ? 4 : 3;
    draft.includes.add("Keypad.h");
    draft.things.push(
      `// ${partSaid(part)}`, `char keys[4][${columns}] = {`, ...["123A", "456B", "789C", "*0#D"].map(row => `  {${[...row].slice(0, columns).map(key => `'${key}'`).join(", ")}},`), "};",
      `byte rowPins[4] = {${[1, 2, 3, 4].map(n => pins[`R${n}`]).join(", ")}};`, `byte columnPins[${columns}] = {${[1, 2, 3, 4].slice(0, columns).map(n => pins[`C${n}`]).join(", ")}};`,
      `Keypad keypad(makeKeymap(keys), rowPins, columnPins, 4, ${columns});`, "char lastKey = '-';",
    );
    draft.reads.push("char key = keypad.getKey();", "if (key) lastKey = key;");
    draft.sources.push({kind: "key", value: "key", said: "a key"});
    draft.readings.push({name: "key", value: "lastKey", whole: true, when: "key"});
  },
  ir(draft, [{part, pins}]) {
    draft.includes.add("IRremote.hpp");
    const pin = draft.pin("ir", pins.OUT, partSaid(part));
    draft.things.push("int code = 0;");
    draft.setup.push(`IrReceiver.begin(${pin});`);
    draft.reads.push("bool received = IrReceiver.decode();", "if (received) {", "  code = IrReceiver.decodedIRData.command;", "  IrReceiver.resume();", "}");
    draft.sources.push({kind: "key", value: "received", said: "a button of the remote"});
    draft.readings.push({name: "code", value: "code", whole: true, when: "received"});
  },
};

// Something that's only read every two seconds: a sensor that takes its time.
function slowly(draft: Draft, wanted: string, reads: string, unit: string) {
  const value = draft.name(wanted);
  draft.slow.push(`${value} = ${reads};`);
  if (wanted === "temperature") draft.sources.push({kind: "degrees", value, said: "the temperature"});
  draft.readings.push({name: value, value, unit});
}

// --- What's worked ---

const on = (low: boolean | undefined) => low ? "LOW" : "HIGH";
const off = (low: boolean | undefined) => low ? "HIGH" : "LOW";
const either = (when: string, low: boolean | undefined) => `${when} ? ${on(low)} : ${off(low)}`;

/** When something's on, by what's been read, and how to say so: undefined for what says no such thing. */
function condition(source: Source, board: Microcontroller): {when: string; said: string} {
  const {kind, value, said, falls} = source;
  switch (kind) {
    case "pressed": return {when: value, said: `while ${said} is ${said === "the switch" ? "on" : "pressed"}`};
    case "motion": return {when: value, said: "while something moves"};
    case "distance": return {when: `${value} < 20`, said: "when something is nearer than 20 cm"};
    case "degrees": return {when: `${value} > 25`, said: "when it's warmer than 25 °C"};
    case "tilt": return {when: `abs(${value}) > 20`, said: "when it's tilted"};
    case "turned": return {when: `${value} > 0`, said: "when the encoder is turned up"};
    case "key": return {when: value, said: `when ${said} is pressed`};
    case "level": {
      const half = Math.round(most(board) / 2);
      if (value.startsWith("light")) return {when: `${value} ${falls ? ">" : "<"} ${half}`, said: "when it's dark"};
      return {when: `${value} > ${half}`, said: `when ${said} is past its middle`};
    }
  }
}

function leds(draft: Draft, all: Device[], board: Microcontroller) {
  // Those lit the same way go together.
  for (const low of [false, true]) {
    const group = all.filter(item => !!item.low === low);
    if (group.length === 1) oneLed(draft, group[0], board);
    else if (group.length) severalLeds(draft, group, low, board);
  }
}

const ledPin = ({pins}: Device) => pins.A ?? pins.in;
const switchedSaid = ({part, switches}: Device) => switches ? `${partSaid(part)}, which switches ${switches.map(partSaid).join(" and ")}` : partSaid(part);

function oneLed(draft: Draft, device: Device, board: Microcontroller) {
  const {low} = device;
  const pin = draft.pin("led", ledPin(device), switchedSaid(device));
  draft.setup.push(`pinMode(${pin}, OUTPUT);`);
  const dims = canDim(board, ledPin(device));
  const source = draft.source("pressed", "motion", "distance", "level", "turned", "degrees", "tilt", "key");
  const steady = (from: number, to: number) => low ? `${to}, ${from}` : `${from}, ${to}`;
  if (!source) {
    draft.acts.push(["// Blinks.", `digitalWrite(${pin}, ${on(low)});`, "delay(500);", `digitalWrite(${pin}, ${off(low)});`, "delay(500);"]);
  } else if (source.kind === "key") {
    const lit = draft.name("lit");
    draft.things.push(`bool ${lit} = false;`);
    draft.acts.push([`// Each time ${source.said} is pressed, the LED goes on or off.`, `if (${source.value}) ${lit} = !${lit};`, `digitalWrite(${pin}, ${either(lit, low)});`]);
  } else if (source.kind === "level" && dims) {
    const dark = source.value.startsWith("light");
    const [from, to] = dark && !source.falls ? [255, 0] : [0, 255];
    draft.acts.push([dark ? "// The darker it is, the brighter the LED." : `// ${capital(source.said)} dims the LED.`, `analogWrite(${pin}, map(${source.value}, 0, ${most(board)}, ${steady(from, to)}));`]);
  } else if (source.kind === "turned" && dims) {
    draft.acts.push(["// The encoder dims the LED.", `analogWrite(${pin}, ${low ? `255 - constrain(${source.value} * 10, 0, 255)` : `constrain(${source.value} * 10, 0, 255)`});`]);
  } else {
    const {when, said} = condition(source, board);
    draft.acts.push([`// Lit ${said}.`, `digitalWrite(${pin}, ${either(when, low)});`]);
  }
}

function severalLeds(draft: Draft, group: Device[], low: boolean, board: Microcontroller) {
  const pins = draft.name("ledPins"), count = draft.name("leds");
  draft.constants.push(`const int ${pins}[] = {${group.map(item => ledPin(item)).join(", ")}};  // ${group.map(({part}) => [part.ref, colorSaid(part)].filter(Boolean).join(" ")).join(", ")}`, `const int ${count} = ${group.length};`);
  draft.setup.push(`for (int pin : ${pins}) pinMode(pin, OUTPUT);`);
  const each = (when: string) => `for (int i = 0; i < ${count}; i++) digitalWrite(${pins}[i], ${either(when, low)});`;
  const presses = draft.sources.filter(({kind}) => kind === "pressed");
  const source = draft.source("pressed", "distance", "level", "turned", "degrees", "motion", "tilt", "key");
  if (!source) {
    draft.acts.push([
      "// One after the other.", `for (int i = 0; i < ${count}; i++) {`, `  digitalWrite(${pins}[i], ${on(low)});`, "  delay(200);", `  digitalWrite(${pins}[i], ${off(low)});`, "}",
    ]);
  } else if (presses.length >= group.length && presses[0].value === "pressed[0]") {
    draft.acts.push(["// Each button lights its own LED.", each("pressed[i]")]);
  } else if (source.kind === "pressed" || source.kind === "key") {
    const lit = draft.name("lit");
    draft.things.push(`int ${lit} = 0;  // which LED is on`);
    const press = source.kind === "key" ? source.value : `${source.value} && !wasPressed`;
    if (source.kind === "pressed") draft.things.push(`bool ${draft.name("wasPressed")} = false;`);
    draft.acts.push([
      "// Each press moves the light on to the next LED.", `if (${press}) ${lit} = (${lit} + 1) % ${count};`, ...(source.kind === "pressed" ? [`wasPressed = ${source.value};`] : []), each(`i == ${lit}`),
    ]);
  } else if (source.kind === "distance") {
    draft.acts.push(["// The nearer something is, the more LEDs are lit.", each(`${source.value} < (${count} - i) * 10`)]);
  } else if (source.kind === "degrees") {
    draft.acts.push(["// The warmer it is, the more LEDs are lit.", each(`${source.value} > 20 + i * 3`)]);
  } else if (source.kind === "level") {
    draft.acts.push([`// ${capital(source.said)} says how many LEDs are lit.`, each(`${source.value} > (i + 1) * ${Math.floor(most(board) / (group.length + 1))}`)]);
  } else if (source.kind === "turned") {
    draft.acts.push(["// The encoder moves the light along.", each(`i == constrain(${source.value}, 0, ${count} - 1)`)]);
  } else {
    const {when, said} = condition(source, board);
    draft.acts.push([`// Lit ${said}.`, each(when)]);
  }
}

const capital = (text: string) => text[0].toUpperCase() + text.slice(1);

const WORKS: [Role, Recipe<Role>][] = [
  ["led", (draft, devices, board) => leds(draft, devices, board)],
  ["rgb", (draft, [{part, pins, low}], board) => {
    const colors = ["R", "G", "B"].filter(pin => pins[pin]);
    const names = colors.map(pin => draft.pin({R: "red", G: "green", B: "blue"}[pin] as string, pins[pin], pin === colors[0] ? partSaid(part) : undefined));
    names.forEach(name => draft.setup.push(`pinMode(${name}, OUTPUT);`));
    if (!colors.every(pin => canDim(board, pins[pin]))) {
      draft.acts.push(["// Its colors, one after the other.", ...names.flatMap((name, i) => [`digitalWrite(${name}, (millis() / 700) % ${names.length} == ${i} ? ${on(low)} : ${off(low)});`])]);
      return;
    }
    draft.acts.push([
      "// Round all its colors.", "float turn = millis() / 1000.0;",
      ...names.map((name, i) => `analogWrite(${name}, ${low ? "127 - " : "128 + "}127 * sin(turn${i ? ` + ${(i * 2.09).toFixed(2)}` : ""}));`),
    ]);
  }],
  ["pixels", (draft, devices) => {
    draft.includes.add("Adafruit_NeoPixel.h");
    const pin = draft.pin("pixel", devices[0].pins.DIN, partSaid(devices[0].part));
    draft.things.push(`Adafruit_NeoPixel pixels(PIXELS, ${pin}, NEO_GRB + NEO_KHZ800);`, "long hue = 0;");
    const knob = draft.source("level");
    draft.setup.push("pixels.begin();", ...(knob ? [] : ["pixels.setBrightness(80);"]));
    draft.acts.push([
      knob ? `// A rainbow, as bright as ${knob.said} says.` : "// A rainbow going round.", ...(knob ? [`pixels.setBrightness(map(${knob.value}, 0, 1023, 5, 255));`] : []),
      "pixels.rainbow(hue);", "pixels.show();", "hue += 512;", ...(draft.sources.length ? [] : ["delay(20);"]),
    ]);
  }],
  ["servo", (draft, servos, board) => {
    draft.includes.add("Servo.h");
    servos.forEach(({part, pins}, i) => {
      const pin = draft.pin("servo", pins.PWM, partSaid(part));
      const servo = draft.name("servo");
      draft.things.push(`Servo ${servo};`);
      draft.setup.push(`${servo}.attach(${pin});`);
      const levels = draft.sources.filter(({kind}) => kind === "level");
      const source = levels[i] ?? levels[0] ?? draft.source("turned", "tilt", "distance", "pressed", "motion", "degrees", "key");
      if (!source) {
        draft.acts.push([
          "// From one side to the other and back.", `for (int angle = 0; angle <= 180; angle += 2) {`, `  ${servo}.write(angle);`, "  delay(10);", "}",
          "for (int angle = 180; angle >= 0; angle -= 2) {", `  ${servo}.write(angle);`, "  delay(10);", "}",
        ]);
      } else if (source.kind === "level") draft.acts.push([`// The servo follows ${source.said}.`, `${servo}.write(map(${source.value}, 0, ${most(board)}, 0, 180));`]);
      else if (source.kind === "turned") draft.acts.push(["// The servo follows the encoder.", `${servo}.write(constrain(90 + ${source.value} * 5, 0, 180));`]);
      else if (source.kind === "tilt") draft.acts.push(["// The servo keeps level as it's tilted.", `${servo}.write(constrain(90 - ${source.value}, 0, 180));`]);
      else if (source.kind === "degrees") draft.acts.push(["// The servo points at the temperature: 0 °C to 40 °C.", `${servo}.write(constrain(${source.value} * 4.5, 0, 180));`]);
      else {
        const {when, said} = condition(source, board);
        draft.acts.push([`// The servo turns ${said}.`, `${servo}.write(${when} ? 90 : 0);`]);
      }
    });
  }],
  ["buzzer", (draft, [{part, pins}], board) => {
    const pin = draft.pin("buzzer", Object.values(pins)[0], partSaid(part));
    const presses = draft.sources.filter(({kind, said}) => kind === "pressed" && said !== "the switch");
    const source = draft.source("pressed", "distance", "motion", "key", "level", "degrees", "tilt");
    if (!source) {
      draft.acts.push(["// A little tune.", "int tune[] = {262, 330, 392, 523};", "for (int note : tune) {", `  tone(${pin}, note, 150);`, "  delay(200);", "}", "delay(1000);"]);
    } else if (presses.length > 1) {
      draft.constants.push("const int notes[] = {262, 294, 330, 349, 392, 440, 494, 523};  // C to C");
      draft.acts.push([
        "// Each button plays a note of its own.", "int note = 0;",
        ...(presses[0].value === "pressed[0]" && presses.length <= 8 ? ["for (int i = 0; i < buttons; i++) if (pressed[i]) note = notes[i];"] : presses.slice(0, 8).map(({value}, i) => `if (${value}) note = notes[${i}];`)),
        `if (note) tone(${pin}, note);`, `else noTone(${pin});`,
      ]);
    } else if (source.kind === "distance") {
      draft.acts.push(["// Beeps faster the nearer something is, as a car does when it's parked.", `if (${source.value} < 60) {`, `  tone(${pin}, 1000, 40);`, `  delay(40 + ${source.value} * 6);`, "}"]);
    } else if (source.kind === "level") {
      draft.acts.push([`// ${capital(source.said)} says how high it sounds.`, `tone(${pin}, map(${source.value}, 0, ${most(board)}, 100, 2000));`]);
    } else if (source.kind === "key") {
      draft.acts.push([`// A beep when ${source.said} is pressed.`, `if (${source.value}) tone(${pin}, 1500, 60);`]);
    } else {
      const {when, said} = condition(source, board);
      draft.acts.push([`// Sounds ${said}.`, `if (${when}) tone(${pin}, 440);`, `else noTone(${pin});`]);
    }
  }],
  ["relay", (draft, relays, board) => relays.forEach(item => switched(draft, item, "relay", board))],
  ["motor", (draft, motors, board) => motors.forEach(item => switched(draft, item, "motor", board))],
  ["load", (draft, loads, board) => loads.forEach(item => switched(draft, item, "load", board))],
  ["stepper", (draft, [{part, pins}]) => {
    draft.includes.add("Stepper.h");
    draft.things.push(`Stepper stepper(2048, ${pins.BLU}, ${pins.YEL}, ${pins.PNK}, ${pins.ORG});  // ${partSaid(part)}: 2048 steps a turn`);
    draft.setup.push("stepper.setSpeed(10);  // turns a minute");
    const source = draft.source("pressed", "level");
    if (source?.kind === "pressed") draft.acts.push([`// Turns while ${source.said} is pressed.`, `if (${source.value}) stepper.step(16);`]);
    else if (source) {
      draft.things.push("int position = 0;");
      draft.acts.push([`// Turns to where ${source.said} points.`, `int way = constrain(map(${source.value}, 0, 1023, 0, 2048) - position, -32, 32);`, "stepper.step(way);", "position += way;"]);
    } else draft.acts.push(["// A quarter turn there and back.", "stepper.step(512);", "delay(500);", "stepper.step(-512);", "delay(500);"]);
  }],
  ["step-dir", (draft, [{part, pins}]) => {
    const step = draft.pin("step", pins.STEP, partSaid(part));
    const dir = draft.pin("dir", pins.DIR);
    draft.setup.push(`pinMode(${step}, OUTPUT);`, `pinMode(${dir}, OUTPUT);`);
    if (pins.EN) {
      const enable = draft.pin("enable", pins.EN);
      draft.setup.push(`pinMode(${enable}, OUTPUT);`, `digitalWrite(${enable}, LOW);  // LOW turns the driver on`);
    }
    draft.functions.push([
      "// Turns the motor so many steps, backwards when it's negative.", "void turn(int steps) {", `  digitalWrite(${dir}, steps > 0 ? HIGH : LOW);`, "  for (int i = 0; i < abs(steps); i++) {",
      `    digitalWrite(${step}, HIGH);`, "    delayMicroseconds(1000);", `    digitalWrite(${step}, LOW);`, "    delayMicroseconds(1000);", "  }", "}",
    ]);
    const pressed = draft.source("pressed");
    if (pressed) draft.acts.push([`// Turns while ${pressed.said} is pressed.`, `if (${pressed.value}) turn(20);`]);
    else draft.acts.push(["// Half a turn there and back.", "turn(100);", "delay(300);", "turn(-100);", "delay(300);"]);
  }],
  ["shift", (draft, [{part, pins}]) => {
    const [data, clock, latch] = [draft.pin("data", pins.SER, partSaid(part)), draft.pin("clock", pins.SRCLK), draft.pin("latch", pins.RCLK)];
    [data, clock, latch].forEach(name => draft.setup.push(`pinMode(${name}, OUTPUT);`));
    draft.functions.push([
      "// Puts eight bits on the shift register's outputs, all at once.", "void show(byte bits) {", `  digitalWrite(${latch}, LOW);`, `  shiftOut(${data}, ${clock}, MSBFIRST, bits);`, `  digitalWrite(${latch}, HIGH);`, "}",
    ]);
    const knob = draft.source("level");
    if (knob) draft.acts.push([`// ${capital(knob.said)} says how many of its outputs are on.`, `show((1 << map(${knob.value}, 0, 1023, 0, 8)) - 1);`]);
    else draft.acts.push(["// Its outputs one after the other, there and back.", "int at = (millis() / 100) % 14;", "show(1 << (at < 8 ? at : 14 - at));"]);
  }],
  ["digits", (draft, [{part, pins, low}]) => {
    draft.constants.push(`const int segmentPins[] = {${["A", "B", "C", "D", "E", "F", "G"].map(pin => pins[pin]).join(", ")}};  // A to G of ${partSaid(part)}`,
      "const byte digits[] = {0b0111111, 0b0000110, 0b1011011, 0b1001111, 0b1100110, 0b1101101, 0b1111101, 0b0000111, 0b1111111, 0b1101111};");
    draft.setup.push("for (int pin : segmentPins) pinMode(pin, OUTPUT);");
    draft.functions.push(["// Shows a digit, 0 to 9.", "void showDigit(int digit) {", `  for (int i = 0; i < 7; i++) digitalWrite(segmentPins[i], ${either("bitRead(digits[digit], i)", low)});`, "}"]);
    const pressed = draft.source("pressed"), knob = draft.source("level");
    if (pressed) {
      draft.things.push("int count = 0;", `bool ${draft.name("wasCounted")} = false;`);
      draft.acts.push(["// Counts the presses.", `if (${pressed.value} && !wasCounted) count = (count + 1) % 10;`, `wasCounted = ${pressed.value};`, "showDigit(count);"]);
    } else if (knob) draft.acts.push([`// ${capital(knob.said)} picks the digit.`, `showDigit(map(${knob.value}, 0, 1023, 0, 9));`]);
    else draft.acts.push(["// Counts up, twice a second.", "showDigit((millis() / 500) % 10);"]);
  }],
  ["max7219", (draft, [{part, pins}], board) => {
    if (isEsp32(board)) {
      esp32Digits(draft, part, pins);
      return;
    }
    draft.includes.add("LedControl.h");
    draft.things.push(`LedControl display(${pins.DIN}, ${pins.CLK}, ${pins.LOAD}, 1);  // ${partSaid(part)}`);
    draft.setup.push("display.shutdown(0, false);", "display.setIntensity(0, 8);", "display.clearDisplay(0);");
    draft.acts.push(["// Counts up on its first digits.", "long number = millis() / 100;", "for (int i = 0; i < 4; i++) {", "  display.setDigit(0, i, number % 10, false);", "  number /= 10;", "}"]);
  }],
];

// A MAX7219 without LedControl, which only knows an AVR's pins.
function esp32Digits(draft: Draft, part: SimPart, pins: Record<string, string>) {
  const [data, clock, load] = [draft.pin("data", pins.DIN, partSaid(part)), draft.pin("clock", pins.CLK), draft.pin("load", pins.LOAD)];
  draft.setup.push(
    ...[data, clock, load].map(name => `pinMode(${name}, OUTPUT);`),
    "tell(0x0F, 0);     // not testing its LEDs", "tell(0x09, 0xFF);  // it's sent numbers", "tell(0x0B, 3);     // four digits", "tell(0x0A, 8);     // half as bright as it can", "tell(0x0C, 1);     // on",
  );
  draft.functions.push([
    "// Sets one of the chip's registers: 1 to 8 are its digits.", "void tell(byte what, byte value) {", `  digitalWrite(${load}, LOW);`, `  shiftOut(${data}, ${clock}, MSBFIRST, what);`, `  shiftOut(${data}, ${clock}, MSBFIRST, value);`,
    `  digitalWrite(${load}, HIGH);`, "}",
  ]);
  draft.acts.push(["// Counts up on its first digits.", "long number = millis() / 100;", "for (int i = 1; i <= 4; i++) {", "  tell(i, number % 10);", "  number /= 10;", "}"]);
}

// A relay, a motor or something else behind a transistor.
function switched(draft: Draft, device: Device, name: string, board: Microcontroller) {
  const {pins, low} = device;
  const wired = Object.values(pins)[0];
  const pin = draft.pin(name, wired, switchedSaid(device));
  draft.setup.push(`pinMode(${pin}, OUTPUT);`);
  const said = name === "motor" ? "Runs" : "On";
  const knob = draft.source("level");
  if (name === "motor" && knob && canDim(board, wired)) {
    draft.acts.push([`// ${capital(knob.said)} says how fast the motor runs.`, `analogWrite(${pin}, map(${knob.value}, 0, ${most(board)}, ${low ? "255, 0" : "0, 255"}));`]);
    return;
  }
  const source = draft.source("pressed", "motion", "degrees", "distance", "level", "tilt", "turned");
  if (!source) {
    draft.acts.push([`// ${said} for a second, off for a second.`, `digitalWrite(${pin}, ${on(low)});`, "delay(1000);", `digitalWrite(${pin}, ${off(low)});`, "delay(1000);"]);
    return;
  }
  const {when, said: whenSaid} = condition(source, board);
  draft.acts.push([`// ${said} ${whenSaid}.`, `digitalWrite(${pin}, ${either(when, low)});`]);
}

// --- What's shown ---

function lcd(draft: Draft, {part, pins}: Device) {
  draft.includes.add("LiquidCrystal.h");
  draft.things.push(`LiquidCrystal lcd(${["RS", "E", "D4", "D5", "D6", "D7"].map(pin => pins[pin]).join(", ")});  // ${partSaid(part)}`);
  draft.setup.push("lcd.begin(16, 2);");
  // Sixteen letters is a short line.
  const short = (name: string) => capital({temperature: "temp", distance: "dist", pressure: "press", warmth: "warmth"}[name] ?? name).slice(0, 8);
  const shown = draft.readings.slice(0, 2);
  draft.acts.push(shown.length
    ? ["// What was read, a line each.", ...shown.flatMap(({name, value, unit, whole}, i) => [`lcd.setCursor(0, ${i});`, `lcd.print("${short(name)}: ");`, `lcd.print(${value}${whole ? "" : ", 1"});`, `lcd.print("${unit ? ` ${unit}` : ""}  ");`])]
    : ["lcd.setCursor(0, 0);", "lcd.print(\"Hello!\");", "lcd.setCursor(0, 1);", "lcd.print(millis() / 1000);", "lcd.print(\" seconds\");"]);
}

function oled(draft: Draft) {
  draft.includes.add("Wire.h");
  draft.includes.add("Adafruit_GFX.h");
  draft.includes.add("Adafruit_SSD1306.h");
  draft.things.push("Adafruit_SSD1306 display(128, 64, &Wire, -1);");
  draft.setup.push("display.begin(SSD1306_SWITCHCAPVCC, 0x3C);", "display.setTextColor(SSD1306_WHITE);");
  const shown = draft.readings.slice(0, 3);
  draft.acts.push([
    ...(shown.length ? ["// What was read, a line each."] : []), "display.clearDisplay();", "display.setCursor(0, 0);",
    ...(shown.length
      ? ["display.setTextSize(1);", ...shown.flatMap(({name, value, unit, whole}) => [`display.print("${capital(name)}: ");`, `display.print(${value}${whole ? "" : ", 1"});`, `display.println("${unit ? ` ${unit}` : ""}\\n");`])]
      : ["display.setTextSize(2);", "display.println(\"Hello!\");", "display.setTextSize(1);", "display.print(\"\\nRunning for \");", "display.print(millis() / 1000);", "display.println(\" s\");"]),
    "display.display();",
  ]);
}

// --- All of it together ---

const READ_FIRST: Role[] = ["button", "switch", "motion", "knob", "light", "warmth", "lm35", "distance", "encoder", "keypad", "ir", "mpu6050", "dht", "ds18b20", "bme280", "bmp280", "clock"];
// What takes a library or a serial port that a chip this small has no room or no wires for.
const TINY = new Set<Role>(["button", "switch", "motion", "knob", "light", "warmth", "distance", "led", "rgb", "buzzer", "relay", "motor", "load", "step-dir", "shift", "digits"]);

/** A sketch that has everything wired to a microcontroller do something; nothing when there's nothing a
 *  sketch could work. */
export function starterSketch(netlist: SimNetlist, id: string, board: Microcontroller): string | undefined {
  const tiny = board.id.startsWith("attiny");
  const devices = devicesOn(netlist, id, board).filter(({role}) => !tiny || TINY.has(role));
  if (!devices.length) return undefined;
  const of = (role: Role) => devices.filter(item => item.role === role);
  const pins = wiredPins(netlist, id, board);
  const draft = new Draft(new Map(pins.filter(({pin, name}) => name !== pin && name !== `D${pin}`).flatMap(({pin, name}) => [pin, analogName(board, pin)].flatMap((call): [string, string][] => call ? [[call, name]] : []))));
  for (const role of READ_FIRST) if (of(role).length) READS[role]?.(draft, of(role), board, role);
  for (const [role, work] of WORKS) if (of(role).length) work(draft, of(role), board, role);
  for (const device of of("lcd").slice(0, 1)) lcd(draft, device);
  if (of("oled").length) oled(draft);
  const text = written(draft, netlist, pins, tiny).replace("PIXELS", String(chained(netlist)));
  return isEsp32(board) ? forEsp32(text, board) : text;
}

const chained = ({parts}: SimNetlist) => Math.max(1, parts.filter(({definitionId}: SimPart) => definitionId === "ws2812d-f5").length);

// "2" before "10", and "A0" after both.
const inOrder = (a: WiredPin, b: WiredPin) => Number(/^\D/.test(a.pin)) - Number(/^\D/.test(b.pin)) || a.pin.localeCompare(b.pin, "en", {numeric: true});

/** Lines with their comments one below another, where neighbors have one. */
function lined(lines: readonly string[]): string[] {
  const parts = lines.map(line => /^(\S.*;) {2}(\/\/ .*)$/.exec(line));
  return lines.map((line, i) => {
    const own = parts[i];
    if (!own) return line;
    let from = i, to = i;
    while (parts[from - 1]) from--;
    while (parts[to + 1]) to++;
    const lengths = parts.slice(from, to + 1).map(part => part?.[1].length ?? 0);
    // Not for the sake of one long line.
    const widest = Math.max(...lengths);
    return widest - Math.min(...lengths) > 14 ? line : `${own[1].padEnd(widest)}  ${own[2]}`;
  });
}

function written(draft: Draft, netlist: SimNetlist, pins: WiredPin[], tiny: boolean): string {
  const wires = [...pins].sort(inOrder).flatMap(pin => {
    const to = pin.tied ? undefined : wiredTo(netlist, pin);
    return to ? [`//   ${pin.name.padEnd(4)} ${to}`] : [];
  });
  const {includes, constants, things, setup, reads, slow, acts, functions, sources, readings} = draft;
  // With a sensor that's slow and nothing quick to go by, all of it is.
  const quick = reads.length > 0;
  const values = slow.flatMap(line => /^(\w+) = /.exec(line)?.[1] ?? []);
  const steady = readings.filter(({when}) => !when);
  const print = tiny ? [] : [
    ...(steady.length ? [
      "", "// What was read, for the serial monitor and the plotter.",
      ...steady.flatMap(({name, value}, i) => [`Serial.print("${i ? "," : ""}${name}:");`, `Serial.${i === steady.length - 1 ? "println" : "print"}(${value});`]),
    ] : []),
    ...readings.flatMap(({value, when}) => when ? ["", `if (${when}) Serial.println(${value});`] : []),
  ];
  const waits = !sources.length && !readings.length ? [] : ["", quick ? "delay(50);" : "delay(2000);"];
  const slowReads = !slow.length ? [] : !quick ? slow.map(line => /^\w+ = /.test(line) ? `float ${line}` : line) : [
    "// These take their time: every two seconds.", "if (measured == 0 || millis() - measured >= 2000) {", "  measured = millis();", ...indented(slow), "}",
  ];
  if (slow.length && quick) things.push(`float ${values.map(value => `${value} = 0`).join(", ")};`, "unsigned long measured = 0;");
  const timed = /millis\(\) \//.test(acts.flat().join("\n")) && !waits.length ? ["", "delay(20);"] : waits;
  const body = [...slowReads, ...reads, ...acts.flatMap((act, i) => i || reads.length || slowReads.length ? ["", ...act] : act), ...print, ...timed];
  const blocks = [
    ["// Written for this circuit. Run it, then make it yours.", "//", ...wires],
    [...includes].map(header => `#include <${header}>`),
    lined(constants), things,
    ["void setup() {", ...indented([...(tiny || !readings.length ? [] : ["Serial.begin(9600);"]), ...setup]), "}"],
    ["void loop() {", ...indented(body), "}"],
    ...functions,
  ];
  return `${blocks.filter(block => block.length).map(block => block.join("\n")).join("\n\n")}\n`;
}
