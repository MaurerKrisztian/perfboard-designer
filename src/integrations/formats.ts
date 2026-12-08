import {NetlistImportError} from "./netlist";
import type {NetlistFormat, NetlistRead} from "./netlist-format";
import {KICAD} from "./kicad";

// The netlist formats the import reads, one per program. The only module here that knows them: a
// new format is a line here and its own folder (netlist-format.ts says what it brings).
export const NETLIST_FORMATS: readonly NetlistFormat[] = [KICAD];

const extensionOf = (fileName: string) => fileName.match(/\.[^./\\]+$/)?.[0].toLowerCase();

// The formats a file could be, by its name: those whose extension it has.
export function formatsForFile(fileName: string): NetlistFormat[] {
  const extension = extensionOf(fileName);
  return extension ? NETLIST_FORMATS.filter(format => format.extensions.includes(extension)) : [];
}

// Reads a netlist in whichever format it is: the one it reads as, else the one its name says (or the
// only one), which says why it can't read it. Throws NetlistImportError, with a message for the user.
export function readNetlist(text: string, fileName = ""): NetlistRead {
  const format = NETLIST_FORMATS.find(candidate => candidate.sniff(text))
    ?? formatsForFile(fileName)[0]
    ?? (NETLIST_FORMATS.length === 1 ? NETLIST_FORMATS[0] : undefined);
  if (!format) {
    const names = NETLIST_FORMATS.map(candidate => candidate.name).join(", ");
    throw new NetlistImportError(`This file isn't a netlist that can be imported. Export the netlist from the schematic program (${names}) and import that file.`);
  }
  return {format, netlist: format.read(text)};
}
