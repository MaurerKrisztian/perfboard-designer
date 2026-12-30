import {programOf, setProgram} from "../../features/programs";
import {requestRedraw} from "../../features/redraw-request";
import {MAIN_FILE, type Program} from "../../project-file/programs";
import {createStore} from "../lib/store";

// The project always has the latest text, even when saved, shared or switched while typing.
// Only defer the redraw that refreshes the UI and schedules autosave.
const MOMENT = 250;

let timer: ReturnType<typeof setTimeout> | undefined;

/** Whether what was typed last is too long to be kept with the project. */
export const textStore = createStore<{tooLong: boolean}>({tooLong: false});

/** A program's text in one of its files: the main one's, or another tab's. */
export const fileText = (program: Program | undefined, file: string): string =>
  (file === MAIN_FILE ? program?.code : program?.files?.find(({name}) => name === file)?.code) ?? "";

/** The program with another text in one of its files. */
function withText(program: Program | undefined, file: string, text: string): Program {
  const before = program ?? {code: ""};
  if (file === MAIN_FILE) return {...before, code: text};
  return {...before, files: before.files?.map(item => item.name === file ? {...item, code: text} : item)};
}

/** Puts a program into a part and says when it couldn't be: it's kept on screen either way. */
export function putProgram(part: string, program: Program | undefined, redraw = requestRedraw): boolean {
  const kept = setProgram(part, program, redraw);
  if (textStore.get().tooLong === kept) textStore.set({tooLong: !kept});
  return kept;
}

/** Another text in a file, as it's typed. */
export function typeText(part: string, file: string, text: string) {
  putProgram(part, withText(programOf(part), file, text), () => {
    clearTimeout(timer);
    timer = setTimeout(flushTyping, MOMENT);
  });
}

export function flushTyping() {
  if (timer === undefined) return;
  clearTimeout(timer);
  timer = undefined;
  requestRedraw();
}
