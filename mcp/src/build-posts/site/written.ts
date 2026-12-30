import {descriptionHtml, type FindMention} from "../../editor";
import type {BoardDetails} from "../board-details";
import {Html, raw} from "./html";

// What people wrote, as HTML: a build's story and the comments under it. descriptionHtml() escapes all of it, so the
// only tags in either are its own.

// The story, its headings going down a level at a time from <h2> however their writer numbered them, as the build's title
// is the page's <h1>.
export function storyHtml(story: string, details: BoardDetails): Html {
  const text = descriptionHtml(story, mentions(details));
  const used = ["h2", "h3", "h4"].filter(tag => text.includes(`<${tag}>`));
  return raw(text.replace(/(<\/?)(h[2-4])>/g, (_, open: string, tag: string) => `${open}h${used.indexOf(tag) + 2}>`));
}

// A comment has no headings: a line meant as one is a bold one.
export const commentHtml = (text: string, find: FindMention) =>
  raw(descriptionHtml(text, find).replace(/<h[2-4]>/g, "<p><strong>").replace(/<\/h[2-4]>/g, "</strong></p>"));

// The board's parts in a text, by name, for the script to find on the picture. A pin ("U1.8", "D1.K") finds its part.
const PIN = /^(?:\d{1,2}|[A-Z0-9+\-_/]{1,12})$/;
export function mentions(details: BoardDetails): FindMention {
  const titles = new Map(details.parts.flatMap(part => part.refs.map(ref => [ref, part.value ? `${part.name} ${part.value}` : part.name] as const)));
  return (ref, pin) => {
    const title = titles.get(ref);
    if (title === undefined || !details.boxes[ref]) return undefined;
    if (pin === undefined) return {ref, title};
    return PIN.test(pin) ? {ref, title: `${title}, pin ${pin}`} : undefined;
  };
}
