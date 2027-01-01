import {descriptionHtml, type FindMention} from "../project-file/description";
import type {BoardDetails} from "./board-details";
import {Html, html, raw} from "./html";

// What people wrote, as HTML: a build's story and the comments under it. descriptionHtml() escapes all of it, so the
// only tags in either are its own.

// The story, its headings going down a level at a time from <h2> however their writer numbered them, as the build's title
// is the page's <h1>.
// Pictures refer only to this build's numbered uploads, never to an external address.
export function storyHtml(story: string, details: BoardDetails, pictures: Html[] = []): Html {
  const find = mentions(details);
  const blocks: string[] = [];
  let lines: string[] = [];
  let code = false;
  const flush = () => {
    const value = lines.join("\n");
    blocks.push(code ? html`<pre><code>${value}</code></pre>`.text : descriptionHtml(value, find));
    lines = [];
  };
  for (const line of story.split("\n")) {
    const picture = !code && /^!\[photo ([1-6])\]$/.exec(line);
    if (/^```[\w+-]*\s*$/.test(line)) {
      flush();
      code = !code;
    } else if (picture && pictures[Number(picture[1]) - 1]) {
      flush();
      blocks.push(pictures[Number(picture[1]) - 1].text);
    } else lines.push(line);
  }
  flush();
  const text = blocks.join("");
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
