import {getAdvancedComponentDefinition} from "./advanced-component-definitions";
import {getComponentDefinition} from "./component-definitions";
import {Datasheet, datasheetEntries as exactEntries} from "./datasheet-links";
import {datasheetByNumber} from "./datasheet-numbers";
import {referenceEntries} from "./datasheet-references";
import {IC_DEFINITIONS} from "./ic-definitions";

export type {Datasheet} from "./datasheet-links";
export {commonNumbers} from "./datasheet-numbers";

// What the rest of the app asks for: a part's datasheet, where its link goes and what to call it. The
// exact catalog entries take priority over examples, and a known part number overrides either.
export const datasheetEntries = () => [...referenceEntries(), ...exactEntries()];
const CATALOG = new Map(datasheetEntries());
export const getDatasheet = (id: string): Datasheet | undefined => CATALOG.get(id);

export interface PartDatasheet extends Datasheet {
  // The number it was found by: "2N3904".
  number?: string;
  // The user's own link, on a part of their own. A shared board brings whatever its maker linked to.
  own?: true;
}

export const MAX_DATASHEET_LINK_LENGTH = 500;

// A link as a part keeps it, or undefined for anything that isn't a plain web address: files and share
// links are written by anyone, so nothing that runs ("javascript:") or signs in.
export function keptDatasheetLink(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.trim()) return undefined;
  try {
    const {protocol, username, password, hostname, href} = new URL(value.trim());
    const plain = (protocol === "https:" || protocol === "http:") && !username && !password && hostname.includes(".");
    return plain && href.length <= MAX_DATASHEET_LINK_LENGTH ? href : undefined;
  } catch {
    return undefined;
  }
}

// The same for a link typed by hand, which may leave out its "https://".
export function typedDatasheetLink(text: string): string | undefined {
  return keptDatasheetLink(text) ?? (text.includes("://") ? undefined : keptDatasheetLink(`https://${text.trim()}`));
}

const CHIP_IDS = new Map(IC_DEFINITIONS.map(def => [def.name, def.id]));

function ownDatasheet(link: string | undefined): PartDatasheet | undefined {
  const url = keptDatasheetLink(link);
  return url === undefined ? undefined : {url, from: new URL(url).host.replace(/^www\./, ""), own: true};
}

function numberedDatasheet(text: string | undefined): PartDatasheet | undefined {
  const found = text ? datasheetByNumber(text) : undefined;
  return found && {...found.sheet, number: found.number};
}

// Whether a part's value may be its part number: a resistor's or a capacitor's is only ever a quantity
// ("4n25" is 4.25 nF there, and an optocoupler elsewhere).
function takesPartNumber(definitionId: string): boolean {
  const def = getComponentDefinition(definitionId) ?? getAdvancedComponentDefinition(definitionId);
  return !def?.unit || ("freeFormValue" in def && !!def.freeFormValue);
}

// A part as it's placed, planned or drawn, as far as its datasheet goes.
export type DatasheetPart =
  | {kind: "ic"; name: string; datasheet?: string}
  | {kind: "standard-component" | "advanced-component"; definitionId: string; value?: string; custom?: {name: string; datasheet?: string}};

// A part's datasheet: the link the user gave a part of their own, else its part number's (a value, or the
// name of a part of their own), else the catalog's. A placed chip keeps only its type's name.
export function datasheetFor(part: DatasheetPart): PartDatasheet | undefined {
  if (part.kind === "ic") {
    const id = CHIP_IDS.get(part.name);
    return ownDatasheet(part.datasheet) ?? (id === undefined ? undefined : getDatasheet(id)) ?? numberedDatasheet(part.name);
  }
  if (part.custom) return ownDatasheet(part.custom.datasheet) ?? numberedDatasheet(part.custom.name) ?? numberedDatasheet(part.value);
  return (takesPartNumber(part.definitionId) ? numberedDatasheet(part.value) : undefined) ?? getDatasheet(part.definitionId);
}

// Where its link goes: the PDF, open at the page with its pins. Browsers that can't do that open its first.
export const datasheetAddress = ({url, page}: Datasheet): string => page ? `${url}#page=${page}` : url;

// Show the difference even on touch screens where hover text is unavailable.
export function datasheetLabel(sheet: PartDatasheet): string {
  return sheet.drawing ? "Footprint" : sheet.example ? "Example" : "Datasheet";
}

export function datasheetTitle({from, about, pinout, number, own, example, drawing}: PartDatasheet): string {
  if (drawing) return `Example only: ${example} by ${from} (PDF). Check the dimensions against your part.`;
  if (example) return `Example only: ${example} by ${from} (PDF). Check your part's pinout and ratings.`;
  if (own) return `Datasheet at ${from}`;
  const what = about ? ` of its ${about}` : number ? ` of the ${number}` : "";
  return `${pinout ? "Pinout" : "Datasheet"}${what} by ${from} (PDF)`;
}
