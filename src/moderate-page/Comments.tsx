import {useCallback, useEffect, useState} from "react";
import {askConfirm} from "../features/ask-dialog";
import {COMMENT_REPORT_REASONS, CommentStatus} from "../project-file/build-post";
import {COMMENT_LISTS, CommentChange, CommentList, isSuspicious, ModeratedAuthor, ModeratedComment} from "../project-file/build-post-moderation";
import {Icon} from "../ui/components/Icon";
import {cx} from "../ui/lib/class-names";
import {useStore} from "../ui/lib/store";
import {Flags, Mark, Reports, Story} from "./BuildCard";
import {Bar} from "./BuildList";
import {desk, search, setAuthor} from "./desk";
import {deleteComment, fetchComments, sendCommentChange} from "./moderation-api";
import {CommentPictures} from "./Pictures";
import {ago, count, exactly} from "./words";

// What people write under builds: what waits for a moderator, what readers reported, and all the rest. One that's been
// dealt with stays where it is, with the way back, until the list is loaded again.

const LISTS: Record<CommentList, {label: string; nothing: string}> = {
  queue: {label: "To look at", nothing: "Nothing waits for you. Comments readers report show up here, and any that Settings holds back for you."},
  live: {label: "On the site", nothing: "Nobody has commented yet."},
  removed: {label: "Taken down", nothing: "Comments you take down are kept here."},
  all: {label: "All", nothing: "Nobody has commented yet."},
};
const STATUS: Record<CommentStatus, string> = {waiting: "Waiting for you", live: "On the site", removed: "Taken down"};

const isOut = (author: ModeratedAuthor) => author.blocked || author.banned;
// As the server sorts them (mcp/src/build-posts/moderation-lists.ts).
const isToLookAt = (comment: ModeratedComment) => !isOut(comment.author) && (comment.status === "waiting" || comment.reports.length > 0);
const belongs = (list: CommentList, comment: ModeratedComment) => list === "all" || (list === "queue" ? isToLookAt(comment) : comment.status === list);

export function Comments() {
  const query = useStore(desk, state => state.query);
  const [list, setList] = useState<CommentList>("queue");
  const [comments, setComments] = useState<ModeratedComment[]>();
  const [total, setTotal] = useState(0);
  const [busy, setBusy] = useState<readonly string[]>([]);
  const [problem, setProblem] = useState("");

  const load = useCallback(async (from: CommentList, q: string, had: ModeratedComment[], signal?: AbortSignal) => {
    try {
      // Those dealt with meanwhile aren't in the server's list any more.
      const page = await fetchComments(from, q, had.filter(comment => belongs(from, comment)).length);
      if (signal?.aborted) return;
      setComments([...had, ...page.comments.filter(comment => !had.some(({id}) => id === comment.id))]);
      setTotal(page.total);
      setProblem("");
      desk.set({counts: page.counts});
    } catch (err) {
      if (!signal?.aborted) setProblem(err instanceof Error ? err.message : String(err));
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => void load(list, query.trim(), [], controller.signal), 200);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [list, query, load]);

  const act = async (ids: string[], what: () => Promise<void>) => {
    setBusy(busy => [...busy, ...ids]);
    try {
      await what();
      setProblem("");
    } catch (err) {
      setProblem(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(busy => busy.filter(id => !ids.includes(id)));
    }
  };
  const change = (chosen: ModeratedComment[], status: CommentChange["status"], done: string) => {
    const ids = chosen.map(comment => comment.id);
    return act(ids, async () => {
      const {comments: changed, counts} = await sendCommentChange({ids, status});
      setComments(comments => comments?.map(comment => changed.find(({id}) => id === comment.id) ?? comment));
      setTotal(total => total + changed.filter(comment => belongs(list, comment)).length - chosen.filter(comment => belongs(list, comment)).length);
      desk.set({counts, done: {text: done}});
    });
  };
  const remove = async (comment: ModeratedComment) => {
    if (!await askConfirm(`Delete ${comment.author.name}'s comment for good?`, "It's gone for everyone, its writer too. This can't be taken back.", "Delete for good", true)) return;
    await act([comment.id], async () => {
      const {counts} = await deleteComment(comment.id);
      setComments(comments => comments?.filter(({id}) => id !== comment.id));
      if (belongs(list, comment)) setTotal(total => total - 1);
      desk.set({counts, done: {text: "Deleted the comment"}});
    });
  };
  const block = async (author: ModeratedAuthor) => {
    // Theirs come and go together, so which lists hold them has changed.
    if (await setAuthor(author, {blocked: !author.blocked})) await load(list, query.trim(), []);
  };

  const left = comments ? total - comments.filter(comment => belongs(list, comment)).length : 0;
  const clean = list === "queue" ? comments?.filter(comment => comment.status === "waiting" && !comment.images.length && !isSuspicious(comment.flags) && !comment.reports.length) ?? [] : [];
  return (
    <>
      <div className="desk-head">
        <h1>Comments{comments && total > 0 && <b>{total.toLocaleString("en")}</b>}</h1>
        <label className="desk-search">
          <Icon name="search"/>
          <input type="search" className="projects-search" placeholder="Words, writer or build" aria-label="Search these comments" value={query} onChange={e => search(e.target.value)}/>
        </label>
      </div>
      <div className="desk-tabs" role="group" aria-label="Which comments">
        {COMMENT_LISTS.map(name => (
          <button key={name} type="button" className="btn btn-quiet" aria-pressed={list === name} onClick={() => {
            if (list === name) return;
            setComments(undefined);
            setList(name);
          }}>{LISTS[name].label}</button>
        ))}
      </div>
      {!desk.get().user?.admin && <p className="desk-lead">Another moderator looks at your own comments.</p>}
      {problem && <p className="desk-problem" role="alert">{problem} <button type="button" className="btn" onClick={() => void load(list, query.trim(), [])}>Try again</button></p>}
      {clean.length > 1 && (
        <Bar text={`${clean.length} of these have nothing odd about them.`}>
          <button type="button" className="btn" onClick={() => void change(clean, "live", `Approved ${clean.length} comments`)}><Icon name="check"/>Approve these {clean.length}</button>
        </Bar>
      )}
      {comments?.length ? (
        <ol className="desk-list">
          {comments.map(comment => (
            <Comment key={comment.id} comment={comment} busy={busy.includes(comment.id)} onChange={(status, done) => void change([comment], status, done)}
              onDelete={() => void remove(comment)} onBlock={() => void block(comment.author)}/>
          ))}
        </ol>
      ) : comments ? <p className="desk-lead">{query ? `No comment here has “${query}”.` : LISTS[list].nothing}</p>
        : !problem && <p className="desk-lead" role="status">Getting the comments…</p>}
      {comments && left > 0 && <button type="button" className="btn desk-more" onClick={() => void load(list, query.trim(), comments)}>Show more ({left} left)</button>}
    </>
  );
}

interface CommentProps {
  comment: ModeratedComment;
  busy: boolean;
  onChange: (status: CommentChange["status"], done: string) => void;
  onDelete: () => void;
  onBlock: () => void;
}

function Comment({comment, busy, onChange, onDelete, onBlock}: CommentProps) {
  const {status, author, post, reports} = comment;
  const admin = desk.get().user?.admin;
  const theirs = `${author.name}'s comment`;
  const reportedOff = status === "waiting" && reports.length > 0;
  const about = [author.email, author.posts > 0 && count(author.posts, "build"), count(author.comments, "comment")].filter(Boolean).join(", ");
  return (
    <li className={cx("desk-comment", busy && "is-busy", `is-${status}`)}>
      <Mark author={author}/>
      <div className="desk-build-text">
        <p><strong>{author.name}</strong> <span className="desk-by">({about}) on</span> <a href={post.url} target="_blank" rel="noopener">{post.title}</a></p>
        <p className="desk-facts">
          <span className="desk-status"><i/>{author.banned ? "Hidden: its writer is banned" : author.blocked ? "Hidden: its writer is blocked" : reportedOff ? "Off the page since readers reported it" : STATUS[status]}</span>
          <span title={exactly(comment.createdAt)}>{ago(comment.createdAt)}</span>
          {comment.reviewedAt !== undefined && <span title={exactly(comment.reviewedAt)}>Looked at</span>}
        </p>
        <Flags flags={comment.flags}/>
        <Reports reports={reports} reasons={COMMENT_REPORT_REASONS}/>
        <Story text={comment.text}/>
        {comment.images.length > 0 && <CommentPictures id={post.id} names={comment.images}/>}
        <div className="desk-actions">
          {status === "waiting" && <button type="button" className="btn-primary" disabled={busy} onClick={() => onChange("live", `Approved ${theirs}`)}><Icon name="check"/>{reportedOff ? "Nothing wrong, put it back" : "Approve"}</button>}
          {status === "live" && reports.length > 0 && <button type="button" className="btn-primary" disabled={busy} onClick={() => onChange("live", `Kept ${theirs}`)}><Icon name="check"/>Nothing wrong with it</button>}
          {status === "removed" && <button type="button" className="btn" disabled={busy} onClick={() => onChange("live", `Put back ${theirs}`)}><Icon name="undo"/>Put it back</button>}
          {status !== "removed" && <button type="button" className="btn-danger" disabled={busy} onClick={() => onChange("removed", `Took down ${theirs}`)}><Icon name="x"/>Take down</button>}
          {admin && (
            <span className="desk-actions-more">
              <button type="button" className="btn btn-quiet" disabled={busy} onClick={onBlock}>{author.blocked ? "Let them back in" : "Block the writer"}</button>
              <button type="button" className="btn btn-quiet" disabled={busy} title="Delete it for good" aria-label={`Delete ${theirs} for good`} onClick={onDelete}><Icon name="trash"/></button>
            </span>
          )}
        </div>
      </div>
    </li>
  );
}
