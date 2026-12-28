import {DragEvent, useRef, useState} from "react";
import {addPhotos, changePhoto, movePhoto, photoRoom, removePhoto, takeBoardPicture} from "../../features/build-posts/build-posts";
import {POST_LIMITS} from "../../project-file/build-post";
import {BuildPostState, DraftPhoto} from "../../state/BuildPostState";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {usePhoneLayout} from "../hooks/use-media-query";
import {cx} from "../lib/class-names";

// The pictures of a build: photos dropped, pasted or picked, and the editor's own 3D picture of the board. The first
// is the cover. A tile is dragged to move it, or moved with its arrows.

// What a dragged tile carries, so nothing else dropped here is taken for one.
const TILE = "application/x-build-picture";

export function PostPictures({photos, problems, onProblems, onPose}: {
  photos: DraftPhoto[];
  problems: string[];
  onProblems: (problems: string[]) => void;
  // Turn the board for its 3D picture.
  onPose: () => void;
}) {
  const preparing = useEditor(() => BuildPostState.preparing > 0);
  const [dragged, setDragged] = useState<string>();
  const input = useRef<HTMLInputElement>(null);
  const phone = usePhoneLayout();
  const real = photos.some(photo => !photo.render);
  const room = photoRoom() > 0;

  const pick = async (files: FileList | null) => {
    if (files?.length) onProblems(await addPhotos([...files]));
    // The same file can be picked again after it's taken out.
    if (input.current) input.current.value = "";
  };

  const tileEvents = (photo: DraftPhoto, index: number) => ({
    draggable: true,
    onDragStart: (e: DragEvent) => {
      // A caption being selected isn't its tile being moved.
      if (e.target instanceof HTMLInputElement) return;
      e.dataTransfer.setData(TILE, photo.key);
      e.dataTransfer.effectAllowed = "move";
      setDragged(photo.key);
    },
    onDragEnd: () => setDragged(undefined),
    onDragOver: (e: DragEvent) => {
      if (!dragged || !e.dataTransfer.types.includes(TILE)) return;
      e.preventDefault();
      if (dragged !== photo.key) movePhoto(dragged, index);
    },
    onDrop: (e: DragEvent) => {
      if (e.dataTransfer.types.includes(TILE)) e.preventDefault();
    },
  });

  return (
    <>
      <ul className="post-pictures" id="postPhotos">
        {photos.map((photo, index) => (
          <li key={photo.key} className={cx("post-picture", dragged === photo.key && "is-dragged")} {...tileEvents(photo, index)}>
            <div className="post-picture-frame">
              <img src={photo.url} alt="" draggable={false}/>
              {index === 0 && <span className="post-picture-cover">Cover</span>}
              <div className="post-picture-actions">
                {photo.render && <button type="button" className="is-wide" onClick={onPose}><Icon name="rotate"/>Turn it</button>}
                {index > 0 && <TileButton icon="chevron-left" label="Move it forward" onClick={() => movePhoto(photo.key, index - 1)}/>}
                {index < photos.length - 1 && <TileButton icon="chevron-right" label="Move it back" onClick={() => movePhoto(photo.key, index + 1)}/>}
                <TileButton icon="trash" label="Take it out" onClick={() => removePhoto(photo.key)}/>
              </div>
            </div>
            <input type="text" value={photo.caption} maxLength={POST_LIMITS.caption} aria-label={`What picture ${index + 1} shows`}
              placeholder={photo.render ? "The board in 3D" : "What does it show?"} onChange={e => changePhoto(photo.key, {caption: e.target.value})}/>
          </li>
        ))}
        {preparing && <li className="post-picture is-preparing"><div className="post-picture-frame"><span>Getting a picture ready…</span></div></li>}
        {room && (
          <li className={cx("post-picture-add", !real && "is-wanted")}>
            <label>
              <input ref={input} type="file" accept="image/*" multiple onChange={e => void pick(e.target.files)}/>
              <Icon name="camera"/>
              <strong>{real ? "Add more" : "Add photos of it"}</strong>
              <span>{phone ? "From your camera or gallery" : "Drop, paste or pick them"}</span>
            </label>
          </li>
        )}
      </ul>
      {room && !preparing && !photos.some(photo => photo.render) && (
        <button type="button" className="share-text-btn" onClick={() => void takeBoardPicture()}>Add a 3D picture of the board</button>
      )}
      {problems.map(problem => <p key={problem} className="share-note is-warning" role="alert">{problem}</p>)}
    </>
  );
}

function TileButton({icon, label, onClick}: {icon: "chevron-left" | "chevron-right" | "trash"; label: string; onClick: () => void}) {
  return <button type="button" title={label} aria-label={label} onClick={onClick}><Icon name={icon}/></button>;
}
