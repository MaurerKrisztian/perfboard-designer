import {useEffect, useLayoutEffect, useMemo, useState} from "react";
import siteCss from "../../build-page/site.css?raw";
import {Article, postArticle} from "../../build-page/article";
import {boardDetails, boardPictures} from "../../build-page/board-details";
import {card, PageLinks} from "../../build-page/cards";
import {pageFrame} from "../../build-page/frame";
import {html} from "../../build-page/html";
import {startBoard, startStage} from "../../build-page/inspect";
import {embeddedIcons} from "../../features/project/embedded-icons";
import {boardFacts, keptRevisionNote, postSlug, reactionTotal, tidyPostText} from "../../project-file/build-post";
import {breadboardProject} from "../../project-file/layouts";
import type {ProjectFile} from "../../project-file/project-file";
import {BuildPostState, PostDraft} from "../../state/BuildPostState";

export type PreviewMode = "page" | "mobile" | "card";

// No public URL, server submission, tracking or reader scripts. The frame gets the public CSS
// and renders at its own viewport width, independently of the editor's theme.
const fonts = [400, 600, 700].map(weight => {
  const url = new URL(`../../build-page/fonts/barlow-${weight}.woff2`, import.meta.url);
  return `@font-face{font-family:Barlow;font-weight:${weight};font-display:swap;src:url("${url.href}")}`;
}).join("");
const frameHtml = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>${fonts}${siteCss}
  .preview-card {width:min(360px, 100% - 2rem); margin:2rem auto;}
  .three-d canvas {width:100%;height:100%;display:block}
  a:not([data-thumb]), button:disabled {pointer-events:none}
</style></head><body><main></main></body></html>`;

type PageBoard = Pick<Article, "files" | "details" | "parts" | "wires" | "boardType">;

async function prepare(board: ProjectFile): Promise<PageBoard> {
  const {parts, wires, type} = boardFacts(board);
  const icons = await Promise.all([embeddedIcons(board), board.breadboard && embeddedIcons(breadboardProject(board))]);
  const details = boardDetails(board, new URL("../", location.href).href);
  const pictures = boardPictures(board, name => icons[0](name) ?? icons[1]?.(name)).map(({svg, ...picture}) => ({
    ...picture, name: URL.createObjectURL(new Blob([svg], {type: "image/svg+xml"})),
  }));
  return {
    parts, wires, boardType: type, details,
    files: {pictures, board: ""},
  };
}

function release(page: PageBoard) {
  for (const picture of page.files.pictures) URL.revokeObjectURL(picture.name);
}

const inertLink = () => "#";
const site: PageLinks = {
  editor: "", revision: inertLink, url: inertLink, author: inertLink, tag: inertLink, board: inertLink, openCopy: inertLink, buildGuide: inertLink,
  file: (_, name) => name,
};

function preview(draft: PostDraft, board: PageBoard, gallery: boolean, full: boolean, revising: boolean) {
  const words = tidyPostText(draft);
  const {post} = draft;
  const now = Date.now();
  const author = BuildPostState.own?.author;
  const handle = author?.name === words.author ? author.url.split("/").filter(Boolean).pop() : undefined;
  const article: Article = {
    revisions: post && revising
      ? [{revision: (post.revision ?? 1) + 1, revisionAt: now, revisionNote: keptRevisionNote(draft.revisionNote)},
        ...(post.status === "live" ? post.revisions ?? [] : post.revisions?.slice(1) ?? [])]
      : post?.revisions,
    ...board, difficulty: board.details.difficulty, ...words, id: "draft", slug: postSlug(words.title), status: "live", title: words.title || "Your title",
    summary: words.summary || "What your project does", authorName: words.author || "Your name",
    authorHandle: handle ?? postSlug(words.author), authorModerator: false,
    createdAt: post?.createdAt ?? now, updatedAt: now, publishedAt: post?.createdAt ?? now, reviewedAt: null, featuredAt: null,
    reactions: post?.reactions ?? {}, reactionTotal: post ? reactionTotal(post.reactions) : 0, opened: post?.opened ?? 0,
    photos: draft.photos.map(({url, width, height, caption, render}) => ({
      name: url, small: url, width, height, smallWidth: width, smallHeight: height,
      caption: caption.trim() || undefined, ...(render ? {render: true as const} : {}),
    })),
  };
  if (gallery) return html`<div class="preview-card">${card(site, article, {first: true})}</div>`;
  const body = html`<article class="post">${postArticle(site, article, BuildPostState.own?.posts.length || 1)}</article>`;
  return full ? pageFrame({...site, page: inertLink, publish: inertLink, signIn: inertLink}, {body}) : html`<main>${body}</main>`;
}

// Reuse the reader's photo strip and board controls. Navigation and public actions stay disabled.
function inspect(doc: Document, page: PageBoard, board: ProjectFile) {
  doc.querySelectorAll("a:not([data-thumb])").forEach(link => link.removeAttribute("href"));
  doc.querySelectorAll<HTMLButtonElement>("[data-react], [data-follow-post], [data-save-post], [data-compare]").forEach(button => { button.disabled = true; });
  const article = doc.querySelector<HTMLElement>(".post");
  const stage = doc.querySelector<HTMLElement>("[data-stage]");
  if (!article || !stage) return;
  startBoard(article, page.details.boxes);
  return startStage(stage, room => {
    let closed = false;
    let dispose: (() => void) | undefined;
    void import("../../viewer-3d/turntable").then(({Turntable}) => {
      if (closed) return;
      const model = new Turntable(board);
      dispose = () => model.dispose();
      model.mount(room, {spin: true});
    }).catch(() => { room.textContent = "The 3D preview needs WebGL."; });
    return () => {
      closed = true;
      dispose?.();
    };
  });
}

export function BuildPreview({board, draft, mode, full, revising}: {revising: boolean; board: ProjectFile; draft: PostDraft; mode: PreviewMode; full: boolean}) {
  const [doc, setDoc] = useState<Document | null>(null);
  const [page, setPage] = useState<PageBoard>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let closed = false;
    let loaded: PageBoard | undefined;
    setPage(undefined);
    setFailed(false);
    void prepare(board).then(result => {
      if (closed) return release(result);
      loaded = result;
      setPage(result);
    }).catch(() => { if (!closed) setFailed(true); });
    return () => {
      closed = true;
      if (loaded) release(loaded);
    };
  }, [board]);
  const gallery = mode === "card";
  const content = useMemo(() => page && preview(draft, page, gallery, full, revising), [page, draft, gallery, full, revising]);
  useLayoutEffect(() => {
    if (!doc || !content || !page) return;
    // Render only escaped markup built by the shared HTML templates.
    doc.body.innerHTML = content.text;
    return inspect(doc, page, board);
  }, [doc, content, page, board]);

  return (
    <div className={`preview-frame is-${mode}`}>
      {!page && <p role="status">{failed ? "Preview unavailable. Your draft is still editable." : "Preparing the board…"}</p>}
      <iframe title="Private build preview" hidden={!page} sandbox="allow-same-origin" srcDoc={frameHtml}
        onLoad={event => setDoc(event.currentTarget.contentDocument)}/>
    </div>
  );
}
