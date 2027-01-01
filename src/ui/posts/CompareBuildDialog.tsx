import {useEffect, useState} from "react";
import {changesBetween} from "../../build-page/comparison";
import {loadPublishedBuild} from "../../features/build-posts/build-posts";
import {normalizedBoard} from "../../features/build-posts/post-draft";
import {embeddedIcons} from "../../features/project/embedded-icons";
import {getSaveJson} from "../../features/project/save-project";
import {initialLayout, layoutProject} from "../../project-file/layouts";
import {Modal} from "../components/Modal";
import {openPublishDialog} from "./PublishDialog";
import "./compare-build.css";

// Fetch only the published version. Both layouts and the change list are rendered locally.
async function compare(postId: string) {
  const current = normalizedBoard(getSaveJson());
  const post = await loadPublishedBuild(postId);
  const published = normalizedBoard(post.board);
  const [a, b] = await Promise.all([published, current].map(file => embeddedIcons(layoutProject(file, initialLayout(file)))));
  return {...changesBetween(published, current, name => a(name) ?? b(name)), revision: post.revision ?? 1};
}

type Comparison = Awaited<ReturnType<typeof compare>>;

function Picture({picture, label}: {picture: Comparison["pictures"][number]; label: string}) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    const src = URL.createObjectURL(new Blob([picture.svg], {type: "image/svg+xml"}));
    setUrl(src);
    return () => URL.revokeObjectURL(src);
  }, [picture]);
  return (
    <figure>
      <figcaption>{label}</figcaption>
      <div className="build-diff-image">
        <img src={url} alt={label}/>
        <div dangerouslySetInnerHTML={{__html: picture.overlay}}/>
      </div>
    </figure>
  );
}

export function CompareBuildDialog({postId, onClose}: {postId: string; onClose: () => void}) {
  const [result, setResult] = useState<Comparison>();
  const [error, setError] = useState<string>();
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    compare(postId).then(value => {
      if (active) setResult(value);
    }, (err: unknown) => {
      if (active) setError(err instanceof Error ? err.message : "Could not compare these boards.");
    });
    return () => { active = false; };
  }, [postId, attempt]);
  return (
    <Modal title="Compare with published version" className="build-diff" onClose={onClose}>
      <div className="modal-body">
        {error ? <div role="alert">{error} <button className="btn" onClick={() => {
          setError(undefined);
          retry(attempt + 1);
        }}>Try again</button></div> : !result ? <p role="status">Comparing boards…</p> : <>
          <div className="build-diff-summary">
            <span className="added">{result.counts.added} added</span>
            <span className="removed">{result.counts.removed} removed</span>
            <span className="changed">{result.counts.changed} changed</span>
          </div>
          <div className="build-diff-pair">
            <Picture label={"Published · v" + result.revision} picture={result.pictures[0]}/>
            <Picture label="Current board" picture={result.pictures[1]}/>
          </div>
          <div dangerouslySetInnerHTML={{__html: result.list}}/>
        </>}
      </div>
      <div className="modal-footer">
        <button className="btn" onClick={onClose}>Back to editor</button>
        {result && <button className="btn-primary" onClick={() => openPublishDialog("menu", postId)}>Review update</button>}
      </div>
    </Modal>
  );
}
