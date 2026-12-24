import {useEffect, useRef, useState} from "react";
import {renderSchematicSvg} from "../../board-render";
import {canEditBoard, editBase} from "../../features/assistant/apply";
import {executeTools, type EditorRequest} from "../../features/assistant/editor-tools";
import {importSharedProject} from "../../features/project/current-project";
import {linkedProject} from "../../features/project/open-shared-link";
import {linkedProjectName, makeShareFragment, readShareFragment} from "../../project-file/share-link";
import {readProjectFile} from "../../project-file/read-project-file";
import {drawProjectThumbnail} from "../../features/project/project-thumbnail";
import {changeSchematic, wantFit} from "../../features/schematic/schematic-document";
import {showWorkspace} from "../../features/schematic/workspace";
import type {ProjectFile} from "../../project-file/project-file";
import {useEditor} from "../hooks/use-editor";
import {usePhoneLayout} from "../hooks/use-media-query";
import {openFromChat} from "./Assistant";

function Picture({project, schematic}: {project: ProjectFile; schematic: boolean}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (ref.current) drawProjectThumbnail(ref.current, project, {width: 1000, height: 700});
  }, [project]);
  if (schematic && project.schematic) {
    const svg = renderSchematicSvg(project.schematic, {view: {pinNumbers: true}});
    return <img alt="Proposed schematic" src={"data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)}/>;
  }
  return <canvas ref={ref} aria-label="Project preview"/>;
}

export function EditorTools({request, close}: {request: EditorRequest; close: () => void}) {
  const {steps, stamp, project} = request;
  const [result, setResult] = useState(request.result);
  const [error, setError] = useState("");
  const [dismissed, dismiss] = useState(false);
  const [applied, setApplied] = useState("");
  const phone = usePhoneLayout();
  const [link, setLink] = useState("");
  const readLink = steps.some(s => s.tool === "read_share_link");
  const [run, setRun] = useState(!readLink && !steps.some(s => s.tool === "make_share_link"));
  const [loading, setLoading] = useState(false);
  async function start() {
    if (!readLink) return setRun(true);
    const parsed = readShareFragment(link.slice(link.indexOf("#") + 1).trim());
    if (!parsed) return setError("Enter a Perfboard Designer share link.");
    setLoading(true);
    try {
      if (parsed.kind !== "embedded") {
        const raw = await linkedProject(parsed);
        if (raw === undefined) return;
        setLink(await makeShareFragment(readProjectFile(raw).project, linkedProjectName(parsed)));
      }
      setRun(true);
    } catch {
      setError("Could not load the linked project.");
    } finally {
      setLoading(false);
    }
  }
  const stale = useEditor(() => !!result?.schematicOnly && (!canEditBoard() || editBase().stamp !== stamp));
  useEffect(() => {
    if (!run || dismissed || result) return;
    const controller = new AbortController();
    void executeTools(request, steps, controller.signal, link).then(setResult, error => {
      if (!controller.signal.aborted) setError(error.message);
    });
    return () => controller.abort();
  }, [request, steps, link, run, dismissed, result]);

  if (dismissed) return <small>Dismissed</small>;
  if (applied) return <small>{applied}</small>;
  if (error) return <p role="alert" className="ai-warning">{error}</p>;
  const drawing = result?.project.schematic;
  const replace = !!(project.schematic || project.requirements?.components.length || project.requirements?.nets.length);
  const apply = () => {
    if (!result) return;
    if (result.schematicOnly) {
      if (!drawing?.symbols.length || !canEditBoard() || editBase().stamp !== stamp) {
        setError("Board changed or unavailable. Ask for a new schematic."); return;
      }
      changeSchematic(drawing, [], true);
      wantFit();
      setApplied("Schematic created. Use Undo to restore the previous circuit.");
      showWorkspace("schematic");
    } else {
      openFromChat(() => importSharedProject(result.project, result.name || "Assistant draft"));
      setApplied("Opened as a new project. The one it came from is unchanged.");
    }
    // The chat covers the result on a phone. The conversation is still there when it's opened again.
    if (phone) close();
  };
  return <section className="ai-review ai-tools" aria-label="Editor tools">
    <strong>{result?.schematicOnly ? "Schematic from wiring" : steps.map(s => s.tool.replace(/_/g, " ")).join(" → ")}</strong>
    {!run && <>
      {readLink && <label>Project link<input disabled={loading} value={link} onChange={e => setLink(e.target.value)}/></label>}
      <p>{readLink ? "The editor downloads linked files when needed." : "Create a self-contained link locally."} Nothing is published.</p>
      <button disabled={loading || (readLink && !link.trim())} onClick={start}>{readLink ? "Read link" : "Create share link"}</button>
    </>}
    {run && !result && <p role="status">Running editor tools…</p>}
    {result && <>
      {result.schematicOnly && <p>{drawing?.symbols.length || 0} symbols · {result.project.requirements?.nets.length ?? 0} nets. Physical wiring stays in place.</p>}
      {(result.changed || result.picture) && <Picture project={result.picture ?? result.project}
        schematic={result.picture ? result.view === "schematic" : !!drawing}/>}
      {result.schematicOnly && replace && <p className="ai-warning">This replaces the drawing and required connections with the current wiring. Unplaced parts are omitted.</p>}
      {result.reports.map(({tool,text},i) => <details key={i} open={!request.result && !result.changed && !result.picture}>
        <summary>{tool.replace(/_/g, " ")}</summary><pre>{text}</pre>
      </details>)}
      {result.share && <label>Share link<input readOnly onFocus={e => e.target.select()} value={result.share}/></label>}
      {stale && <p role="alert">Return to the unchanged board or request a fresh drawing.</p>}
    </>}
    <div className="ai-controls">
      <button onClick={() => dismiss(true)}>Dismiss</button>
      {result?.changed && <button className="btn-accent" disabled={stale || (result.schematicOnly && !drawing?.symbols.length)}
        onClick={apply}>{result.schematicOnly ? replace ? "Replace schematic" : "Create schematic" : "Open as copy"}</button>}
    </div>
  </section>;
}

export interface LayoutDraft {
  project: ProjectFile;
  stamp: string;
}

export function LayoutPreview({draft, close}: {draft: LayoutDraft; close: () => void}) {
  const [status, setStatus] = useState<"ready" | "dismissed" | "applied">("ready");
  const phone = usePhoneLayout();
  const stale = useEditor(() => status === "ready" && editBase().stamp !== draft.stamp);
  if (status !== "ready") return <small>{status === "applied" ? "Layout applied. Use Undo to restore the previous drawing." : "Dismissed"}</small>;
  return <section className="ai-review ai-tools" aria-label="Schematic layout">
    <strong>Proposed schematic layout</strong>
    <Picture project={draft.project} schematic/>
    <p>Connections and physical placement stay unchanged.</p>
    {stale && <p role="alert">The circuit changed. Request a fresh layout.</p>}
    <div className="ai-controls">
      <button onClick={() => setStatus("dismissed")}>Dismiss</button>
      <button className="btn-accent" disabled={stale} onClick={() => {
        if (editBase().stamp !== draft.stamp || !draft.project.schematic) return;
        changeSchematic(draft.project.schematic);
        wantFit();
        showWorkspace("schematic");
        setStatus("applied");
        if (phone) close();
      }}>Apply layout</button>
    </div>
  </section>;
}
