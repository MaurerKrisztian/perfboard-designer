import {isNetlistFile, netlistExtensions, netlistSources, NetlistImport, readNetlistImport} from "../../features/integrations/netlist-import";
import {pickFile} from "../lib/pick-file";
import {openDialog} from "../dialogs/dialog-store";

// The ways into importing a schematic's netlist (src/features/integrations/), for the rest of the UI:
// the File menu, Required connections, the empty board's card and a dropped file call these, and
// nothing else of the import. They work for every format there is.

export type {NetlistImport};
export {isNetlistFile};

// The programs to import from, for labels: "KiCad".
export const importSources = netlistSources;

// The extensions, for help text: ".net".
export const importExtensions = () => netlistExtensions().join(", ");

// Asks for a netlist file and opens it in the import.
export async function importNetlistFromFile() {
  const file = await pickFile([...netlistExtensions(), ".txt", "text/plain"].join(","));
  if (file) await importNetlistFile(file, "picker");
}

// Opens a netlist file in the import; a file that isn't one is said so.
export async function importNetlistFile(file: File, from: NetlistImport["from"]) {
  let text: string;
  try {
    text = await file.text();
  } catch (error) {
    console.error(error);
    text = "";
  }
  const imported = readNetlistImport(text, file.name, from);
  if (imported) openDialog({kind: "netlist-import", imported});
}
