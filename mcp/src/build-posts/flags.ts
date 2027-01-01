import {type PostFlag, POST_LIMITS, type PostText, shouts, storyText} from "../editor";

// What the server can tell about a post, or a comment, by itself (build-post-moderation.ts), so a moderator sees at a
// glance what to look at. Suggestions only: nothing here refuses either.

// A backslash ends one too: in a board's file, a line break is written "\n".
const LINK = /https?:\/\/([^\s/()<>"'\\]+)/gi;
// Sites a write-up about a board has every reason to name.
const KNOWN_SITES = [
  "perfboarddesigner.com", "github.com", "gitlab.com", "wikipedia.org", "youtube.com", "youtu.be", "hackaday.io", "hackaday.com", "instructables.com",
  "ti.com", "st.com", "microchip.com", "espressif.com", "arduino.cc", "raspberrypi.com", "adafruit.com", "sparkfun.com", "analog.com", "onsemi.com",
  "allaboutcircuits.com", "electronics-tutorials.ws", "stackexchange.com", "reddit.com",
  // Where the makers of parts keep their datasheets.
  "vishay.com", "infineon.com", "nexperia.com", "diodes.com", "bosch-sensortec.com", "allegromicro.com", "kingbrightusa.com", "sameskydevices.com",
  "bourns.com", "omron.com", "jst-mfg.com", "neutrik.com",
];
const SPAM = /\b(casinos?|betting|viagra|cialis|payday loans?|crypto (?:investment|giveaway|trading)|forex|seo services?|backlinks?|escorts?|adult (?:chat|dating)|earn money|make money (?:fast|online)|work from home|whatsapp|telegram|discount codes?|promo codes?|buy (?:now|followers|cheap)|essay writing|replica watches)\b/gi;
// Looked for from the start of a run of its characters only: from every one of them, a long run without an @ takes a
// step for each pair.
const EMAIL = /(?<![\w.+-])[\w.+-]+@[\w-]+\.[\w.-]*\w/;
// Nine digits or more with what people put between them, but not a part number or a list of values.
const PHONE = /(?:\+|\b00)\d[\d\s().-]{7,}\d\b/;

// A public name that could be taken for the site's own.
const OFFICIAL = /perf\s*board\s*designer|\b(?:admin(?:istrator)?|moderator|maintainer|official|staff|support)\b/i;

const isKnown = (host: string) => KNOWN_SITES.some(site => host === site || host.endsWith(`.${site}`));
const unique = (values: string[]) => [...new Set(values)];

export function outsideLinks(text: string): string[] {
  return unique([...text.matchAll(LINK)].map(([, host]) => host.toLowerCase().replace(/^www\./, "").replace(/[.,;:]+$/, ""))).filter(host => !isKnown(host));
}

// What anything written under a name may be flagged for. `board`: as for postFlags().
function textFlags(written: string, name: string, board = ""): PostFlag[] {
  const links = unique([...outsideLinks(written), ...outsideLinks(board)]);
  const words = unique([...written.matchAll(SPAM)].map(([word]) => word.toLowerCase()));
  const contact = EMAIL.exec(written)?.[0] ?? PHONE.exec(written)?.[0];
  const flags: PostFlag[] = [];
  if (links.length) flags.push({kind: "links", detail: links.slice(0, 5).join(", ")});
  if (words.length) flags.push({kind: "words", detail: words.slice(0, 5).join(", ")});
  if (contact) flags.push({kind: "contact", detail: contact.slice(0, 80)});
  if (OFFICIAL.test(name)) flags.push({kind: "posing", detail: name});
  return flags;
}

export const commentFlags = (text: string, author: string): PostFlag[] =>
  [...textFlags(`${text}\n${author}`, author), ...(shouts(text) ? [{kind: "shouting" as const}] : [])];

// `board` is its file as text, whose links are for whoever opens a copy: to the datasheets of the author's own parts,
// or in a note.
export function postFlags(text: PostText, on: {captions: string[]; photos: number; firstPost: boolean; duplicateOf?: string; board?: string}): PostFlag[] {
  const written = [text.title, text.summary, text.story, text.question, text.author, ...text.tags, ...on.captions].join("\n");
  const flags = textFlags(written, text.author, on.board);
  if (on.duplicateOf) flags.push({kind: "duplicate", detail: on.duplicateOf});
  if (shouts(text.title)) flags.push({kind: "shouting"});
  if (!on.photos) flags.push({kind: "no-photo"});
  if (storyText(text.story).length < POST_LIMITS.shortStory) flags.push({kind: "short"});
  if (on.firstPost) flags.push({kind: "new-author"});
  return flags;
}
