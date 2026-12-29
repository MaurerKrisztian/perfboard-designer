// File names shared by the project reader, editor and compiler. Keep this independent of
// the component catalog so the compiler worker only has to load the sketch format.
export const MAIN_FILE = "sketch.ino";

/** One of a program's other files, as a tab of the Arduino IDE has it: "pitches.h". */
export interface ProgramFile {
  name: string;
  code: string;
}

// What a file of a sketch may be called: what the compiler can be given, and nothing that leads elsewhere.
const FILE_NAME = /^[A-Za-z0-9_][A-Za-z0-9_.-]{0,59}\.(?:ino|h|hpp|hh|c|cpp|cc|S)$/;

/** Why a file of a sketch can't be called that, in a sentence, or undefined when it can. */
export function fileNameProblem(name: string, others: Iterable<string> = []): string | undefined {
  if (!name.trim()) return "Give the file a name, such as pitches.h.";
  if (!/\.(?:ino|h|hpp|hh|c|cpp|cc|S)$/.test(name)) return "End its name with .h, .cpp, .c or .ino.";
  if (!FILE_NAME.test(name)) return "Use only letters, digits, _ and - in its name.";
  const taken = new Set([MAIN_FILE, ...others].map(other => other.toLowerCase()));
  return taken.has(name.toLowerCase()) ? `There's a file called ${name} already.` : undefined;
}
