import {KeyboardEvent, useState} from "react";
import {changeDraft, offeredTags} from "../../features/build-posts/build-posts";
import {keptTags, POST_LIMITS, postTag, tagName} from "../../project-file/build-post";
import type {ProjectFile} from "../../project-file/project-file";
import type {PostDraft} from "../../state/BuildPostState";
import {Icon} from "../components/Icon";

// What the build is about: the tags it has, a box to type more, and the ones its parts suggest a click away.
export function PostTags({draft, board}: {draft: PostDraft; board: ProjectFile}) {
  const [typed, setTyped] = useState("");
  const tags = keptTags(draft.tags);
  const full = tags.length >= POST_LIMITS.tags;
  const offered = full ? [] : offeredTags(draft, board);

  const add = (text: string) => {
    const tag = postTag(text);
    if (tag.length > 1) changeDraft({tags: keptTags([...tags, tag])});
    setTyped("");
  };
  const remove = (tag: string) => changeDraft({tags: tags.filter(each => each !== tag)});

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter" || (e.key === "," && typed.trim())) {
      e.preventDefault();
      add(typed);
    } else if (e.key === "Backspace" && !typed && tags.length) remove(tags[tags.length - 1]);
  };

  return (
    <div className="post-tags">
      <div className="post-tags-box">
        {tags.map(tag => (
          <span key={tag} className="post-tag">{tagName(tag)}
            <button type="button" aria-label={`Take out ${tagName(tag)}`} onClick={() => remove(tag)}><Icon name="x"/></button>
          </span>
        ))}
        {!full && (
          <input id="postTags" type="text" value={typed} placeholder={tags.length ? "Another…" : "audio, power supply, Arduino…"} maxLength={POST_LIMITS.tagLength}
            autoComplete="off" enterKeyHint="done" onKeyDown={onKeyDown} onBlur={() => add(typed)}
            onChange={e => e.target.value.includes(",") ? add(e.target.value.replace(/,/g, "")) : setTyped(e.target.value)}/>
        )}
      </div>
      {offered.length > 0 && (
        <div className="post-tags-offered">
          <span>From your parts:</span>
          {offered.map(tag => <button key={tag} type="button" onClick={() => add(tag)}><Icon name="plus"/>{tagName(tag)}</button>)}
        </div>
      )}
    </div>
  );
}
