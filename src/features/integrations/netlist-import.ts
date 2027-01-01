import {
  formatsForFile, importRequirements, matchParts, NETLIST_FORMATS, NetlistImportError, NetlistImportResult, NetlistRead,
  PartChoice, PartImport, readNetlist,
} from "../../integrations";
import {CustomParts} from "../custom-parts";
import {Ic} from "../ic";
import {getSaveJson} from "../project/save-project";
import {ToolState} from "../../state/ToolState";
import {setActiveTool} from "../active-tool";
import {setSchematicTool} from "../schematic/schematic-tools";
import {RequirementsState} from "../../state/RequirementsState";
import {ViewState} from "../../state/ViewState";
import {askConfirm, tell} from "../ask-dialog";
import {reportUsage} from "../analytics";
import {replaceRequirements} from "../required-nets";
import {toggleRatsnest} from "../ratsnest-view";
import {SchematicState} from "../../state/SchematicState";
import {drawSchematicOf} from "../schematic/schematic-document";
import {schematicShown} from "../schematic/workspace";

// The editor's side of importing a schematic from another program (src/integrations): its netlist
// read in whichever format it is, each part matched to one here, and, once the import dialog
// (src/ui/integrations/NetlistImportDialog.tsx) has shown the matches to change, the whole of it put
// in as the board's required connections: the parts to place, and the nets the board is held to.
// Nothing is put on the board; the Nets panel's To place list places the parts. The editor's core
// never imports this folder: an import ends in requirements, which the core has for any board.

// A netlist being imported: the file, its format, and each of its parts matched.
export interface NetlistImport extends NetlistRead {
  fileName: string;
  parts: PartImport[];
  remembered: Map<string, string>;
  from: "picker" | "drop";
}

// The programs whose netlists can be imported, as people know them: "KiCad", "KiCad or EasyEDA".
export function netlistSources(): string {
  const names = NETLIST_FORMATS.map(format => format.name);
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} or ${names[names.length - 1]}` : names[0];
}

// The netlist files' extensions: ".net".
export function netlistExtensions(): string[] {
  return [...new Set(NETLIST_FORMATS.flatMap(format => format.extensions))];
}

// Whether a file, by its name, is a netlist (a dropped file opens in the import if it is).
export const isNetlistFile = (fileName: string) => formatsForFile(fileName).length > 0;

// Only store the catalog key, scoped to the program and the full library:footprint name.
// A missing or no longer compatible entry can never be picked from the current choices.
const storageKey = (format: string, footprint: string) => `netlist_part:${format}:${footprint}`;

function rememberedParts(format: string, parts: PartImport[]): Map<string, string> {
  const remembered = new Map<string, string>();
  try {
    for (const footprint of new Set(parts.map(part => part.footprint))) {
      if (!footprint) continue;
      const key = localStorage.getItem(storageKey(format, footprint));
      if (key) remembered.set(footprint, key);
    }
  } catch {
    // Imports work without browser storage.
  }
  return remembered;
}

// Reads a netlist; undefined, once the user has been told why, when it isn't one.
export function readNetlistImport(text: string, fileName: string, from: NetlistImport["from"]): NetlistImport | undefined {
  try {
    const read = readNetlist(text, fileName);
    const parts = matchParts(read, getSaveJson(), {customParts: CustomParts.parts, customIcs: Ic.customIcEntries()});
    return {...read, fileName, parts, remembered: rememberedParts(read.format.id, parts), from};
  } catch (error) {
    if (!(error instanceof NetlistImportError)) console.error(error);
    void tell(`Couldn't import "${fileName}"`, error instanceof NetlistImportError ? error.message : "It couldn't be read as a netlist.");
    return undefined;
  }
}

// What importing with these picks would give, for the dialog to sum up.
export function previewNetlistImport(imported: NetlistImport, picks: Record<string, PartChoice>): NetlistImportResult {
  return importRequirements(imported, imported.parts, picks, getSaveJson());
}

// Puts the netlist in as the board's required connections, one undoable step, and shows the
// ratsnest, which draws what's still to wire. With a schematic (or the schematic showing), it's
// drawn as the schematic, whose connections the requirements then are. Asks first when that
// replaces required connections the board has, or the schematic. Returns whether it did.
export async function applyNetlistImport(
  imported: NetlistImport, picks: Record<string, PartChoice>, remembered: Map<string, string>,
): Promise<boolean> {
  const current = RequirementsState.current;
  const schematic = SchematicState.current;
  const drawn = !!schematic || schematicShown();
  if (schematic && Object.values(schematic).some(items => items.length)) {
    const replace = await askConfirm(
      "Replace the schematic?",
      "This replaces the schematic with the imported parts and connections. The board keeps its layout. Undo restores the previous schematic.",
      "Replace",
    );
    if (!replace) return false;
  } else if (current && (current.nets.length || current.unused.length || current.components.some(part => part.part))) {
    const replace = await askConfirm(
      "Replace the required connections?",
      "The board already has a list of required connections. The netlist's take its place; the board itself stays as it is, and Undo brings the old list back.",
      "Replace",
    );
    if (!replace) return false;
  }
  // Worked out now, against the board as it is when the import goes in.
  const {requirements} = previewNetlistImport(imported, picks);
  if (drawn) {
    if (!drawSchematicOf(requirements)) return false;
    setSchematicTool({kind: "select"});
  } else replaceRequirements(requirements);
  // A placement or net edit in progress still points at the previous circuit's IDs.
  const tool = ToolState.active;
  if (tool.kind === "required-net" || ("planned" in tool && tool.planned)) setActiveTool({kind: "select"});
  saveRememberedParts(imported, picks, remembered);
  if (!ViewState.showRatsnest) toggleRatsnest();
  reportUsage({name: "import_netlist", import_from: imported.from, netlist_format: imported.format.id});
  return true;
}

// If the user ticked Remember and then changed their pick, don't save the discarded choice.
function saveRememberedParts(imported: NetlistImport, picks: Record<string, PartChoice>, remembered: ReadonlyMap<string, string>) {
  try {
    for (const {ref, footprint} of imported.parts) {
      if (!footprint) continue;
      const key = remembered.get(footprint);
      if (key && key === picks[ref]?.key && imported.remembered.get(footprint) !== key) {
        localStorage.setItem(storageKey(imported.format.id, footprint), key);
      }
    }
    for (const footprint of imported.remembered.keys()) {
      if (!remembered.has(footprint)) localStorage.removeItem(storageKey(imported.format.id, footprint));
    }
  } catch (error) {
    console.error("Couldn't save netlist part choices", error);
  }
}
