import {html, HtmlValue, raw} from "./html";
import {icon} from "./icons";

interface FrameLinks {
  editor: string;
  publish: () => string;
  signIn: () => string;
  url: (path: string) => string;
  page: (path: string) => string;
}

// The site's sign: a plated hole, as in the editor's header.
export const ring = raw('<svg class="ring" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#d08c4c"/><circle cx="16" cy="16" r="6" fill="#0b1411"/></svg>');

export function pageFrame(site: FrameLinks, page: {body: HtmlValue; section?: "top" | "builds"}) {
  return html`<header class="top">
  <a class="brand" href="${site.url("/")}">${ring}<span class="brand-name">Perfboard Designer</span><span class="brand-part">Builds</span></a>
  <nav class="top-nav" aria-label="Main">
    <a href="${site.url("/")}"${page.section === "builds" && raw(' aria-current="page"')}>New</a>
    <a href="${site.url("/library/")}" data-library>Library</a>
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
</footer>`;
}
