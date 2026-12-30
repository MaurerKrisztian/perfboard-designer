import {readFileSync, readdirSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {test} from "node:test";
import {load} from "./simulation-bench.mjs";
import {build, host} from "./sketch-bench.mjs";

const {canCompile, Compiler, PACKS, readRegistry, REGISTERED} = await load("arduino/index");
const {LIBRARIES} = await load("arduino/packs");
const {MICROCONTROLLERS, microcontroller} = await load("parts/microcontrollers");
const {zipped} = await load("project-file/zip");
const {examplesFor, fittedSketch} = await load("sketches/examples");

const check = (result, name) => {
  assert.ok(result.ok && result.firmware, `${name}: ${JSON.stringify(result.problems)}`);
  return result.firmware.image;
};

test("a sketch keeps its own files separate from the generated C++ unit", async () => {
  const files = [
    {name: "extra.ino", code: "void shine() { digitalWrite(LED_BUILTIN, HIGH); }"},
    {name: "sketch.cpp", code: "int output() { return 1; }"},
    {name: "pins.h", code: "int output();"},
  ];
  check(await build('#include "pins.h"\nvoid setup() { if (output()) shine(); }\nvoid loop() {}', {files}), "multi-file sketch");
});

test("compiler errors point to the right tab and a failed link does not contaminate the next sketch", async () => {
  const code = "void setup() { blink(); }\nvoid loop() {}";
  const bad = await build(code, {files: [{name: "extra.ino", code: "void blink() {\n  digitalWrit(1, HIGH);\n}"}]});
  assert.equal(bad.ok, false);
  assert.ok(bad.problems.some(({file, line, kind}) => file === "extra.ino" && line === 2 && kind === "error"));
  const missing = await build("void setup() {}");
  assert.equal(missing.ok, false);
  assert.ok(missing.problems.some(({text}) => text.includes("loop()")));
  check(await build("void setup() {}\nvoid loop() {}"), "corrected sketch");
});

test("library objects respect board macros, pinned dependencies and persistent cache hits", async () => {
  // Nano and Pro Mini use the same chip, pin variant and clock, but expose different board macros.
  const archives = new Map();
  const add = (name, version, files) => archives.set(`${name}@${version}`, zipped(new Map(
    Object.entries({"library.properties": `name=${name}\nversion=${version}`, ...files}).map(([file, text]) => [`${name}/${file}`, text])
  )));
  add("Probe", "1.0", {
    "Probe.h": "int probe();",
    "Probe.cpp": '#include "Probe.h"\n#include <Value.h>\n#ifdef ARDUINO_AVR_NANO\nint probe() { return VALUE; }\n#else\nint probe() { return 42; }\n#endif',
  });
  for (const n of [1, 2]) add("Value", `${n}.0`, {"Value.h": `#define VALUE ${n}`});
  const kept = new Map();
  let writes = 0;
  const store = {...host, library: async id => archives.get(id), keep: (name, bytes) => { kept.set(name, bytes); writes++; }, recall: async name => kept.get(name)};
  const compile = async (compiler, board, version) => {
    const sketch = {code: "#include <Probe.h>\nvolatile int result;\nvoid setup() { result = probe(); }\nvoid loop() {}"};
    const made = await compiler.build({sketch, board, mhz: 16, libraries: ["Probe@1.0", `Value@${version}.0`]});
    const image = check(made, board);
    assert.deepEqual(made.libraries.map(library => library.name), ["Probe", "Value"]);
    return image;
  };
  const shared = new Compiler(store);
  const nano = await compile(shared, "nano", 1);
  assert.equal(await compile(new Compiler(store), "nano", 1), nano);
  assert.equal(writes, 1);
  assert.notEqual(await compile(shared, "pro-mini", 1), nano);
  assert.notEqual(await compile(new Compiler(store), "nano", 2), nano);
  assert.equal(writes, 3);
});

test("each supported board and clock has a linkable core, and unsupported boards stay unavailable", async () => {
  assert.equal(canCompile("pico"), false);
  for (const board of MICROCONTROLLERS.filter(board => canCompile(board.id))) {
    for (const mhz of board.clocks) {
      const result = await build("void setup() {} void loop() {}", {board: board.id, mhz});
      check(result, `${board.id} at ${mhz} MHz`);
      assert.equal(result.firmware.hertz, mhz * 1e6);
    }
  }
});

test("the built-in examples compile on the Uno and an ESP32, and fit the smallest ATtiny where offered", async () => {
  for (const id of ["uno", "attiny2313", "esp32"]) {
    const board = microcontroller(id);
    for (const example of examplesFor(board)) {
      const code = fittedSketch(example, [], board);
      check(await build(code, {board: id, mhz: board.clocks[0]}), `${id} ${example.id}`);
    }
  }
});

test("the catalog pins each external ZIP and only the four AVR libraries ship locally", async () => {
  const {readLibraryArchive} = await load("arduino/library");
  const pins = JSON.parse(readFileSync(new URL("../tools/arduino/libraries.json", import.meta.url)));
  const local = LIBRARIES.filter(item => item.file);
  assert.deepEqual(local.map(item => item.name).sort(), ["EEPROM", "SPI", "SoftwareSerial", "Wire"]);
  assert.deepEqual(readdirSync(new URL("../assets/arduino/libraries/", import.meta.url)).sort(), local.map(item => item.file.split("/").pop()).sort());
  assert.equal(pins.length, LIBRARIES.length - local.length);
  const {unpack} = await load("arduino/pack");
  const registry = await readRegistry(await host.pack(PACKS.registry));
  assert.equal(registry.length, REGISTERED);
  for (const library of LIBRARIES) {
    let files;
    if (library.url) {
      const pin = pins.find(item => item.name === library.name);
      for (const key of ["url", "sha256", "leave", "version"]) assert.deepEqual(library[key], pin[key]);
      assert.equal(new URL(library.url).origin, "https://downloads.arduino.cc");
      const bytes = await host.pinned(library);
      assert.equal(bytes.length, library.bytes);
      files = (await readLibraryArchive(bytes, library.leave)).files;
    } else files = await unpack(await host.pack(library));
    for (const header of library.headers) assert.ok(files.has(header), `${library.name} lacks ${header}`);
  }
});

test("compiler and library download sizes and content names match the shipped bytes", async () => {
  for (const pack of [...Object.values(PACKS), ...LIBRARIES.filter(item => item.file)]) {
    const bytes = await host.pack(pack);
    assert.equal(bytes.length, pack.bytes, pack.file);
    const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 8);
    assert.ok(pack.file.endsWith(`-${hash}.gz`), pack.file);
  }
});

test("assembly errors and unsupported files cannot silently produce a runnable sketch", async () => {
  const bad = await build('void setup() { asm volatile("unknown_instruction"); } void loop() {}');
  assert.equal(bad.ok, false);
  assert.ok(bad.problems.some(({kind}) => kind === "error"));
  const extra = await build("void setup() {} void loop() {}", {files: [{name: "extra.S", code: "nop"}]});
  assert.equal(extra.ok, false);
  assert.ok(extra.problems.some(({kind, file}) => kind === "error" && file === "extra.S"));
});

test("a broken download releases the progress indicator and can be retried", async t => {
  const {PackStore} = await load("sketch-worker/store");
  const progress = [];
  const store = new PackStore("https://example.test/", (...args) => progress.push(args));
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response(new ReadableStream({
    start(controller) { controller.error(new Error("offline")); },
  })));
  const pack = {file: "tool.gz", bytes: 3};
  await assert.rejects(store.pack(pack), /offline/);
  assert.deepEqual(progress.at(-1), ["tool.gz", 3, 3]);
  fetch.mock.mockImplementation(async () => new Response(new Uint8Array([1, 2, 3])));
  assert.deepEqual(await store.pack(pack), new Uint8Array([1, 2, 3]));
});

test("a pinned library verifies cached and downloaded bytes before use and recovers after failure", async t => {
  const {PackStore} = await load("sketch-worker/store");
  const good = new Uint8Array([1, 2, 3]), corrupt = new Uint8Array([1, 3, 2]);
  const pin = {url: "https://downloads.arduino.cc/libraries/test.zip", bytes: 3, sha256: createHash("sha256").update(good).digest("hex")};
  let saved = corrupt, writes = 0;
  const store = new PackStore("", () => {});
  store.opening = Promise.resolve({
    match: async () => new Response(saved),
    put: async (url, response) => {
      assert.equal(url, pin.url);
      saved = new Uint8Array(await response.arrayBuffer());
      writes++;
    },
  });
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response(corrupt));
  await assert.rejects(store.pinned(pin), /checksum/);
  assert.equal(writes, 0);
  fetch.mock.mockImplementation(async () => new Response(good));
  assert.deepEqual(await store.pinned(pin), good);
  assert.equal(writes, 1);
  fetch.mock.mockImplementation(async () => { throw new Error("offline"); });
  assert.deepEqual(await store.pinned(pin), good);
  assert.equal(fetch.mock.callCount(), 2);
});
