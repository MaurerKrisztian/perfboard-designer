import {useRef} from "react";
import {changeDraft} from "../../features/build-posts/build-posts";
import {POST_LIMITS} from "../../project-file/build-post";
import type {DraftPhoto} from "../../state/BuildPostState";
import {Icon} from "../components/Icon";

const STARTERS = ["Why I built it", "How it works", "What went wrong", "What I'd change"];

export function PostStory({story, photos}: {story: string; photos: DraftPhoto[]}) {
  const box = useRef<HTMLTextAreaElement>(null);
  const insert = (before: string, sample: string, after = "", block = false) => {
    const area = box.current;
    if (!area) return;
    const {selectionStart: start, selectionEnd: end} = area;
    const prefix = story.slice(0, start);
    const line = block && prefix && !prefix.endsWith("\n") ? "\n" : "";
    const selected = sample ? story.slice(start, end) || sample : "";
    const first = prefix + line + before;
    const next = first + selected + after + story.slice(end);
    if (next.length > POST_LIMITS.story.max) return;
    changeDraft({story: next});
    requestAnimationFrame(() => {
      area.focus();
      area.setSelectionRange(first.length, first.length + selected.length);
    });
  };
  const left = STARTERS.filter(starter => !story.toLowerCase().includes(starter.toLowerCase()));

  // Puts a heading at the end, and the cursor under it.
  const start = (heading: string) => {
    const before = story.trimEnd();
    changeDraft({story: `${before}${before ? "\n\n" : ""}## ${heading}\n`});
    requestAnimationFrame(() => {
      const area = box.current;
      if (!area) return;
      area.focus();
      area.setSelectionRange(area.value.length, area.value.length);
      area.scrollTop = area.scrollHeight;
    });
  };

  return (
    <>
      <div className="post-field-head">
        <label htmlFor="postStory">The story</label>
        <span className="share-note">Optional · Markdown</span>
      </div>
      <div className="story-tools" role="group" aria-label="Format story">
        <button type="button" aria-label="Bold" onClick={() => insert("**", "bold", "**")}><b>B</b></button>
        <button type="button" aria-label="Italic" onClick={() => insert("*", "italic", "*")}><i>I</i></button>
        <button type="button" onClick={() => insert("## ", "Heading", "\n", true)}>Heading</button>
        <button type="button" onClick={() => insert("- ", "Item", "\n", true)}>List</button>
        <button type="button" onClick={() => insert("[", "Link", "](https://)")}>Link</button>
        <button type="button" onClick={() => insert("```\n", "code", "\n```\n", true)}>Code</button>
        {photos.length > 0 && (
          <select aria-label="Insert picture" value="" onChange={e => insert(`![photo ${e.target.value}]`, "", "\n", true)}>
            <option value="" disabled>Picture</option>
            {photos.map((photo, i) => <option key={photo.key} value={i + 1}>{i + 1} · {photo.caption || (photo.render ? "3D view" : "Photo")}</option>)}
          </select>
        )}
      </div>
      <textarea id="postStory" ref={box} className="description-input post-story" rows={8} maxLength={POST_LIMITS.story.max} value={story}
        placeholder={"Why did you build it? How does it work? What went wrong on the way?\n\nA few honest sentences are plenty."}
        onChange={e => changeDraft({story: e.target.value})}/>
      {left.length > 0 && (
        <div className="post-starters">
          <span>Start with:</span>
          {left.map(starter => <button key={starter} type="button" onClick={() => start(starter)}><Icon name="plus"/>{starter}</button>)}
        </div>
      )}
      <p className="share-note">
        Name a part, like <code>R1</code> or <code>U1.8</code>, and readers can tap it to see it light up on the board.
        You can also use <code>## headings</code>, <code>- lists</code>, <code>**bold**</code> and <code>[links](https://…)</code>.
      </p>
    </>
  );
}
