import {makerMark} from "../../board-render";
import {BOARD_NAMES} from "../../features/build-posts/build-posts";
import {BuildLabels, FEEDBACK_LABEL, postSlug, REACTIONS, STAGE_LABELS, ReactionCounts, reactionTotal} from "../../project-file/build-post";
import type {BoardType} from "../../project-file/project-file";
import {BuildPostState} from "../../state/BuildPostState";
import {Icon} from "../components/Icon";
import {cx} from "../lib/class-names";

// A build as the builds site's gallery shows it (mcp/src/build-posts/site/cards.ts, whose look posts.css has too), to
// see what's being published while it's written.

interface PostCardProps extends BuildLabels {
  // The cover: a photo, or the board drawn flat ("board") where there's none.
  cover?: string;
  boardType: BoardType | "breadboard";
  title: string;
  summary: string;
  author: string;
  // The LEDs light up one after another.
  celebrate?: boolean;
}

// The author's picture on the site: made from the address of their page, which their name gives them.
function markOf(author: string): string {
  const own = BuildPostState.own?.author;
  const handle = own?.name === author ? own.url.split("/").filter(Boolean).pop() : postSlug(author);
  return makerMark(handle ?? "", "post-mark");
}

export function PostCard({cover, boardType, stage, feedback, title, summary, author, celebrate}: PostCardProps) {
  return (
    <article className={cx("post-card", celebrate && "is-celebrating")}>
      <div className="post-card-picture">
        {cover ? <img src={cover} alt=""/> : <span className="post-card-nothing"><Icon name="camera"/></span>}
        <span className="post-card-board">{BOARD_NAMES[boardType]}</span>
        <StageBadges stage={stage} feedback={feedback}/>
      </div>
      <div className="post-card-text">
        <strong className={cx("post-card-title", !title && "is-missing")}>{title || "Your title"}</strong>
        <p className={cx(!summary && "is-missing")}>{summary || "One line that says what it does."}</p>
        <div className="post-card-foot">
          {/* Drawn from a number made of the name: none of its text is in it. */}
          <span className="post-by"><span dangerouslySetInnerHTML={{__html: markOf(author)}}/><span>{author || "Your name"}</span></span>
          <Leds/>
        </div>
      </div>
    </article>
  );
}

// The four reactions as the site's little LEDs: the ones somebody has left are lit.
export function Leds({reactions}: {reactions?: ReactionCounts}) {
  const total = reactions ? reactionTotal(reactions) : 0;
  return (
    <span className="post-leds" title={reactions ? REACTIONS.map(({id, label}) => `${label}: ${reactions[id] ?? 0}`).join("\n") : undefined}>
      {REACTIONS.map(({id}) => <i key={id} className={cx(`led-${id}`, !!reactions?.[id] && "is-lit")}/>)}
      {total > 0 && <b>{total.toLocaleString()}</b>}
      {reactions && <span className="sr-only">{total === 1 ? "reaction" : "reactions"}</span>}
    </span>
  );
}

export function StageBadges({stage, feedback}: BuildLabels) {
  return (
    <span className="build-labels">
      <span className={`stage-${stage}`}>{STAGE_LABELS[stage]}</span>
      {feedback && <span className="stage-feedback">{FEEDBACK_LABEL}</span>}
    </span>
  );
}
