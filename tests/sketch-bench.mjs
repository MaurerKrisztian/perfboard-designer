import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {download} from "../tools/arduino/download.mjs";
import {load, on} from "./simulation-bench.mjs";

// What the tests that compile sketches share: the compiler the page has, on Node, with the same files
// (assets/arduino/). The first sketch takes a second or so; the ones after it far less.

const {Compiler} = await load("arduino/index");

const work = fileURLToPath(new URL("../node_modules/.cache/arduino/", import.meta.url));
export const host = {
  pinned: async archive => readFileSync(await download(work, archive)),
  pack: async ({file}) => readFileSync(new URL(`../assets/arduino/${file}`, import.meta.url)),
  module: code => import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`),
};
export const compiler = new Compiler(host);

/** Compiles a sketch for a board, an Uno unless it says another. */
export const build = (code, {board = "uno", mhz = 16, files} = {}) => compiler.build({sketch: {code, ...(files ? {files} : {})}, board, mhz});
/** The same, and gives the program: a sketch with a mistake in it is a mistake in the test. */
export async function program(code, options) {
  const {firmware, problems} = await build(code, options);
  if (!firmware) throw new Error(problems.map(({line, text, said}) => `${line}: ${text} (${said})`).join("\n"));
  return firmware;
}

/** A Nano, U1, on 5 V running a sketch, with what else there is. */
export const nano = async (code, parts = {}, {"+5V": plus = "", GND: ground = "", ...nets} = {}, settings = {}) =>
  on(5, {U1: "arduino-nano", ...parts}, {"+5V": `J1.1 U1.5V ${plus}`, GND: `J1.2 U1.GND ${ground}`, ...nets}, {...settings, programs: {U1: await program(code, {board: "nano"})}});
