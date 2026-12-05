// How a view of the board moves under a drag, two fingers, and the zoom buttons. The flat board
// scrolls and zooms (board-scroll.ts); the 3D board turns round, pans and moves its camera
// (src/features/board-3d/board-3d-input.ts), which hands its own over while it shows. select.ts and
// board-touch.ts decide what a gesture is, then move the view through this, so the 3D board takes
// the same clicks, drags and taps as the flat one.

export interface ScreenPoint {
  x: number;
  y: number;
}

// "turn": a drag across bare board (or one finger), which pans the flat board and turns the 3D one
// round. "pan": the middle button or Space held, which moves either across the screen.
export type ViewDrag = "turn" | "pan";

export interface BoardNavigation {
  startDrag(clientX: number, clientY: number, kind: ViewDrag): void;
  dragTo(clientX: number, clientY: number): void;
  endDrag(): void;
  readonly dragging: boolean;
  // Two fingers: pinch to zoom, move to pan.
  startPinch(a: ScreenPoint, b: ScreenPoint): void;
  pinchTo(a: ScreenPoint, b: ScreenPoint): void;
  endPinch(): void;
  // The zoom buttons and keys, and Fit, for a view that zooms its own way.
  zoomStep?(steps: number): void;
  showWhole?(): void;
}

let override: BoardNavigation | undefined;

// The view taking over from the flat board's own, or none to give it back.
export function setBoardNavigation(navigation: BoardNavigation | undefined) {
  override = navigation;
}

// The view that has taken over, if one has.
export function navigationOverride(): BoardNavigation | undefined {
  return override;
}
