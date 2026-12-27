import assert from "node:assert/strict";
import {readdirSync, readFileSync} from "node:fs";
import {test} from "node:test";
import {makeExamples} from "../tools/examples-page.mjs";
import {load, vite} from "./simulation-bench.mjs";

const {EXAMPLE_GROUPS, exampleProjects, examplesFrom} = await load("features/project/example-projects");
const {readProjectFile} = await load("project-file/read-project-file");

const folder = new URL("../examples/", import.meta.url);
const read = name => JSON.parse(readFileSync(new URL(name, folder), "utf8"));
const index = read("index.json");
const files = readdirSync(folder).filter(name => name.endsWith(".json") && name !== "index.json");

test("Every project in examples/ is listed once, and opens with nothing left out", () => {
  assert.deepEqual(exampleProjects.map(({file}) => file).sort(), files.sort());
  for (const {file, name, about} of exampleProjects) {
    assert.ok(name && about, `${file} needs a name, and a description or a line in index.json`);
    assert.equal(readProjectFile(read(file)).skipped ?? 0, 0, `${file} has entries that can't be read`);
  }
  assert.equal(new Set(exampleProjects.map(({name}) => name)).size, exampleProjects.length);
});

test("index.json lists only what's there, in groups the popup has", () => {
  for (const {file, group} of index) {
    assert.ok(files.includes(file), `${file} isn't in examples/`);
    assert.ok(EXAMPLE_GROUPS.includes(group), `${file}: no group "${group}"`);
  }
});

test("A file that isn't in index.json comes last, by its own name and description, and a broken one is left out", t => {
  t.mock.method(console, "error", () => {});
  const project = {...read("night-light.json"), description: "# Porch light\n\nComes on at **dusk**. Turn RV1 to set when."};
  const [first, second, ...rest] = examplesFrom({"a_porch-light.json": project, "broken.json": {hello: 1}, "z.json": project},
    [{file: "z.json", group: "Easy", name: "Zed", about: "Last by name."}, {file: "gone.json", group: "Easy"}]);
  assert.deepEqual([first.name, first.group, first.about], ["Zed", "Easy", "Last by name."]);
  assert.deepEqual([second.name, second.group], ["A porch light", "More"]);
  assert.match(second.about, /^Comes on at dusk\./);
  assert.deepEqual(rest, []);
});

test("The site's examples page has a card and a picture for each, linked as the editor reads it", async () => {
  const {cards, list, count, pictures} = await makeExamples(vite);
  const ids = files.map(name => name.slice(0, -5)).sort();
  assert.equal(count, ids.length);
  assert.equal(JSON.parse(list).itemListElement.length, ids.length);
  assert.deepEqual([...cards.matchAll(/<li class="example-card" id="([\w-]+)"/g)].map(([, id]) => id).sort(), ids);
  assert.deepEqual(Object.keys(pictures).sort(), ids);
  for (const id of ids) {
    // The id goes in a link and a file name as it is.
    assert.match(id, /^[\w-]+$/);
    assert.ok(cards.includes(`href="../app/#example=${id}"`) && cards.includes(`href="../app/#example=${id}&amp;run=1"`), id);
    assert.match(pictures[id], /^<svg /);
  }
});
