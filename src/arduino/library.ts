import {type Files, unzip} from "./pack";

// A library as Arduino's have them: what of its folder a sketch needs. tools/arduino/make-packs.mjs
// packs the ones that come with the editor with this, and one from Arduino's registry is read by it as
// it is.

export interface Library {
  name: string;
  version: string;
  about?: string;
  // Its headers and sources, by their path from where its headers are.
  files: Files;
}

const SOURCE = /\.(?:h|hh|hpp|hxx|inc|inl|ipp|tpp|c|cc|cpp|cxx|S)$/i;
const ASIDE = /(?:^|\/)(?:examples?|extras?|tests?|unit_?tests?|docs?|\.[^/]*)(?:\/|$)/i;
export const isHeader = (path: string) => /\.(?:h|hh|hpp|hxx)$/i.test(path);
const LICENCE = /^(?:licen[cs]e|copying|copyright)[^/]*$/i;

/** What a library's folder is about, from its library.properties. */
export function propertiesOf(text: string): Record<string, string> {
  return Object.fromEntries(text.split(/\r?\n/).flatMap(line => {
    const at = line.indexOf("=");
    return at > 0 ? [[line.slice(0, at).trim(), line.slice(at + 1).trim()]] : [];
  }));
}

/** What of a library's folder is needed. One with a src folder has it all in there; an older one has its
 *  sources at its top and in its utility folder, and headers wherever it likes. `leave`: patterns of
 *  paths it's better without. */
export function libraryFiles(folder: Files, leave: readonly string[] = []): Files {
  const inside = [...folder.keys()].some(path => path.startsWith("src/"));
  const files: Files = new Map();
  for (const path of [...folder.keys()].sort()) {
    const bytes = folder.get(path) as Uint8Array;
    if (LICENCE.test(path)) files.set("LICENSE.txt", bytes);
    if (!SOURCE.test(path) || leave.some(pattern => new RegExp(pattern).test(path))) continue;
    if (inside ? !path.startsWith("src/") : !/^[^/]+$|^utility\//.test(path) && !isHeader(path)) continue;
    const to = inside ? path.slice(4) : path;
    if (!ASIDE.test(to)) files.set(to, bytes);
  }
  return files;
}

/** The library in a zip archive, all of whose files are in one folder. */
export async function readLibraryArchive(bytes: Uint8Array, leave?: readonly string[]): Promise<Library> {
  const files = await unzip(bytes, path => SOURCE.test(path) || /^[^/]+\/(?:library\.properties|[^/]*)$/.test(path));
  const folder: Files = new Map([...files].map(([path, data]) => [path.slice(path.indexOf("/") + 1), data]));
  const properties = propertiesOf(new TextDecoder().decode(folder.get("library.properties") ?? new Uint8Array()));
  return {name: properties.name ?? "", version: properties.version ?? "", about: properties.sentence, files: libraryFiles(folder, leave)};
}

/** The headers a sketch can include by their names alone. */
export const headersOf = (files: Files): string[] => [...files.keys()].filter(path => !path.includes("/") && isHeader(path));

/** The same of a library's archive: half of Arduino's registry doesn't say which it has. */
export const headersIn = async (archive: Uint8Array): Promise<string[]> => headersOf((await readLibraryArchive(archive)).files);
