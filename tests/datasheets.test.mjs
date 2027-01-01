import assert from "node:assert/strict";
import {after, test} from "node:test";
import {createServer} from "vite";

// Datasheet links: which part gets whose, and what a link in a file may be. Whether each address still answers
// is `npm run check-datasheets`'s to say.
const vite = await createServer({
  configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true},
});
after(() => vite.close());
const load = path => vite.ssrLoadModule(path);
const {allNumbers, datasheetByNumber, numberedEntries, partsWithNumbers} = await load("/src/parts/datasheet-numbers.ts");
const {
  commonNumbers, datasheetAddress, datasheetEntries, datasheetFor, datasheetLabel, datasheetTitle, getDatasheet, keptDatasheetLink, typedDatasheetLink,
} = await load("/src/parts/datasheets.ts");
const {COMPONENT_DEFINITIONS} = await load("/src/parts/component-definitions.ts");
const {ADVANCED_COMPONENT_DEFINITIONS} = await load("/src/parts/advanced-component-definitions.ts");
const {IC_DEFINITIONS} = await load("/src/parts/ic-definitions.ts");
const {readProjectFile, readRequiredPart, readCustomPart} = await load("/src/project-file/read-project-file.ts");
const {projectIcEntries} = await load("/src/project-file/project-file.ts");
const {publicBoard} = await load("/src/project-file/build-post.ts");
const {placedPartPlan} = await load("/src/project-file/part-plans.ts");
const {groupDatasheet, partDatasheets} = await load("/src/project-file/part-datasheets.ts");
const {billOfMaterials, groupPartList} = await load("/src/project-file/part-list.ts");
const {postFlags} = await load("/mcp/src/build-posts/flags.ts");

const LINK = "https://example.com/part.pdf";
const catalogIds = new Set([...COMPONENT_DEFINITIONS, ...ADVANCED_COMPONENT_DEFINITIONS, ...IC_DEFINITIONS].map(def => def.id));
const kindOf = id => COMPONENT_DEFINITIONS.some(def => def.id === id) ? "standard-component" : "advanced-component";

test("every link is for a part there is, and could be kept as one", () => {
  for (const [id, sheet] of [...datasheetEntries(), ...numberedEntries()]) {
    assert.equal(keptDatasheetLink(sheet.url), sheet.url, id);
    if (sheet.drawing) {
      assert.equal(datasheetLabel(sheet), "Footprint");
      assert.ok(datasheetTitle(sheet).includes(sheet.from));
      assert.ok(sheet.example, id);
    }
    assert.ok(sheet.from, id);
    assert.ok(sheet.page === undefined || (Number.isInteger(sheet.page) && sheet.page > 1), id);
  }
  // Only a part whose footprint is approximate may go without: one that has a link has its electrical facts there.
  const approximate = ADVANCED_COMPONENT_DEFINITIONS.filter(def => def.approximateFootprint && !getDatasheet(def.id));
  assert.deepEqual(new Set(approximate.map(def => def.id)), new Set([
    "ctvib01-module", // The manufacturer publishes its specifications as HTML only.
    "tactile-2pin-6mm", "usb-c-power-breakout", "toroidal-inductor", "toroidal-inductor-upright", "air-core-inductor",
  ]));
  const ids = [...datasheetEntries().map(([id]) => id), ...approximate.map(def => def.id)];
  assert.deepEqual(new Set(ids), catalogIds);
  assert.equal(ids.length, catalogIds.size);
});

test("the 3386T links to the pin drawing and the formed switch identifies the example", () => {
  assert.match(datasheetAddress(getDatasheet("horizontal-trimmer")), /3386\.pdf#page=2$/);
  const latch = getDatasheet("latching-switch");
  assert.match(latch.url, /482793\.pdf$/);
  assert.match(latch.example, /482793.*form/);
});

test("generic parts show a labelled example until a known part number is supplied", () => {
  const part = {kind: "advanced-component", definitionId: "transistor"};
  const example = datasheetFor(part);
  assert.equal(datasheetLabel(example), "Example");
  assert.match(datasheetTitle(example), /Example only: 2N3904/);
  assert.equal(datasheetFor({...part, value: "unknown"}), example);
  const exact = datasheetFor({...part, value: "BC547B"});
  assert.equal(datasheetLabel(exact), "Datasheet");
  assert.equal(exact.number, "BC547");
  assert.notEqual(exact.url, example.url);
  assert.equal(datasheetLabel(datasheetFor({...part, value: "2N3904"})), "Datasheet");
  assert.equal(datasheetFor({...part, custom: {name: "My custom part"}}), undefined);
});

test("every Hi-Link module opens its family's footprint drawing", () => {
  const modules = ADVANCED_COMPONENT_DEFINITIONS.filter(def => def.hiLink);
  assert.ok(modules.length);
  for (const {id} of modules) {
    const sheet = datasheetFor({kind: "advanced-component", definitionId: id});
    assert.equal(sheet?.from, "Hi-Link", id);
    const family = id.slice(4, 6);
    assert.match(datasheetAddress(sheet), {
      "2m": /098-HLK-2MX\.pdf#page=15$/,
      pm: /rj1rtkksoadx5\.pdf#page=12$/,
      "5m": /HLK-5M05\.PDF#page=15$/,
    }[family], id);
  }
});

test("a built-in chip has its own datasheet, never one by a number in its name", () => {
  for (const {id, name} of IC_DEFINITIONS) assert.equal(datasheetFor({kind: "ic", name})?.url, getDatasheet(id)?.url, id);
});

test("every part number leads to a datasheet, and the ones offered for a part are for that part", () => {
  for (const number of allNumbers()) {
    assert.equal(datasheetByNumber(number)?.number, number);
    assert.equal(number, number.toUpperCase());
  }
  for (const definitionId of partsWithNumbers()) {
    assert.ok(catalogIds.has(definitionId), definitionId);
    for (const value of commonNumbers(definitionId)) {
      const sheet = datasheetFor({kind: kindOf(definitionId), definitionId, value});
      assert.ok(sheet?.number && value.startsWith(sheet.number), `${definitionId} ${value}`);
    }
  }
});

test("what a maker adds to a number is let by, and a number that's nearly another's isn't taken for it", () => {
  const found = text => datasheetByNumber(text)?.number;
  for (const [text, number] of [
    ["2n3904", "2N3904"], ["BC547CTA", "BC547"], ["LM358N dual op amp", "LM358"], ["(TIP120)", "TIP120"], ["1N4733A", "1N4733"],
    ["BZX79C5V1", "BZX79C5V1"], ["IRF540NPBF", "IRF540N"], ["IRF540PBF", "IRF540"], ["LM317T", "LM317"], ["LM317LZ", "LM317L"],
    ["1N4148W-7-F", "1N4148W"], ["LM35DZ", "LM35"], ["SN74HC138N", "SN74HC138"], ["TSOP38238", "TSOP38238"], ["ULN2003AN", "ULN2003"],
    ["MAX485CPA", "MAX485"], ["MAX485ESA", "MAX485"], ["MAX3232CPE", "MAX3232"], ["MFRC522", "MFRC522"], ["PN532", "PN532"],
  ]) assert.equal(found(text), number, text);
  // Another die, package or voltage, with a datasheet of its own.
  for (const text of ["LM317MDT", "LM350", "IRF540NS", "IRF5405", "1N4148WS", "LM358LV", "MAX232A", "MAX485E", "MAX485EESA", "MAX3232E", "ULN2003V12", "BC5470", "2N39", "constructor"]) {
    assert.equal(found(text), undefined, text);
  }
  for (const text of ["", "  ", "10k", "100nF", "5V", "B10K", "4.7kΩ", "Custom Chip", "LED"]) assert.equal(found(text), undefined, text);
});

test("long imported words still respect suffixes and digit boundaries", () => {
  const longWord = "X".repeat(32_000);
  assert.equal(datasheetByNumber(longWord + " 2N3904")?.number, "2N3904");
  assert.equal(datasheetByNumber("BC547" + longWord)?.number, "BC547");
  assert.equal(datasheetByNumber("BC5470" + longWord), undefined);
});

test("each Lite-On package opens on its own drawing in the shared PDF", () => {
  for (const [part, page] of [["LTV-817", 3], ["LTV-827", 4], ["LTV-847", 5]]) {
    assert.equal(datasheetByNumber(part).sheet.page, page);
  }
});

test("a value is a part number only where it isn't a quantity", () => {
  // 4.25 nF, and 4.25 ohms by its look: an optocoupler elsewhere.
  for (const definitionId of ["ceramic-capacitor", "resistor"]) {
    assert.equal(datasheetFor({kind: "standard-component", definitionId, value: "4N25"}), getDatasheet(definitionId), definitionId);
  }
  const transistor = value => datasheetFor({kind: "advanced-component", definitionId: "transistor", value});
  assert.equal(transistor(undefined).example, "2N3904");
  assert.equal(transistor("2N3904").number, "2N3904");
  // A number we know goes before the catalog's own, one we don't leaves it.
  const receiver = value => datasheetFor({kind: "advanced-component", definitionId: "ir-receiver", value});
  assert.notEqual(receiver("TSOP4838").url, receiver(undefined).url);
  assert.equal(receiver("VS1838B").url, getDatasheet("ir-receiver").url);
  assert.equal(datasheetFor({kind: "standard-component", definitionId: "constructor"}), undefined);
  assert.deepEqual(commonNumbers("constructor"), []);
});

test("the user's own link goes first, on a part of their own", () => {
  const module = {kind: "advanced-component", definitionId: "custom", custom: {name: "BC337"}};
  assert.equal(datasheetFor(module).number, "BC337");
  assert.equal(datasheetFor({...module, custom: {name: "BC337", datasheet: LINK}}).url, LINK);
  assert.equal(datasheetFor({kind: "ic", name: "LM358N"}).number, "LM358");
  assert.equal(datasheetFor({kind: "ic", name: "NE555", datasheet: LINK}).url, LINK);
  assert.equal(datasheetFor({kind: "ic", name: "Mystery", datasheet: "javascript:alert(1)"}), undefined);
});

test("a link opens at its pins and says whose it is", () => {
  assert.equal(datasheetAddress({url: LINK, from: "X", page: 3}), `${LINK}#page=3`);
  assert.equal(datasheetAddress({url: LINK, from: "X"}), LINK);
  assert.equal(datasheetTitle(datasheetFor({kind: "ic", name: "Mystery", datasheet: "https://www.example.com/a.pdf"})), "Datasheet at example.com");
  assert.equal(datasheetTitle(datasheetFor({kind: "advanced-component", definitionId: "transistor", value: "2N3904"})), "Datasheet of the 2N3904 by onsemi (PDF)");
});

test("only a plain web address is kept as a link", () => {
  for (const bad of [
    "", " ", 7, null, undefined, {}, "part.pdf", "javascript:alert(1)", "data:text/html,x", "file:///C:/part.pdf", "ftp://example.com/a.pdf",
    "https://user:secret@example.com/a.pdf", "https://localhost/a.pdf", `https://example.com/${"a".repeat(500)}`,
  ]) assert.equal(keptDatasheetLink(bad), undefined, String(bad));
  assert.equal(keptDatasheetLink("  HTTP://Example.com/a b.pdf "), "http://example.com/a%20b.pdf");
  assert.equal(typedDatasheetLink("example.com/part.pdf"), LINK);
  assert.equal(typedDatasheetLink(LINK), LINK);
  for (const bad of ["LM358 datasheet", "datasheet", "C:\\part.pdf", "javascript:alert(1)", "mailto:me@example.com", "file:///part.pdf"]) {
    assert.equal(typedDatasheetLink(bad), undefined, bad);
  }
});

const chip = datasheet => ({name: "My chip", widthPin: 4, heightPin: 4, pinDescription: {}, category: "ics.custom", ...(datasheet ? {datasheet} : {})});
const spec = datasheet => ({name: "My board", cols: 2, rows: 1, pins: [{at: [0, 0]}, {at: [1, 0]}], ...(datasheet ? {datasheet} : {})});
const placedChip = (datasheet, more) => ({...chip(datasheet), ref: "U1", instanceId: "chip", rotation: 90, at: [2, 2], ...more});
const placedBoard = datasheet => ({ref: "M1", instanceId: "board", definitionId: "custom", at: [10, 10], rotation: 0, rows: 1, cols: 1, custom: spec(datasheet)});
const file = entries => ({
  version: 13, board: {type: "perfboard", cols: 24, rows: 18}, pads: [], wires: [], placedIcs: [], placedStandardComponents: [],
  placedAdvancedComponents: [], customIcs: [], ...entries,
});

test("project and build exports exclude private catalog links even when chip names collide", () => {
  const privateLink = "https://example.com/private.pdf";
  const catalog = [{id: 1, ...chip(privateLink)}, {id: 2, ...chip(LINK)}];
  for (const datasheet of [undefined, LINK]) {
    const project = file({placedIcs: [placedChip(datasheet)], customIcs: catalog});
    const expected = [{id: 1, ...chip()}, {id: 2, ...chip(datasheet)}];
    assert.deepEqual(projectIcEntries(catalog, project), expected);
    assert.deepEqual(publicBoard(project).customIcs, expected);
  }
  assert.equal(catalog[0].datasheet, privateLink);
  assert.equal(catalog[1].datasheet, LINK);
});

test("only name and link pairs present on either layout or in a plan are exported", () => {
  const catalog = [chip(LINK), {...chip(LINK), name: "Another chip"}];
  const part = {kind: "ic", ...chip(LINK)};
  const links = entries => projectIcEntries(catalog, file(entries)).map(ic => ic.datasheet);
  assert.deepEqual(links({}), [undefined, undefined]);
  assert.deepEqual(links({breadboard: {placedIcs: [placedChip(LINK)]}}), [LINK, undefined]);
  assert.deepEqual(links({schematic: {symbols: [{part}]}}), [LINK, undefined]);
  assert.deepEqual(links({requirements: {components: [{}, {part}]}}), [LINK, undefined]);
});

test("a file keeps the links on parts of the user's own, and only links", () => {
  const read = datasheet => readProjectFile(file({
    placedIcs: [placedChip(datasheet)], placedAdvancedComponents: [placedBoard(datasheet)], customIcs: [{id: 1, ...chip(datasheet)}],
  })).project;
  const linksOf = ({placedIcs, placedAdvancedComponents, customIcs}) => [placedIcs[0].datasheet, placedAdvancedComponents[0].custom.datasheet, customIcs[0].datasheet];
  assert.deepEqual(linksOf(read(LINK)), [LINK, LINK, LINK]);
  assert.deepEqual(linksOf(read("javascript:alert(1)")), [undefined, undefined, undefined]);
  assert.equal(read(LINK).version, read(undefined).version);
  // A part in a catalog part's package too.
  assert.equal(readCustomPart({name: "BC999", shape: "transistor", pins: [], datasheet: LINK}).datasheet, LINK);
});

test("the link goes where the part goes: its plan, and its twin on the breadboard", () => {
  const {project} = readProjectFile(file({
    placedIcs: [placedChip(LINK)], placedAdvancedComponents: [placedBoard(LINK)],
    breadboard: {
      board: {type: "breadboard", size: "half"}, pads: [], wires: [], placedStandardComponents: [], placedAdvancedComponents: [],
      placedIcs: [placedChip("https://example.com/older.pdf", {rotation: 0, at: [2, 5]})],
    },
  }));
  assert.equal(project.breadboard.placedIcs[0].datasheet, LINK);
  const plan = placedPartPlan({kind: "ic", entry: project.placedIcs[0]});
  assert.equal(plan.datasheet, LINK);
  assert.equal(readRequiredPart(plan).datasheet, LINK);
  assert.equal(readRequiredPart({...plan, datasheet: "nonsense"}).datasheet, undefined);
  const board = placedPartPlan({kind: "advanced-component", entry: project.placedAdvancedComponents[0]});
  assert.equal(readRequiredPart(board).custom.datasheet, LINK);
});

test("a shopping list line has its parts' datasheet, and a chip's socket none", () => {
  const {project} = readProjectFile(file({
    placedIcs: [{ref: "U1", name: "NE555", widthPin: 4, heightPin: 4, rotation: 0, pinDescription: {}, at: [2, 2], category: "ics.timers", mounting: "socket"}],
    placedStandardComponents: [
      {ref: "D1", definitionId: "diode", from: [2, 10], to: [6, 10], value: "1N4148"}, {ref: "D2", definitionId: "diode", from: [2, 12], to: [6, 12]},
    ],
  }));
  const sheets = partDatasheets(project);
  assert.deepEqual([...sheets.keys()].sort(), ["D1", "D2", "U1"]);
  assert.equal(sheets.get("D1").example, undefined);
  assert.equal(sheets.get("D2").example, "1N4148");
  const lines = groupPartList(billOfMaterials(project)).map(group => [group.part, group.value, groupDatasheet(group, sheets)?.from]);
  assert.ok(lines.some(([part, , from]) => part === "NE555" && from === "Texas Instruments"), JSON.stringify(lines));
  assert.ok(lines.some(([part, , from]) => part.startsWith("DIP socket") && !from), JSON.stringify(lines));
  assert.deepEqual(lines.filter(([part]) => part === "Diode"), [["Diode", undefined, "Vishay"], ["Diode", "1N4148", "Vishay"]]);
});

test("a published board's own link is flagged for the moderator as one in its text is", () => {
  const text = {title: "A blinker", summary: "One LED.", story: "", tags: [], author: "Ada", built: false};
  const links = (datasheet, note) => postFlags(text, {
    captions: [], photos: 1, firstPost: false, board: JSON.stringify(file({placedIcs: [placedChip(datasheet)], pads: note ? [{at: [9, 9], note}] : []})),
  }).find(flag => flag.kind === "links")?.detail;
  assert.equal(links("https://www.example.com/part.pdf"), "example.com");
  // A maker's own site isn't, but one only called like it is.
  for (const maker of ["https://www.ti.com/lit/ds/symlink/lm358.pdf", "https://www.vishay.com/docs/81857/1n4148.pdf"]) assert.equal(links(maker), undefined);
  assert.equal(links("https://vishay.com.example.com/1n4148.pdf"), "vishay.com.example.com");
  assert.equal(links(undefined), undefined);
  // Notes go along with it: a site's name in one ends where its line does.
  assert.equal(links(undefined, "From https://github.com\nand https://example.com\nwith thanks."), "example.com");
});
