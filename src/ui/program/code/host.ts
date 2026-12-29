import type {Microcontroller} from "../../../parts/microcontrollers";

// What the code on screen has of the panel around it. There's one code editor on the page at a time, and
// the texts it has shown keep their undo history when another is shown, so what's built into them asks for
// this when it needs it rather than keeping what it was.

/** A pin of the part the program is in. */
export interface PinNote {
  // What a sketch calls it, and its name on the part.
  pin: string;
  name: string;
  // What's on it, in words.
  on?: string;
}

export interface EditorHost {
  board: Microcontroller;
  pins: readonly PinNote[];
  // The sketch's other files' text, whose names can be used here too.
  others: string;
  typed(text: string): void;
  run(): void;
}

export const onScreen: {host?: EditorHost} = {};
