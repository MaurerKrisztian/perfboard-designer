import {useEffect, useState} from "react";
import type {Fix, Problem, RegistryLibrary} from "../../arduino";
import {sketchBuilder} from "../../sketch-worker";
import {Icon} from "../components/Icon";
import {cx} from "../lib/class-names";
import {Said} from "./Said";

// What the compiler has to say of the sketch: the mistakes first, each a click away from its place in the
// code, with a button that mends it where there's one way to, and the library to add for a header that
// isn't here.

interface ProblemListProps {
  problems: readonly Problem[];
  // Whether there was anything to look at.
  looked: boolean;
  onGo: (problem: Problem) => void;
  onFix: (fix: Fix) => void;
  onAdd: (library: RegistryLibrary, header?: string) => Promise<void>;
  onSearch: (text: string) => void;
}

export function ProblemList({problems, looked, onGo, onFix, onAdd, onSearch}: ProblemListProps) {
  if (!problems.length) return <p className="program-hint">{looked ? "No mistakes found." : "What’s wrong with the sketch shows here as you write it."}</p>;
  const files = new Set(problems.map(({file}) => file));
  const errors = problems.filter(({kind}) => kind === "error"), others = problems.filter(({kind}) => kind !== "error");
  const headers = new Set<string>();
  return (
    <ul className="problem-list">
      {[...errors, ...others].map((problem, i) => {
        const {kind, file, line, text, hint, fix, missing} = problem;
        // A header asked for in several places is looked for once.
        const looksFor = missing && !headers.has(missing) ? missing : undefined;
        if (missing) headers.add(missing);
        return (
          <li key={i} className={cx("problem", `is-${kind}`)}>
            <button type="button" className="problem-go" onClick={() => onGo(problem)} title="Show it in the code">
              <Icon name={kind === "error" ? "error" : "warning"}/>
              <span className="problem-text"><Said text={text}/>{hint && <small><Said text={hint}/></small>}</span>
              <span className="problem-place">{files.size > 1 && `${file} `}line {line}</span>
            </button>
            {fix && <button type="button" className="problem-fix" onClick={() => onFix(fix)}><Icon name="tools"/><Said text={fix.label}/></button>}
            {looksFor && <MissingLibrary header={looksFor} onAdd={onAdd} onSearch={onSearch}/>}
          </li>
        );
      })}
    </ul>
  );
}

/** The library most likely to have a header, to add with a click. */
function MissingLibrary({header, onAdd, onSearch}: {header: string} & Pick<ProblemListProps, "onAdd" | "onSearch">) {
  const [found, setFound] = useState<RegistryLibrary[]>();
  const [adding, setAdding] = useState(false);
  useEffect(() => {
    let over = false;
    sketchBuilder.librariesWith(header).then(libraries => over || setFound(libraries), () => over || setFound([]));
    return () => {
      over = true;
    };
  }, [header]);
  if (!found) return <p className="problem-library">Looking for its library…</p>;
  const [library] = found;
  const stem = header.replace(/\.\w+$/, "");
  if (!library) return <p className="problem-library">No library of that name is in Arduino’s registry. <button type="button" className="link-btn" onClick={() => onSearch(stem)}>Search for one</button></p>;
  return (
    <p className="problem-library">
      <button type="button" className="problem-fix" disabled={adding} onClick={() => {
        setAdding(true);
        void onAdd(library, header).finally(() => setAdding(false));
      }}><Icon name="plus"/>{adding ? "Adding it…" : `Add ${library.name}`}</button>
      {found.length > 1 && <button type="button" className="link-btn" onClick={() => onSearch(stem)}>Or another</button>}
    </p>
  );
}
