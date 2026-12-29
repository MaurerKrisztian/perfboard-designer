import {type ReactNode, useEffect, useState} from "react";
import {type BoardKind, librariesFor, REGISTERED, type RegistryLibrary, type UsedLibrary} from "../../arduino";
import type {Program} from "../../project-file/programs";
import {sketchBuilder} from "../../sketch-worker";
import {Icon} from "../components/Icon";
import {headerFor, isShipped, nameOf, versionOf} from "./libraries";

// The libraries a sketch can use: the ones that come with the editor, to include with a click, and all of
// Arduino's registry, which are downloaded from Arduino when they're added.

const PAUSE = 200;
const MOST = 40;
const thousands = REGISTERED.toLocaleString("en-US");

interface LibraryListProps {
  // The kind of board the sketch is for.
  kind: BoardKind;
  program: Program | undefined;
  // Those the sketch uses, as the compiler found them.
  used: readonly UsedLibrary[];
  text: string;
  onText: (text: string) => void;
  onInclude: (header: string) => void;
  onAdd: (library: RegistryLibrary) => Promise<void>;
  onRemove: (id: string) => void;
}

export function LibraryList({kind, program, used, text, onText, onInclude, onAdd, onRemove}: LibraryListProps) {
  const given = program?.libraries ?? [];
  const wanted = text.trim().toLowerCase();
  const shipped = librariesFor(kind).filter(({name, about, headers}) => !wanted || [name, about, ...headers].some(words => words.toLowerCase().includes(wanted)));
  const inUse = new Set(used.map(({name}) => name));
  const mine = [
    ...given.map(id => ({id, name: nameOf(id), version: versionOf(id), given: true})),
    ...used.filter(({name}) => !given.some(id => nameOf(id) === name)).map(({name, version}) => ({id: name, name, version, given: false})),
  ];
  return (
    <div className="library-list">
      <label className="library-search"><Icon name="search"/><input type="text" value={text} placeholder={`Search ${thousands} libraries`} aria-label="Search the libraries" spellCheck={false} autoComplete="off" onChange={e => onText(e.target.value)}/></label>
      {!wanted && mine.length > 0 && (
        <section>
          <h4>In this sketch</h4>
          {mine.map(({id, name, version, given}) => (
            <Row key={id} name={name} version={version} about={given && !inUse.has(name) ? "Added, but the sketch doesn’t include it." : undefined}>
              {given && <button type="button" className="library-act" onClick={() => onRemove(id)}>Remove</button>}
            </Row>
          ))}
        </section>
      )}
      {shipped.length > 0 && (
        <section>
          <h4>{wanted ? "Ready to use" : "Ready to use, to include with a click"}</h4>
          <p className="library-note">Most libraries download from Arduino on first use. <a href="../arduino/" target="_blank" rel="noopener">Sources and licenses</a></p>
          {shipped.map(({name, version, about, headers}) => {
            const header = headerFor(name, headers);
            return (
              <Row key={name} name={name} version={version} about={about}>
                {inUse.has(name) ? <span className="library-in"><Icon name="check"/>Included</span>
                  : header && <button type="button" className="library-act" onClick={() => onInclude(header)}>Include</button>}
              </Row>
            );
          })}
        </section>
      )}
      {wanted.length > 1 && <Registry kind={kind} text={wanted} given={given} onAdd={onAdd}/>}
    </div>
  );
}

function Registry({kind, text, given, onAdd}: {kind: BoardKind; text: string; given: readonly string[]; onAdd: (library: RegistryLibrary) => Promise<void>}) {
  const [found, setFound] = useState<{text: string; libraries: RegistryLibrary[]}>();
  const [failed, setFailed] = useState<string>();
  const [adding, setAdding] = useState<string>();
  useEffect(() => {
    let over = false;
    const timer = setTimeout(() => {
      sketchBuilder.search(text).then(libraries => {
        if (over) return;
        setFailed(undefined);
        setFound({text, libraries: libraries.filter(({name}) => !isShipped(name, kind))});
      }, (error: unknown) => over || setFailed(error instanceof Error ? error.message : String(error)));
    }, PAUSE);
    return () => {
      over = true;
      clearTimeout(timer);
    };
  }, [text, kind]);
  const add = (library: RegistryLibrary) => {
    setAdding(library.name);
    void onAdd(library).finally(() => setAdding(undefined));
  };
  return (
    <section>
      <h4>From Arduino’s registry</h4>
      <p className="library-note">Each is downloaded from Arduino when you add it.</p>
      {failed && <p className="program-hint">{failed}</p>}
      {!failed && !found && <p className="program-hint">Searching…</p>}
      {!failed && found?.libraries.length === 0 && <p className="program-hint">Nothing there matches “{found.text}”.</p>}
      {found?.libraries.slice(0, MOST).map(library => {
        const {name, version, about, boards} = library;
        const has = given.some(id => nameOf(id) === name);
        return (
          <Row key={name} name={name} version={version} about={about} note={boards.length ? `For ${boards.join(", ")}${boards.includes(kind) ? "" : ": not for this board, says its maker"}` : undefined}>
            {has ? <span className="library-in"><Icon name="check"/>Added</span>
              : <button type="button" className="library-act" disabled={!!adding} onClick={() => add(library)}>{adding === name ? "Adding…" : "Add"}</button>}
          </Row>
        );
      })}
    </section>
  );
}

function Row({name, version, about, note, children}: {name: string; version: string; about?: string; note?: string; children?: ReactNode}) {
  return (
    <div className="library">
      <div><b>{name}</b> <small>{version}</small>{about && <p>{about}</p>}{note && <p><small>{note}</small></p>}</div>
      {children}
    </div>
  );
}
