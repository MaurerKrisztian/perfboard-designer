import {ComponentProps, DragEvent, ReactNode, useEffect, useMemo, useRef, useState} from "react";
import {PublishOpenedFrom, reportUsage} from "../../features/analytics";
import {askConfirm} from "../../features/ask-dialog";
import {
  addPhotos, changeDraft, discardDraft, draftProblem, openDraft, postOf, publishDraft, publishedAlready, realPhotos,
} from "../../features/build-posts/build-posts";
import {boardChanged, draftBoard} from "../../features/build-posts/post-draft";
import type {PublishedPost} from "../../features/build-posts/build-posts-api";
import {openProject} from "../../features/project/current-project";
import {listStoredProjects} from "../../features/project/project-store";
import {getSaveJson} from "../../features/project/save-project";
import {boardFacts, boardProblem, POST_LIMITS, postChecks, PostField, tidyPostText} from "../../project-file/build-post";
import type {ProjectFile} from "../../project-file/project-file";
import {AccountState} from "../../state/AccountState";
import {BuildPostState, PostDraft} from "../../state/BuildPostState";
import {ProjectState} from "../../state/ProjectState";
import {Icon} from "../components/Icon";
import {Modal} from "../components/Modal";
import {openDialog} from "../dialogs/dialog-store";
import {GoogleButton} from "../dialogs/SignInDialog";
import {useEditor} from "../hooks/use-editor";
import {cx} from "../lib/class-names";
import {BoardPoser} from "./BoardPoser";
import {ChooseProject} from "./ChooseProject";
import {PostCard} from "./PostCard";
import {PostPictures} from "./PostPictures";
import {PostStory} from "./PostStory";
import {PostTags} from "./PostTags";
import {PublishedBuild} from "./PublishedBuild";
import "./posts.css";

// Publish build (docs/build-posts.md): the open project's board, with photos and a story, as a page of its own on the
// builds site. Written on the left; on the right the card it becomes and what it still needs. Everything is a draft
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
  const element = document.getElementById(FIELD_IDS[field]) ??
    (field === "story" ? document.querySelector<HTMLButtonElement>("#postStoryMode button") : null);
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
      if (built) changeDraft({built: true});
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
      onProjectOpened={openAnother} onPublished={answer => setPublished({...answer, board: shown, summary: tidyPostText(draft).summary, built: draft.built, updated: !!draft.post})}/>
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
  const [posing, setPosing] = useState(false);
  const [dropping, setDropping] = useState(false);
  const [photoProblems, setPhotoProblems] = useState<string[]>([]);
  // How much of it has been sent, while it's being published.
  const [sent, setSent] = useState<number>();
  const [problem, setProblem] = useState("");
  const busy = sent !== undefined;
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
      void addPhotos(pictures).then(setPhotoProblems);
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, []);

  const publish = async () => {
    const missing = draftProblem(draft, parts);
    if (missing) {
      setProblem(missing);
      const check = postChecks(words, {photos: realPhotos(draft), parts}).find(each => each.needed && !each.done);
      if (check) showField(check.field);
      return;
    }
    setProblem("");
    setSent(0);
    const stop = sending.current = new AbortController();
    try {
      onPublished(await publishDraft(current, setSent, stop.signal));
    } catch (err) {
      if (!stop.signal.aborted) {
        console.error(err);
        setProblem(err instanceof Error ? err.message : String(err));
      }
      setSent(undefined);
    }
  };

  // Closed while it's on its way, nobody would see that it's published, or that it wasn't.
  const close = async () => {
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
      void addPhotos([...e.dataTransfer.files]).then(setPhotoProblems);
    },
  };

  return (
    <div className={cx("publish-drop", dropping && "is-dropping")} {...dropped}>
      <Modal title={title} className="publish-card is-wide" onClose={() => void close()} onEscape={posing ? () => setPosing(false) : undefined}>
        {posing && <BoardPoser board={board} pose={draft.photos.find(photo => photo.render)?.render?.pose} onDone={() => setPosing(false)}/>}
        <div className="publish-body" hidden={posing} inert={busy}>
          <div className="publish-form">
            <BoardOfPost changed={changed} draft={draft} board={current} onProjectOpened={onProjectOpened}/>
            <section className="post-field">
              <div className="post-field-head">
                <h3>Pictures</h3>
                <span className="share-note">The first is the cover. Nothing beats a photo of the real thing.</span>
              </div>
              <PostPictures photos={draft.photos} problems={photoProblems} onProblems={setPhotoProblems} onPose={() => setPosing(true)}/>
            </section>
            <TextField id="postTitle" label="Title" value={draft.title} limit={POST_LIMITS.title} className="is-title"
              placeholder="Stereo amplifier that doesn't hum" onChange={title => changeDraft({title})}/>
            <TextField id="postSummary" label="In one line" hint="What it does, for the gallery and search results." value={draft.summary} limit={POST_LIMITS.summary}
              placeholder="Two channels of 14 W on one perfboard, with a star ground." onChange={summary => changeDraft({summary})}/>
            <section className="post-field"><PostStory story={draft.story} board={board} needsStory={!realPhotos(draft)}/></section>
            <section className="post-field">
              <label htmlFor="postTags">Tags</label>
              <PostTags draft={draft} board={board}/>
            </section>
            <label className={cx("post-built", draft.built && "is-on")}>
              <input type="checkbox" checked={draft.built} onChange={e => changeDraft({built: e.target.checked})}/>
              <i aria-hidden="true"/>
              <span><strong>I've built it and it works</strong><span>Leave it off for a design nobody has soldered yet.</span></span>
            </label>
            <TextField id="postAuthor" label="Your name" hint="Shown with your builds. Your Google name and email never are." value={draft.author}
              limit={POST_LIMITS.author} placeholder="Ada" onChange={author => changeDraft({author})}/>
          </div>
          <aside className="publish-aside">
            <PostCard cover={draft.photos[0]?.url} boardType={facts.type} built={draft.built} title={words.title} summary={words.summary} author={words.author}/>
            <Checklist draft={draft} parts={parts}/>
            <p className="share-note">
              The page also has the board in 3D, its wiring, its parts list and step by step build guide, all made for you.
            </p>
          </aside>
        </div>
        <PublishFooter updatingBoard={draft.updateBoard && changed} draft={draft} sent={sent} problem={problem} hidden={posing} onPublish={() => void publish()} onRestart={onProjectOpened}/>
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

// What it needs to be published, and what would make it better: LEDs that light up as it's done.
function Checklist({draft, parts}: {draft: PostDraft; parts: number}) {
  const checks = postChecks(tidyPostText(draft), {photos: realPhotos(draft), parts}).filter(check => check.field !== "board");
  return (
    <ul className="post-checks">
      {checks.map(check => (
        <li key={check.label}>
          <button type="button" className={cx(check.done && "is-done", check.needed && "is-needed")} onClick={() => showField(check.field)}>
            <i aria-hidden="true"/>
            <span>{check.label}</span>
            <span className="sr-only">{check.done ? "done" : "to do"}</span>
            {!check.needed && !check.done && <em>makes it better</em>}
          </button>
        </li>
      ))}
    </ul>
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
    return <p className="share-note post-board-note"><Icon name="check"/>The published board is up to date.</p>;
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
    </section>
  );
}

function PublishFooter({draft, updatingBoard, sent, problem, hidden, onPublish, onRestart}: {
  draft: PostDraft;
  updatingBoard: boolean;
  sent?: number;
  problem: string;
  hidden: boolean;
  onPublish: () => void;
  onRestart: () => void;
}) {
  const status = useEditor(() => AccountState.status);
  const preparing = useEditor(() => BuildPostState.preparing > 0);
  const busy = sent !== undefined;

  const startOver = async () => {
    if (await askConfirm("Start again?", draft.post ? "What you've changed here will be gone. The published build stays as it is." : "What you've written and the photos here will be gone.", "Start again", true)) {
      discardDraft();
      onRestart();
    }
  };

  return (
    <div className="modal-footer publish-footer" hidden={hidden}>
      {busy ? (
        <div className="publish-progress" role="status">
          <span>{sent < 1 ? `Sending your build… ${Math.round(sent * 100)}%` : "Making its page…"}</span>
          <i><b style={{width: `${Math.max(4, sent * 100)}%`}}/></i>
        </div>
      ) : problem ? <span className="share-note is-warning" role="alert">{problem}</span> : (
        <span className="share-note">
          {!draft.projectId ? "Save your changes before leaving this build. " : status === "signed-in" ? "Draft text is saved here. Photos stay until you switch builds or reload. " : "It's all kept here while you sign in. "}
          <button type="button" className="share-text-btn" onClick={() => void startOver()}>Start again</button>
        </span>
      )}
      {status === "signed-out" ? <GoogleButton source="publish"/> : (
        <button type="button" className="btn-primary publish-btn" disabled={busy || preparing || status === "checking"} onClick={onPublish}>
          {!draft.post ? "Publish it" : updatingBoard ? "Update board and post" : "Save post"}
        </button>
      )}
    </div>
  );
}
