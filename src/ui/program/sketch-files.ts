import {askConfirm, tell} from "../../features/ask-dialog";
import {microcontrollers, programOf, type ProgrammedPart, selectedMicrocontroller} from "../../features/programs";
import {ProjectState} from "../../state/ProjectState";
import {fileNameProblem, MAX_PROGRAM_FILES, type Program, type ProgramFile} from "../../project-file/programs";
import {sketchDownload} from "../../project-file/sketch-download";
import {saveText} from "../lib/save-text";
import {openProgram, programStore} from "./program-store";
import {putProgram} from "./program-text";

// Sketches between a microcontroller and the computer: files dropped on the page or picked go into its
// program, and a program is downloaded as the Arduino IDE opens it, for the real board.

const main = ({name, code}: ProgramFile) => /\.(?:ino|pde)$/i.test(name) && /\bsetup\s*\(/.test(code);

/** Puts a sketch's files in a microcontroller: the one named, else the one whose program shows, the one
 *  selected or the project's first. A sketch takes the place of the one there; other files join it. */
export async function takeSketchFiles(files: readonly File[], part?: string) {
  if (files.length > MAX_PROGRAM_FILES + 1) return tell("Too many files", `A sketch can have up to ${MAX_PROGRAM_FILES} other files.`);
  const all = microcontrollers();
  const shown = programStore.get();
  const mcu = [part, shown.open ? shown.part : undefined, selectedMicrocontroller(), all[0]?.part].map(id => all.find(item => item.part === id)).find(Boolean);
  if (!mcu) return tell("There’s nothing to run it yet", "Place an Arduino or another microcontroller first, then open the sketch again.");
  const project = ProjectState.current?.id;
  const read: ProgramFile[] = await Promise.all(files.map(async file => ({name: file.name, code: await file.text()})));
  const sketch = read.find(main) ?? (read.length === 1 && /\.(?:ino|pde)$/i.test(read[0].name) ? read[0] : undefined);
  const others = read.filter(file => file !== sketch).map(({name, code}) => ({name: name.replace(/\.pde$/i, ".ino"), code}));
  if (ProjectState.current?.id !== project) return;
  const refused = others.map(({name}, i) => fileNameProblem(name, others.slice(0, i).map(file => file.name))).find(Boolean);
  if (refused) return tell("That file can’t be part of a sketch", refused);
  const before = programOf(mcu.part);
  const names = new Set(others.map(({name}) => name.toLowerCase()));
  const left = sketch ? [] : before?.files?.filter(({name}) => !names.has(name.toLowerCase())) ?? [];
  if (left.length + others.length > MAX_PROGRAM_FILES) return tell("Too many files", `A sketch can have up to ${MAX_PROGRAM_FILES} other files.`);
  const replacesFiles = left.length < (before?.files?.length ?? 0);
  const replacesCode = sketch && before?.code.trim() && before.code !== sketch.code;
  if ((replacesCode || replacesFiles) && !await askConfirm(`Replace code in ${mcu.ref}?`,
    sketch ? `${sketch.name} replaces the sketch and its other files.` : "Files with matching names will be replaced.", "Replace")) return;
  if (ProjectState.current?.id !== project || programOf(mcu.part) !== before) return;
  const program: Program = {...before, code: sketch?.code ?? before?.code ?? ""};
  delete program.files;
  if (left.length + others.length) program.files = [...left, ...others];
  openProgram(mcu.part);
  if (!putProgram(mcu.part, program)) await tell("That sketch is too long", "It’s more than a project keeps of one program.");
}

/** Downloads a program for the Arduino IDE: its sketch, or with other files a zip of its folder. */
export function downloadSketch({part, ref}: ProgrammedPart) {
  const program = programOf(part);
  if (!program) return;
  const {name, type, data} = sketchDownload(program, ProjectState.current?.name ?? "", ref);
  saveText(data, name, type);
}
