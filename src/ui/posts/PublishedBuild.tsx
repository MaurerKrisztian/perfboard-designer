import {useState} from "react";
import type {PublishedPost} from "../../features/build-posts/build-posts-api";
import {boardFacts, PostStatus} from "../../project-file/build-post";
import type {ProjectFile} from "../../project-file/project-file";
import {Icon} from "../components/Icon";
import {Modal} from "../components/Modal";
import {DISCORD_INVITE_URL} from "../dialogs/DiscordInviteDialog";
import {openDialog} from "../dialogs/dialog-store";
import {copyText} from "../lib/copy-text";
import {PostCard} from "./PostCard";
import "./posts.css";

// A build just published: its card with the LEDs lighting up, its link, and where to show it. What happens to it
// next depends on whether a maintainer looks at builds first (docs/build-posts.md, "Moderation").

function whatNext(status: PostStatus, updated: boolean): string {
  if (status === "live") return updated ? "The page has your changes within a couple of minutes." : "It's in the gallery now and can appear in search results.";
  if (status === "unlisted") return "Anyone with the link can see it.";
  if (status === "removed") return "A maintainer has taken this build down, so nobody else sees it for now. They'll look at your changes.";
  return updated ? "Anyone with the link sees your changes. A maintainer has a quick look before it's in the gallery again."
    : "Anyone with the link can see it now. It joins the gallery and search engines after a quick look by a maintainer.";
}

export function PublishedBuild({post, author, summary, board, updated, onClose}: PublishedPost & {
  summary: string;
  board: ProjectFile;
  // Changes to a build that was published before.
  updated: boolean;
  onClose: () => void;
}) {
  const {url, title} = post;
  const share = `https://www.reddit.com/submit?${new URLSearchParams({url, title})}`;
  return (
    <Modal title={updated ? "Changes saved" : "Published"} className="publish-card is-published" onClose={onClose}>
      <div className="modal-body published">
        <PostCard celebrate={!updated} cover={post.cover} boardType={boardFacts(board).type} stage={post.stage} feedback={post.feedback} title={title} summary={summary} author={author.name}/>
        <div className="published-side">
          <h2>{updated ? "Your build is up to date" : "Your build is out there!"}</h2>
          <p>{updated ? "Your previous links still work." : "Share this link with someone who'd like your build."}</p>
          <BuildLink url={url}/>
          <div className="published-places">
            <a className="btn btn-accent" href={url} target="_blank" rel="noopener"><Icon name="eye"/>See it</a>
            {typeof navigator.share === "function" && (
              <button type="button" className="btn" onClick={() => void navigator.share({title, url}).catch(() => undefined)}><Icon name="link"/>Share…</button>
            )}
            <a className="btn" href={share} target="_blank" rel="noopener">Post to Reddit</a>
            <a className="btn" href={DISCORD_INVITE_URL} target="_blank" rel="noopener">Show it on our Discord</a>
          </div>
          <p className="share-note">{whatNext(post.status, updated)}</p>
        </div>
      </div>
      <div className="modal-footer">
        <button className="btn" onClick={() => openDialog({kind: "my-builds"})}>My builds</button>
        <button className="btn-primary" onClick={onClose}>Done</button>
      </div>
    </Modal>
  );
}

function BuildLink({url}: {url: string}) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="share-row">
      <input type="text" className="share-link-input" readOnly value={url} aria-label="Your build's link" onFocus={e => e.target.select()}/>
      <button type="button" className="btn-primary share-copy" onClick={() => void copyText(url).then(setCopied)}>{copied ? "Copied" : "Copy link"}</button>
    </div>
  );
}
