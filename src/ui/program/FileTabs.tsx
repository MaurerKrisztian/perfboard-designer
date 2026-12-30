import {MAIN_FILE} from "../../arduino";
import {askConfirm, askText} from "../../features/ask-dialog";
import {programOf} from "../../features/programs";
import {fileNameProblem, MAX_PROGRAM_FILES, type Program} from "../../project-file/programs";
import {Icon} from "../components/Icon";
import {cx} from "../lib/class-names";
import {putProgram} from "./program-text";

// The sketch's files, as tabs: the sketch itself, and what goes in files of its own beside it.

interface FileTabsProps {
  part: string;
  program: Program | undefined;
  file: string;
  // How many mistakes each file has.
  mistakes: ReadonlyMap<string, number>;
  onShow: (file: string) => void;
}

const names = (program: Program | undefined) => program?.files?.map(({name}) => name) ?? [];

export function FileTabs({part, program, file, mistakes, onShow}: FileTabsProps) {
  const files = [MAIN_FILE, ...names(program)];

  const askName = (title: string, value: string, okLabel: string) => askText({
    title, value, okLabel, placeholder: "colors.h", message: "Its name, with .h, .cpp, .c or .ino at its end.",
    check: name => fileNameProblem(name.trim(), names(programOf(part)).filter(other => other !== value)),
  });

  const add = async () => {
    const name = (await askName("New file", "", "Add"))?.trim();
    if (!name) return;
    const before = programOf(part) ?? {code: ""};
    if (putProgram(part, {...before, files: [...before.files ?? [], {name, code: ""}]})) onShow(name);
  };

  const rename = async () => {
    const name = (await askName(`Rename ${file}`, file, "Rename"))?.trim();
    const before = programOf(part);
    if (!name || name === file || !before) return;
    putProgram(part, {...before, files: before.files?.map(item => item.name === file ? {...item, name} : item)});
    onShow(name);
  };

  const remove = async () => {
    if (!await askConfirm(`Delete ${file}?`, "What’s in it goes with it.", "Delete", true)) return;
    const before = programOf(part);
    if (!before) return;
    putProgram(part, {...before, files: before.files?.filter(({name}) => name !== file)});
    onShow(MAIN_FILE);
  };

  return (
    <div className="file-tabs" role="tablist" aria-label="Files of the sketch">
      {files.map(name => (
        <span key={name} className={cx("file-tab", name === file && "is-shown")}>
          <button type="button" role="tab" aria-selected={name === file} onClick={() => onShow(name)} onDoubleClick={name === file && name !== MAIN_FILE ? rename : undefined}>
            {name}{!!mistakes.get(name) && <span className="count is-error" title={`${mistakes.get(name)} mistakes`}>{mistakes.get(name)}</span>}
          </button>
          {name === file && name !== MAIN_FILE && (
            <>
              <button type="button" className="file-act" title={`Rename ${name}`} aria-label={`Rename ${name}`} onClick={rename}><Icon name="pencil"/></button>
              <button type="button" className="file-act" title={`Delete ${name}`} aria-label={`Delete ${name}`} onClick={remove}><Icon name="x"/></button>
            </>
          )}
        </span>
      ))}
      {files.length <= MAX_PROGRAM_FILES && <button type="button" className="file-add" title="Another file for this sketch" aria-label="Add a file" onClick={add}><Icon name="plus"/></button>}
    </div>
  );
}
