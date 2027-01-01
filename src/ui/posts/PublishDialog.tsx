import {lazy, Suspense, ComponentProps, DragEvent, ReactNode, useEffect, useMemo, useRef, useState} from "react";
import {PublishOpenedFrom, reportUsage} from "../../features/analytics";
import {AccountError} from "../../features/account/account-api";
import {askConfirm} from "../../features/ask-dialog";
import {
  addPhotos, changeDraft, discardDraft, draftProblem, loadLatestBuild, openDraft, postOf, publishDraft, publishedAlready, realPhotos,
} from "../../features/build-posts/build-posts";
import {boardChanged, draftBoard} from "../../features/build-posts/post-draft";
import type {PublishedPost} from "../../features/build-posts/build-posts-api";
import {openProject} from "../../features/project/current-project";
import {listStoredProjects, readProjectPost} from "../../features/project/project-store";
import {getSaveJson} from "../../features/project/save-project";
import {boardFacts, boardProblem, BUILD_STAGES, FEEDBACK_LABEL, POST_LIMITS, STAGE_LABELS, postChecks, PostField, tidyPostText} from "../../project-file/build-post";
import type {ProjectFile} from "../../project-file/project-file";
import {AccountState} from "../../state/AccountState";
import {BuildPostState, PostDraft} from "../../state/BuildPostState";
import {ProjectState} from "../../state/ProjectState";
import {Icon} from "../components/Icon";
import {Modal} from "../components/Modal";
import {SegmentedControl} from "../components/SegmentedControl";
import {openDialog} from "../dialogs/dialog-store";
import {GoogleButton} from "../dialogs/SignInDialog";
import {useEditor} from "../hooks/use-editor";
import {cx} from "../lib/class-names";
import {BoardPoser} from "./BoardPoser";
import {ChooseProject} from "./ChooseProject";
import type {PreviewMode} from "./BuildPreview";
import {PostPictures} from "./PostPictures";
import {PostStory} from "./PostStory";
import {PostTags} from "./PostTags";
import {PublishedBuild} from "./PublishedBuild";
import "./posts.css";

const Preview = lazy(() => import("./BuildPreview").then(module => ({default: module.BuildPreview})));
const VIEWS: {value: PreviewMode; label: string}[] = [
  {value: "page", label: "Page"}, {value: "mobile", label: "Mobile"}, {value: "card", label: "Gallery card"},
];

// Publish build (docs/build-posts.md): the open project's board, with photos and a story, as a page of its own on the
// builds site. The preview shares the site's article and gallery card templates. Everything is a draft
// (src/features/build-posts/build-posts.ts) that stays when the dialog closes, so nothing asks before it does.
// Anyone can write one; signing in is the last step.

export function openPublishDialog(from: PublishOpenedFrom, postId?: string) {
  reportUsage({name: "publish_open", publish_from: from});
  openDialog({kind: "publish", postId, built: from === "build_done"});
}

// Where each field a check is about is on the page.
const FIELD_IDS: Record<PostField, string> = {
  title: "postTitle", summary: "postSummary", story: "postStory", author: "postAuthor", photos: "postPhotos", tags: "postTags", board: "postPhotos",
};

function showField(field: PostField) {
  const element = document.getElementById(FIELD_IDS[field]);
  element?.scrollIntoView({block: "center", behavior: "smooth"});
  element?.focus({preventScroll: true});
}

export function PublishDialog({postId, built, onClose}: {postId?: string; built?: boolean; onClose: () => void}) {
  const draft = useEditor(() => BuildPostState.draft);
  const status = useEditor(() => AccountState.status);
  const [board, setBoard] = useState(getSaveJson);
  const [problem, setProblem] = useState("");
  const [published, setPublished] = useState<Omit<ComponentProps<typeof PublishedBuild>, "onClose">>();
  const [loading, setLoading] = useState(true);
  // Counted up to open the draft again: another project was chosen, or the last go failed.
  const [turn, setTurn] = useState(0);
  const parts = boardFacts(board).parts;
  // One that's published already can still have its words changed.
  const isPublished = !!postId || (!!ProjectState.current && !!postOf(ProjectState.current.id));
  const needsBoard = !isPublished && parts < POST_LIMITS.parts;
  const tooBig = isPublished ? undefined : boardProblem(board);

  // Again once they're signed in: what the account has published decides whether this is a new one.
  useEffect(() => {
    if (needsBoard || tooBig || status === "checking") return;
    let current = true;
    setLoading(true);
    openDraft(postId).then(() => {
      if (!current) return;
      setProblem("");
      if (built && !BuildPostState.draft?.post && BuildPostState.saveStatus === "idle") changeDraft({stage: "built"});
    }, (err: unknown) => {
      if (current) setProblem(err instanceof Error ? err.message : String(err));
    }).finally(() => { if (current) setLoading(false); });
    return () => {
      current = false;
    };
  }, [postId, built, status, needsBoard, tooBig, turn]);

  const openAnother = () => {
    setBoard(getSaveJson());
    setTurn(turn + 1);
  };

  if (published) return <PublishedBuild {...published} onClose={onClose}/>;
  const title = draft?.post || postId ? "Update your build" : "Publish your build";
  const shell = (content: ReactNode, wide = false) => (
    <Modal title={title} className={cx("publish-card", wide && "is-wide")} onClose={onClose}>{content}</Modal>
  );
  if (needsBoard) return shell(<ChooseProject onChosen={openAnother} onClose={onClose}/>);
  if (tooBig) return shell(<div className="modal-body post-empty"><h2>That's a lot of board</h2><p role="alert">{tooBig}</p></div>);
  if (status !== "checking" && (postId ? status === "signed-out" : publishedAlready())) {
    return shell(
      <div className="modal-body post-empty">
        <h2>Sign in to edit this build</h2>
        <p>Use the account that published it to update the board, story or photos.</p>
        <GoogleButton source="publish"/>
      </div>);
  }
  if (problem) {
    return shell(
      <div className="modal-body post-empty">
        <h2>That didn't work</h2>
        <p role="alert">{problem}</p>
        <button className="btn-primary" onClick={() => { setProblem(""); setTurn(turn + 1); }}>Try again</button>
      </div>);
  }
  if (loading || !draft) return shell(<div className="modal-body post-empty"><p role="status">Getting your build ready…</p></div>);
  const shown = draftBoard(draft, board);
  return (
    <PublishForm draft={draft} board={shown} current={board} title={title} onClose={onClose}
      onProjectOpened={openAnother} onPublished={answer => setPublished({...answer, board: shown, summary: tidyPostText(draft).summary, updated: !!draft.post})}/>
  );
}

function PublishForm({draft, board, current, title, onClose, onProjectOpened, onPublished}: {
  draft: PostDraft;
  board: ProjectFile;
  current: ProjectFile;
  title: string;
  onClose: () => void;
  onProjectOpened: () => void;
  onPublished: (answer: PublishedPost) => void;
}) {
  const [full, setFull] = useState(false);
  const [mode, setMode] = useState<PreviewMode>(() => matchMedia("(max-width: 860px)").matches ? "mobile" : "page");
  const [custom, setCustom] = useState(false);
  const expand = () => {
    setCustom(true);
    requestAnimationFrame(() => document.getElementById("postExtras")?.scrollIntoView({block: "start"}));
  };
  const [posing, setPosing] = useState(false);
  const [dropping, setDropping] = useState(false);
  const [photoProblems, setPhotoProblems] = useState<string[]>([]);
  // How much of it has been sent, while it's being published.
  const [sent, setSent] = useState<number>();
  const [problem, setProblem] = useState("");
  const [conflict, setConflict] = useState<string>();
  const [refreshing, setRefreshing] = useState(false);
  const busy = sent !== undefined || refreshing;
  const sending = useRef<AbortController | null>(null);
  const words = tidyPostText(draft);
  const facts = boardFacts(board);
  const {parts} = facts;
  const changed = useMemo(() => !!draft.post && boardChanged(draft.post, current), [draft.post, current]);

  // A picture on the clipboard goes with the others, wherever the cursor is.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const pictures = [...(e.clipboardData?.files ?? [])].filter(file => file.type.startsWith("image/"));
      if (!pictures.length) return;
      e.preventDefault();
      expand();
      setFull(false);
      void addPhotos(pictures).then(setPhotoProblems);
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, []);

  const loadLatest = async () => {
    if (!conflict || !await askConfirm("Load the latest build?", "This replaces your unsaved post edits and photos with the published copy. Your project in the designer stays as it is.", "Load latest", true)) return;
    setRefreshing(true);
    try {
      await loadLatestBuild(conflict);
      setConflict(undefined);
      setProblem("");
      setPhotoProblems([]);
      setFull(false);
    } catch (err) {
      setProblem(err instanceof Error ? err.message : String(err));
    } finally {
      setRefreshing(false);
    }
  };

  const publish = async () => {
    const missing = draftProblem(draft, parts);
    if (missing) {
      setProblem(missing);
      const check = postChecks(words, {photos: realPhotos(draft), parts}).find(each => each.needed && !each.done);
      setFull(false);
      if (check) requestAnimationFrame(() => showField(check.field));
      return;
    }
    setProblem("");
    setSent(0);
    const stop = sending.current = new AbortController();
    try {
      onPublished(await publishDraft(current, setSent, stop.signal));
    } catch (err) {
      if (!stop.signal.aborted) {
        if (err instanceof AccountError && err.status === 409 && typeof err.body?.conflictId === "string") {
          setConflict(err.body.conflictId);
        } else console.error(err);
        setProblem(err instanceof Error ? err.message : String(err));
      }
      setSent(undefined);
    }
  };

  // Closed while it's on its way, nobody would see that it's published, or that it wasn't.
  const close = async () => {
    if (refreshing) return;
    if (!busy) return onClose();
    if (await askConfirm("Stop publishing?", "It's still being sent. Your words and photos stay here, so you can publish it later.", "Stop", true)) sending.current?.abort();
  };

  // A photo let go anywhere on the dialog is for the build. The page would open it as a project (ProjectFileDrop.tsx).
  const files = (e: DragEvent) => e.dataTransfer.types.includes("Files");
  const over = (e: DragEvent) => {
    if (!files(e)) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "copy";
    setDropping(true);
  };
  const dropped = {
    onDragEnter: over, onDragOver: over,
    onDragLeave: (e: DragEvent) => {
      if (!files(e)) return;
      e.stopPropagation();
      if (!(e.relatedTarget instanceof Node) || !e.currentTarget.contains(e.relatedTarget)) setDropping(false);
    },
    onDrop: (e: DragEvent) => {
      if (!files(e)) return;
      e.preventDefault();
      e.stopPropagation();
      setDropping(false);
      expand();
      setFull(false);
      void addPhotos([...e.dataTransfer.files]).then(setPhotoProblems);
    },
  };

  return (
    <div className={cx("publish-drop", dropping && "is-dropping")} {...dropped}>
      <Modal title={title} className={cx("publish-card is-wide", full && "is-previewing")} onClose={() => void close()}
        onEscape={posing ? () => setPosing(false) : full ? () => setFull(false) : undefined}>
        {posing && <BoardPoser board={board} pose={draft.photos.find(photo => photo.render)?.render?.pose} onDone={() => setPosing(false)}/>}
        <div className="publish-body" hidden={posing} inert={busy}>
          <div className="publish-form">
            <BoardOfPost changed={changed} draft={draft} board={current} onProjectOpened={onProjectOpened}/>
            <TextField id="postTitle" label="Title" value={draft.title} limit={POST_LIMITS.title} className="is-title"
              placeholder="Stereo amplifier that doesn't hum" onChange={title => changeDraft({title})}/>
            <TextField id="postSummary" label="In one line" hint="What it does, for the gallery and search results." value={draft.summary} limit={POST_LIMITS.summary}
              placeholder="Two channels of 14 W on one perfboard, with a star ground." onChange={summary => changeDraft({summary})}/>
            <fieldset className="post-stages">
              <legend>Project status</legend>
              {BUILD_STAGES.map(stage => (
                <label key={stage} className={`stage-${stage}`}>
                  <input type="radio" name="postStage" checked={draft.stage === stage} onChange={() => changeDraft({stage})}/>
                  <span>{STAGE_LABELS[stage]}</span>
                  <small>{stage === "progress" ? "Still designing" : stage === "ready" ? "Design complete, untested" : "Assembled and tested"}</small>
                </label>
              ))}
            </fieldset>
            <label className={cx("post-built", "stage-feedback", draft.feedback && "is-on")}>
              <input type="checkbox" checked={draft.feedback} onChange={e => changeDraft({feedback: e.target.checked})}/>
              <i aria-hidden="true"/>
              <span><strong>{FEEDBACK_LABEL}</strong><span>Invite suggestions at any stage.</span></span>
            </label>
            {draft.feedback && <TextField id="postQuestion" label="What would you like help with?" hint="Optional"
              limit={{min: 0, max: POST_LIMITS.question}} value={draft.question ?? ""} placeholder="Is the grounding around U1 correct?"
              onChange={question => changeDraft({question})}/>}
            {!draft.post && draft.projectId && readProjectPost(draft.projectId).remixOf &&
              <p className="share-note">This copy will credit the original community build if it’s still public.</p>}
            <TextField id="postAuthor" label="Your name" hint="Public on all your builds." value={draft.author}
              limit={POST_LIMITS.author} placeholder="Ada" onChange={author => changeDraft({author})}/>
            <button type="button" className="post-customize" aria-expanded={custom} aria-controls="postExtras" onClick={() => custom ? setCustom(false) : expand()}>
              <Icon name="pencil"/>
              <span><strong>Customize post</strong>
                <small>{draft.photos.length} {draft.photos.length === 1 ? "picture" : "pictures"} · {draft.story.trim() ? "Story included" : "Add a story"} · {draft.tags.length} {draft.tags.length === 1 ? "tag" : "tags"}</small>
              </span>
              <Icon name={custom ? "chevron-up" : "chevron-down"}/>
            </button>
            <div className="post-extras" id="postExtras" hidden={!custom}>
              <section className="post-field">
                <div className="post-field-head">
                  <h3>Pictures</h3>
                  <span className="share-note">The first is the cover. Photos are optional.</span>
                </div>
                <PostPictures photos={draft.photos} problems={photoProblems} onProblems={setPhotoProblems} onPose={() => setPosing(true)}/>
              </section>
              <section className="post-field"><PostStory story={draft.story} photos={draft.photos}/></section>
              <section className="post-field">
                <label htmlFor="postTags">Tags</label>
                <PostTags draft={draft} board={board}/>
              </section>
            </div>
            <p className="share-note">Publishing shares a copy of the project, including its wiring, parts list and build guide.</p>
          </div>
          <aside className="publish-aside">
            <div className="preview-tools">
              <strong>Private preview</strong>
              <SegmentedControl options={VIEWS} value={mode} onChange={setMode}/>
              <button type="button" className="btn expand-preview" onClick={() => setFull(!full)}>
                <Icon name={full ? "pencil" : "eye"}/>{full ? "Back to edit" : "Full preview"}
              </button>
            </div>
            <Suspense fallback={<p role="status">Loading preview…</p>}>
              <Preview revising={draft.updateBoard && changed} full={full} draft={draft} board={board} mode={mode}/>
            </Suspense>
          </aside>
        </div>
        <PublishFooter reload={conflict ? () => void loadLatest() : undefined} refreshing={refreshing} full={full} onToggle={() => setFull(!full)} onClose={() => void close()} updatingBoard={draft.updateBoard && changed} draft={draft} sent={sent} problem={problem} hidden={posing} onPublish={() => void publish()} onRestart={onProjectOpened}/>
      </Modal>
    </div>
  );
}

function TextField({id, label, hint, value, limit, placeholder, className, onChange}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  limit: {min: number; max: number};
  placeholder: string;
  className?: string;
  onChange: (value: string) => void;
}) {
  const left = limit.max - value.length;
  return (
    <section className="post-field">
      <div className="post-field-head">
        <label htmlFor={id}>{label}</label>
        {hint && <span className="share-note">{hint}</span>}
        {left <= limit.max * 0.25 && <span className="post-left" aria-live="polite">{left} left</span>}
      </div>
      <input id={id} type="text" className={cx("post-input", className)} value={value} minLength={limit.min} maxLength={limit.max} placeholder={placeholder} autoComplete="off"
        onChange={e => onChange(e.target.value)}/>
    </section>
  );
}

// A build that's published already: whether its board is replaced by the project's as it is now.
function BoardOfPost({draft, changed, board, onProjectOpened}: {changed: boolean; draft: PostDraft; board: ProjectFile; onProjectOpened: () => void}) {
  const {post, projectId, updateBoard} = draft;
  if (!post) return null;
  const original = !projectId && listStoredProjects().find(({id}) => id === post.projectId);
  const current = ProjectState.current;
  const {parts, wires} = boardFacts(board);
  const canReplace = changed && current && parts >= POST_LIMITS.parts && !boardProblem(board);
  if (projectId && !changed) {
    return <p className="share-note post-board-note"><Icon name="check"/>The published board is up to date (version {post.revision ?? 1}).</p>;
  }
  return (
    <section className="post-field">
      {!projectId && (
        <div className="share-note post-board-note">
          <Icon name="board"/>
          {original ? <button type="button" className="share-text-btn" onClick={() => {
            if (openProject(original.id)) onProjectOpened();
          }}>Open “{original.name}” to update the board</button> : "The original project isn’t in this browser."}
          {!changed ? "The open board matches the published board." : !canReplace && "Open an updated project with at least two parts to use its board."}
        </div>
      )}
      {(projectId || canReplace) && (
        <label className={cx("post-built", updateBoard && "is-on")}>
          <input type="checkbox" checked={updateBoard} onChange={e => changeDraft({updateBoard: e.target.checked})}/>
          <i aria-hidden="true"/>
          <span>
            <strong>{projectId ? "Update board from" : "Replace published board with"} “{current?.name}”</strong>
            <span>{parts} parts · {wires} wires · {updateBoard ? "The 3D view, wiring and build guide will update." : "The published board will stay as it is."}</span>
          </span>
        </label>
      )}
      {changed && updateBoard && (
        <div className="post-revision">
          <label htmlFor="postRevision">Version {(post.revision ?? 1) + 1} · What changed? <small>Optional</small></label>
          <input id="postRevision" className="post-input" type="text" maxLength={POST_LIMITS.revisionNote}
            placeholder="Moved R1 and corrected the LED polarity" value={draft.revisionNote ?? ""}
            onChange={event => changeDraft({revisionNote: event.target.value})}/>
          <p className="share-note">Comments stay with their original version. {post.status === "live" && "The previous board will remain public in version history."}</p>
        </div>
      )}
    </section>
  );
}

function PublishFooter({draft, updatingBoard, sent, problem, hidden, onPublish, onRestart, full, onToggle, onClose, reload, refreshing}: {
  reload?: () => void;
  refreshing: boolean;
  full: boolean;
  onToggle: () => void;
  onClose: () => void;
  draft: PostDraft;
  updatingBoard: boolean;
  sent?: number;
  problem: string;
  hidden: boolean;
  onPublish: () => void;
  onRestart: () => void;
}) {
  const status = useEditor(() => AccountState.status);
  const saveStatus = useEditor(() => BuildPostState.saveStatus);
  const preparing = useEditor(() => BuildPostState.preparing > 0);
  const busy = sent !== undefined || refreshing;

  const startOver = async () => {
    if (await askConfirm("Start again?", draft.post ? "What you've changed here will be gone. The published build stays as it is." : "What you've written and the photos here will be gone.", "Start again", true)) {
      discardDraft();
      onRestart();
    }
  };

  return (
    <div className="modal-footer publish-footer" hidden={hidden}>
      {!busy && <button type="button" className="btn btn-quiet back-designer" onClick={onClose}><Icon name="chevron-left"/>Back to designer</button>}
      {refreshing ? <span role="status">Loading the latest build…</span> : sent !== undefined ? (
        <div className="publish-progress" role="status">
          <span>{sent < 1 ? `Sending your build… ${Math.round(sent * 100)}%` : "Making its page…"}</span>
          <i><b style={{width: `${Math.max(4, sent * 100)}%`}}/></i>
        </div>
      ) : problem ? <span className="share-note is-warning" role="alert">{problem}</span> : (
        <span className="share-note">
          {!draft.projectId && !draft.post ? "Draft stays in this tab. " : saveStatus === "error" ? "Couldn’t save this draft locally. "
            : saveStatus === "saving" ? "Saving… " : saveStatus === "saved" ? "Draft saved on this device. " : "Private draft. "}
          <button type="button" className="share-text-btn" onClick={() => void startOver()}>Start again</button>
        </span>
      )}
      {!busy && <button className="btn narrow-preview" type="button" onClick={onToggle}><Icon name={full ? "pencil" : "eye"}/>{full ? "Edit" : "Preview"}</button>}
      {status === "signed-out" ? <GoogleButton source="publish"/> : reload ? (
        <button type="button" className="btn-primary publish-btn" disabled={busy || preparing} onClick={reload}>Load latest</button>
      ) : (
        <button type="button" className="btn-primary publish-btn" disabled={busy || preparing || status === "checking"} onClick={onPublish}>
          {!draft.post ? "Publish it" : updatingBoard ? "Update board and post" : "Save post"}
        </button>
      )}
    </div>
  );
}
