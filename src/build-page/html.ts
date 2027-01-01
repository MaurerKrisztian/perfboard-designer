// HTML from a template whose values are all escaped, but for HTML made the same way: what people write can
// only ever become text. `raw()` is the one way round that, for markup made by code that escapes its own
// (descriptionHtml(), an icon).

export class Html {
  constructor(readonly text: string) {}
}

export type HtmlValue = Html | string | number | false | null | undefined | readonly HtmlValue[];

const ENTITIES: Record<string, string> = {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"};
export const escaped = (text: string) => text.replace(/[&<>"']/g, character => ENTITIES[character]);

function textOf(value: HtmlValue): string {
  if (value instanceof Html) return value.text;
  if (Array.isArray(value)) return (value as readonly HtmlValue[]).map(textOf).join("");
  return value === false || value === null || value === undefined ? "" : escaped(String(value));
}

export function html(strings: TemplateStringsArray, ...values: HtmlValue[]): Html {
  return new Html(strings.reduce((text, string, i) => text + textOf(values[i - 1]) + string));
}

export const raw = (text: string) => new Html(text);

// Data for the page's own script or a search engine, inside a <script>: "<" written so that nothing in it can end
// the element early.
export const scriptJson = (data: unknown) => raw(JSON.stringify(data).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029"));
