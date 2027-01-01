import {useEffect, useState} from "react";
import {askConfirm, tell} from "../../features/ask-dialog";
import {deletePost, loadOwnPosts, postOf, seeNews} from "../../features/build-posts/build-posts";
import {BUILDS_SITE} from "../../features/project/hosted-project";
import {OwnPost, PostStatus, reactionTotal} from "../../project-file/build-post";
import {AccountState} from "../../state/AccountState";
import {BuildPostState} from "../../state/BuildPostState";
import {ProjectState} from "../../state/ProjectState";
import {Icon} from "../components/Icon";
import {openDialog} from "../dialogs/dialog-store";
import {Modal} from "../components/Modal";
import {GoogleButton} from "../dialogs/SignInDialog";
import {useEditor} from "../hooks/use-editor";
import {cx} from "../lib/class-names";
import {copyText} from "../lib/copy-text";
import {Icon3dBoard} from "./ChooseProject";
import {Leds, StageBadges} from "./PostCard";
import {openPublishDialog} from "./PublishDialog";
import "./posts.css";

// The builds this account has published: the reactions and comments they've had, how often they were read and copied, and
// the way to change them or take them down.

const STATUS: Record<PostStatus, {label: string; about: string}> = {
  live: {label: "In the gallery", about: "Anyone can find it, in the gallery and in search engines."},
  waiting: {label: "Waiting for a look", about: "Anyone with the link can see it. It joins the gallery once a maintainer has had a look."},
  unlisted: {label: "By link only", about: "Anyone with the link can see it. It isn't in the gallery."},
  removed: {label: "Taken down", about: "A maintainer took it down: only you can see it here."},
};

export function MyBuildsDialog({onClose}: {onClose: () => void}) {
  const status = useEditor(() => AccountState.status);
  const own = useEditor(() => BuildPostState.own);
  const problem = useEditor(() => BuildPostState.problem);
  // What was new when it was opened stays marked while it's open.
  const [news, setNews] = useState<Record<string, {reactions: number; comments: number}>>();

  useEffect(() => {
    if (status !== "signed-in") return;
    let current = true;
    loadOwnPosts().then(({posts}) => {
      if (!current) return;
      setNews(Object.fromEntries(posts.map(post => [post.id, {reactions: post.newReactions, comments: post.newComments ?? 0}])));
      return seeNews();
    }).catch((err: unknown) => console.error(err));
    return () => {
      current = false;
    };
  }, [status]);

  const posts = own?.posts ?? [];
  const page = own?.author?.url;
  const currentPost = ProjectState.current && postOf(ProjectState.current.id);
  return (
    <Modal title="My builds" className="my-builds-card" onClose={onClose}>
      {status !== "signed-in" ? (
        <div className="modal-body post-empty">
          {status === "checking" ? <p>Checking your account…</p> : (
            <>
              <h2>See how your builds are doing</h2>
              <p>Sign in to see the reactions and comments they've had, change them or add photos.</p>
              <GoogleButton source="publish"/>
            </>
          )}
        </div>
      ) : posts.length ? (
        <div className="modal-body">
          <ul className="my-builds">{posts.map(post => <MyBuild key={post.id} post={post} news={news?.[post.id]}/>)}</ul>
        </div>
      ) : (
        <div className="modal-body post-empty">
          {own ? (
            <>
              <Icon3dBoard/>
              <h2>Show what you've built</h2>
              <p>Your board gets a page of its own, with your photos and story, the board in 3D and everything it takes to build it. Other makers light up its LEDs.</p>
              <button className="btn-primary" onClick={() => openPublishDialog("my_builds")}>Publish a build</button>
            </>
          ) : problem ? (
            <>
              <p role="alert">{problem}</p>
              <button className="btn" onClick={() => void loadOwnPosts().catch(() => undefined)}>Try again</button>
            </>
          ) : <p role="status">Getting your builds…</p>}
        </div>
      )}
      <div className="modal-footer">
        <a className="btn btn-quiet my-builds-all" href={BUILDS_SITE} target="_blank" rel="noopener">Community builds<Icon name="external"/></a>
        {page && posts.some(({status}) => status === "live") && <a className="btn" href={page} target="_blank" rel="noopener">My page</a>}
        {posts.length > 0 && <button className="btn-primary" onClick={() => openPublishDialog("my_builds")}>{currentPost ? "Update published build" : "Publish this board"}</button>}
      </div>
    </Modal>
  );
}

function MyBuild({post, news}: {post: OwnPost; news?: {reactions: number; comments: number}}) {
  const [copied, setCopied] = useState(false);
  const {label, about} = STATUS[post.status];
  const total = reactionTotal(post.reactions);
  const gone = post.status === "removed";

  const remove = async () => {
    if (!await askConfirm(`Delete "${post.title}"?`, "Its page, photos, reactions and comments will be gone for good. Your project stays.", "Delete the build", true)) return;
    try {
      await deletePost(post);
    } catch (err) {
      void tell("Couldn't delete the build", err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <li className="my-build">
      <div className="my-build-cover">{post.cover && !gone ? <img src={post.cover} alt="" loading="lazy"/> : <Icon name="board"/>}</div>
      <div className="my-build-text">
        {gone ? <strong>{post.title}</strong> : <a className="my-build-title" href={post.url} target="_blank" rel="noopener">{post.title}</a>}
        <span className={cx("my-build-status", `is-${post.status}`)} title={about}><i/>{label}</span>
        {post.stage && <StageBadges stage={post.stage} feedback={post.feedback}/>}
        {post.note && <p className="my-build-note">{post.note}</p>}
        <div className="my-build-counts">
          {post.revision && post.revision > 1 && <span>Version {post.revision}</span>}
          <span><Leds reactions={post.reactions}/>{!total && "No reactions yet"}{!!news?.reactions && <em>{news.reactions} new</em>}</span>
          {!!post.comments && !gone && (
            <span><a href={`${post.url}#comments`} target="_blank" rel="noopener" title="What readers wrote under it"><Icon name="comment"/>{post.comments.toLocaleString()} {post.comments === 1 ? "comment" : "comments"}</a>{!!news?.comments && <em>{news.comments} new</em>}</span>
          )}
          <span title="How often its page was opened"><Icon name="eye"/>{post.views.toLocaleString()}</span>
          <span title="How often somebody opened a copy in the editor"><Icon name="duplicate"/>{post.opened.toLocaleString()}</span>
        </div>
      </div>
      <div className="my-build-actions">
        {!gone && <button type="button" className="btn-primary" onClick={() => openDialog({kind: "original-build", postId: post.id})}>Open project</button>}
        <button type="button" className="btn" onClick={() => openPublishDialog("my_builds", post.id)}><Icon name="pencil"/>Edit build</button>
        {!gone && <button type="button" className="btn" onClick={() => void copyText(post.url).then(setCopied)}><Icon name="link"/>{copied ? "Copied" : "Copy link"}</button>}
        <button type="button" className="btn btn-quiet" title="Delete this build" aria-label={`Delete "${post.title}"`} onClick={() => void remove()}><Icon name="trash"/></button>
      </div>
    </li>
  );
}
