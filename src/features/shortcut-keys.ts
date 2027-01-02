import {notifyEditorChanged} from "./editor-events";
import {Workspace, WorkspaceState} from "../state/WorkspaceState";

// The editor's keyboard shortcuts. Each is registered once (keyboard-shortcuts.ts lists the
// editor's own; a UI control may add one while it's on screen) and the one keydown listener here
// runs it. The registry also feeds the shortcuts legend in the right sidebar.

export interface IShortcut {
  key: string;
  // Ctrl on any platform, or Cmd on macOS.
  ctrl?: boolean;
  shift?: boolean;
  event: (e: KeyboardEvent) => void;
  description?: string;
  // Only when this says so: otherwise the key does what it would without the shortcut (Ctrl+C
  // copies the page's selected text when nothing on the board is selected).
  when?: () => boolean;
  // Only while this side of the project is in front (the board's keys, the schematic's): absent,
  // on either.
  scope?: Workspace;
}

// Whether a shortcut is for the side in front now.
export function inScope(shortcut: IShortcut): boolean {
  return !shortcut.scope || shortcut.scope === WorkspaceState.focus;
}

// Inputs that take no typing: a focused one (the Nets panel's ratsnest switch) leaves the keys to
// the shortcuts.
const UNTYPED_INPUTS = new Set(["checkbox", "radio", "button", "submit", "reset", "range", "color", "file", "image"]);

// Typing in a field never runs a shortcut.
export function isTextEntry(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  if (el.tagName === 'INPUT') return !UNTYPED_INPUTS.has((el as HTMLInputElement).type);
  return el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable;
}

export function isMac(): boolean {
  return navigator.platform.startsWith("Mac");
}

export function primaryModifierLabel(): "Cmd" | "Ctrl" {
  return isMac() ? "Cmd" : "Ctrl";
}

export class ShortcutRegistry {
  static shortcuts: IShortcut[] = [];

  // Adds a shortcut and returns a function that takes it out again.
  static add(shortcut: IShortcut): () => void {
    // Two with a `when` each take turns (the arrows nudge the selection, or step through a build),
    // as do the board's and the schematic's own.
    const clash = this.shortcuts.find((s) => s.key.toLowerCase() === shortcut.key.toLowerCase()
      && !!s.ctrl === !!shortcut.ctrl && !!s.shift === !!shortcut.shift && !(s.when && shortcut.when)
      && (!s.scope || !shortcut.scope || s.scope === shortcut.scope));
    if (clash !== undefined) {
      console.warn(`Shortcut key: ${shortcut.key} already exists`);
    }
    this.shortcuts = [...this.shortcuts, shortcut];
    notifyEditorChanged();
    return () => {
      this.shortcuts = this.shortcuts.filter(s => s !== shortcut);
      notifyEditorChanged();
    };
  }
}

function onKeyDown(event: KeyboardEvent) {
  if (isTextEntry(event.target) || event.altKey || (event.metaKey && !isMac())) return;
  const primary = event.ctrlKey || event.metaKey;
  const keyLower = event.key.toLowerCase();
  // A + can come from Shift on the main keyboard or an unshifted numpad key.
  const shift = keyLower !== "+" && event.shiftKey;
  for (const shortcut of ShortcutRegistry.shortcuts) {
    if (keyLower === shortcut.key.toLowerCase() && primary === !!shortcut.ctrl && shift === !!shortcut.shift
      && inScope(shortcut) && (!shortcut.when || shortcut.when())) {
      event.preventDefault();
      shortcut.event(event);
    }
  }
}

// Starts listening for the shortcuts. Returns a function that stops it.
export function listenForShortcuts(): () => void {
  window.addEventListener('keydown', onKeyDown);
  return () => window.removeEventListener('keydown', onKeyDown);
}
