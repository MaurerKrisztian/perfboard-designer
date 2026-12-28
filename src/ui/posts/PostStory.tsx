import {useMemo, useRef, useState} from "react";
import {changeDraft} from "../../features/build-posts/build-posts";
import {POST_LIMITS, storyText} from "../../project-file/build-post";
import {descriptionHtml} from "../../project-file/description";
import {partMentions} from "../../project-file/part-mentions";
import type {ProjectFile} from "../../project-file/project-file";
import {Icon} from "../components/Icon";
import {SegmentedControl} from "../components/SegmentedControl";

// The story of a build: a box to write in, with headings to start from for whoever doesn't know where to begin, and
// how it will read.

type Mode = "write" | "read";
const MODES: {value: Mode; label: string}[] = [{value: "write", label: "Write"}, {value: "read", label: "Preview"}];

const STARTERS = ["Why I built it", "How it works", "What went wrong", "What I'd change"];

export function PostStory({story, board, needsStory}: {story: string; board: ProjectFile; needsStory: boolean}) {
  const [mode, setMode] = useState<Mode>("write");
  const findMention = useMemo(() => partMentions(board), [board]);
  const remaining = POST_LIMITS.storyWithoutPhoto - storyText(story).length;
  const box = useRef<HTMLTextAreaElement>(null);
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
        {needsStory && remaining > 0 && <span className="share-note">{remaining} more characters or add a real photo</span>}
        <SegmentedControl id="postStoryMode" options={MODES} value={mode} onChange={setMode}/>
      </div>
      {mode === "write" ? (
        <>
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
      ) : story.trim()
        // descriptionHtml escapes everything in the text.
        ? <div className="description-text post-story-read" dangerouslySetInnerHTML={{__html: descriptionHtml(story, findMention)}}/>
        : <p className="share-note">Nothing written yet.</p>}
    </>
  );
}
