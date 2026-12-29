import {execFile} from "node:child_process";
import {createHash} from "node:crypto";
import {cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync} from "node:fs";
import {dirname, join, resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {promisify} from "node:util";
import {gunzipSync, gzipSync} from "node:zlib";
import {download} from "./download.mjs";
import {createServer} from "vite";

// Makes what a page compiles a sketch with (assets/arduino/) from what build-compilers.sh built and what
// sources.json and libraries.json say to download, and writes src/arduino/packs.json, the list of it.
// See README.md beside this.
//
//   node tools/arduino/make-packs.mjs <the folder build-compilers.sh worked in> [avr] [libraries] [index] [source]

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const OUT = join(ROOT, "assets/arduino");
const LIST = join(ROOT, "src/arduino/packs.json");
const [folder, ...only] = process.argv.slice(2);
if (!folder) throw new Error("Say which folder build-compilers.sh worked in.");
const WORK = resolve(folder);
const wants = name => !only.length || only.includes(name);
const run = promisify(execFile);
const json = path => JSON.parse(readFileSync(path, "utf8"));
const sources = json(join(HERE, "sources.json"));
const list = existsSync(LIST) ? json(LIST) : {packs: {}, libraries: []};
// The compiler's own way of reading a library, so that one packed here is what it'd be from the registry.
const vite = await createServer({configFile: false, root: ROOT, logLevel: "error", server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true}});
const {headersOf, libraryFiles, propertiesOf, readLibraryArchive} = await vite.ssrLoadModule("/src/arduino/library.ts");


// --- Files ---

// Every file of a folder, by its path in there.
function filesOf(folder, keep = () => true, at = "") {
  return readdirSync(join(folder, at), {withFileTypes: true}).flatMap(entry => {
    const path = at ? `${at}/${entry.name}` : entry.name;
    return entry.isDirectory() ? filesOf(folder, keep, path) : keep(path) ? [[path, readFileSync(join(folder, path))]] : [];
  }).sort(([a], [b]) => a < b ? -1 : 1);
}

/** Many files as one, the way src/arduino/pack.ts reads them. */
function pack(files) {
  const head = Buffer.from(JSON.stringify(files.map(([path, bytes]) => [path, bytes.length])));
  const length = Buffer.alloc(4);
  length.writeUInt32LE(head.length);
  return gzipSync(Buffer.concat([length, head, ...files.map(([, bytes]) => bytes)]), {level: 9, memLevel: 9});
}

// Its name says what's in it, so a browser may keep it for good.
function write(name, bytes, folder = "") {
  const file = `${folder}${name}-${createHash("sha256").update(bytes).digest("hex").slice(0, 8)}.gz`;
  for (const old of existsSync(join(OUT, folder)) ? readdirSync(join(OUT, folder)) : []) {
    if (old.startsWith(`${name}-`) && /^[0-9a-f]{8}\.gz$/.test(old.slice(name.length + 1))) rmSync(join(OUT, folder, old));
  }
  mkdirSync(dirname(join(OUT, file)), {recursive: true});
  writeFileSync(join(OUT, file), bytes);
  console.log(`${file}  ${(bytes.length / 1e3).toFixed(0)} KB`);
  return {file, bytes: bytes.length};
}

const tools = (folder, names) => names.flatMap(name => [
  [`${name}.mjs`, Buffer.from(anywhere(readFileSync(join(folder, `${name}.mjs`), "utf8")))], [`${name}.wasm`, readFileSync(join(folder, `${name}.wasm`))],
]);

// The script Emscripten puts beside a program looks for its files with Node's modules where it finds them.
// It's handed all it needs, so it does without: then the one copy runs in a page, in Node and in a Worker.
function anywhere(script) {
  const parts = [
    [/^\s*import \{ createRequire \} from 'module';\nconst require = createRequire\(import\.meta\.url\);\n/, ""],
    [/var ENVIRONMENT_IS_NODE=typeof process[^;]*;/, "var ENVIRONMENT_IS_NODE=false;"],
  ];
  for (const [from, to] of parts) {
    if (!from.test(script)) throw new Error(`Emscripten writes its scripts another way now: there's no ${from} in it.`);
    script = script.replace(from, to);
  }
  return script;
}

// Several at a time, as many as there are processors for them.
async function each(items, work, most = 4) {
  const left = [...items];
  await Promise.all(Array.from({length: most}, async () => {
    for (let item = left.shift(); item !== undefined; item = left.shift()) await work(item);
  }));
}

// --- The AVR boards ---

const AVR = join(WORK, "native-avr");
const avr = (tool, args) => run(join(AVR, "bin", `avr-${tool}`), args, {maxBuffer: 1 << 26});
// Which chips there are headers and libraries for, and the family each is of (its instructions, its libraries).
const AVR_CHIPS = {atmega328p: "avr5", atmega2560: "avr6", atmega32u4: "avr5", attiny85: "avr25", attiny84: "avr25", attiny2313: "avr25/tiny-stack"};
const AVR_HEADERS = /^(?!avr\/io|compat\/)|^avr\/(io|iom328p|iom2560|iomxx0_1|iom32u4|iotn85|iotnx5|iotn84|iotnx4|iotn2313)\.h$|^compat\//;
// The core, once for each chip, pin table and clock: a name for it, as src/arduino/boards.ts has them.
const AVR_CORES = [
  ["atmega328p", "standard", [16, 8]], ["atmega328p", "eightanaloginputs", [16, 8]], ["atmega328p", "atmega328p", [16, 8, 20, 12, 1]],
  ["atmega2560", "mega", [16]], ["atmega32u4", "leonardo", [16, 8]], ["atmega32u4", "micro", [16]],
  ["attiny85", "attiny85", [8, 16, 1]], ["attiny84", "attiny84", [8, 16, 1]], ["attiny2313", "attiny2313", [8, 16, 1]],
];

async function avrCore() {
  const archive = await download(WORK, sources.find(({name}) => name === "Arduino AVR Boards"));
  const folder = join(WORK, "avr-core");
  rmSync(folder, {recursive: true, force: true});
  mkdirSync(folder, {recursive: true});
  await run("tar", ["xf", archive, "-C", folder, "--strip-components=1"]);
  await run("patch", ["-p1", "-d", folder, "-i", join(HERE, "avr/core.patch")]);
  cpSync(join(HERE, "avr/core"), join(folder, "cores/arduino"), {recursive: true});
  cpSync(join(HERE, "avr/variants"), join(folder, "variants"), {recursive: true});
  // What a USB plug of its own would need of the computer at its other end.
  for (const file of ["USBCore.cpp", "CDC.cpp", "PluggableUSB.cpp"]) rmSync(join(folder, "cores/arduino", file));
  return folder;
}

const AVR_FLAGS = ["-DARDUINO=10819", "-DARDUINO_ARCH_AVR", "-Os", "-w", "-ffunction-sections", "-fdata-sections"];
const CPP_FLAGS = ["-std=gnu++11", "-fpermissive", "-fno-exceptions", "-fno-threadsafe-statics"];

async function makeAvr() {
  const core = await avrCore();
  const objects = join(WORK, "avr-objects");
  rmSync(objects, {recursive: true, force: true});
  const built = [];
  await each(AVR_CORES.flatMap(([chip, variant, clocks]) => clocks.map(mhz => ({chip, variant, mhz}))), async ({chip, variant, mhz}) => {
    const name = `${variant}-${mhz}`;
    const to = join(objects, name);
    mkdirSync(to, {recursive: true});
    const tiny = chip.startsWith("attiny");
    const flags = [`-mmcu=${chip}`, `-DF_CPU=${mhz}000000L`, ...AVR_FLAGS, `-I${core}/cores/arduino`, `-I${core}/variants/${variant}`];
    const compile = async (from, file) => {
      const how = file.endsWith(".cpp") ? CPP_FLAGS : file.endsWith(".S") ? ["-x", "assembler-with-cpp"] : ["-std=gnu11"];
      await avr("gcc", [...flags, ...how, "-c", join(from, file), "-o", join(to, `${file}.o`)]);
      return join(to, `${file}.o`);
    };
    const left = [];
    for (const file of readdirSync(join(core, "cores/arduino")).sort()) {
      if (!/\.(c|cpp|S)$/.test(file) || file === (tiny ? "Tone.cpp" : "TinyTone.cpp")) continue;
      left.push(await compile(join(core, "cores/arduino"), file));
    }
    await avr("ar", ["rcsD", join(to, "core.a"), ...left]);
    built.push([`cores/${name}.a`, readFileSync(join(to, "core.a"))]);
    // Wire's one file in C, so that nobody needs the C compiler for it.
    if (tiny) return;
    await compile(join(core, "libraries/Wire/src/utility"), "twi.c");
    built.push([`cores/${name}-twi.o`, readFileSync(join(to, "twi.c.o"))]);
  });
  const files = filesOf(join(core, "cores/arduino"), path => /\.h$|^new$/.test(path))
    .map(([path, bytes]) => [`core/${path}`, bytes]);
  for (const [, variant] of AVR_CORES) files.push([`variants/${variant}/pins_arduino.h`, readFileSync(join(core, "variants", variant, "pins_arduino.h"))]);
  files.push(...filesOf(join(AVR, "avr/include"), path => AVR_HEADERS.test(path)).map(([path, bytes]) => [`include/${path}`, bytes]));
  for (const folder of ["include", "include-fixed"]) {
    files.push(...filesOf(join(AVR, "lib/gcc/avr/7.3.0", folder), path => /^[a-z0-9_-]+\.h$/.test(path)).map(([path, bytes]) => [`gcc/${path}`, bytes]));
  }
  const libraries = new Map();
  for (const [chip, family] of Object.entries(AVR_CHIPS)) {
    for (const file of ["libc.a", "libm.a", `lib${chip}.a`, `crt${chip}.o`]) libraries.set(`lib/${family}/${file}`, join(AVR, "avr/lib", family, file));
    libraries.set(`lib/${family}/libgcc.a`, join(AVR, "lib/gcc/avr/7.3.0", family, "libgcc.a"));
  }
  // Where the linker puts what: it reads that from a file for the family.
  for (const family of ["avr5", "avr6", "avr25"]) files.push([`lib/ldscripts/${family}.xn`, readFileSync(join(AVR, "avr/lib/ldscripts", `${family}.xn`))]);
  const bare = join(WORK, "bare");
  for (const [path, from] of libraries) {
    mkdirSync(dirname(join(bare, path)), {recursive: true});
    await avr("objcopy", ["--strip-debug", "-D", from, join(bare, path)]);
    files.push([path, readFileSync(join(bare, path))]);
  }
  const unique = [...new Map([...files, ...built.sort(([a], [b]) => a < b ? -1 : 1)])];
  list.packs.avrTools = write("avr-tools", pack(tools(join(WORK, "out-avr"), ["cc1plus", "as", "ld"])));
  list.packs.avrC = write("avr-c", pack(tools(join(WORK, "out-avr"), ["cc1"])));
  list.packs.avrFiles = write("avr-files", pack(unique));
  return core;
}

// --- Libraries ---

const coreLibraries = ["EEPROM", "SPI", "SoftwareSerial", "Wire"];

// Publish the exact patched sources beside the binaries. Explicit inputs keep the
// download cache, project files and unrelated boards out of the source archive.
async function makeSource(core) {
  const variants = AVR_CORES.map(([, variant]) => `variants/${variant}/pins_arduino.h`);
  const files = [
    "LICENSE", "package.json", "package-lock.json", "src/arduino/pack.ts", "src/arduino/library.ts",
    "tools/arduino/README.md", "tools/arduino/sources.json", "tools/arduino/libraries.json",
    "tools/arduino/download.mjs", "tools/arduino/make-packs.mjs", "tools/arduino/avr",
    ...["avr", "rv32", "compilers"].map(name => `tools/arduino/build-${name}.sh`),
    "assets/arduino/README.txt", "assets/arduino/licenses",
  ];
  const {stdout} = await run("tar", [
    "--sort=name", "--mtime=@0", "--owner=0", "--group=0", "--numeric-owner", "--mode=u+rwX,go+rX,go-w",
    "-cf", "-", "-C", ROOT, ...files, "-C", core, "cores/arduino", ...variants,
    ...coreLibraries.map(name => `libraries/${name}/src`),
  ], {encoding: "buffer", maxBuffer: 8 << 20});
  writeFileSync(join(OUT, "avr-source.tar.gz"), gzipSync(stdout, {level: 9}));
}

const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function makeLibraries(core) {
  const made = [];
  const keep = (name, version, about, files) => {
    const bytes = pack([...files].map(([path, data]) => [path, Buffer.from(data)]).sort(([a], [b]) => a < b ? -1 : 1));
    made.push({name, version, about, headers: headersOf(files), ...write(`${slug(name)}-${version}`, bytes, "libraries/")});
  };
  for (const name of coreLibraries) {
    const files = new Map(filesOf(join(core, "libraries", name)));
    const {version, sentence} = propertiesOf(files.get("library.properties").toString());
    keep(name, version, sentence, libraryFiles(files));
  }
  // Keep the index and the exact ZIP identity. The browser gets the source from
  // Arduino only if a sketch includes one of these headers.
  for (const library of json(join(HERE, "libraries.json"))) {
    const {name, version, about, url, sha256, leave} = library;
    const bytes = readFileSync(await download(WORK, library));
    const {files} = await readLibraryArchive(bytes, leave);
    made.push({name, version, about, headers: headersOf(files), url, sha256, bytes: bytes.length, leave});
  }
  list.libraries = made.sort((a, b) => a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1);
}

// --- Every library there is ---

const REGISTRY = "https://downloads.arduino.cc/libraries/";
const numbers = version => version.split(/[.\-+]/).map(part => /^\d+$/.test(part) ? Number(part) : -1);
function newer(a, b) {
  const [x, y] = [numbers(a), numbers(b)];
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  return false;
}

/** The newest of each in Arduino's registry, a line each: src/arduino/registry.ts reads it. */
async function makeIndex() {
  const path = join(WORK, "downloads/library_index.json.gz");
  mkdirSync(dirname(path), {recursive: true});
  if (!existsSync(path) || Date.now() - statSync(path).mtimeMs > 864e5) await run("curl", ["-sSf", "--max-time", "300", "-o", path, `${REGISTRY}library_index.json.gz`]);
  const best = new Map();
  for (const item of JSON.parse(gunzipSync(readFileSync(path)).toString()).libraries) {
    const known = best.get(item.name);
    if (!known || newer(item.version, known.version)) best.set(item.name, item);
  }
  const lines = [...best.values()].sort((a, b) => a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1).map(item => {
    const words = (item.sentence ?? "").replace(/\s+/g, " ").trim();
    const about = words.length > 110 ? `${words.slice(0, 107).replace(/\s\S*$/, "")}…` : words;
    // Most are at the same place: their own, their name and their version.
    const usual = item.url.slice(REGISTRY.length).replace(`-${item.version}.zip`, "-*");
    const fields = [item.name, item.version, usual, Math.ceil(item.size / 1000), about, (item.providesIncludes ?? []).join(","), (item.dependencies ?? []).map(({name}) => name).join(","), (item.architectures ?? []).join(",").replace(/^\*$/, "")];
    return fields.map(field => String(field).replace(/[\t\n\r]/g, " ")).join("\t").replace(/\t+$/, "");
  });
  list.packs.registry = write("library-index", gzipSync(Buffer.from(lines.join("\n")), {level: 9, memLevel: 9}));
  list.registered = lines.length;
}

if (wants("avr") || wants("libraries") || wants("source")) {
  const core = wants("avr") ? await makeAvr() : await avrCore();
  if (wants("libraries")) await makeLibraries(core);
  await makeSource(core);
}
if (wants("index")) await makeIndex();
writeFileSync(LIST, `${JSON.stringify(list, null, 1)}\n`);
await vite.close();
