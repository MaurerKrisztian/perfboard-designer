// Integrations: schematics drawn in other programs brought onto a board, as its required
// connections. Pure (no DOM, no editor state), like src/project-file, which it builds on, so the
// MCP server could use it too. Code outside imports only this file (ESLint keeps it so):
//
//   readNetlist(text, fileName)  the file, in whichever format it is (formats.ts), as a
//                                SchematicNetlist (netlist.ts)
//   matchParts(read, project, library) each of its parts matched to a part here (match-parts.ts)
//   partChoices(part)            what else a part could become
//   importRequirements(...)      the board's required connections, with the parts to place
//                                (netlist-requirements.ts)
//
// Each program is a format: a folder of its own (kicad/) behind NetlistFormat (netlist-format.ts),
// listed in formats.ts. The editor knows only this file: src/features/integrations/ uses it, and
// src/ui/integrations/ is the import's dialog and its ways in.

export {NetlistImportError} from "./netlist";
export type {SchematicNetlist, SchematicPart, SchematicNet} from "./netlist";
export type {NetlistFormat, NetlistRead} from "./netlist-format";
export {NETLIST_FORMATS, formatsForFile, readNetlist} from "./formats";
export {matchParts, partChoices, rememberedPicks, customSuggestion, matchingFootprintPicks} from "./match-parts";
export type {PartImport} from "./match-parts";
export type {PartChoice, ImportedPad} from "./part-choices";
export {importRequirements} from "./netlist-requirements";
export type {NetlistImportResult} from "./netlist-requirements";
