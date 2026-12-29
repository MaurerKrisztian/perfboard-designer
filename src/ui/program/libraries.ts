import {type BoardKind, librariesFor, type RegistryLibrary} from "../../arduino";
import {programOf} from "../../features/programs";
import {MAX_PROGRAM_LIBRARIES} from "../../project-file/programs";
import {sketchBuilder} from "../../sketch-worker";
import {putProgram} from "./program-text";

// The libraries a program is given from Arduino's registry, by name and version: those that come with the
// editor it can include without being given them. Arduino's servers have them, and the compiler downloads
// each from there the first time.

// A library's needs, and theirs: with more than this something goes round.
const MOST = 16;

export const nameOf = (id: string) => id.slice(0, id.lastIndexOf("@"));
export const versionOf = (id: string) => id.slice(id.lastIndexOf("@") + 1);
const sameName = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
export const isShipped = (name: string, kind: BoardKind) => librariesFor(kind).some(library => sameName(library.name, name));

const plain = (text: string) => text.toLowerCase().replace(/\.h(?:pp)?$/, "").replace(/[^a-z0-9]/g, "");

/** The header a sketch includes for a library: the one named after it, else one its name has in it, else its
 *  first. */
export function headerFor(name: string, headers: readonly string[]): string | undefined {
  const wanted = plain(name);
  return headers.find(header => plain(header) === wanted) ?? headers.find(header => wanted.includes(plain(header)) || plain(header).includes(wanted)) ?? headers[0];
}

/** Gives a part's program a library of the registry, with those it needs that aren't here already. Resolves
 *  with the header to include for it. */
export async function addLibrary(part: string, library: RegistryLibrary, kind: BoardKind): Promise<string | undefined> {
  const id = `${library.name}@${library.version}`;
  const headers = library.headers.length ? library.headers : await sketchBuilder.headersOf(id);
  const wanted = new Map([[library.name, id]]);
  const needs = [...library.needs];
  while (needs.length && wanted.size < MOST) {
    const name = needs.shift() as string;
    if (isShipped(name, kind) || wanted.has(name)) continue;
    const found = (await sketchBuilder.search(name)).find(item => sameName(item.name, name));
    if (!found) continue;
    wanted.set(found.name, `${found.name}@${found.version}`);
    needs.push(...found.needs);
  }
  const program = programOf(part) ?? {code: ""};
  const others = (program.libraries ?? []).filter(other => !wanted.has(nameOf(other)));
  putProgram(part, {...program, libraries: [...others, ...wanted.values()].slice(0, MAX_PROGRAM_LIBRARIES)});
  return headerFor(library.name, headers);
}

/** Takes one back. What it needed stays, as another may need it too; each can be taken back by itself. */
export function removeLibrary(part: string, id: string) {
  const {libraries, ...rest} = programOf(part) ?? {code: ""};
  const left = libraries?.filter(other => other !== id);
  putProgram(part, left?.length ? {...rest, libraries: left} : rest);
}
