import type {ARDUINO_CONSTANTS, ARDUINO_FUNCTIONS, BoardKind, ESP32_CONSTANTS, ESP32_FUNCTIONS} from "../../../arduino";

// What Arduino's own functions and words do, in a sentence each: shown as they're offered while typing,
// and when the pointer rests on one.

export interface Word {
  // What it takes, as it's written: "(pin, value)". None for a word that isn't a function.
  takes?: string;
  about: string;
}

type Functions = Record<typeof ARDUINO_FUNCTIONS[number], [takes: string, about: string]>;
const FUNCTIONS: Functions = {
  pinMode: ["(pin, mode)", "Says what a pin is for: OUTPUT to switch something, INPUT to read it, INPUT_PULLUP for a button between the pin and ground."],
  digitalWrite: ["(pin, value)", "Switches a pin on (HIGH) or off (LOW)."],
  digitalRead: ["(pin)", "Whether a pin is HIGH or LOW now."],
  analogRead: ["(pin)", "Measures the voltage at an analog pin: 0 for none, 1023 for the full supply."],
  analogWrite: ["(pin, value)", "Dims a pin marked ~ by switching it fast (PWM): 0 is off, 255 fully on."],
  analogReference: ["(type)", "What analogRead() measures against: DEFAULT, INTERNAL or EXTERNAL."],
  delay: ["(ms)", "Waits so many thousandths of a second. Nothing else goes on meanwhile."],
  delayMicroseconds: ["(us)", "Waits so many millionths of a second."],
  millis: ["()", "How many milliseconds the program has been running."],
  micros: ["()", "How many microseconds the program has been running."],
  map: ["(value, fromLow, fromHigh, toLow, toHigh)", "Turns a number from one range into the same place in another: map(x, 0, 1023, 0, 255)."],
  constrain: ["(value, low, high)", "The number itself, or the nearest end when it's outside the range."],
  random: ["(min, max)", "A number by chance, from min up to but not including max."],
  randomSeed: ["(seed)", "Starts random() somewhere else: randomSeed(analogRead(A0)) with nothing on A0."],
  tone: ["(pin, hertz, ms)", "Plays a note on a buzzer or speaker. Without ms it goes on until noTone()."],
  noTone: ["(pin)", "Stops the note tone() plays."],
  pulseIn: ["(pin, value, timeout)", "How long the next pulse at a pin lasts, in microseconds; 0 when none came."],
  pulseInLong: ["(pin, value, timeout)", "As pulseIn(), better for long pulses."],
  shiftOut: ["(dataPin, clockPin, order, value)", "Sends a byte to a shift register such as the 74HC595, a bit at a time."],
  shiftIn: ["(dataPin, clockPin, order)", "Reads a byte from a shift register such as the 74HC165."],
  attachInterrupt: ["(digitalPinToInterrupt(pin), function, mode)", "Calls a function the moment a pin changes, whatever the program is doing."],
  detachInterrupt: ["(digitalPinToInterrupt(pin))", "Stops calling it."],
  digitalPinToInterrupt: ["(pin)", "The number attachInterrupt() wants for a pin."],
  interrupts: ["()", "Lets interrupts happen again after noInterrupts()."],
  noInterrupts: ["()", "Holds interrupts back, for a few lines that mustn't be interrupted."],
  min: ["(a, b)", "The smaller of two numbers."],
  max: ["(a, b)", "The larger of two numbers."],
  abs: ["(x)", "A number without its minus sign."],
  sq: ["(x)", "A number times itself."],
  sqrt: ["(x)", "The square root."],
  pow: ["(base, exponent)", "A number to a power."],
  sin: ["(radians)", "The sine of an angle, from -1 to 1."],
  cos: ["(radians)", "The cosine of an angle, from -1 to 1."],
  tan: ["(radians)", "The tangent of an angle."],
  round: ["(x)", "The nearest whole number."],
  bitRead: ["(x, n)", "One bit of a number, 0 or 1. Bit 0 is the rightmost."],
  bitWrite: ["(x, n, b)", "Sets one bit of a variable to 0 or 1."],
  bitSet: ["(x, n)", "Sets one bit of a variable to 1."],
  bitClear: ["(x, n)", "Sets one bit of a variable to 0."],
  bit: ["(n)", "The number with only bit n set."],
  lowByte: ["(x)", "The lowest eight bits of a number."],
  highByte: ["(x)", "The next eight bits of a number."],
  isDigit: ["(c)", "Whether a character is 0 to 9."],
  isAlpha: ["(c)", "Whether a character is a letter."],
  isSpace: ["(c)", "Whether a character is a space, a tab or the end of a line."],
  strcmp: ["(a, b)", "Compares two texts: 0 when they're the same."],
  strlen: ["(text)", "How many characters a text has."],
  memset: ["(to, value, count)", "Fills so many bytes with one value."],
  memcpy: ["(to, from, count)", "Copies so many bytes."],
  sprintf: ["(buffer, format, …)", "Writes a text with numbers in it: sprintf(line, \"%d s\", seconds). It doesn't do float on these chips."],
  atoi: ["(text)", "The whole number a text starts with."],
  atof: ["(text)", "The number a text starts with."],
  dtostrf: ["(value, width, decimals, buffer)", "Writes a float as text, which sprintf() can't."],
  floor: ["(x)", "Rounded down."],
  ceil: ["(x)", "Rounded up."],
  fabs: ["(x)", "A float without its minus sign."],
  exp: ["(x)", "e to the power of x."],
  log: ["(x)", "The natural logarithm."],
};

const CONSTANTS: Partial<Record<typeof ARDUINO_CONSTANTS[number], string>> = {
  HIGH: "On: the pin at the supply's voltage.",
  LOW: "Off: the pin at ground.",
  INPUT: "The pin reads a voltage. With nothing on it, it reads anything.",
  OUTPUT: "The pin switches something on and off.",
  INPUT_PULLUP: "The pin reads HIGH by itself, and LOW when a button joins it to ground.",
  LED_BUILTIN: "The pin the board's own LED is on.",
  RISING: "For attachInterrupt(): when the pin goes from LOW to HIGH.",
  FALLING: "For attachInterrupt(): when the pin goes from HIGH to LOW.",
  CHANGE: "For attachInterrupt(): whenever the pin changes.",
  MSBFIRST: "The highest bit goes first.",
  LSBFIRST: "The lowest bit goes first.",
  PI: "3.14159…",
  HEX: "Prints a number in base 16: Serial.println(x, HEX).",
  BIN: "Prints a number in base 2: Serial.println(x, BIN).",
};

// What only an ESP32 has, and what it does otherwise.
const ESP32_WORDS: Record<typeof ESP32_FUNCTIONS[number], [takes: string, about: string]> = {
  analogReadMilliVolts: ["(pin)", "Measures the voltage at a pin, in thousandths of a volt."],
  analogReadResolution: ["(bits)", "How finely analogRead() measures: 12 bits is 0 to 4095, 10 bits 0 to 1023 as on an Uno."],
  analogSetAttenuation: ["(range)", "How far up analogRead() measures: ADC_11db for all of 3.3 V, ADC_0db for the lowest volt alone, more finely."],
  ledcAttach: ["(pin, hertz, bits)", "Has a pin switch that many times a second, to dim it: ledcAttach(5, 5000, 8), then ledcWrite()."],
  ledcWrite: ["(pin, duty)", "How much of the time a pin given to ledcAttach() is on: with 8 bits, 0 is never and 255 always."],
  ledcWriteTone: ["(pin, hertz)", "Plays a note on a pin given to ledcAttach()."],
  ledcDetach: ["(pin)", "Takes a pin back from ledcAttach()."],
  dacWrite: ["(pin, value)", "Puts out a real voltage on pin 25 or 26: 0 is 0 V, 255 is 3.3 V. Only the first ESP32 can."],
  touchRead: ["(pin)", "Feels whether a finger touches a wire on the pin: the number gets smaller, on an S3 larger."],
  rgbLedWrite: ["(pin, red, green, blue)", "Colors the light on the board: rgbLedWrite(RGB_BUILTIN, 0, 0, 40), each from 0 to 255."],
  xTaskCreate: ["(function, name, memory, given, priority, handle)", "Starts a job beside loop(), a function that never ends: xTaskCreate(blink, \"blink\", 2048, NULL, 1, NULL)."],
  xTaskCreatePinnedToCore: ["(function, name, memory, given, priority, handle, core)", "As xTaskCreate(), on the core you say, 0 or 1. loop() is on 1."],
  vTaskDelay: ["(ticks)", "Waits, letting the other tasks go on: vTaskDelay(pdMS_TO_TICKS(100))."],
  vTaskDelete: ["(handle)", "Ends a task: with NULL, the one that calls it."],
  xQueueCreate: ["(length, size)", "Makes a queue that hands things from one task to another."],
  xQueueSend: ["(queue, &thing, ticks)", "Puts something in a queue, waiting so long for room."],
  xQueueReceive: ["(queue, &thing, ticks)", "Takes the next thing from a queue, waiting so long for one."],
  xSemaphoreCreateMutex: ["()", "Makes a lock for what two tasks both use."],
  xSemaphoreTake: ["(lock, ticks)", "Takes the lock, waiting for whoever has it."],
  xSemaphoreGive: ["(lock)", "Gives the lock back."],
  xPortGetCoreID: ["()", "Which of the chip's two cores this runs on, 0 or 1."],
  timerBegin: ["(hertz)", "Makes a timer that counts so many times a second: timerBegin(1000000)."],
  timerAttachInterrupt: ["(timer, &function)", "Says what a timer calls, a short function marked IRAM_ATTR."],
  timerAlarm: ["(timer, count, again, times)", "When it calls it: timerAlarm(timer, 500000, true, 0) is every half a second at 1 MHz."],
  esp_sleep_enable_timer_wakeup: ["(us)", "How long the next sleep lasts, in millionths of a second."],
  esp_sleep_enable_ext0_wakeup: ["(GPIO_NUM_x, level)", "Has a pin wake it from sleep, when it's at that level: 0 for a button to ground."],
  esp_sleep_get_wakeup_cause: ["()", "What woke it: ESP_SLEEP_WAKEUP_TIMER, ESP_SLEEP_WAKEUP_EXT0…"],
  esp_deep_sleep_start: ["()", "Goes to sleep, taking next to no current. It wakes in setup(), all forgotten but what's marked RTC_DATA_ATTR."],
  esp_light_sleep_start: ["()", "Sleeps a little less deeply, and goes on from here when it wakes."],
  esp_random: ["()", "A number by chance from the chip itself, 32 bits of it."],
  configTime: ["(offset, daylight, server)", "Sets the clock over WiFi. In the simulator it's your computer's time."],
  getLocalTime: ["(&time)", "Fills a struct tm with the time, once configTime() has set it."],
};
const ESP32_MORE: Record<typeof ESP32_CONSTANTS[number], string> = {
  INPUT_PULLDOWN: "The pin reads LOW by itself, and HIGH when a button joins it to 3.3 V.",
  RGB_BUILTIN: "The light of three colors on the board, for rgbLedWrite().",
  IRAM_ATTR: "For a function an interrupt calls: void IRAM_ATTR onPress() keeps it in quick memory.",
  RTC_DATA_ATTR: "Keeps a variable through a deep sleep: RTC_DATA_ATTR int wakings = 0;",
  portMAX_DELAY: "For as long as it takes, where a number of ticks to wait goes.",
  pdMS_TO_TICKS: "Milliseconds as the ticks tasks are timed by: pdMS_TO_TICKS(100).",
  ESP: "The chip itself: ESP.restart(), ESP.getFreeHeap(), ESP.getChipModel().",
};
const ON_ESP32: Record<string, Word> = {
  analogRead: {takes: "(pin)", about: "Measures the voltage at an analog pin: 0 for none, 4095 for all of 3.3 V."},
  analogWrite: {takes: "(pin, value)", about: "Dims a pin by switching it fast (PWM): 0 is off, 255 fully on."},
  map: {takes: FUNCTIONS.map[0], about: "Turns a number from one range into the same place in another: map(x, 0, 4095, 0, 255)."},
  sprintf: {takes: FUNCTIONS.sprintf[0], about: "Writes a text with numbers in it: sprintf(line, \"%d s\", seconds)."},
  Serial: {about: "Talks to the serial monitor below: Serial.begin(115200) in setup(), then Serial.println(…)."},
};

const OBJECTS: Record<string, string> = {
  Serial: "Talks to the serial monitor below: Serial.begin(9600) in setup(), then Serial.println(…).",
  setup: "Runs once, when the board starts.",
  loop: "Runs again and again after setup(), for as long as there's power.",
  F: "Keeps a text out of the chip's little RAM: Serial.println(F(\"Hello\")).",
  PROGMEM: "Keeps a table in the chip's program memory, out of its RAM.",
};

const has = (all: object, name: string) => Object.prototype.hasOwnProperty.call(all, name);

/** What a word of Arduino's does on a kind of board; nothing for one it hasn't got. */
export function arduinoWord(name: string, kind: BoardKind): Word | undefined {
  if (kind === "esp32") {
    if (has(ON_ESP32, name)) return ON_ESP32[name];
    if (has(ESP32_WORDS, name)) {
      const [takes, about] = ESP32_WORDS[name as keyof typeof ESP32_WORDS];
      return {takes, about};
    }
    if (has(ESP32_MORE, name)) return {about: ESP32_MORE[name as keyof typeof ESP32_MORE]};
  }
  if (has(FUNCTIONS, name)) {
    const [takes, about] = FUNCTIONS[name as keyof Functions];
    return {takes, about};
  }
  const about = CONSTANTS[name as keyof typeof CONSTANTS] ?? (has(OBJECTS, name) ? OBJECTS[name] : undefined);
  return about ? {about} : undefined;
}

// What to put in when one is picked, with the places to fill in: ${} is one, as CodeMirror's snippets have them.
export const SNIPPETS: {label: string; detail: string; text: string}[] = [
  {label: "if", detail: "if it's so", text: "if (${condition}) {\n  ${}\n}"},
  {label: "else", detail: "otherwise", text: "else {\n  ${}\n}"},
  {label: "for", detail: "so many times", text: "for (int ${i} = 0; ${i} < ${10}; ${i}++) {\n  ${}\n}"},
  {label: "while", detail: "for as long as", text: "while (${condition}) {\n  ${}\n}"},
  {label: "switch", detail: "one of several", text: "switch (${value}) {\n  case ${1}:\n    ${}\n    break;\n  default:\n    break;\n}"},
  {label: "every", detail: "every so often, without delay()", text: "static unsigned long ${last} = 0;\nif (millis() - ${last} >= ${1000}) {\n  ${last} = millis();\n  ${}\n}"},
  {label: "function", detail: "a function of your own", text: "void ${name}() {\n  ${}\n}"},
];
