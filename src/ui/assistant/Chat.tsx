import {useEffect, useRef, useState} from "react";
import {chat, chatBody, Entry, errorMessage, Profile, Reply, Results} from "../../features/assistant/api";
import {canEditBoard, editBase} from "../../features/assistant/apply";
import {detailsIncluded, hasCircuit, setDetailsIncluded} from "../../features/assistant/circuit-details";
import {creditsToNano, creditSummary, remainingNano} from "../../features/assistant/credits";
import {reviewData, reviewPasses} from "../../features/assistant/review";
import {previewEdits, Preview, Quality} from "../../features/assistant/edits";
import {SelectionState} from "../../state/SelectionState";
import {BoardState} from "../../state/BoardState";
import {getSaveJson} from "../../features/project/save-project";
import {layoutPlan, layoutReview, previewLayout} from "../../features/assistant/schematic-layout";
import {schematicRequirements} from "../../project-file/schematic/schematic-requirements";
import {WorkspaceState} from "../../state/WorkspaceState";
import {EditorTools, LayoutDraft, LayoutPreview} from "./EditorTools";
import {type EditorRequest, followTools, placementRequest} from "../../features/assistant/editor-tools";
import {Proposal, Review} from "./Proposal";
import {boardContext, circuitContext, contextLabel} from "../../features/assistant/context";
import {Answer} from "./Answer";
import {catalogItems} from "../catalog/catalog-items";
import {CatalogIcon} from "../catalog/CatalogIcon";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {usePhoneLayout} from "../hooks/use-media-query";
import "./assistant.css";

interface Turn extends Reply {
  key: string;
  question: string;
  attachment?: string;
  stage?: string;
  webSources?: string[];
  searchSkipped?: boolean;
  consent?: (allow: boolean) => void;
  tools?: EditorRequest;
  link?: EditorRequest;
  drawing?: LayoutDraft;
  review?: Review;
  status: "running" | "done" | "failed";
  error?: string;
}

function history(turns: Turn[], include: boolean): Entry[] {
  return turns.filter(t => t.status === "done" && t.text && (include || !t.attachment)).slice(-6).flatMap<Entry>(t => [
    {role: "user", text: t.question},
    // Keep the request for follow-ups, without leaking local validation details.
    {role: "assistant", text: t.error ? "The proposal failed local checks and was not applied." : t.text},
  ]);
}

// Only the user's click can arm a real, built-in editor tool. Match the catalog ID locally.
function Matches({results, close}: {results: Results; close: () => void}) {
  const phone = usePhoneLayout();
  if (!results.parts.length) return null;
  const items = catalogItems();
  return (
    <div className="ai-matches">
      <small>{results.exact ? "Catalog matches" : "Closest parts"}</small>
      {results.parts.map(({id, name}) => {
        const item = items.find(it => !it.isAction && !it.edit &&
          [`standard:${id}`, `advanced:${id}`, `ic:${id}`].includes(it.key));
        if (!item) return <span key={id}>{name}</span>;
        return (
          <button type="button" key={id} title={`Choose ${item.name} for placement`} onClick={() => {
            if (!item.isArmed()) item.activate();
            if (phone) close();
          }}>
            <CatalogIcon item={item}/>{item.name}<Icon name="plus"/>
          </button>
        );
      })}
    </div>
  );
}

export default function Chat({open, close, user, refresh}: {
  open: boolean; close: () => void; user: Profile; refresh: () => void;
}) {
  const [quality, setQuality] = useState<Quality>("balanced");
  const [limits, setLimits] = useState({fast: "7.5", balanced: "7.5", thorough: "7.5"});
  const [draft, setDraft] = useState("");
  const [include, setInclude] = useState(detailsIncluded);
  const [webSearch, setWebSearch] = useState(true);
  const [turns, setTurns] = useState<Turn[]>([]);
  const request = useRef<AbortController | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  const label = useEditor(contextLabel);
  const schematic = useEditor(() => WorkspaceState.focus === "schematic");
  const editable = useEditor(canEditBoard);
  const perfboard = useEditor(() => BoardState.setup.type === "perfboard");
  const phone = usePhoneLayout();
  const running = turns[turns.length - 1]?.status === "running";
  const editTask = user.plan === "pro";
  const credits = creditSummary(user);
  const available = !credits.blocked;
  const passes = reviewPasses[quality];

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (open && !phone) input.current?.focus();
  }, [open, phone]);
  useEffect(() => {
    if (open && log.current && follow.current) log.current.scrollTop = log.current.scrollHeight;
  }, [turns, open]);

  async function send() {
    const question = draft.trim();
    if (!available || !question || request.current) return;
    if (editTask && !input.current?.form?.reportValidity()) return;
    const controller = new AbortController();
    request.current = controller;
    const key = crypto.randomUUID();
    const task = editTask ? "design" : /\b(?:find|search for|look up|catalog)\b/i.test(question) ? "find" : "help";
    // An empty board has nothing to include. The assistant starts a new design there.
    let newDesign = task === "design" && perfboard && canEditBoard() && !(include && hasCircuit(getSaveJson()));
    const turn: Turn = {key, question, text: "", status: "running", attachment: include && !newDesign ? label : undefined};
    const update = (patch: Partial<Turn>) => setTurns(list =>
      list.map(item => item.key === key ? {...item, ...patch} : item));
    follow.current = true;
    setTurns(current => [...current, turn]);
    setDraft("");
    if (!phone) input.current?.focus();
    try {
      const base = task === "design" && canEditBoard() ? editBase() : undefined;
      const details = () => base
        ? boardContext(base.project, SelectionState.parts.map(p => p.ref), true) : circuitContext();
      let context = include && !newDesign ? details() : undefined;
      const entries = history(turns, include).slice(user.editorFeedback ? -12 : -6);
      // Older Workers reject unknown keys. Snapshot this choice for the whole message.
      const search = user.webSearch ? webSearch : undefined;
      const webSources = new Set<string>();
      let budget = editTask ? Math.min(creditsToNano(limits[quality]), remainingNano(user)) : undefined;
      const account = (result: Reply) => {
        if (result.sources?.length) {
          for (const url of result.sources) webSources.add(url);
          update({webSources: [...webSources]});
        }
        if (!result.usage) {budget = undefined; return;}
        if (result.usage.webSearchSkipped) update({searchSkipped: true});
        const {costNano, heldNano} = result.usage;
        if (budget !== undefined) budget -= costNano + heldNano;
      };
      const snapshot = editTask ? {project: structuredClone(getSaveJson()), stamp: base?.stamp ?? editBase().stamp,
        breadboard: BoardState.isBreadboard} : undefined;
      const body = chatBody(task, question, entries, context, newDesign, budget, undefined, search);
      let reply = await chat(key, body, controller.signal, update);
      controller.signal.throwIfAborted();
      account(reply);
      if (snapshot && reply.steps && user.editorFeedback) {
        const outcome = await followTools(reply, {
          snapshot, signal: controller.signal, shared: include, visuals: passes > 0, schematic,
          stage: stage => update({stage}),
          consent: async actions => {
            const allow = await new Promise<boolean>(resolve => {
              const finish = (answer: boolean) => {
                controller.signal.removeEventListener("abort", cancel);
                update({consent: undefined});
                resolve(answer);
              };
              const cancel = () => finish(false);
              controller.signal.addEventListener("abort", cancel, {once: true});
              update({stage: "Local results · " + actions, consent: finish});
            });
            controller.signal.throwIfAborted();
            if (!allow) return false;
            if (editBase().stamp !== snapshot.stamp || contextLabel() !== label ||
              JSON.stringify(getSaveJson()) !== JSON.stringify(snapshot.project)) {
              update({error: "The circuit changed. Send a new message to share the current circuit."});
              return false;
            }
            context = details();
            newDesign = false;
            update({attachment: label});
            return true;
          },
          next: async review => {
            // Follow-ups work on a draft, even one that started from an empty board.
            if (include && newDesign) {
              context = details();
              newDesign = false;
            }
            if (!context || budget === undefined) return "Usage could not be confirmed. No further requests sent.";
            if (budget < 1) return "This message reached its credit limit. No further requests sent.";
            try {
              const body = chatBody("design", question, entries, context, false, budget, review, search);
              const result = await chat(crypto.randomUUID(), body, controller.signal, update, true);
              controller.signal.throwIfAborted();
              account(result);
              return result;
            } catch (error) {
              controller.signal.throwIfAborted();
              return "AI follow-up incomplete. " + errorMessage(error);
            }
          },
        });
        reply = outcome.reply;
        if (outcome.tools) update({tools: outcome.tools});
        if (outcome.link) update({link: outcome.link});
        if (outcome.problem) update({error: outcome.problem});
      }
      if (snapshot?.project.schematic && reply.steps && (layoutPlan(reply.steps) ||
        (context?.board === "schematic" && passes && placementRequest(reply.steps)))) {
        const original = snapshot.project.schematic;
        let drawing = original;
        let steps = reply.steps;
        let problem = "";
        const reviews = context?.board === "schematic" ? passes : 0;
        for (let pass = 0; pass <= reviews; pass++) {
          if (layoutPlan(steps)) {
            update({stage: "Checking schematic connections…"});
            try {
              const project = drawing === original ? snapshot.project : {
                ...snapshot.project, schematic: drawing, requirements: schematicRequirements(drawing, snapshot.project.requirements?.validate),
              };
              drawing = await previewLayout(project, steps, controller.signal);
              problem = "";
            } catch (error) {
              controller.signal.throwIfAborted();
              problem = error instanceof Error ? error.message : "Layout failed.";
            }
          }
          if (pass === reviews) break;
          if (!reply.usage || !budget || budget < 1) {
            problem += " Review skipped. This message reached its credit limit.";
            break;
          }
          update({stage: "Reviewing schematic · " + (pass + 1) + " of " + reviews + "…"});
          try {
            const review = await layoutReview(drawing, drawing !== original, !!problem);
            const next = chatBody("design", question, entries, context, false, budget, review, search);
            const result = await chat(crypto.randomUUID(), next, controller.signal, undefined, true);
            controller.signal.throwIfAborted();
            account(result);
            if (result.text) reply.text = [reply.text, result.text].filter(Boolean).join("\n\n");
            if (!result.steps || !layoutPlan(result.steps) || JSON.stringify(steps) === JSON.stringify(result.steps)) break;
            steps = result.steps;
          } catch (error) {
            controller.signal.throwIfAborted();
            problem += " Review incomplete. " + errorMessage(error);
            break;
          }
        }
        if (JSON.stringify(original) !== JSON.stringify(drawing)) {
          update({drawing: {project: {...snapshot.project, schematic: drawing}, stamp: snapshot.stamp}});
        } else if (!problem && (!reply.text || layoutPlan(steps))) problem = "The schematic layout is unchanged.";
        if (problem) update({error: problem});
      } else if (snapshot && reply.steps) {
        // A running older trial can still show the local results before it is restarted.
        update({tools: {...snapshot, steps: reply.steps}});
      } else if (base && reply.proposal) {
        let preview: Preview | undefined;
        let problem: string | undefined;
        let note = "";
        for (let pass = 0; pass <= passes; pass++) {
          update({stage: pass ? "Checking revised design…" : "Placing parts and routing…"});
          try {
            preview = await previewEdits(base.project, reply.proposal, {
              reserved: base.reserved, newDesign, quality, layout: reply.layout, signal: controller.signal,
            });
            problem = undefined;
          } catch (e) {
            controller.signal.throwIfAborted();
            preview = undefined;
            problem = e instanceof Error ? e.message : "Couldn’t preview these changes.";
          }
          if (pass === passes || (!problem && !preview?.parts.length && !preview?.wires.length)) break;
          controller.signal.throwIfAborted();
          update({stage: `Reviewing board layout · ${pass + 1} of ${passes}…`});
          try {
            if (!reply.usage || !budget || budget < 1) {note = "Review skipped. This message reached its credit limit."; break;}
            const review = await reviewData(reply, preview, problem);
            controller.signal.throwIfAborted();
            const next = chatBody("design", question, entries, context, newDesign, budget, review, search);
            const result = await chat(crypto.randomUUID(), next, controller.signal, undefined, true);
            controller.signal.throwIfAborted();
            account(result);
            if (!result.proposal) {
              reply.text += "\n\n**Review** · " + result.text;
              break;
            }
            if (JSON.stringify(reply.proposal) === JSON.stringify(result.proposal) &&
              JSON.stringify(reply.layout) === JSON.stringify(result.layout)) break;
            reply = result;
            update({...reply, stage: "Applying corrections to preview…"});
          } catch (e) {
            controller.signal.throwIfAborted();
            note = "AI review incomplete. " + errorMessage(e);
            break;
          }
        }
        if (preview) update({review: {preview, stamp: base.stamp}});
        if (problem || note) update({error: [problem && "No changes made. " + problem, note].filter(Boolean).join(" ")});
      }
      update({status: "done", ...reply});
    } catch (error) {
      update({status: "failed", error: controller.signal.aborted
        ? "Reply stopped. This request may still use credits." : errorMessage(error)});
      setDraft(text => text || question);
    } finally {
      request.current = null;
      // Reconcile actual spending and any admin changes, including after a stopped turn.
      refresh();
    }
  }

  return (
    <>
      <div className="ai-heading">
        <Icon name="sparkle"/><h2>AI assistant</h2>
        <span className="ai-credits" title={credits.details}>{credits.left}</span>
        {!!turns.length && <button className="btn-quiet" disabled={running} title="New chat" aria-label="New chat"
          onClick={() => {setTurns([]); setDraft(""); input.current?.focus();}}><Icon name="plus"/></button>}
        <button className="btn-quiet" title="Close assistant" aria-label="Close assistant" onClick={close}><Icon name="x"/></button>
      </div>
      {user.trial && <div className="ai-account">
        <span><b>{user.trial === "live" ? "Live" : "Simulated"}</b> · {user.email}</span>
      </div>}
      <div className="ai-log" ref={log} role="log" aria-label="Conversation" aria-busy={running}
        onScroll={e => {
          const el = e.currentTarget;
          follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
        }}>
        {!turns.length && <div className="ai-welcome">
          <h3>What are you working on?</h3>
          <p>{editTask && schematic ? "Ask about the circuit, change connections or tidy the drawing." : editTask && editable
            ? "Describe a circuit to build, ask about the one on your board or search for parts."
            : "Ask about the editor or search for a part by name."}</p>
        </div>}
        {turns.map(turn => <div className="ai-turn" key={turn.key}>
          <div className="ai-question">{turn.question}{turn.attachment && <small>{turn.attachment}</small>}</div>
          {turn.results && !turn.review && turn.status === "done" && <Matches results={turn.results} close={close}/>}
          {turn.text && <Answer text={turn.text}/>}
          {/* Keep sources from intermediate replies when a design review replaces the answer. */}
          {turn.webSources?.filter(url => !turn.text.includes(`](${url})`)).map(url =>
            <a className="ai-source" key={url} href={url} target="_blank" rel="noopener noreferrer">
              Source · {new URL(url).hostname}
            </a>)}
          {turn.status === "running" && (turn.searching ? <p role="status">Searching the web…</p>
            : turn.proposal || turn.stage ? <p role="status">{turn.stage || "Checking changes…"}</p>
            : !turn.text && <p role="status">Thinking…</p>)}
          {turn.status === "running" && turn.consent && <section className="ai-review" aria-label="Share circuit details">
            <p>Let the AI use parts, wiring, checks and notes from this project
              {passes ? ", including layout images after edits," : ""} for this message? Follow-ups count toward this message’s credit limit.</p>
            <div className="ai-controls">
              <button onClick={() => turn.consent?.(false)}>Keep local</button>
              <button className="btn-accent" onClick={() => turn.consent?.(true)}>Share and continue</button>
            </div>
          </section>}
          {turn.status === "done" && turn.drawing && <LayoutPreview draft={turn.drawing} close={close}/>}
          {turn.status === "done" && turn.tools && <EditorTools request={turn.tools} close={close}/>}
          {turn.status === "done" && turn.link && <EditorTools request={turn.link} close={close}/>}
          {turn.status === "done" && turn.review && <Proposal review={turn.review}/>}
          {turn.searchSkipped && <p className="ai-attached">A review skipped web search to stay within the credit limit.</p>}
          {turn.error && <p className="ai-warning" role="alert">{turn.error}</p>}
        </div>)}
      </div>
      <form className="ai-compose" onSubmit={e => {e.preventDefault(); void send();}}>
        {editTask && !user.editorFeedback && <p className="ai-warning" role="status">
          This AI service only displays tool results locally. {user.trial
            ? "Restart the trial to enable AI follow-ups. Trial usage and settings will reset."
            : "Update the service to enable AI follow-ups."}
        </p>}
        {credits.blocked && !running && <div className="ai-access" role="status">
          {credits.blocked} <button type="button" onClick={refresh}>Refresh</button>
        </div>}
        <div className="ai-options">
          <label className="ai-context"><input type="checkbox" checked={include} disabled={running} onChange={e => {
            setInclude(e.target.checked);
            setDetailsIncluded(e.target.checked);
          }}/>
            Include circuit details</label>
          <label className="ai-context" title="Let OpenAI search public sources when useful. Searches use credits too.">
            <input type="checkbox" checked={!!user.webSearch && webSearch} disabled={running || !user.webSearch}
              onChange={e => setWebSearch(e.target.checked)}/>Web search
          </label>
        </div>
        {!user.webSearch && <p className="ai-attached">
          {user.trial ? "Restart the trial for web search. Trial usage and settings will reset." : "Update the AI service for web search."}
        </p>}
        {editTask ? <p className="ai-attached">{include
          ? "The AI can inspect parts, wiring, checks and notes across both views. " +
            (passes ? "It reviews layout images after edits. " : "") + "Changes need your approval."
          : "Your circuit stays local unless you choose to share it."}</p>
          : include && <p className="ai-attached">Selected parts, nets and checks from {label}</p>}
        <div className="ai-input">
          <textarea ref={input} rows={3} maxLength={2400} aria-label="Message" value={draft}
            placeholder="Ask about your circuit…" onChange={e => setDraft(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && !phone) {
                e.preventDefault();
                if (!e.repeat) void send();
              }
            }}/>
          <div className="ai-controls">
            {editTask ? <select aria-label="Design quality" value={quality} disabled={running}
              onChange={e => setQuality(e.target.value as Quality)}>
              <option value="fast">Fast</option>
              <option value="balanced">Balanced</option>
              <option value="thorough">Thorough</option>
            </select> : <span/>}
            {running ? <button key="stop" type="button" onClick={e => {
              // Cancellation can restore the draft and render Send during this same click.
              e.preventDefault();
              request.current?.abort();
            }}>Stop</button>
              : <button key="send" className="btn-accent" type="submit" disabled={!draft.trim() || !available}>
                Send <svg className="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M12 20V4m-7 7 7-7 7 7"/></svg>
              </button>}
          </div>
        </div>
        {editTask && <details className="ai-budget">
          <summary>{passes ? "Up to " + passes + " layout reviews" : "No visual review"} · up to {limits[quality]} credits</summary>
          <label>Max credits per message <input type="number" min="0.1" max="10000" step="0.1"
            required disabled={running} value={limits[quality]} onChange={e => setLimits({...limits, [quality]: e.target.value})}/></label>
          <p>Web searches, tool follow-ups and reviews count toward this limit. Estimated credits are reserved before each call.</p>
        </details>}
        <p className="ai-disclosure">{editTask && passes > 0 && "Review shares the proposed circuit diagram and checks. " }{user.trial === "mock" ? "Simulated replies. Nothing is billed."
          : "Send shares your message, recent chat and any included details with OpenAI. Each reply uses credits."}
          {user.webSearch && webSearch && user.trial !== "mock" && " Search queries may go to third parties."}</p>
      </form>
    </>
  );
}
