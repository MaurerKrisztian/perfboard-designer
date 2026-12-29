import {useEffect, useState} from "react";
import type {ModeratedPost} from "../project-file/build-post-moderation";
import {Icon} from "../ui/components/Icon";
import {Modal} from "../ui/components/Modal";
import {pictureSource, privatePicture} from "./moderation-api";

// A build's pictures: its photos, the board, and the one shown where its link is pasted. A click shows one large.

interface Picture {
  about: string;
  small: string;
  large: string;
}

function picturesOf(post: ModeratedPost): Picture[] {
  return [
    ...post.photos.map((photo, i) => ({about: photo.caption ?? (photo.render ? "The board in 3D" : `Photo ${i + 1}`), small: photo.smallUrl, large: photo.url})),
    ...(post.board ? [{about: "The board", small: post.board, large: post.board}] : []),
    ...(post.preview ? [{about: "How its link looks", small: post.preview, large: post.preview}] : []),
  ];
}

export function Pictures({post, all}: {post: ModeratedPost; all: boolean}) {
  return <Gallery pictures={picturesOf(post)} all={all} source={url => pictureSource(post, url)}/>;
}

export function CommentPictures({id, names}: {id: string; names: string[]}) {
  const pictures = names.map((name, i) => ({about: `Attachment ${i + 1}`, small: name, large: name}));
  return <Gallery pictures={pictures} all source={name => privatePicture(id, name)}/>;
}

type Source = (url: string) => ReturnType<typeof pictureSource>;

function Gallery({pictures, all, source}: {pictures: Picture[]; all: boolean; source: Source}) {
  const [shown, setShown] = useState<number>();
  return (
    <div className="desk-pictures">
      {pictures.slice(0, all ? undefined : 1).map(({about, small}, i) => (
        <button key={small} type="button" title={about} aria-label={`${about}, larger`} onClick={() => setShown(i)}><img {...source(small)} alt="" loading="lazy"/></button>
      ))}
      {shown !== undefined && <Large source={source} pictures={pictures} at={shown} onMove={setShown} onClose={() => setShown(undefined)}/>}
    </div>
  );
}

function Large({source, pictures, at, onMove, onClose}: {source: Source; pictures: Picture[]; at: number; onMove: (to: number) => void; onClose: () => void}) {
  const many = pictures.length > 1;
  useEffect(() => {
    // Caught on the way down, as the dialog lets no key past it.
    const onKeyDown = (e: KeyboardEvent) => {
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (step) onMove((at + step + pictures.length) % pictures.length);
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [at, pictures.length, onMove]);

  return (
    <Modal title={many ? `${pictures[at].about} (${at + 1} of ${pictures.length})` : pictures[at].about} className="desk-large" onClose={onClose}>
      <div className="desk-large-frame">
        <img key={pictures[at].large} {...source(pictures[at].large)} alt={pictures[at].about}/>
        {many && <button type="button" aria-label="Previous" onClick={() => onMove((at - 1 + pictures.length) % pictures.length)}><Icon name="chevron-left"/></button>}
        {many && <button type="button" aria-label="Next" onClick={() => onMove((at + 1) % pictures.length)}><Icon name="chevron-right"/></button>}
      </div>
    </Modal>
  );
}
