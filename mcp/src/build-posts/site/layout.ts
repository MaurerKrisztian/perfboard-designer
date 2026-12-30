import {Html, html, type HtmlValue, raw, scriptJson} from "./html";
import {icon} from "./icons";
import type {Site} from "./site";

// The frame round every page of the builds site: its head with all a search engine or a link preview reads, the
// header and the footer.

export interface PagePicture {
  url: string;
  width: number;
  height: number;
  alt: string;
}

export interface Page {
  // As the browser's tab and search results show it, and as a link preview does.
  title: string;
  heading: string;
  description: string;
  // Its own address on the site, the one search engines should know it by. None for what isn't there.
  path?: string;
  // Kept out of search engines.
  noindex?: boolean;
  // Shown where the page's link is pasted; the site's own without one.
  picture?: PagePicture;
  // An article's extra tags for link previews.
  article?: {published: number; updated: number; author?: string; tags: string[]};
  // schema.org objects.
  data?: object[];
  // For paged lists.
  previous?: string;
  next?: string;
  // A picture to fetch before anything else, as it's the biggest thing on show.
  preload?: {url: string; srcset: string; sizes: string};
  // Which part of the header is where one is.
  section?: "builds" | "top";
  body: HtmlValue;
}

export const SITE_NAME = "Perfboard Designer";

// The site's sign: a plated hole, as in the editor's header.
export const ring = raw('<svg class="ring" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#d08c4c"/><circle cx="16" cy="16" r="6" fill="#0b1411"/></svg>');

const iso = (time: number) => new Date(time).toISOString();

const sitePicture = (site: Site): PagePicture => ({
  url: site.page("images/og-image.jpg"), width: 1200, height: 630, alt: "A stereo audio amplifier on a perfboard in Perfboard Designer's 3D view",
});

export function layout(site: Site, page: Page): string {
  const {title, description, picture = sitePicture(site), article} = page;
  const canonical = page.path && site.url(page.path);
  return html`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
${canonical && html`<link rel="canonical" href="${canonical}">`}
<meta name="robots" content="${page.noindex ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1"}">
${page.previous && html`<link rel="prev" href="${page.previous}">`}${page.next && html`<link rel="next" href="${page.next}">`}
<meta name="theme-color" content="#0b1411">
<link rel="icon" type="image/png" href="${site.url("/favicon.png")}">
<link rel="preload" as="font" type="font/woff2" href="${site.asset("barlow-400.woff2")}" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="${site.asset("barlow-700.woff2")}" crossorigin>
${page.preload && html`<link rel="preload" as="image" href="${page.preload.url}" imagesrcset="${page.preload.srcset}" imagesizes="${page.preload.sizes}" fetchpriority="high">`}
<style>${fontFaces(site)}</style>
<link rel="stylesheet" href="${site.asset("site.css")}">
<link rel="alternate" type="application/rss+xml" title="New builds" href="${site.url("/feed.xml")}">
<meta property="og:site_name" content="${SITE_NAME}">
<meta property="og:type" content="${article ? "article" : "website"}">
<meta property="og:title" content="${page.heading}">
<meta property="og:description" content="${description}">
${canonical && html`<meta property="og:url" content="${canonical}">`}
<meta property="og:image" content="${picture.url}">
<meta property="og:image:width" content="${picture.width}">
<meta property="og:image:height" content="${picture.height}">
<meta property="og:image:alt" content="${picture.alt}">
<meta name="twitter:card" content="summary_large_image">
${article && html`<meta property="article:published_time" content="${iso(article.published)}">
<meta property="article:modified_time" content="${iso(article.updated)}">
${article.author && html`<meta property="article:author" content="${article.author}">`}
${article.tags.map(tag => html`<meta property="article:tag" content="${tag}">`)}`}
${page.data?.length ? html`<script type="application/ld+json">${scriptJson({"@context": "https://schema.org", "@graph": page.data})}</script>` : ""}
<script src="${site.asset("consent.js")}" defer></script>
<script type="module" src="${site.asset("site.js")}"></script>
</head>
<body data-site="${site.base}" data-sign-in-page="${site.signIn()}">
<a class="skip" href="#main">Skip to the content</a>
<header class="top">
  <a class="brand" href="${site.url("/")}">${ring}<span class="brand-name">Perfboard Designer</span><span class="brand-part">Builds</span></a>
  <nav class="top-nav" aria-label="Main">
    <a href="${site.url("/")}"${page.section === "builds" && raw(' aria-current="page"')}>New</a>
    <a href="${site.url("/top/")}"${page.section === "top" && raw(' aria-current="page"')}>Most loved</a>
    <a href="${site.page("learn/")}">Learn</a>
    <a href="${site.editor}">Designer</a>
  </nav>
  <a class="button primary small" href="${site.publish()}">${icon("plus")}<span>Publish <span class="wide">your build</span></span></a>
</header>
<main id="main">${page.body}</main>
<footer class="foot">
  <div class="foot-inner">
    <p class="foot-about">${ring}<span>Builds from people who design their boards in <a href="${site.page("")}">Perfboard Designer</a>, a free and open-source layout tool for perfboard, stripboard and breadboard.</span></p>
    <nav aria-label="Footer">
      <a href="${site.url("/rules/")}">What belongs here</a>
      <a href="${site.url("/feed.xml")}">RSS</a>
      <a href="${site.page("guide/")}">User guide</a>
      <a href="${site.page("privacy/")}">Privacy</a>
      <a href="${site.signIn()}">Sign in or out</a>
      <a href="#cookie-settings" data-consent-settings>Cookie settings</a>
      <a href="https://github.com/MaurerKrisztian/perfboard-designer">GitHub</a>
    </nav>
  </div>
</footer>
</body>
</html>
`.text;
}

// The site's typeface from the site itself: no other server hears of a visit, and the page needs no second one to be
// readable. Letters beyond western Europe's are in a file of their own, fetched only by a page that has them.
const LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const LATIN_EXT = "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF";

const fontFaces = (site: Site): Html => raw(([400, 600, 700] as const).flatMap(weight => ([["", LATIN], ["ext-", LATIN_EXT]] as const).map(([part, range]) =>
  `@font-face{font-family:Barlow;font-weight:${weight};font-display:swap;src:url(${site.asset(`barlow-${part}${weight}.woff2`)}) format("woff2");unicode-range:${range}}`)).join(""));
