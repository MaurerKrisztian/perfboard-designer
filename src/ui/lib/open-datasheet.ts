import {Datasheet, datasheetAddress} from "../../parts/datasheets";

// Opens a datasheet at its pins, in a tab of its own, where the browser shows PDFs: most makers' sites
// refuse to be shown in a frame. Call it from a click, or the browser may stop the tab.
export function openDatasheet(sheet: Datasheet) {
  window.open(datasheetAddress(sheet), "_blank", "noopener,noreferrer");
}
