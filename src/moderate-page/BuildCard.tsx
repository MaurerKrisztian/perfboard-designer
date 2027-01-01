import {useEffect, useRef, useState} from "react";
import {makerMark} from "../board-render";
import {buildStage, FEEDBACK_LABEL, STAGE_LABELS, PostStatus, REACTIONS, reactionTotal, REPORT_REASONS, ReportReason, tagName} from "../project-file/build-post";
import {ModeratedAuthor, ModeratedPost, POST_FLAGS, PostFlag, PostReport, SUSPICIOUS_FLAGS} from "../project-file/build-post-moderation";
import {descriptionHtml} from "../project-file/description";
import {Icon} from "../ui/components/Icon";
import {cx} from "../ui/lib/class-names";
import {addressOf, approve, approveAndTrust, closeReports, deleteForGood, desk, feature, keepToLink, moveTo, setAuthor, takeDown, togglePicked, waitAgain} from "./desk";
import {isOnSite} from "./moderation-api";
import {Pictures} from "./Pictures";
import {ago, count, exactly} from "./words";

// One build as a moderator sees it: all it says and shows, what the server noticed about it, whose it is, and what
// can be done with it. In the lists that are only looked back over it's a row that opens.

const STATUS: Record<PostStatus, string> = {waiting: "Waiting for you", live: "In the gallery", unlisted: "By link only", removed: "Taken down"};
// It was in the gallery until enough readers had reported it.
const isReportedOff = (post: ModeratedPost) => post.status === "waiting" && post.reports.length > 0 && post.publishedAt !== undefined;
const statusText = (post: ModeratedPost) => post.author.banned ? "Hidden: its author is banned" : post.author.blocked ? "Hidden: its author is blocked"
  : isReportedOff(post) ? "Off the gallery since readers reported it" : STATUS[post.status];

interface BuildCardProps {
  post: ModeratedPost;
  // Open from the start.
  full: boolean;
  // The one the keys act on, and whether it's to come into sight.
  current: boolean;
  follow: boolean;
  picked: boolean;
  busy: boolean;
}

export function BuildCard({post, full, current, follow, picked, busy}: BuildCardProps) {
  const [open, setOpen] = useState(full);
  const card = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (current && follow) card.current?.scrollIntoView({block: "nearest", behavior: "smooth"});
  }, [current, follow]);

  const onSite = isOnSite(post);
  const total = reactionTotal(post.reactions);
  return (
    <li ref={card} className={cx("desk-build", open && "is-open", current && "is-current", picked && "is-picked", busy && "is-busy", `is-${post.status}`)} onClick={() => !current && moveTo(post.id)}>
      <label className="desk-pick" title="Pick it, to change several at once"><input type="checkbox" checked={picked} aria-label={`Pick “${post.title}”`} onChange={() => togglePicked(post.id)}/></label>
      <Pictures post={post} all={open}/>
      <div className="desk-build-text">
        <h2>{onSite ? <a href={post.url} target="_blank" rel="noopener">{post.title}<Icon name="external"/></a> : post.title}</h2>
        <p className="desk-facts">
          <span className="desk-status"><i/>{statusText(post)}</span>
          {post.featured && <span className="desk-featured">Featured</span>}
          {post.status === "live" && post.reviewedAt && !post.changed && <span>Reviewed</span>}
          <span title={exactly(post.createdAt)}>Sent {ago(post.createdAt)}</span>
          {post.changed && <strong title={exactly(post.updatedAt)}>Changed {ago(post.updatedAt)}, after you looked</strong>}
          <span>{post.boardText}</span><span>{count(post.parts, "part")}, {count(post.wires, "wire")}</span>
          <span>{STAGE_LABELS[buildStage(post)]}{post.feedback && " · " + FEEDBACK_LABEL}</span>
          {(post.views > 0 || total > 0) && (
            <span title={REACTIONS.map(({id, label}) => `${label}: ${post.reactions[id] ?? 0}`).join("\n")}>{count(post.views, "visit")}, {count(total, "reaction")}, {count(post.opened, "copy", "copies")}</span>
          )}
        </p>
        <Flags flags={post.flags}/>
        <Reports reports={post.reports} reasons={REPORT_REASONS}/>
        {post.note && <p className="desk-note"><strong>Your note to the author:</strong> {post.note}</p>}
        {open ? (
          <>
            <p className="desk-summary">{post.summary}</p>
            {post.question && <p className="desk-summary"><b>Feedback request</b> {post.question}</p>}
            {post.revisionNote && <p className="desk-summary"><b>Board changes</b> {post.revisionNote}</p>}
            <Story text={post.story}/>
            {post.tags.length > 0 && <p className="desk-tags">{post.tags.map(tag => <span key={tag}>{tagName(tag)}</span>)}</p>}
            <Author author={post.author}/>
          </>
        ) : <p className="desk-by">by {post.author.name}{post.author.email && <span> ({post.author.email})</span>}</p>}
        <Actions post={post} busy={busy} open={open} onToggle={() => setOpen(!open)} toggles={!full}/>
      </div>
    </li>
  );
}

export function Flags({flags}: {flags: PostFlag[]}) {
  if (!flags.length) return null;
  const odd = flags.filter(flag => SUSPICIOUS_FLAGS.includes(flag.kind));
  const rest = flags.filter(flag => !odd.includes(flag));
  return (
    <ul className="desk-flags">
      {[...odd, ...rest].map(({kind, detail}) => (
        <li key={kind} className={cx(SUSPICIOUS_FLAGS.includes(kind) && "is-odd")}>
          {POST_FLAGS[kind]}{detail && (kind === "duplicate" ? <>: <a href={detail} target="_blank" rel="noopener">this one</a></> : `: ${detail}`)}
        </li>
      ))}
    </ul>
  );
}

export function Reports({reports, reasons}: {reports: PostReport[]; reasons: readonly {id: ReportReason; label: string}[]}) {
  if (!reports.length) return null;
  return (
    <div className="desk-reports">
      <strong>{count(reports.length, "reader")} reported it</strong>
      <ul>
        {reports.map((report, i) => (
          <li key={i}>{reasons.find(({id}) => id === report.reason)?.label}{report.note && <q>{report.note}</q>} <span title={exactly(report.at)}>{ago(report.at)}</span></li>
        ))}
      </ul>
    </div>
  );
}

const LONG_STORY = 700;

// A story, or a comment, as the page shows it, but each link that calls itself something else says where it leads (moderate.css).
// descriptionHtml escapes everything in the text.
const storyHtml = (text: string) => descriptionHtml(text).replace(/<a href="([^"]*)"([^>]*)>(.*?)<\/a>/g,
  (link: string, href: string, rest: string, label: string) => label === href ? link : `<a href="${href}" data-to="${href}"${rest}>${label}</a>`);

export function Story({text}: {text: string}) {
  const [whole, setWhole] = useState(text.length <= LONG_STORY);
  if (!text.trim()) return <p className="desk-lead">No story.</p>;
  return (
    <div className={cx("desk-story", !whole && "is-cut")}>
      <div className="description-text" dangerouslySetInnerHTML={{__html: storyHtml(text)}}/>
      {!whole && <button type="button" className="btn" onClick={() => setWhole(true)}>Read all of it</button>}
    </div>
  );
}

const handleOf = (author: ModeratedAuthor) => author.url.split("/").filter(Boolean).pop() ?? "";
// Drawn from a number made of the name: none of its text is in it.
export const Mark = ({author}: {author: ModeratedAuthor}) => <span className="desk-mark" dangerouslySetInnerHTML={{__html: makerMark(handleOf(author))}}/>;

function Author({author}: {author: ModeratedAuthor}) {
  const past = [author.live && `${author.live} in the gallery`, author.removed && `${author.removed} taken down`].filter(Boolean).join(", ");
  return (
    <div className="desk-author">
      <Mark author={author}/>
      <span>
        <a href={addressOf("all", author.name)} title="All builds by this name"><strong>{author.name}</strong></a>{author.email && <> {author.email}</>}
        <small>{past || "Nothing in the gallery yet"}, publishing since {new Date(author.createdAt).toLocaleDateString()}</small>
      </span>
      {desk.get().user?.admin && <>
        <button type="button" className="btn btn-quiet" title="Their builds go live without waiting" onClick={() => void setAuthor(author, {trusted: !author.trusted})}>{author.trusted ? "Stop trusting" : "Trust"}</button>
        <button type="button" className="btn btn-quiet" onClick={() => void setAuthor(author, {blocked: !author.blocked})}>{author.blocked ? "Let back in" : "Block"}</button>
      </>}
    </div>
  );
}

function Actions({post, busy, open, toggles, onToggle}: {post: ModeratedPost; busy: boolean; open: boolean; toggles: boolean; onToggle: () => void}) {
  const {status} = post;
  const admin = desk.get().user?.admin;
  const looked = status === "live" && !post.changed && post.reviewedAt !== undefined;
  const reportedOff = isReportedOff(post);
  return (
    <div className="desk-actions">
      {!looked && <button type="button" className="btn-primary" disabled={busy} onClick={() => void approve([post])}><Icon name="check"/>{status === "live" ? "Mark reviewed" : reportedOff ? "Nothing wrong, put it back" : "Approve"}</button>}
      {admin && status === "waiting" && !post.author.trusted && (
        <button type="button" className="btn" disabled={busy} title={`From now on ${post.author.name}'s builds go live without waiting`} onClick={() => void approveAndTrust(post)}>Approve and trust</button>
      )}
      {post.reports.length > 0 && !reportedOff && <button type="button" className="btn" disabled={busy} onClick={() => void closeReports([post])}>Nothing wrong with it</button>}
      {status !== "unlisted" && <button type="button" className="btn" disabled={busy} title="Its link keeps working, but nothing lists it" onClick={() => void keepToLink([post])}><Icon name="link"/>Link only</button>}
      {status !== "removed" && <button type="button" className="btn-danger" disabled={busy} onClick={() => void takeDown([post])}><Icon name="x"/>Take down</button>}
      <span className="desk-actions-more">
        {status === "live" && (
          <button type="button" className="btn btn-quiet" disabled={busy} title="Shown large at the top of the front page" onClick={() => void feature(post, !post.featured)}><Icon name="sparkle"/>{post.featured ? "Stop featuring" : "Feature"}</button>
        )}
        {(looked || status === "unlisted") && <button type="button" className="btn btn-quiet" disabled={busy} title="Off the gallery until somebody has looked again" onClick={() => void waitAgain([post])}>Back to the queue</button>}
        {admin && <button type="button" className="btn btn-quiet" disabled={busy} title="Delete it for good" aria-label={`Delete “${post.title}” for good`} onClick={() => void deleteForGood([post])}><Icon name="trash"/></button>}
        {toggles && <button type="button" className="btn btn-quiet" aria-expanded={open} onClick={onToggle}>{open ? "Less" : "Read it"}</button>}
      </span>
    </div>
  );
}
