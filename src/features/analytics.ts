import type {BoardType} from "../project-file/project-file";

// Counting which features get used, as Google Analytics (GA4) events, through the site's consent
// banner (assets/consent.js: loaded by the page's own script tag, not bundled). It sends an event
// only while the visitor allows analytics; nothing when they don't, before they've chosen, or when
// the banner didn't load. On a dev server it logs them to the console instead.
//
// Every event is listed here. They say which feature was used, never what's on the board: no
// project, part or file names, values, notes or links, as the banner promises ("your boards are
// never sent"). Parameters are short fixed words, and each needs registering in GA4 as an
// event-scoped custom dimension (same name) to show in its reports.

export type ExportFormat =
  | "project" // a project file (.json): File › Save Project to File, or a project's card
  | "png" // File › Download Image
  | "svg" // File › Download SVG
  | "pdf" // File › Export PDF
  | "parts_csv" // File › Component List › Download CSV
  | "parts_print" // File › Component List › PDF / Print
  | "wires_csv" // File › Component List › Wire lengths › Download CSV
  | "wires_print" // File › Component List › Wire lengths › PDF / Print
  | "custom_parts" // File › Export Custom Parts
  | "3d_model" // the 3D view's Export 3D (.glb)
  | "3d_png" // the 3D view's Screenshot
  | "video" // File › Make Video, or the 3D view's Video: downloaded or shared
  | "schematic_svg" // the schematic's Download SVG
  | "schematic_png"; // the schematic's Download PNG

// What kind of part of their own the user made: an IC or a dual-row dev board (the IC editor), a
// module with pins anywhere, or a built-in part's package with its own pinout.
export type CustomPartKind = "ic" | "dev_board" | "module" | "package";

export type SignInSource = "welcome" | "reminder" | "account" | "projects" | "live" | "snapshot" | "publish";

// Where the Publish dialog was opened from: the Share dialog, the File menu, My builds, a finished build guide, or a
// link on the builds site.
export type PublishOpenedFrom = "share" | "menu" | "my_builds" | "build_done" | "link";

export type BreadboardAction = "size" | "add" | "remove" | "move" | "gap";

export type UsageEvent =
  | {name: "export"; export_format: ExportFormat}
  // The Share dialog: the full link copied (opening the editor, or the page to read), or a short
  // link made.
  | {name: "share"; method: "full_link" | "page_link" | "short_link" | "live_link"}
  // The Publish dialog opened, and a build published on the builds site, changed there or taken down
  // (src/features/build-posts/), by how many photos it has: "3d" for only the editor's own picture of the board.
  | {name: "publish_open"; publish_from: PublishOpenedFrom}
  | {name: "publish_build"; publish_action: "publish" | "update" | "delete"; publish_photos: "none" | "3d" | "one" | "several"}
  // Signed in with Google (src/features/account/).
  | {name: "sign_in"; sign_in_source: SignInSource}
  | {name: "login_prompt"; sign_in_source: SignInSource; prompt_action: "shown" | "google" | "guest" | "dismiss" | "demo"}
  // Answered whether to get emails (news and deals): from the question after signing in, or the
  // Account dialog's box.
  | {name: "email_consent"; email_choice: "yes" | "no"; asked_in: "prompt" | "account"}
  // The project's description changed. Says only that it did, never what it says.
  | {name: "edit_description"}
  // A share link opened in the editor, by the kind of link: z= / json= (the board in the link),
  // src= (a file elsewhere, or "build" for one published on the builds site), p= (a short link) or
  // example= (one of the site's examples).
  | {name: "open_shared_link"; link_type: "z" | "json" | "src" | "build" | "p" | "live" | "example"}
  // A project file opened: picked (File › Import Project from File, or the Projects dialog) or
  // dropped on the page.
  | {name: "import_project"; import_from: "picker" | "drop"}
  // A schematic's netlist brought in as the board's required connections (src/integrations): picked
  // (File › Import … Netlist, the Nets panel's Required connections, the empty board's card) or
  // dropped on the page, and the program it's from: its format's id ("kicad").
  | {name: "import_netlist"; import_from: "picker" | "drop"; netlist_format: string}
  | {name: "import_custom_parts"}
  // A new project from the Projects dialog (not the empty one made when there are none).
  | {name: "new_project"; board_type: BoardType}
  // The empty board's card: start from scratch, draw the schematic first, open the example, design
  // it with AI, import a schematic's netlist, or place the parts waiting by hand or auto-place them.
  | {name: "empty_board_choice"; start_choice: "scratch" | "schematic" | "example" | "ai" | "import" | "place" | "autoplace"}
  | {name: "open_3d_view"}
  // A build video made of the project (src/build-video/), to its end, or not: stopped, or it couldn't be.
  | {name: "make_video"; video_result: "made" | "stopped" | "failed"}
  // The board bar's 3D turned on: the board shown, and edited, in 3D.
  | {name: "view_3d"}
  | {name: "view_solder_side"}
  // The board bar's Circuit view turned on.
  | {name: "view_circuit"}
  // Parts made see-through, to look under them: the selected ones, or every large one (the board
  // bar's switch).
  | {name: "see_through"; see_through_scope: "part" | "all"}
  // A microcontroller's program begun (src/ui/program/): with the sketch written for its circuit ("circuit"),
  // an empty one ("scratch"), one pasted in ("own") or a ready-made example, by its id. Never what it says.
  | {name: "start_program"; started_with: string}
  // One run in the circuit, by what it runs on ("nano") and what came of it.
  | {name: "run_program"; part_id: string; run_outcome: "runs" | "mistakes" | "failed"}
  // A Board section switch to the other board type.
  | {name: "switch_board"; board_type: BoardType}
  // The Board section's Off-board parts turned on (space kept round the board for parts off it) or
  // off again.
  | {name: "off_board_space"; off_board: "on" | "off"}
  // The board's hole names changed to match its own printing (the Board section's Hole names).
  | {name: "set_hole_names"}
  // A part placed from the catalog: its definition's id ("resistor", "ne555"…), "custom" for a
  // custom module or package part, "custom_ic" for a custom chip or dev board.
  | {name: "place_part"; part_id: string}
  | {name: "create_custom_part"; part_kind: CustomPartKind}
  | {name: "edit_custom_part"; part_kind: CustomPartKind}
  // The Nets panel's Required connections: the board's wiring copied in, a net being added or one
  // being changed.
  | {name: "edit_required_nets"; required_action: "copy_wiring" | "add_net" | "edit_net"}
  // The autorouter run from Required connections, for every required net still missing ("all"),
  // every one with the wiring taken off first ("scratch") or one, by how much of what it was asked
  // it wired and which wires it was let use (a stripboard's strips and links).
  | {name: "autoroute"; route_scope: "all" | "scratch" | "net"; route_result: "done" | "partial" | "none"; route_wires: "jumpers" | "solder" | "both" | "strips"}
  // The auto-placer run from To place (src/features/autoplace.ts), for every part waiting ("all") or
  // one, by how many of them it placed, the room it left between them and whether the autorouter
  // wires the board after it.
  | {name: "autoplace"; place_scope: "all" | "part"; place_result: "done" | "partial" | "none"; place_spacing: "compact" | "normal" | "roomy"; place_route: "yes" | "no"}
  // The schematic (src/features/schematic/): one started empty, drawn from the board or from the
  // required connections, the example opened from its empty card, or deleted; and the header's
  // switch showing it, the board, or both.
  | {name: "schematic"; schematic_action: "start" | "from_board" | "from_requirements" | "example" | "delete"}
  | {name: "workspace"; workspace_shown: "schematic" | "board" | "split"}
  // The other layout opened: the project's board, or its breadboard (src/features/layouts.ts).
  | {name: "layout"; layout_shown: "board" | "breadboard"}
  // The breadboard: its size changed, another added beside it, taken away or moved, the gap between them
  // changed, or a circuit brought onto it (or onto the board) from the other layout
  // (src/features/breadboard.ts).
  | {name: "breadboard"; breadboard_action: BreadboardAction | "copy_circuit"}
  // Simulate mode turned on (the header's Simulate, O).
  | {name: "simulate"}
  // Build mode turned on (the board bar's Build, G), and a build guide followed to its last tick.
  | {name: "build_mode"}
  | {name: "build_finished"}
  // The build order changed in the Build panel's Edit order: a part or wire moved to another step,
  // a step added, moved, removed or renamed, or the order put back to the automatic one.
  | {name: "edit_build_order"; build_action: "move_item" | "add_step" | "move_step" | "remove_step" | "rename_step" | "reset"}
  // The demo video, opened by itself on the first visit or from Help › Demo Video, and played (once
  // each time it's opened).
  | {name: "demo_video_open"; opened_by: "first_visit" | "help"}
  | {name: "demo_video_play"; opened_by: "first_visit" | "help"}
  // The invitation to the Discord server shown (once per browser, after a while in the editor), and its
  // link followed, from the invitation or from Help › Join the Discord.
  | {name: "discord_invite"}
  | {name: "discord_join"; opened_by: "popup" | "help"};

declare global {
  interface Window {
    // assets/consent.js's banner, when it loaded.
    perfboardConsent?: {
      open: () => void;
      event?: (name: string, params: Record<string, string>) => void;
    };
  }
}

export function reportUsage({name, ...params}: UsageEvent) {
  try {
    window.perfboardConsent?.event?.(name, params);
  } catch (err) {
    // Counting must never get in the way of what was counted.
    console.error(err);
  }
}
