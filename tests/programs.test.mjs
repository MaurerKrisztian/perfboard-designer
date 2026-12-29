import assert from "node:assert/strict";
import test, {after} from "node:test";
import {createServer} from "vite";

// The programs a project keeps for its microcontrollers: what a file may hold of one, and that each stays
// with its part.

const vite = await createServer({configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true}});
after(() => vite.close());
const load = name => vite.ssrLoadModule(`/src/${name}.ts`);
const {fileNameProblem, keptProgram, MAX_PROGRAM_FILES, MAX_PROGRAM_LENGTH, programIn, withProgram} = await load("project-file/programs");
const {readProjectFile} = await load("project-file/read-project-file");
const {layoutProject} = await load("project-file/layouts");

const BLINK = "void setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n}\n";
const nano = (extra = {}) => ({
  ref: "U1", instanceId: "nano-1", name: "Arduino Nano", widthPin: 7, heightPin: 15, rotation: 0, pinDescription: {}, at: [2, 2], ...extra,
});
const project = (extra = {}) => ({
  version: 3, board: {type: "perfboard", cols: 30, rows: 24}, pads: [], wires: [], placedIcs: [nano()], placedStandardComponents: [], placedAdvancedComponents: [], customIcs: [], ...extra,
});
const read = raw => readProjectFile(JSON.parse(JSON.stringify(raw)));

test("legacy sketches upgrade to version 20 and keep their files and part identity", () => {
  const {project: opened, skipped} = read(project({programs: [{part: "nano-1", ref: "U1", code: BLINK, files: [{name: "notes.h", code: "#define A 440\n"}], clock: 8}]}));
  assert.equal(skipped, 0);
  assert.equal(opened.version, 20);
  assert.deepEqual(opened.programs, [{part: "nano-1", ref: "U1", code: BLINK, files: [{name: "notes.h", code: "#define A 440\n"}], clock: 8}]);
  // Written and read again, it's the same.
  assert.deepEqual(read(opened).project.programs, opened.programs);
  assert.equal(programIn(opened, "nano-1").code, BLINK);
});

test("a file written by hand may name the part by its ref", () => {
  for (const named of [{part: "U1"}, {part: "u1"}, {ref: "U1"}]) {
    const {project: opened, skipped} = read(project({programs: [{...named, code: BLINK}]}));
    assert.equal(skipped, 0);
    assert.deepEqual(opened.programs, [{part: "nano-1", ref: "U1", code: BLINK}]);
  }
  // An identity made as it's read (a file without any) still finds it.
  const {project: opened} = read(project({placedIcs: [nano({instanceId: undefined})], programs: [{part: "U1", code: BLINK}]}));
  assert.equal(opened.programs[0].part, opened.placedIcs[0].instanceId);
});

test("a program for no part, a second one for a part and one that isn't one are left out", () => {
  const {project: opened, skipped} = read(project({programs: [
    {part: "gone", code: BLINK}, {part: "nano-1", code: BLINK}, {part: "nano-1", code: "second"}, {part: "nano-1"}, "text", null,
  ]}));
  assert.equal(opened.programs.length, 1);
  assert.equal(opened.programs[0].code, BLINK);
  assert.equal(skipped, 5);
  assert.equal(read(project({programs: "none"})).project.programs, undefined);
});

test("one part has one program, whichever side of the project it's on", () => {
  const {project: opened} = read(project({
    placedIcs: [],
    breadboard: {
      board: {type: "breadboard", size: "half"}, pads: [], wires: [], placedStandardComponents: [], placedAdvancedComponents: [], placedIcs: [nano({at: [3, 3]})],
    },
    programs: [{part: "nano-1", code: BLINK}],
  }));
  assert.equal(opened.placedIcs.length, 0);
  assert.equal(programIn(opened, "nano-1").code, BLINK);
  assert.equal(layoutProject(opened, "breadboard").version, 20);
  assert.equal(programIn(layoutProject(opened, "breadboard"), "nano-1").code, BLINK);
});

test("a part only drawn in the schematic can have one", () => {
  const symbol = {id: "sym-1", ref: "U4", at: [10, 10], rotation: 0, part: {kind: "ic", name: "Arduino Nano", widthPin: 7, heightPin: 15, pinDescription: {}}};
  const {project: opened} = read(project({schematic: {symbols: [symbol], wires: [], labels: [], noConnects: [], texts: []}, programs: [{part: "U4", code: BLINK}]}));
  assert.deepEqual(opened.programs, [{part: "sym-1", ref: "U4", code: BLINK}]);
});

test("what a file says a program is, is made safe to keep", () => {
  assert.equal(keptProgram({code: "a\r\nb\rc\u0000\ufeff"}).code, "a\nb\nc");
  assert.equal(keptProgram({code: "  \n"}), undefined);
  assert.equal(keptProgram({code: 5}), undefined);
  assert.equal(keptProgram([BLINK]), undefined);
  assert.equal(keptProgram({code: "x".repeat(MAX_PROGRAM_LENGTH + 1)}), undefined);
  assert.equal(keptProgram({code: BLINK, clock: "fast"}).clock, undefined);
  assert.equal(keptProgram({code: BLINK, clock: -1}).clock, undefined);
  const names = ["../up.h", "a/b.h", "ok.h", "OK.H", "two.cpp", "ok.h", "script.js", "-x.h", "x y.h"];
  assert.deepEqual(keptProgram({code: BLINK, files: names.map(name => ({name, code: "//"}))}).files.map(file => file.name), ["ok.h", "two.cpp"]);
  const many = Array.from({length: MAX_PROGRAM_FILES + 5}, (_, i) => ({name: `f${i}.h`, code: "//"}));
  assert.equal(keptProgram({code: "", files: many}).files.length, MAX_PROGRAM_FILES);
});

test("a file's name is refused in words", () => {
  assert.equal(fileNameProblem("pitches.h"), undefined);
  assert.match(fileNameProblem(""), /Give the file a name/);
  assert.match(fileNameProblem("notes.txt"), /End its name/);
  assert.match(fileNameProblem("my notes.h"), /only letters/);
  assert.match(fileNameProblem("Pitches.h", ["pitches.h"]), /already/);
});

test("a program changed as a file goes to its part, or out of it", () => {
  const {project: opened} = read(project());
  const loaded = withProgram(opened, "nano-1", {code: BLINK});
  assert.deepEqual(loaded.programs, [{part: "nano-1", ref: "U1", code: BLINK}]);
  assert.equal(loaded.version, 20);
  const cleared = withProgram(loaded, "nano-1", undefined);
  assert.equal("programs" in cleared, false);
  assert.equal(cleared.version, 3);
  assert.equal(read(project({programs: []})).project.version, 3);
  assert.equal(read(project({programs: [{part: "missing", code: BLINK}]})).project.version, 3);
  assert.throws(() => read({...loaded, version: 21}), /newer version/);
  assert.equal("programs" in withProgram(opened, "gone", {code: BLINK}), false);
});

test("a stale part id cannot move a sketch onto a replacement with the same ref", () => {
  const {project: opened, skipped} = read(project({programs: [{part: "old-nano", ref: "U1", code: BLINK}]}));
  assert.equal(opened.programs, undefined);
  assert.equal(skipped, 1);
});

test("a sketch's main file cannot be shadowed in the editor or lost on download", async () => {
  assert.match(fileNameProblem("Sketch.ino"), /already/);
  const {sketchDownload} = await load("project-file/sketch-download");
  const {unzip} = await load("arduino/pack");
  const {data} = sketchDownload({code: BLINK, files: [{name: "Blink_U1.ino", code: "// extra"}]}, "Blink", "U1");
  const files = await unzip(data);
  assert.equal(files.size, 2);
  assert.equal(new TextDecoder().decode(files.get("Blink_U1_2/Blink_U1_2.ino")), BLINK);
  assert.equal(new TextDecoder().decode(files.get("Blink_U1_2/Blink_U1.ino")), "// extra");
});

test("editing a running program does not reflash it during a circuit change or a layout switch", async () => {
  const {LoadedPrograms, ProgramTexts} = await load("simulation-player/programs");
  const texts = new ProgramTexts();
  const builder = {
    known: ({sketch, mhz}) => ({firmware: {image: sketch.code, hertz: mhz * 1e6}}),
    build: () => assert.fail("unexpected build"),
  };
  const make = code => project({placedIcs: [nano({name: "ATmega328P"})], programs: [{part: "nano-1", code, clock: code === "first" ? 8 : 16}]});
  const first = new LoadedPrograms(texts, builder, assert.fail);
  const second = new LoadedPrograms(texts, builder, assert.fail);
  const original = first.of(make("first"), "board");
  assert.deepEqual(original, {"nano-1": {image: "first", hertz: 8e6}});
  const edited = make("second");
  assert.deepEqual(first.of(edited, "board"), original);
  assert.deepEqual(second.of(edited, "board"), original);
  texts.load(edited, "nano-1");
  assert.deepEqual(first.of(edited, "board"), {"nano-1": {image: "second", hertz: 16e6}});
  assert.deepEqual(second.of(edited, "board"), first.of(edited, "board"));
  assert.deepEqual(first.of(project(), "board"), {});
  assert.deepEqual(first.of(edited, "board"), {}, "a new sketch waits for Run");
});

test("stopping during a compile discards late results, and unsupported boards keep manual controls", async () => {
  const {LoadedPrograms, ProgramTexts} = await load("simulation-player/programs");
  const texts = new ProgramTexts();
  let resolve, builds = 0;
  const builder = {known: () => undefined, build: () => {
    builds++;
    return new Promise(done => { resolve = done; });
  }};
  let ready = 0;
  const running = new LoadedPrograms(texts, builder, () => ready++);
  const programs = [{part: "nano-1", code: BLINK}];
  assert.deepEqual(running.of(project({programs}), "board"), {"nano-1": "compiling"});
  running.clear();
  texts.clear();
  const unsupported = project({programs, placedIcs: [nano({name: "Arduino Nano 33 IoT"})]});
  assert.deepEqual(running.of(unsupported, "board"), {});
  resolve({firmware: {image: "old"}});
  await new Promise(done => setImmediate(done));
  assert.equal(ready, 0);
  assert.equal(builds, 1);
  assert.equal(running.in("nano-1"), undefined);
});

test("Run keeps the previous firmware and serial history until a new build succeeds", async () => {
  const {LoadedPrograms, ProgramTexts} = await load("simulation-player/programs");
  const original = {image: "first"};
  const next = {image: "next"};
  const replies = [new Error("offline"), {ok: false}, {firmware: next}];
  const builder = {
    known: ({sketch}) => sketch.code === "first" ? {firmware: original} : undefined,
    build: async () => {
      const result = replies.shift();
      if (result instanceof Error) throw result;
      return result;
    },
  };
  let ready;
  const running = new LoadedPrograms(new ProgramTexts(), builder, () => ready());
  const make = code => project({programs: [{part: "nano-1", code}]});
  const firmware = file => running.of(file, "board")["nano-1"];
  assert.equal(firmware(make("first")), original);
  for (const [code, state] of [["bad", "failed"], ["bad", "mistakes"], ["good", "runs"]]) {
    const file = make(code);
    const settled = new Promise(done => { ready = done; });
    running.reload(file, "nano-1");
    assert.equal(firmware(file), original);
    assert.deepEqual(running.takeRestarts(), []);
    await settled;
    assert.equal(firmware(file), state === "runs" ? next : original);
    assert.equal(running.in("nano-1").state, state);
    assert.deepEqual(running.takeRestarts(), state === "runs" ? ["nano-1"] : []);
    assert.deepEqual(running.takeRestarts(), []);
  }
  running.reload(make("good"), "nano-1");
  assert.equal(firmware(make("good")), next);
  assert.deepEqual(running.takeRestarts(), ["nano-1"]);
});

test("serial text survives split UTF-8 bytes and long lines, and both directions have bounded history", async () => {
  const {SerialLog, plottedIn} = await load("simulation-player/serial");
  const log = new SerialLog();
  const text = "a".repeat(1999) + "🔌" + "b".repeat(3100);
  const bytes = new TextEncoder().encode(text + "\r\n");
  log.append([{time: 1, bytes: bytes.slice(0, 2001)}]);
  assert.equal(log.ended, false);
  log.append([{time: 2, bytes: bytes.slice(2001)}]);
  assert.equal(log.ended, true);
  assert.equal(log.lines.map(line => line.text).join(""), text);
  assert.equal(log.lines[0].time, 1);
  assert.ok(log.lines.every(line => line.text.length <= 2000));
  for (let i = 0; i < 3001; i++) log.say(String(i), i);
  assert.equal(log.lines.length, 3000);
  assert.equal(log.lines[0].text, "1");
  assert.deepEqual(plottedIn("light: 12, heat = -2.5e1"), [{name: "light", value: 12}, {name: "heat", value: -25}]);
  assert.deepEqual(plottedIn("speed:1e400"), []);
  assert.deepEqual(plottedIn("starting up"), []);
});
