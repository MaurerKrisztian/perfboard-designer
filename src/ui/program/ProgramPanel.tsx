import {type ReactNode, useEffect, useMemo, useRef, useState} from "react";
import {flushSync} from "react-dom";
import {canCompile, type Fix, kindOf, MAIN_FILE, type RegistryLibrary} from "../../arduino";
import {reportUsage} from "../../features/analytics";
import {askConfirm} from "../../features/ask-dialog";
import {microcontrollers, programOf, type ProgrammedPart, selectedMicrocontroller, SKETCH_FILES} from "../../features/programs";
import {loadedProgram, runProgram} from "../../features/simulation/simulation-programs";
import {setSimulating} from "../../features/simulation/simulate-mode";
import {hasWifi} from "../../parts/microcontrollers";
import {type Program, servesPages} from "../../project-file/programs";
import {progressText} from "../../sketch-worker";
import {examplesFor, fitsCircuit} from "../../sketches";
import {ProjectState} from "../../state/ProjectState";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {usePhoneLayout} from "../hooks/use-media-query";
import {copyText} from "../lib/copy-text";
import {pickFile} from "../lib/pick-file";
import {useStore} from "../lib/store";
import {addInclude, applyFix, findInCode, focusCode, replaceSketch, tidy, undoInCode} from "./code/editor";
import type {EditorHost} from "./code/host";
import {ExampleList, type PickedSketch, useSketches} from "./ExampleList";
import {FileTabs} from "./FileTabs";
import {addLibrary, removeLibrary} from "./libraries";
import {LibraryList} from "./LibraryList";
import {Popover} from "./Popover";
import {ProblemList} from "./ProblemList";
import {CloseButton} from "./ProgramDock";
import {ProgramFoot, type ProgramStatus} from "./ProgramFoot";
import {ProgramLower, ProgramTabs} from "./ProgramLower";
import {closeProgram, programStore, showProgramTab} from "./program-store";
import {fileText, flushTyping, putProgram, textStore, typeText} from "./program-text";
import {SerialMonitor} from "./SerialMonitor";
import {SerialPlotter} from "./SerialPlotter";
import {downloadSketch, takeSketchFiles} from "./sketch-files";
import {type Place, SketchEditor} from "./SketchEditor";
import {SketchStart} from "./SketchStart";
import {type SketchCheck, useCheck, useCircuit, useCompilerProgress, useLoaded} from "./use-program";
import {WebPage} from "./WebPage";
import "./program.css";

// The program editor: a microcontroller's sketch, compiled as it's written and run in the circuit, with
// what it prints. It shows the program of the microcontroller selected, or of the one picked at its top.

const sameParts = (a: readonly ProgrammedPart[], b: readonly ProgrammedPart[]) =>
  a.length === b.length && a.every(({part, ref, board}, i) =>
    b[i].part === part && b[i].ref === ref && b[i].board.id === board.id && b[i].board.clocks[0] === board.clocks[0]);

export default function ProgramPanel() {
  const parts = useEditor(microcontrollers, sameParts);
  const shown = useStore(programStore, ({part}) => part);
  const selected = useEditor(selectedMicrocontroller);
  const mcu = parts.find(({part}) => part === shown) ?? parts[0];
  useEffect(() => {
    if (selected) programStore.set({part: selected});
  }, [selected]);
  useEffect(() => flushTyping, []);
  return mcu ? <ProgramOf key={mcu.part} mcu={mcu} parts={parts}/> : null;
}

const allText = (program: Program | undefined) => program ? [program.code, ...(program.files ?? []).map(({code}) => code)].join("\n") : "";
const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function ProgramOf({mcu, parts}: {mcu: ProgrammedPart; parts: readonly ProgrammedPart[]}) {
  const {part, ref, board} = mcu;
  const phone = usePhoneLayout();
  const project = useEditor(() => ProjectState.current?.id);
  const program = useEditor(() => programOf(part));
  const [begun, setBegun] = useState(!!program);
  const begins = !begun && !program;
  const [asked, setFile] = useState(MAIN_FILE);
  const file = program?.files?.some(({name}) => name === asked) ? asked : MAIN_FILE;
  const [place, setPlace] = useState<Place>();
  const [notice, setNotice] = useState<{says: ReactNode; undo?: boolean}>();
  const [search, setSearch] = useState("");
  const wifi = hasWifi(board) && canCompile(board.id);
  // The last board shown may have had one more.
  const tab = useStore(programStore, ({tab}) => tab === "web" && !wifi ? "serial" : tab);
  const tabShown = useStore(programStore, ({tabShown}) => tabShown);

  const circuit = useCircuit(mcu, program);
  const {devices, starter} = useSketches(mcu, circuit.netlist);
  const check = useCheck(mcu, circuit.mhz, program);
  const loaded = useLoaded(part, program);
  const runs = loaded.on && loaded.state === "runs";
  const errors = check.problems.filter(({kind}) => kind === "error").length;
  const counts = {wifi, errors, warnings: check.problems.length - errors};
  const mistakes = useMemo(() => {
    const found = new Map<string, number>();
    for (const {kind, file} of check.problems) if (kind === "error") found.set(file, (found.get(file) ?? 0) + 1);
    return found;
  }, [check.problems]);
  const text = allText(program);
  const kind = kindOf(board.id) ?? "avr";
  const serves = wifi && !!program && servesPages(program);
  const prints = /\bSerial\w*\s*\.\s*(?:print|println|printf|write)\b/.test(text);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(undefined), 12_000);
    return () => clearTimeout(timer);
  }, [notice]);

  // --- What's done with the sketch ---

  /** The sketch itself in the editor, whichever file or tab shows now. */
  const showSketch = (name = MAIN_FILE) => flushSync(() => {
    setBegun(true);
    setFile(name);
    programStore.set({tabShown: false});
  });

  const pick = ({id, name, code}: PickedSketch) => {
    const replaces = !!programOf(part)?.code.trim();
    if (begins) putProgram(part, {code});
    showSketch();
    if (!begins) replaceSketch(code);
    const example = examplesFor(mcu.board).find(item => item.id === id);
    const wants = example && !fitsCircuit(example, devices, board) ? example.needs : [];
    const needs = wants.length > 0 && ` It needs ${wants.join(" and ")}, which ${wants.length > 1 || /^(?!an? )/.test(wants[0]) ? "aren’t" : "isn’t"} wired to ${ref} yet.`;
    setNotice(replaces || needs ? {says: <>{name} is in the editor now.{needs}</>, undo: replaces} : undefined);
    reportUsage({name: "start_program", started_with: id});
    if (!phone) focusCode();
  };

  const own = () => {
    if (!program) putProgram(part, {code: EMPTY});
    showSketch();
    setPlace({file: MAIN_FILE, line: 3, column: 3});
    reportUsage({name: "start_program", started_with: "scratch"});
    focusCode();
  };

  const go = ({file, line, column}: {file: string; line: number; column: number}) => {
    setFile(file);
    setPlace({file, line, column});
    programStore.set({tabShown: false});
  };

  const fix = (some: Fix) => {
    const [at] = some.edits;
    if (!at) return;
    showSketch(at.file);
    applyFix(at.file, some);
  };

  const include = (header: string) => {
    showSketch();
    addInclude(header);
    setNotice({says: <><code>{header}</code> is included now.</>, undo: true});
  };

  const add = async (library: RegistryLibrary, header?: string) => {
    try {
      const own = await addLibrary(part, library, kind);
      // The sketch asks for the header already when that's what brought the library here.
      if (!header && own) include(own);
      else setNotice({says: <>{library.name} is added.</>});
    } catch (error) {
      setNotice({says: error instanceof Error ? error.message : String(error)});
    }
  };

  // --- Running it ---

  // Run was pressed: what comes of it shows.
  const running = useRef(false);
  const run = async () => {
    setNotice(undefined);
    const now = programOf(part);
    if (!now || textStore.get().tooLong || !canCompile(board.id)) return;
    if (check.state === "mistakes" && check.program === now) {
      showProgramTab("problems");
      const first = check.problems.find(({kind}) => kind === "error");
      if (first && !phone) go(first);
      return;
    }
    running.current = true;
    if (!await runProgram(part)) {
      running.current = false;
      return;
    }
    const {tab, lower} = programStore.get();
    if (serves && !phone && tab !== "plotter") showProgramTab("web");
    else if (prints && !phone && (!lower || tab === "problems" || tab === "libraries")) showProgramTab("serial");
    // One that was in there already only starts again.
    came(loadedProgram(part)?.state);
  };
  const came = (state: Loaded["state"]) => {
    if (!running.current || !state || state === "compiling") return;
    running.current = false;
    reportUsage({name: "run_program", part_id: board.id, run_outcome: state});
    if (state === "mistakes") showProgramTab("problems");
    // A phone has room for one at a time: what the program does, on the board or in what it prints.
    else if (state === "runs" && phone) {
      if (serves) showProgramTab("web");
      else if (devices.length || !prints) closeProgram();
      else showProgramTab("serial");
    }
  };
  useEffect(() => came(loaded.state));

  const progress = useCompilerProgress();
  const tooLong = useStore(textStore, ({tooLong}) => tooLong);
  const status = statusOf({mcu, empty: !text.trim(), check, loaded, errors, tooLong, run: () => void run(), ...(progress ? {progress} : {})});

  const host: EditorHost = {
    board, pins: circuit.pins, others: program?.files?.length ? allText({...program, code: file === MAIN_FILE ? "" : program.code, files: program.files.filter(({name}) => name !== file)}) : "",
    typed: next => {
      setNotice(undefined);
      typeText(part, file, next);
    },
    run: () => void run(),
  };

  const shows = (name: typeof tab) => tab === name;
  const lowerPart = (
    <>
      {shows("serial") && <SerialMonitor mcu={mcu} runs={runs} prints={prints}/>}
      {shows("plotter") && <SerialPlotter mcu={mcu} runs={runs}/>}
      {wifi && <WebPage key={part} mcu={mcu} runs={runs} hidden={!shows("web")}/>}
      {shows("problems") && (
        <ProblemList problems={check.problems} looked={check.state === "fine" || check.state === "mistakes"} onGo={go} onFix={fix} onAdd={add} onSearch={words => {
          setSearch(words);
          showProgramTab("libraries");
        }}/>
      )}
      {shows("libraries") && <LibraryList kind={kind} program={program} used={check.libraries} text={search} onText={setSearch} onInclude={include} onAdd={add} onRemove={id => removeLibrary(part, id)}/>}
    </>
  );

  return (
    <div className="program" onKeyDown={e => {
      // From anywhere in it, as in the code.
      if (e.key !== "Enter" || !(e.ctrlKey || e.metaKey) || e.defaultPrevented) return;
      e.preventDefault();
      void run();
    }}>
      <header className="program-head">
        <Icon name="code"/>
        {parts.length > 1 ? (
          <select className="program-which" value={part} aria-label="Whose program" onChange={e => {
            programStore.set({part: e.target.value});
          }}>
            {parts.map(item => <option key={item.part} value={item.part}>{item.ref} · {item.board.name}</option>)}
          </select>
        ) : <h2>{ref} <span>{board.name}</span></h2>}
        <span className="program-gap"/>
        {!begins && (
          <>
            <Popover label={<>Examples<Icon name="chevron-down"/></>} title="Ready-made sketches" className="btn-quiet program-examples" boxClassName="is-examples">
              {close => <ExampleList mcu={mcu} devices={devices} starter={starter} onPick={sketch => {
                close();
                pick(sketch);
              }}/>}
            </Popover>
            <RunButton loaded={loaded} fits={canCompile(board.id)} some={!!program} onRun={() => void run()}/>
          </>
        )}
        {loaded.on && <button type="button" className="btn-quiet program-stop" title="Stop the circuit" aria-label="Stop the circuit" onClick={() => setSimulating(false)}><Icon name="stop"/></button>}
        <CloseButton/>
      </header>

      {begins ? <SketchStart mcu={mcu} devices={devices} starter={starter} onPick={pick} onOwn={own}/> : (
        <>
          {phone && <ProgramTabs {...counts}/>}
          <div className="program-sketch" hidden={phone && tabShown}>
            <div className="program-files">
              <FileTabs part={part} program={program} file={file} mistakes={mistakes} onShow={setFile}/>
              <SketchTools mcu={mcu} program={program} onEmptied={() => setBegun(false)}/>
            </div>
            {notice && (
              <p className="program-notice" role="status">
                <span>{notice.says}</span>
                {notice.undo && <button type="button" className="link-btn" onClick={() => {
                  setNotice(undefined);
                  undoInCode();
                }}>Undo</button>}
                <button type="button" className="program-tool" aria-label="Dismiss" onClick={() => setNotice(undefined)}><Icon name="x"/></button>
              </p>
            )}
            <SketchEditor name={`${project ?? ""}/${part}/${file}`} file={file} text={fileText(program, file)} problems={check.problems} host={host} {...(place ? {place} : {})}/>
          </div>
          {phone ? tabShown && <div className="lower-body is-whole" role="tabpanel">{lowerPart}</div> : <ProgramLower {...counts}>{lowerPart}</ProgramLower>}
          <ProgramFoot mcu={mcu} mhz={circuit.mhz} status={status} {...(check.size ? {size: check.size} : {})}/>
        </>
      )}
    </div>
  );
}

const EMPTY = "void setup() {\n  // This runs once, when it starts.\n  \n}\n\nvoid loop() {\n  // This runs again and again.\n  \n}\n";

type Loaded = ReturnType<typeof useLoaded>;

function RunButton({loaded: {on, state, current}, fits, some, onRun}: {loaded: Loaded; fits: boolean; some: boolean; onRun: () => void}) {
  const compiling = on && state === "compiling";
  const again = on && state === "runs" && current;
  const mac = /Mac|iP(?:hone|ad)/.test(navigator.platform);
  return (
    <button type="button" className={again ? "program-run" : "program-run btn-primary"} disabled={!fits || !some || compiling} aria-label={again ? "Restart sketch" : "Run sketch"} title={`${again ? "Start it from the beginning" : "Run it in the circuit"} (${mac ? "⌘" : "Ctrl+"}Enter)`} onClick={onRun}>
      <Icon name={again ? "restart" : "play"}/><span>{compiling ? "Compiling…" : again ? "Restart" : "Run"}</span>
    </button>
  );
}

function SketchTools({mcu, program, onEmptied}: {mcu: ProgrammedPart; program: Program | undefined; onEmptied: () => void}) {
  const [copied, setCopied] = useState(false);
  const act = (close: () => void, run: () => unknown) => () => {
    close();
    void run();
  };
  const remove = async () => {
    if (!await askConfirm(`Remove the program from ${mcu.ref}?`, "Its sketch goes from the project. Undo doesn’t bring it back.", "Remove", true)) return;
    putProgram(mcu.part, undefined);
    onEmptied();
  };
  return (
    <div className="program-tools">
      <button type="button" className="program-tool" title="Line up its lines (Shift+Alt+F)" aria-label="Tidy" onClick={() => tidy()}><Icon name="tidy"/></button>
      <button type="button" className="program-tool" title="Find and replace (Ctrl+F)" aria-label="Find and replace" onClick={findInCode}><Icon name="search"/></button>
      <Popover label={<Icon name="dots"/>} title="More" className="program-tool" boxClassName="is-menu">
        {close => (
          <>
            <button type="button" onClick={act(close, async () => {
              const file = await pickFile(SKETCH_FILES);
              if (file) await takeSketchFiles([file], mcu.part);
            })}>Open a sketch from a file…</button>
            <button type="button" disabled={!program} onClick={act(close, () => downloadSketch(mcu))}>Download for the Arduino IDE</button>
            <button type="button" disabled={!program} onClick={async () => {
              if (!await copyText(programOf(mcu.part)?.code ?? "")) return;
              setCopied(true);
              setTimeout(() => {
                setCopied(false);
                close();
              }, 900);
            }}>{copied ? "Copied" : "Copy the sketch"}</button>
            <button type="button" className="is-danger" disabled={!program} onClick={act(close, remove)}>Remove the program…</button>
          </>
        )}
      </Popover>
    </div>
  );
}

// --- How things stand, in a line ---

interface Standing {
  mcu: ProgrammedPart;
  empty: boolean;
  check: SketchCheck & {again: () => void};
  loaded: Loaded;
  errors: number;
  tooLong: boolean;
  progress?: ReturnType<typeof useCompilerProgress>;
  run: () => void;
}

function statusOf({mcu: {ref, board}, empty, check, loaded, errors, tooLong, progress, run}: Standing): ProgramStatus {
  const problems = {label: "Show", run: () => showProgramTab("problems")};
  if (tooLong) return {kind: "bad", says: "This sketch is too long to be kept with the project."};
  if (progress) {
    const {done, total} = progress;
    return {kind: "busy", part: total ? done / total : 0, says: progressText(progress)};
  }
  if (check.state === "unfit") return {kind: "quiet", says: `The ${board.name}’s programs can’t run here yet.`};
  if (loaded.on && loaded.state === "failed") return {kind: "bad", says: loaded.loaded?.error ?? "It couldn’t be compiled.", act: {label: "Try again", run}};
  if (check.state === "failed") return {kind: "bad", says: check.error ?? "It couldn’t be compiled.", act: {label: "Try again", run: check.again}};
  if (check.state === "mistakes") {
    return {kind: "bad", says: `${count(errors, "mistake")}${loaded.on && loaded.state === "runs" ? `. ${ref} still runs what it had` : ""}`, act: problems};
  }
  if (loaded.on && loaded.state === "compiling") return {kind: "busy", says: "Compiling…"};
  if (loaded.on && loaded.state === "runs") return loaded.current ? {kind: "good", says: `Running on ${ref}`} : {kind: "changed", says: `Changed since ${ref} was loaded`};
  if (check.state === "checking" || (check.state === "none" && !empty)) return {kind: "busy", says: "Checking…"};
  if (check.state === "later") return {kind: "quiet", says: "It’s checked when it’s run, to save data"};
  if (check.state === "fine") return {kind: "good", says: "Ready to run"};
  return {kind: "quiet", says: "Nothing in it yet"};
}
