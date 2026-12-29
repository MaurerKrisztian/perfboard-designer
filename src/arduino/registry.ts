import {gunzip} from "./pack";

// Every library in Arduino's registry, for a sketch that needs one the editor doesn't come with: a line
// each in a file of its own beside the packs (tools/arduino/make-packs.mjs), read when it's asked for.
// The libraries themselves are on Arduino's servers.

const REGISTRY = "https://downloads.arduino.cc/libraries/";

/** A library of the registry, its newest version. */
export interface RegistryLibrary {
  name: string;
  version: string;
  // Where its archive is, and how big that is, in KB.
  url: string;
  size: number;
  about: string;
  // The headers it says it has: half of them say none.
  headers: string[];
  // The libraries it says it needs.
  needs: string[];
  // The kinds of board it says it's for, none for any: "avr", "esp32".
  boards: string[];
}

export async function readRegistry(bytes: Uint8Array): Promise<RegistryLibrary[]> {
  const list = (text = "") => text ? text.split(",") : [];
  return new TextDecoder().decode(await gunzip(bytes)).split("\n").map(line => {
    const [name, version, place, size, about = "", headers, needs, boards] = line.split("\t");
    return {name, version, url: REGISTRY + place.replace("-*", `-${version}.zip`), size: Number(size), about, headers: list(headers), needs: list(needs), boards: list(boards)};
  });
}

const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const tight = (text: string) => plain(text).replace(/ /g, "");

// How well a library answers what's looked for: 0 for not at all.
function rank({name, about, headers}: RegistryLibrary, wanted: string, words: readonly string[]): number {
  const title = plain(name);
  const whole = tight(name);
  if (whole === tight(wanted)) return 100;
  const said = `${title} ${headers.map(plain).join(" ")} ${plain(about)}`;
  if (!words.every(word => said.includes(word))) return 0;
  const start = whole.startsWith(tight(wanted)) ? 60 : words.every(word => title.split(" ").some(part => part.startsWith(word))) ? 40 : words.every(word => title.includes(word)) ? 20 : 5;
  // The makers most sketches are written for, and shorter names, first.
  return start + (/^(adafruit|sparkfun|pololu|dfrobot|arduino)/.test(title) ? 4 : 0) - Math.min(3, whole.length / 20);
}

/** The libraries that answer a few words, the best first. */
export function searchRegistry(libraries: readonly RegistryLibrary[], text: string, most = 40): RegistryLibrary[] {
  const words = plain(text).split(" ").filter(Boolean);
  if (!words.length) return [];
  return libraries.map(library => ({library, score: rank(library, text, words)})).filter(({score}) => score > 0)
    .sort((a, b) => b.score - a.score || a.library.name.length - b.library.name.length).slice(0, most).map(({library}) => library);
}

/** The libraries a header is most likely in: those that say so, then those named after it. */
export function librariesWith(libraries: readonly RegistryLibrary[], header: string, most = 5): RegistryLibrary[] {
  const wanted = header.toLowerCase();
  const stem = tight(header.replace(/^.*\//, "").replace(/\.\w+$/, ""));
  // Many have their maker's name before their own, or "library" after it, and say so only in one of the two.
  const bare = (title: string) => title.replace(/^(adafruit|sparkfun|arduino)|library$/g, "");
  const score = ({name, headers}: RegistryLibrary) => {
    const says = headers.some(item => item.toLowerCase() === wanted) ? 10 : 0;
    const title = tight(name);
    return says + (title === stem ? 8 : title.replace(/library$/, "") === stem ? 7 : bare(title) === bare(stem) ? 5 : 0);
  };
  return libraries.map(library => ({library, score: score(library)})).filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score || a.library.name.length - b.library.name.length).slice(0, most).map(({library}) => library);
}
