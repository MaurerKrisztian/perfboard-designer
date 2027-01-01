import {createStore} from "../lib/store";
import type {Ic} from "../../features/ic";
import type {CustomPartSpec} from "../../parts/custom-parts";
import type {PlacedAdvancedComponent} from "../../features/advanced-components/placed-advanced-component";
import type {NetlistImport} from "../integrations/import-netlist";

// Which of the editor's dialogs is open: one at a time (the editor's questions, AskDialog, can show
// over any of them). Dialogs.tsx shows it.

export type CustomIcType = "ic" | "module";

export type CustomPartChooser = {kind: "custom-part"; initialName?: string};

export type CustomPartEditor =
  // A new chip of `type`, or a custom one being edited. `fromChooser`: opened from custom-part,
  // so it offers a way back there.
  | {kind: "ic-editor"; type: CustomIcType; editing?: Ic; fromChooser?: CustomPartChooser}
  // A new custom module, or one being edited.
  | {kind: "custom-module"; editing?: CustomPartSpec; fromChooser?: CustomPartChooser}
  // A new custom part in a built-in part's package (a transistor's, say), or one being edited.
  | {kind: "custom-shape"; editing?: CustomPartSpec; fromChooser?: CustomPartChooser};

export type ShareSelection = {tab: "full" | "short" | "live"; target: "page" | "editor"};

export type OpenDialog =
  | {kind: "projects"; startNew: boolean}
  | {kind: "share"; selection?: ShareSelection}
  // The example projects, to open one (ExampleProjectsDialog.tsx).
  | {kind: "examples"}
  // The open project published as a build with its own page, or the published one named changed (../posts/). `built`:
  // every step of its build guide is ticked off, so it says so.
  | {kind: "publish"; postId?: string; built?: boolean}
  // The builds this account has published.
  | {kind: "original-build"; postId: string}
  | {kind: "compare-build"; postId: string}
  | {kind: "my-builds"}
  // The project's description; `fromShare`: opened from the Share dialog, so it goes back there.
  | {kind: "description"; fromShare?: ShareSelection}
  | {kind: "part-list"}
  | {kind: "export-pdf"}
  // The project as a short video (VideoDialog.tsx, opened by openVideoDialog()).
  | {kind: "video"}
  // The autorouter's settings (AutorouteDialog.tsx).
  | {kind: "autoroute"}
  // The auto-placer's settings (AutoplaceDialog.tsx).
  | {kind: "autoplace"}
  // Signing in with Google, or the signed-in account (AccountDialog.tsx).
  | {kind: "account"; source?: "welcome" | "reminder" | "projects"}
  // The users list, for the site's maintainers (UsersDialog.tsx).
  | {kind: "users"}
  // The demo video (DemoVideoDialog.tsx); `firstVisit`: opened by itself, not from Help.
  | {kind: "demo-video"; firstVisit?: boolean}
  // The invitation to the Discord server, asked once (DiscordInviteDialog.tsx).
  | {kind: "discord"}
  // The board's hole names, to match its own printing (HoleNamesDialog.tsx).
  | {kind: "hole-names"}
  // One placed fixed-pin part's own pin names (a JST's +5V and GND).
  | {kind: "mounting"; part: Ic | PlacedAdvancedComponent}
  | {kind: "pin-names"; part: PlacedAdvancedComponent}
  // The parts list's one way to make a part of your own: pick what kind, then its editor below.
  | CustomPartChooser
  | CustomPartEditor
  // A schematic's netlist read, its parts to match before it's imported (NetlistImportDialog.tsx).
  | {kind: "netlist-import"; imported: NetlistImport};

export const dialogStore = createStore<{open?: OpenDialog}>({});

export function openDialog(dialog: OpenDialog) {
  dialogStore.set({open: dialog});
}

export function closeDialog() {
  dialogStore.set({open: undefined});
}
