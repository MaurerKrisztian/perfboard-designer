import type {BoardStyle} from "../board-render";

export class ViewState {
  // Silkscreen-style labels on parts: each part's ref and value ("R1 10kΩ").
  static showPartLabels = false;
  // The ratsnest: lines for the required connections the board doesn't make yet (ratsnest-view.ts),
  // on unless turned off.
  static showRatsnest = true;
  // How the board is drawn: as it will look, or the circuit view's net colours (board-style.ts).
  static boardStyle: BoardStyle = "realistic";
  // Schematic symbols the US (ANSI) way, on the schematic and the circuit view (us-symbols.ts).
  static usSymbols = false;
  // Space is held down: any left-drag on the board pans it (see select.ts).
  static spacePanHeld = false;
  // Shift is held down: a click of the wire or solder path tool bends it even on a hole it would
  // connect to, which its preview shows (see select.ts, wire-tool.ts).
  static shiftHeld = false;
  // The board shown from below, mirrored (solder-view.ts): wired and edited there on that side.
  static solderSide = false;
  // The board shown in 3D (src/features/board-3d/), edited there as on the flat board.
  static board3d = false;
  // The 3D board seen from below, its solder side: the default side for new jumpers.
  static board3dFromBelow = false;
  // How many holes that view marks to solder.
  static solderJointCount = 0;
  // How big the board is shown: 1 is 100% (zoom.ts).
  static zoom = 1;
  static requireAltForZoom = false;
  // Fit was pressed: the board is zoomed to fit, and the Fit button now offers 100% instead.
  static fitMode = false;
  // The value of the part under the pointer, if any (hover.ts).
  static hoverValue: string | undefined;
}
