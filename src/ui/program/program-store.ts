import {microcontrollers, pageServers, selectedMicrocontroller} from "../../features/programs";
import {keepBoardInView} from "../../features/zoom";
import {setSheet} from "../layout/layout-store";
import {readStored, writeStored} from "../lib/local-storage";
import {createStore} from "../lib/store";

// The program editor's panel: whether it's open, whose program it shows and how it's laid out. Small, as
// the header's button and the bars over the board need it from the start; the editor itself is loaded when
// it's first opened (ProgramDock.tsx).

/** What shows under the code, or on a phone in its place. */
export type ProgramTab = "serial" | "plotter" | "web" | "problems" | "libraries";

interface ProgramView {
  open: boolean;
  // Whose program: its part's identity.
  part?: string;
  tab: ProgramTab;
  // On a phone, where there's room for one at a time: the tab in place of the code.
  tabShown: boolean;
  // How wide the panel is, and how tall what's under the code, in px; 0 folded away.
  width: number;
  lower: number;
}

const WIDTH = "program_panel_width";
const LOWER = "program_panel_lower";
export const NARROWEST = 340;
export const DEFAULT_WIDTH = 560;
export const DEFAULT_LOWER = 190;
const WEB_LOWER = 340;

const stored = (key: string, fallback: number) => readStored(key, fallback, raw => Number.isFinite(Number(raw)) ? Math.max(0, Number(raw)) : fallback);

export const programStore = createStore<ProgramView>({
  open: false, tab: "serial", tabShown: false, width: Math.max(NARROWEST, stored(WIDTH, DEFAULT_WIDTH)), lower: stored(LOWER, DEFAULT_LOWER),
});

/** Shows a microcontroller's program: the one asked for, else the one selected, the one shown last or the
 *  project's first. */
export function openProgram(part?: string) {
  const parts = microcontrollers();
  const has = (id: string | undefined) => id !== undefined && parts.some(item => item.part === id) ? id : undefined;
  const shown = has(part) ?? has(selectedMicrocontroller()) ?? has(programStore.get().part) ?? parts[0]?.part;
  if (shown === undefined) return;
  setSheet(undefined);
  if (programStore.get().open) programStore.set({part: shown});
  else keepBoardInView(() => programStore.set({open: true, part: shown, tabShown: false}));
}

export function closeProgram() {
  if (programStore.get().open) keepBoardInView(() => programStore.set({open: false}));
}

/** Closes it when it shows that part's program (any, when none's named), else shows that. */
export function toggleProgram(part?: string) {
  const {open, part: shown} = programStore.get();
  if (open && (part === undefined || part === shown)) closeProgram();
  else openProgram(part);
}

/** Shows one of the tabs under the code, unfolding them. */
export function showProgramTab(tab: ProgramTab) {
  // A web page takes more room than a few lines of text.
  programStore.set(({lower}) => ({tab, tabShown: true, lower: tab === "web" ? Math.max(lower, WEB_LOWER) : lower || DEFAULT_LOWER}));
}

/** Shows the web page a microcontroller's program serves, or the first one that serves any. */
export function openWebPage(part = pageServers()[0]?.part) {
  if (part === undefined) return;
  openProgram(part);
  showProgramTab("web");
}

export function setPanelWidth(width: number) {
  keepBoardInView(() => programStore.set({width: Math.round(Math.max(NARROWEST, width))}));
}

export function setLowerHeight(lower: number) {
  programStore.set({lower: Math.max(0, Math.round(lower))});
}

/** Keeps how it's laid out for the next visit, once it's been dragged. */
export function keepPanelSizes() {
  const {width, lower} = programStore.get();
  writeStored(WIDTH, width);
  writeStored(LOWER, lower);
}
