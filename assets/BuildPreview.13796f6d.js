import{_ as G}from"./preload-helper.d2ed6b55.js";import{m as Y,r as z,c as J,j as D}from"./AskDialog.4918feb9.js";import{d_ as K,bz as B,by as Q,bx as I,cW as X,bu as N,bl as nn,bN as en,aD as rn,ej as tn,bA as C,bw as an}from"./project-storage.5079b17e.js";import"./lead-parts.988d1731.js";import{a0 as y,a1 as t,a2 as on,a3 as sn,a4 as H}from"./app.163951ab.js";import{A as P}from"./part-mentions.7d395989.js";import"./modulepreload-polyfill.c7c6310f.js";import"./board-holes.4956242a.js";import"./board-marks.65d24291.js";import"./board-model.d74efd66.js";import"./screens.ad536d90.js";import"./google-sign-in.c6fcb6eb.js";const ln=""+new URL("barlow-400.b0a8ad37.woff2",import.meta.url).href,dn=""+new URL("barlow-600.4b52ddd4.woff2",import.meta.url).href,cn=""+new URL("barlow-700.2d797dd8.woff2",import.meta.url).href,mn=""+new URL("barlow-ext-400.122b24bc.woff2",import.meta.url).href,pn=""+new URL("barlow-ext-600.b7f099c4.woff2",import.meta.url).href,hn=""+new URL("barlow-ext-700.88c786d5.woff2",import.meta.url).href,gn=`/* The builds site (build-posts/site/), made of what the editor is made of (src/style.css's tokens): soldermask,
   silkscreen, copper, and LEDs that light up. */
:root {
  --ink-0: #0b1411;
  --ink-1: #101b17;
  --ink-2: #16241f;
  --ink-3: #1e3029;
  --line: #1f3029;
  --line-strong: #2c4038;
  --silk: #edf2ec;
  --silk-dim: #a9b8af;
  --silk-faint: #82958b;
  --copper: #d08c4c;
  --copper-hi: #eaa96a;
  --copper-ink: #1f1206;
  --lit: #e879f9;
  --warn: #e8b84a;
  /* The LEDs' light. */
  --nice: 255 178 58;
  --clean: 74 232 128;
  --clever: 84 168 255;
  --want: 255 92 84;
  /* A board's holes: dark, with a plated ring. */
  --holes: radial-gradient(circle, #07100c 0 2px, rgb(226 190 134 / 0.34) 2.4px 3.3px, transparent 3.8px);
  --hole: 18px;
  --wide: 1132px;
}

@view-transition {
  navigation: auto;
}

* {
  box-sizing: border-box;
}

html {
  background: var(--ink-0);
  color-scheme: dark;
  scrollbar-color: #2c4038 var(--ink-0);
  scrollbar-width: thin;
  -webkit-text-size-adjust: 100%;
}

body {
  margin: 0;
  background: var(--ink-0);
  color: var(--silk);
  font: 400 1.0625rem/1.6 Barlow, system-ui, -apple-system, "Segoe UI", sans-serif;
  overflow-wrap: break-word;
}

a {
  color: var(--copper-hi);
  text-underline-offset: 0.18em;
  text-decoration-thickness: 1px;
}

h1, h2, h3 {
  margin: 0;
  line-height: 1.12;
  font-weight: 700;
  letter-spacing: -0.015em;
  text-wrap: balance;
}

p {
  margin: 0;
}

img {
  max-width: 100%;
}

button, input, textarea {
  font: inherit;
  color: inherit;
}

:focus-visible {
  outline: 2px solid var(--copper-hi);
  outline-offset: 3px;
  border-radius: 6px;
}

[hidden] {
  display: none !important;
}

/* Jumped to, it stops below the header. */
[id] {
  scroll-margin-top: 5rem;
}

.icon {
  flex: none;
  width: 1.15em;
  height: 1.15em;
}

.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.skip {
  position: absolute;
  left: 1rem;
  top: -4rem;
  z-index: 50;
  padding: 0.6rem 1rem;
  border-radius: 8px;
  background: var(--copper);
  color: var(--copper-ink);
  font-weight: 600;
}

.skip:focus {
  top: 0.5rem;
}

.wrap {
  width: min(var(--wide), 100% - 2.5rem);
  margin-inline: auto;
}

/* ---- Buttons ---- */

.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.7rem 1.15rem;
  border: 1px solid var(--line-strong);
  border-radius: 10px;
  background: var(--ink-2);
  color: var(--silk);
  font-weight: 600;
  line-height: 1.2;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 0.15s, border-color 0.15s, transform 0.15s, box-shadow 0.15s;
}

.button:hover {
  border-color: var(--copper);
  background: var(--ink-3);
}

.button:active {
  transform: translateY(1px);
}

.button.primary {
  border-color: var(--copper);
  background: linear-gradient(180deg, var(--copper-hi), var(--copper));
  color: var(--copper-ink);
  box-shadow: 0 1px 0 rgb(255 255 255 / 0.25) inset, 0 6px 22px rgb(208 140 76 / 0.22);
}

.button.primary:hover {
  box-shadow: 0 1px 0 rgb(255 255 255 / 0.35) inset, 0 8px 30px rgb(208 140 76 / 0.42);
}

.button.small {
  padding: 0.5rem 0.85rem;
  font-size: 0.95rem;
}

.button.wide {
  display: flex;
  width: 100%;
}

.text-button {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0;
  border: 0;
  background: none;
  color: var(--copper-hi);
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}

.text-button:hover {
  text-decoration: underline;
}

/* ---- Header and footer ---- */

.top {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 1.75rem;
  height: 3.75rem;
  padding: 0 max(1.25rem, (100vw - var(--wide)) / 2);
  border-bottom: 1px solid var(--line);
  background: rgb(11 20 17 / 0.86);
  backdrop-filter: blur(12px);
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: var(--silk);
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;
}

.ring {
  flex: none;
  width: 1.6rem;
  height: 1.6rem;
}

.brand-part {
  padding: 0.1rem 0.5rem;
  border: 1px solid var(--copper);
  border-radius: 6px;
  color: var(--copper-hi);
  font-size: 0.8rem;
  font-weight: 600;
}

.top-nav {
  display: flex;
  gap: 1.35rem;
  margin-left: auto;
}

.top-nav a {
  color: var(--silk-dim);
  font-weight: 600;
  font-size: 0.975rem;
  text-decoration: none;
  white-space: nowrap;
}

.top-nav a:hover, .top-nav a[aria-current] {
  color: var(--silk);
}

.top-nav a[aria-current] {
  box-shadow: 0 2px 0 var(--copper);
}

.foot {
  margin-top: 5rem;
  border-top: 1px solid var(--line);
  background: var(--ink-1);
}

.foot-inner {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem 3rem;
  align-items: center;
  justify-content: space-between;
  width: min(var(--wide), 100% - 2.5rem);
  margin-inline: auto;
  padding: 2.25rem 0;
  color: var(--silk-dim);
  font-size: 0.95rem;
}

.foot-about {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  max-width: 34rem;
}

.foot nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem 1.35rem;
}

.foot nav a {
  color: var(--silk-dim);
  text-decoration: none;
}

.foot nav a:hover {
  color: var(--silk);
  text-decoration: underline;
}

/* ---- LEDs ---- */

.led-nice { --glow: var(--nice); }
.led-clean { --glow: var(--clean); }
.led-clever { --glow: var(--clever); }
.led-want { --glow: var(--want); }

/* The small ones: a dot of tinted plastic, alight or not. */
i[class^="led-"] {
  display: inline-block;
  flex: none;
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 50%;
  background: rgb(var(--glow) / 0.22);
  box-shadow: inset 0 0 0 1px rgb(var(--glow) / 0.3);
}

i[class^="led-"].is-lit {
  background: radial-gradient(circle at 40% 35%, #fff, rgb(var(--glow)) 55%);
  box-shadow: 0 0 9px rgb(var(--glow) / 0.85);
}

/* ---- The gallery ---- */

.hero {
  position: relative;
  overflow: hidden;
  border-bottom: 1px solid var(--line);
  background: radial-gradient(120% 140% at 82% 0%, #17392d 0%, #0f211b 38%, var(--ink-0) 74%);
}

.hero::before {
  content: "";
  position: absolute;
  inset: 0;
  background: var(--holes) 50% 0 / var(--hole) var(--hole);
  -webkit-mask-image: linear-gradient(100deg, transparent 22%, #000 90%);
  mask-image: linear-gradient(100deg, transparent 22%, #000 90%);
  opacity: 0.75;
}

.hero-inner {
  position: relative;
  display: grid;
  gap: 2.5rem 4rem;
  align-items: center;
  width: min(var(--wide), 100% - 2.5rem);
  margin-inline: auto;
  padding: 2.75rem 0;
}

.is-front .hero-inner {
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  padding: 4rem 0 4.25rem;
}

.hero h1 {
  font-size: clamp(2.1rem, 4.6vw, 3.35rem);
  letter-spacing: -0.025em;
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 1rem;
  padding: 0.3rem 0.8rem;
  border: 1px solid var(--line-strong);
  border-radius: 99px;
  background: rgb(11 20 17 / 0.6);
  color: var(--silk-dim);
  font-size: 0.9rem;
  font-weight: 600;
}

.lead {
  max-width: 38rem;
  margin-top: 1rem;
  color: var(--silk-dim);
  font-size: 1.2rem;
  line-height: 1.55;
  text-wrap: pretty;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1.75rem;
}

.count {
  margin-top: 0.8rem;
  color: var(--silk-dim);
}

.crumbs {
  display: flex;
  gap: 0.55rem;
  margin-bottom: 0.75rem;
  color: var(--silk-faint);
  font-size: 0.95rem;
  font-weight: 600;
}

.crumbs a {
  color: var(--copper-hi);
  text-decoration: none;
}

.crumbs a:hover {
  text-decoration: underline;
}

.hero-pick {
  min-width: 0;
}

.pick-label {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  margin-bottom: 0.6rem;
  color: var(--copper-hi);
  font-size: 0.95rem;
  font-weight: 600;
}

.author-head {
  display: flex;
  gap: 1.5rem;
  align-items: center;
}

.author-head .avatar {
  flex: none;
  width: 6.5rem;
  height: 6.5rem;
}

/* LEDs blinking on the board behind the words, each in a hole: the board's holes are counted from the middle, so
   each stays where nothing is written however wide the window. */
.hero-lights i {
  position: absolute;
  left: calc(50% + var(--col) * var(--hole));
  top: calc((var(--row) + 0.5) * var(--hole));
  width: 10px;
  height: 10px;
  translate: -50% -50%;
  animation: blink 9s linear infinite;
}

.hero-lights i:nth-child(1) { --col: 3; --row: 12; animation-delay: -1s; }
.hero-lights i:nth-child(2) { --col: 14; --row: 1; animation-delay: -4s; }
.hero-lights i:nth-child(3) { --col: 26; --row: 3; animation-delay: -7s; }
.hero-lights i:nth-child(4) { --col: 34; --row: 8; animation-delay: -2.5s; }
.hero-lights i:nth-child(5) { --col: 37; --row: 20; animation-delay: -5.5s; }
.hero-lights i:nth-child(6) { --col: 33; --row: 29; animation-delay: -8s; }
.hero-lights i:nth-child(7) { --col: 2; --row: 31; animation-delay: -3.2s; }
.hero-lights i:nth-child(8) { --col: 18; --row: 35; animation-delay: -6.4s; }
.hero-lights i:nth-child(9) { --col: -5; --row: 3; animation-delay: -0.4s; }
.hero-lights i:nth-child(10) { --col: 42; --row: 5; animation-delay: -4.8s; }
.hero-lights i:nth-child(11) { --col: 47; --row: 24; animation-delay: -1.9s; }
.hero-lights i:nth-child(12) { --col: 4; --row: 22; animation-delay: -7.6s; }
.hero-lights i:nth-child(13) { --col: -12; --row: 33; animation-delay: -3.8s; }
.hero-lights i:nth-child(14) { --col: 45; --row: 13; animation-delay: -5s; }

@keyframes blink {
  0%, 36%, 100% {
    background: rgb(var(--glow) / 0.22);
    box-shadow: inset 0 0 0 1px rgb(var(--glow) / 0.3);
  }
  39%, 60% {
    background: rgb(var(--glow));
    box-shadow: 0 0 8px rgb(var(--glow) / 0.95), 0 0 30px 6px rgb(var(--glow) / 0.35);
  }
}

.bar {
  display: flex;
  gap: 1rem 2rem;
  align-items: flex-start;
  margin: 1.75rem 0;
}

.chips {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.35rem 0.85rem;
  border: 1px solid var(--line-strong);
  border-radius: 99px;
  color: var(--silk-dim);
  font-size: 0.95rem;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
  transition: border-color 0.15s, color 0.15s;
}

.chip span {
  color: var(--silk-faint);
  font-weight: 400;
}

.chip:hover {
  border-color: var(--copper);
  color: var(--silk);
}

.chip[aria-current] {
  border-color: var(--copper);
  background: rgb(208 140 76 / 0.16);
  color: var(--copper-hi);
}

.search {
  position: relative;
  flex: 0 0 15rem;
}

.search .icon {
  position: absolute;
  left: 0.8rem;
  top: 50%;
  translate: 0 -50%;
  color: var(--silk-faint);
}

.search input {
  width: 100%;
  padding: 0.5rem 0.9rem 0.5rem 2.4rem;
  border: 1px solid var(--line-strong);
  border-radius: 99px;
  background: var(--ink-1);
}

.search input::placeholder {
  color: var(--silk-faint);
}

.hero .search {
  max-width: 26rem;
  margin-top: 1.25rem;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 19.5rem), 1fr));
  gap: 1.5rem;
}

/* Straight under a page's heading, without the bar of kinds between. */
.hero + .wrap > .grid:first-child, .hero + .wrap > .row-title:first-child, .hero + .wrap > .chips:first-child, .grid + .chips, .empty + .chips {
  margin-top: 2rem;
}

/* ---- Cards ---- */

.card {
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: var(--ink-1);
  transition: transform 0.22s ease, border-color 0.22s, box-shadow 0.22s;
}

.card:hover {
  transform: translateY(-4px);
  border-color: var(--copper);
  box-shadow: 0 22px 44px rgb(0 0 0 / 0.5), 0 0 34px rgb(208 140 76 / 0.12);
}

.card-picture {
  position: relative;
  overflow: hidden;
  aspect-ratio: 4 / 3;
  background: var(--holes) 0 0 / var(--hole) var(--hole), linear-gradient(160deg, #123c2d, #0c241c);
}

.card-picture img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.card-picture img.is-board {
  padding: 1rem;
  object-fit: contain;
  filter: drop-shadow(0 10px 18px rgb(0 0 0 / 0.5));
}

.card:hover .card-picture img {
  transform: scale(1.045);
}

.card-board, .card-labels {
  position: absolute;
  left: 0.7rem;
}

.card-board {
  top: 0.7rem;
  padding: 0.2rem 0.6rem;
  border-radius: 6px;
  background: rgb(7 14 11 / 0.88);
  color: var(--silk);
  font-size: 0.82rem;
  font-weight: 600;
}

.card-labels {
  right: 0.7rem;
  bottom: 0.7rem;
  display: flex;
  gap: 0.35rem;
  flex-wrap: wrap;
}

.card-text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.45rem;
  padding: 1rem 1.1rem 1.05rem;
}

.card h2, .card h3 {
  font-size: 1.22rem;
}

.card h2 a, .card h3 a {
  color: var(--silk);
  text-decoration: none;
}

/* The whole card opens the build. */
.card h2 a::after, .card h3 a::after {
  content: "";
  position: absolute;
  inset: 0;
}

.card p {
  display: -webkit-box;
  overflow: hidden;
  color: var(--silk-dim);
  font-size: 0.98rem;
  line-height: 1.45;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
}

.card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: auto;
  padding-top: 0.5rem;
}

.by {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  color: var(--silk);
  font-size: 0.95rem;
  font-weight: 600;
  text-decoration: none;
}

.by span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

a.by:hover span {
  text-decoration: underline;
}

.moderator-badge {
  flex: none;
  padding: 0.1rem 0.4rem;
  border: 1px solid currentColor;
  border-radius: 0.35rem;
  color: var(--copper);
  font-size: 0.76rem;
  font-weight: 600;
  letter-spacing: normal;
  vertical-align: middle;
}

.avatar {
  flex: none;
  width: 1.7rem;
  height: 1.7rem;
  border-radius: 7px;
}

.mini-leds {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 0.28rem;
  font-size: 0.95rem;
}

.mini-leds b {
  margin-left: 0.25rem;
  font-weight: 600;
}

.no-cover {
  display: grid;
  height: 100%;
  place-items: center;
  color: var(--silk-faint);
  font-size: 2.5rem;
}

.paging {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  align-items: center;
  justify-content: center;
  margin-top: 2.5rem;
}

.paging-number, .paging-here, .paging-gap {
  min-width: 2.3rem;
  padding: 0.35rem 0.5rem;
  border-radius: 8px;
  color: var(--silk-dim);
  font-weight: 600;
  text-align: center;
  text-decoration: none;
}

.paging-number:hover {
  background: var(--ink-2);
}

.paging-here {
  background: rgb(208 140 76 / 0.18);
  color: var(--copper-hi);
}

.row-title {
  margin-bottom: 1.25rem;
  font-size: 1.6rem;
}

/* ---- Asking for a build ---- */

.call {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.55fr);
  gap: 2.5rem;
  align-items: center;
  margin-top: 4rem;
  padding: 2.5rem;
  border: 1px solid var(--line-strong);
  border-radius: 20px;
  background: radial-gradient(90% 160% at 0% 0%, #1a3f31, var(--ink-1) 62%);
}

.call h2 {
  font-size: 1.95rem;
}

.call-text p {
  margin: 0.6rem 0 1.4rem;
  color: var(--silk-dim);
}

.call-steps {
  display: grid;
  gap: 1.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.call-steps li {
  display: flex;
  gap: 1rem;
}

.call-steps .icon {
  width: 2.5rem;
  height: 2.5rem;
  padding: 0.6rem;
  border: 1px solid var(--copper);
  border-radius: 50%;
  color: var(--copper-hi);
}

.call-steps h3 {
  font-size: 1.1rem;
}

.call-steps p {
  color: var(--silk-dim);
  font-size: 0.98rem;
  line-height: 1.5;
}

.empty {
  display: grid;
  justify-items: center;
  gap: 0.9rem;
  padding: 3rem 1rem 1rem;
  text-align: center;
}

.empty h2 {
  font-size: 1.7rem;
}

.empty p {
  max-width: 31rem;
  color: var(--silk-dim);
}

.empty-board {
  position: relative;
  overflow: hidden;
  width: min(25.2rem, 100%);
  height: calc(var(--hole) * 11);
  margin-bottom: 0.75rem;
  border: 2px dashed rgb(208 140 76 / 0.5);
  border-radius: 14px;
  background: var(--holes) 50% 0 / var(--hole) var(--hole), #0f3628;
}

.empty-board .hero-lights i:nth-child(1) { --col: -7; --row: 5; }
.empty-board .hero-lights i:nth-child(2) { --col: -2; --row: 2; }
.empty-board .hero-lights i:nth-child(3) { --col: 3; --row: 7; }
.empty-board .hero-lights i:nth-child(4) { --col: 7; --row: 3; }
.empty-board .hero-lights i:nth-child(n + 5) { display: none; }

/* ---- A build's page ---- */

.post-head, .stage, .post-body, .comments, .post-foot, .notice {
  width: min(var(--wide), 100% - 2.5rem);
  margin-inline: auto;
}

.post-head {
  padding: 2.25rem 0 1.75rem;
}

.post-head h1 {
  max-width: 22em;
  font-size: clamp(2.05rem, 4.8vw, 3.35rem);
  letter-spacing: -0.025em;
}

.post-head .lead {
  max-width: 46rem;
}

.post-by {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem 1.25rem;
  align-items: center;
  margin-top: 1.35rem;
  color: var(--silk-dim);
}

.post-by .by {
  font-size: 1.05rem;
}

.post-by .avatar {
  width: 2.1rem;
  height: 2.1rem;
}

.dot-list > * + *::before {
  content: "\xB7";
  margin: 0 0.5rem;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.22rem 0.75rem;
  border: 1px solid var(--line-strong);
  border-radius: 99px;
  color: var(--silk-dim);
  font-size: 0.92rem;
  font-weight: 600;
}

.label-progress { --label: #82bfff; }
.label-ready { --label: #cbadff; }
.label-built { --label: #72ed9c; }
.label-feedback { --label: #ffda73; }

.stage-filters {
  margin: -0.75rem 0 1.75rem;
  padding-top: 1rem;
  border-top: 1px solid var(--line);
}

.stage-filters .chip:not(:first-child)::before, .badge[class*="label-"]::before {
  content: "";
  background: var(--label);
  border-radius: 50%;
  width: 0.52rem;
  height: 0.52rem;
}

.badge[class*="label-"], .stage-filters .chip[aria-current]:not(:first-child) {
  color: var(--label);
  border-color: color-mix(in srgb, var(--label) 40%, transparent);
  background: color-mix(in srgb, var(--label) 9%, transparent);
}

.stage-filters .label-feedback[aria-current]::after {
  content: "\xD7";
}

.card-labels .badge {
  padding: 0.18rem 0.55rem;
  font-size: 0.82rem;
  gap: 0.35rem;
  background: rgb(7 14 11 / 0.93);
}

.badge.is-reviewed {
  border-color: #609cc4;
  background: #102b3c;
  color: #b6e2ff;
  gap: 0.3rem;
}

.card-picture .is-reviewed {
  position: absolute;
  top: 0.7rem;
  right: 0.7rem;
  padding: 0.2rem 0.55rem;
  font-size: 0.82rem;
}

.notice {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1.25rem;
  padding: 0.75rem 1rem;
  border: 1px solid rgb(232 184 74 / 0.45);
  border-radius: 12px;
  background: rgb(232 184 74 / 0.09);
  color: var(--warn);
}

.notice .icon {
  width: 1.4rem;
  height: 1.4rem;
}

/* The pictures. */

.stage-screen {
  position: relative;
  overflow: hidden;
  height: min(76vh, 44rem, 62.5vw);
  border: 1px solid var(--line-strong);
  border-radius: 20px;
  background: #060c0a;
}

.slides {
  display: flex;
  height: 100%;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}

.slides::-webkit-scrollbar {
  display: none;
}

.slides:focus-visible {
  outline-offset: -4px;
  border-radius: 20px;
}

.slide {
  position: relative;
  flex: 0 0 100%;
  overflow: hidden;
  margin: 0;
  scroll-snap-align: start;
}

/* The picture itself, blurred, fills what its shape leaves free. */
.slide::before {
  content: "";
  position: absolute;
  inset: -12%;
  background: var(--blur) center / cover;
  filter: blur(38px) brightness(0.42) saturate(1.25);
}

.slide a {
  position: relative;
  display: block;
  height: 100%;
  cursor: zoom-in;
}

.slide img {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.slide.is-board {
  background: var(--holes) 0 0 / var(--hole) var(--hole), linear-gradient(160deg, #123c2d, #0c241c);
}

.slide.is-board::before {
  display: none;
}

.slide.is-board img {
  padding: 1.75rem;
  filter: drop-shadow(0 18px 30px rgb(0 0 0 / 0.55));
}

.slide figcaption {
  position: absolute;
  inset: auto 0 0;
  padding: 3.5rem 12.5rem 1.15rem 1.35rem;
  background: linear-gradient(transparent, rgb(4 9 7 / 0.86));
  pointer-events: none;
}

.three-d {
  position: absolute;
  inset: 0;
  background: var(--ink-0);
}

.three-d iframe {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
}

.stage-arrow {
  position: absolute;
  top: 50%;
  display: grid;
  width: 2.9rem;
  height: 2.9rem;
  padding: 0;
  place-items: center;
  border: 1px solid rgb(255 255 255 / 0.16);
  border-radius: 50%;
  background: rgb(7 14 11 / 0.7);
  font-size: 1.2rem;
  cursor: pointer;
  translate: 0 -50%;
  transition: background-color 0.15s, border-color 0.15s;
}

.stage-arrow:hover {
  border-color: var(--copper);
  background: rgb(7 14 11 / 0.94);
}

.stage-arrow.is-left { left: 0.9rem; }
.stage-arrow.is-right { right: 0.9rem; }

.stage-3d {
  position: absolute;
  right: 1rem;
  bottom: 1rem;
  border-color: rgb(255 255 255 / 0.2);
  background: rgb(7 14 11 / 0.82);
}

.is-3d .stage-arrow {
  display: none;
}

.is-3d .stage-3d {
  bottom: auto;
  top: 1rem;
}

.thumbs {
  display: flex;
  gap: 0.6rem;
  overflow-x: auto;
  margin-top: 0.75rem;
  padding: 0.2rem;
  scrollbar-width: none;
}

.thumbs a {
  flex: none;
  overflow: hidden;
  width: 6.25rem;
  height: 4.4rem;
  border: 2px solid transparent;
  border-radius: 10px;
  opacity: 0.62;
  transition: opacity 0.15s, border-color 0.15s;
}

.thumbs a:hover, .thumbs a[aria-current] {
  opacity: 1;
}

.thumbs a[aria-current] {
  border-color: var(--copper);
}

.thumbs img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* The story, and what stands beside it. */

.post-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 21.5rem;
  gap: 3.75rem;
  margin-top: 2.75rem;
  margin-bottom: 4rem;
}

.story {
  max-width: 43rem;
  font-size: 1.16rem;
  line-height: 1.72;
}

.story > * {
  margin: 0 0 1.15em;
}

.story h2, .story h3, .story h4, .story h5 {
  margin: 1.9em 0 0.6em;
  line-height: 1.2;
}

.story > :first-child {
  margin-top: 0;
}

.story h2 { font-size: 1.62rem; }
.story h3 { font-size: 1.32rem; }

.story ul, .story ol {
  padding-left: 1.4em;
}

.story li {
  margin-bottom: 0.4em;
}

.story li::marker {
  color: var(--copper);
}

code {
  padding: 0.1em 0.38em;
  border-radius: 5px;
  background: var(--ink-3);
  font: 0.88em/1.4 ui-monospace, "SF Mono", Menlo, Consolas, monospace;
}

.part-ref {
  color: var(--copper-hi);
  font-weight: 600;
  text-decoration: underline dotted 1px;
  text-underline-offset: 0.2em;
  cursor: pointer;
}

.part-ref.is-lit, .part-ref:hover {
  color: var(--lit);
}

.post-overview {
  display: grid;
  gap: 1rem;
}

.post-tags {
  margin-top: 2.25rem;
}

.post-side {
  position: sticky;
  top: 5rem;
  display: grid;
  gap: 1rem;
  align-self: start;
}

/* The reactions: four LEDs on a board of their own. */
.leds {
  padding: 0.9rem 0.75rem 0.85rem;
  border: 1px solid #1d6a4c;
  border-radius: 16px;
  background: linear-gradient(180deg, #14593f, #0f4430);
  box-shadow: 0 1px 0 rgb(255 255 255 / 0.12) inset, 0 14px 30px rgb(0 0 0 / 0.35);
}

.leds-title {
  color: #dff2e6;
  font-size: 0.95rem;
  font-weight: 600;
  text-align: center;
}

.leds-row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-top: 0.55rem;
}

.led {
  position: relative;
  display: grid;
  justify-items: center;
  align-content: start;
  gap: 0.15rem;
  padding: 0.6rem 0.15rem 0.35rem;
  border: 0;
  border-radius: 12px;
  background: none;
  cursor: pointer;
}

/* The two holes its leads go through. */
.led::before {
  content: "";
  position: absolute;
  top: 0.35rem;
  width: 54px;
  height: 54px;
  background: var(--holes) 0 0 / var(--hole) var(--hole);
}

.bulb {
  position: relative;
  width: 2.35rem;
  height: 2.35rem;
  border-radius: 50%;
  transition: transform 0.18s cubic-bezier(0.3, 1.6, 0.5, 1);
}

/* Tinted plastic seen from above, its flange cut flat on the cathode's side. */
.bulb::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background:
    radial-gradient(circle at 34% 28%, rgb(255 255 255 / 0.65) 0 6%, transparent 17%),
    radial-gradient(circle at 50% 50%, rgb(var(--glow) / 0.75) 0 26%, transparent 27%),
    radial-gradient(circle at 50% 45%, color-mix(in srgb, rgb(var(--glow)) 52%, #10100f) 0 58%, color-mix(in srgb, rgb(var(--glow)) 34%, #0c0c0b) 60% 100%);
  clip-path: inset(0 0 7% 0);
}

/* What it sheds on the board when it's on. */
.bulb::after {
  content: "";
  position: absolute;
  inset: -90%;
  border-radius: 50%;
  background: radial-gradient(circle, rgb(var(--glow) / 0.85) 0, rgb(var(--glow) / 0.28) 32%, transparent 66%);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s;
}

.led:hover .bulb {
  transform: scale(1.09);
}

.led:active .bulb {
  transform: scale(0.93);
}

.led[aria-pressed="true"] .bulb::before {
  background:
    radial-gradient(circle at 36% 30%, #fff 0 8%, transparent 20%),
    radial-gradient(circle at 50% 48%, #fff 0 14%, rgb(var(--glow)) 62%, color-mix(in srgb, rgb(var(--glow)) 78%, #000) 100%);
}

.led[aria-pressed="true"] .bulb::after {
  opacity: 1;
}

.led.is-new[aria-pressed="true"] .bulb::after {
  animation: light-up 0.75s ease-out;
}

@keyframes light-up {
  0% { opacity: 0; transform: scale(0.4); }
  12% { opacity: 1; }
  20% { opacity: 0.25; }
  32% { opacity: 1; transform: scale(1.45); }
  100% { transform: scale(1); }
}

.led-label {
  position: relative;
  margin-top: 0.35rem;
  color: #dff2e6;
  font-size: 0.86rem;
  font-weight: 600;
  line-height: 1.15;
}

.led-count {
  position: relative;
  color: #a7d3bb;
  font-size: 0.9rem;
  font-variant-numeric: tabular-nums;
}

.led[aria-pressed="true"] .led-count {
  color: #fff;
  font-weight: 700;
}

.side-card {
  display: grid;
  gap: 0.6rem;
  padding: 1rem;
  border: 1px solid var(--line-strong);
  border-radius: 16px;
  background: var(--ink-1);
}

.facts {
  gap: 0;
  margin: 0;
  padding-block: 0.4rem;
}

.facts div {
  display: flex;
  gap: 0.6rem;
  align-items: center;
  padding: 0.42rem 0;
  border-top: 1px solid var(--line);
}

.facts div:first-child {
  border-top: 0;
}

.facts .icon {
  color: var(--copper);
}

.facts dt {
  color: var(--silk-dim);
}

.facts dd {
  margin: 0 0 0 auto;
  font-weight: 600;
  text-align: right;
}

.side-links {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.35rem 0.15rem 0;
  font-size: 0.98rem;
}

.author-card {
  display: flex;
  gap: 0.85rem;
  align-items: center;
  padding: 0.85rem 1rem;
  border: 1px solid var(--line-strong);
  border-radius: 16px;
  background: var(--ink-1);
  color: var(--silk);
  text-decoration: none;
  transition: border-color 0.15s;
}

.author-card:hover {
  border-color: var(--copper);
}

.author-card .avatar {
  width: 2.9rem;
  height: 2.9rem;
}

.author-card > span {
  display: grid;
  flex: 1;
  min-width: 0;
  line-height: 1.35;
}

.author-card b {
  overflow: hidden;
  text-overflow: ellipsis;
}

.author-card span span {
  color: var(--silk-dim);
  font-size: 0.95rem;
}

/* ---- The board ---- */

.board {
  border-block: 1px solid var(--line);
  background: var(--ink-1);
}

.board-inner {
  width: min(var(--wide), 100% - 2.5rem);
  margin-inline: auto;
  padding: 3.25rem 0 3.5rem;
}

.board h2 {
  font-size: 2rem;
}

.board-note {
  margin-top: 0.4rem;
  color: var(--silk-dim);
}

.board-columns {
  display: grid;
  grid-template-columns: minmax(0, 1.28fr) minmax(0, 1fr);
  gap: 2.5rem;
  align-items: start;
  margin-top: 1.75rem;
}

.board-pictures {
  position: sticky;
  top: 5rem;
}

.views {
  display: flex;
  gap: 0.25rem;
  overflow-x: auto;
  width: fit-content;
  max-width: 100%;
  margin-bottom: 0.85rem;
  padding: 0.25rem;
  border: 1px solid var(--line-strong);
  border-radius: 12px;
  background: var(--ink-0);
  scrollbar-width: none;
}

.views button {
  padding: 0.4rem 0.9rem;
  border: 0;
  border-radius: 9px;
  background: none;
  color: var(--silk-dim);
  font-weight: 600;
  font-size: 0.98rem;
  white-space: nowrap;
  cursor: pointer;
}

.views button:hover {
  color: var(--silk);
}

.views button[aria-selected="true"] {
  background: rgb(208 140 76 / 0.2);
  box-shadow: inset 0 0 0 1px var(--copper);
  color: var(--copper-hi);
}

.view {
  margin: 0 0 1.25rem;
}

.view a {
  display: block;
  cursor: zoom-in;
}

.view-frame {
  position: relative;
  display: block;
  overflow: hidden;
  width: fit-content;
  max-width: 100%;
  margin-inline: auto;
  border-radius: 12px;
}

.view img {
  display: block;
  width: auto;
  max-width: 100%;
  height: auto;
  max-height: 74vh;
}

.is-paper .view-frame {
  background: #fff;
}

.is-live .view figcaption, .views[hidden] {
  display: none;
}

.view figcaption {
  margin-top: 0.5rem;
  color: var(--silk-dim);
  text-align: center;
}

/* A part of the list picked out on the board, everything else dimmed. */
.spot {
  position: absolute;
  z-index: 1;
  border: 2px solid var(--lit);
  border-radius: 8px;
  box-shadow: 0 0 0 200vmax rgb(4 9 7 / 0.62), 0 0 22px rgb(232 121 249 / 0.6);
  transition: left 0.22s, top 0.22s, width 0.22s, height 0.22s;
}

.parts-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.7rem;
}

.parts-heading h3 {
  font-size: 1.25rem;
}

.board-parts h3 span, .fold summary span {
  margin-left: 0.3rem;
  color: var(--silk-faint);
  font-weight: 400;
}

.scroller {
  overflow-x: auto;
}

@media screen {
  .board-parts .scroller {
    max-height: 70vh;
    overflow: auto;
    scroll-padding-top: 2.5rem;
  }

  .parts th {
    position: sticky;
    top: 0;
    background: var(--ink-1);
    box-shadow: inset 0 -1px var(--line-strong);
  }
}

@media screen and (max-width: 960px) {
  .board-parts .scroller {
    max-height: 50vh;
  }
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.98rem;
}

th {
  padding: 0.35rem 0.7rem 0.45rem 0;
  border-bottom: 1px solid var(--line-strong);
  color: var(--silk-faint);
  font-size: 0.9rem;
  font-weight: 600;
  text-align: left;
}

td {
  padding: 0.5rem 0.7rem 0.5rem 0;
  border-bottom: 1px solid var(--line);
  vertical-align: middle;
}

td.number {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.part-name {
  display: flex;
  gap: 0.6rem;
  align-items: center;
}

.part-name img, .part-blank {
  flex: none;
  width: 1.6rem;
  height: 1.6rem;
  object-fit: contain;
}

.refs {
  line-height: 1.9;
}

.ref {
  display: inline-block;
  margin-right: 0.3rem;
  padding: 0 0.45rem;
  border: 1px solid var(--line-strong);
  border-radius: 6px;
  background: var(--ink-2);
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 1.55;
}

button.ref {
  cursor: pointer;
}

button.ref:hover, button.ref.is-lit {
  border-color: var(--lit);
  background: rgb(232 121 249 / 0.16);
  color: #f5c8ff;
}

.more {
  margin-top: 0.7rem;
  color: var(--silk-faint);
}

.folds {
  display: grid;
  gap: 0.85rem;
  margin-top: 2.5rem;
}

.fold {
  border: 1px solid var(--line-strong);
  border-radius: 14px;
  background: var(--ink-0);
}

.fold > :not(summary) {
  margin-inline: 1.25rem;
}

.fold > :last-child {
  margin-bottom: 1.35rem;
}

.fold summary {
  display: flex;
  gap: 0.6rem;
  align-items: center;
  padding: 0.95rem 1.25rem;
  font-size: 1.15rem;
  font-weight: 600;
  list-style: none;
  cursor: pointer;
}

.fold summary::-webkit-details-marker {
  display: none;
}

.fold summary::after {
  content: "";
  width: 0.55rem;
  height: 0.55rem;
  margin-left: auto;
  border: solid var(--silk-faint);
  border-width: 0 2px 2px 0;
  rotate: 45deg;
  transition: rotate 0.2s;
}

.fold[open] summary::after {
  rotate: 225deg;
}

.fold summary .icon {
  color: var(--copper);
}

.fold-note {
  margin-bottom: 0.9rem;
  color: var(--silk-dim);
}

.steps {
  display: grid;
  gap: 1.35rem;
  padding: 0;
  list-style: none;
  counter-reset: step;
}

.steps > li {
  position: relative;
  padding-left: 3.1rem;
  counter-increment: step;
}

.steps > li::before {
  content: counter(step);
  position: absolute;
  left: 0;
  top: -0.1rem;
  display: grid;
  width: 2.1rem;
  height: 2.1rem;
  place-items: center;
  border: 5px solid var(--copper);
  border-radius: 50%;
  background: var(--ink-0);
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1;
}

/* A trace from each step's hole to the next. */
.steps > li:not(:last-child)::after {
  content: "";
  position: absolute;
  left: calc(1.05rem - 2px);
  top: 2rem;
  bottom: -1.3rem;
  width: 4px;
  background: rgb(208 140 76 / 0.32);
}

.steps h3 {
  font-size: 1.12rem;
  line-height: 1.5;
}

.steps p {
  color: var(--silk-dim);
}

.steps ul {
  display: grid;
  gap: 0.35rem;
  margin: 0.45rem 0 0;
  padding: 0;
  list-style: none;
}

.steps ul span, .steps ul em {
  margin-left: 0.5rem;
  color: var(--silk-dim);
  font-style: normal;
}

.steps ul em {
  color: var(--warn);
}

.side-tag {
  margin-left: 0.6rem;
  padding: 0.1rem 0.5rem;
  border-radius: 6px;
  background: rgb(208 140 76 / 0.18);
  color: var(--copper-hi);
  font-size: 0.85rem;
  font-weight: 600;
}

.swatch {
  display: inline-block;
  width: 1.5rem;
  height: 0.5rem;
  margin-right: 0.5rem;
  border-radius: 99px;
  background: var(--wire, #cbd5e1);
  box-shadow: 0 0 0 1px rgb(255 255 255 / 0.18);
}

.nets {
  display: grid;
  gap: 0.6rem;
  padding: 0;
  list-style: none;
}

.nets li {
  display: grid;
  grid-template-columns: 9rem minmax(0, 1fr);
  gap: 1rem;
  padding-top: 0.6rem;
  border-top: 1px solid var(--line);
}

.nets b {
  display: flex;
  gap: 0.4rem;
  align-items: center;
}

.nets .icon {
  color: var(--copper);
}

.nets span {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

/* The comments. */

.comments {
  padding: 3.25rem 0 2.5rem;
}

.comments > * {
  max-width: 46rem;
}

.comments h2 {
  margin-bottom: 1.35rem;
  font-size: 2rem;
}

.comments h2 span {
  color: var(--silk-faint);
  font-weight: 500;
}

.comments-none {
  margin-bottom: 1.35rem;
  color: var(--silk-dim);
}

.comment-list {
  display: grid;
  gap: 1.75rem;
  margin: 0 0 2.25rem;
  padding: 0;
  list-style: none;
}

.comment {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 0.9rem;
  scroll-margin-top: 6rem;
}

.comment .avatar {
  width: 2.4rem;
  height: 2.4rem;
}

/* The one a link leads to. */
.comment:target, .comment.is-aimed {
  border-radius: 6px;
  background: var(--ink-1);
  box-shadow: 0 0 0 0.75rem var(--ink-1), 0 0 0 calc(0.75rem + 1px) var(--copper);
}

.comment-head {
  display: flex;
  flex-wrap: wrap;
  gap: 0.2rem 0.6rem;
  align-items: center;
  overflow-wrap: anywhere;
}

.comment-head > a:first-child {
  color: var(--silk);
  text-decoration: none;
}

.comment-head > a:first-child:hover {
  text-decoration: underline;
}

.builder-badge {
  padding: 0.1rem 0.4rem;
  border-radius: 0.35rem;
  background: rgb(208 140 76 / 0.2);
  color: var(--copper-hi);
  font-size: 0.76rem;
  font-weight: 600;
}

.comment-date {
  color: var(--silk-faint);
  font-size: 0.92rem;
  text-decoration: none;
}

.comment-date:hover {
  text-decoration: underline;
}

.comment-standing {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  margin-top: 0.2rem;
  color: var(--warn);
  font-size: 0.95rem;
}

.comment-text {
  margin-top: 0.3rem;
}

.is-unseen .comment-text {
  color: var(--silk-dim);
}

.comment-text > * {
  margin: 0 0 0.6em;
}

.comment-text > :last-child {
  margin-bottom: 0;
}

.comment-text ul, .comment-text ol {
  padding-left: 1.4em;
}

.comment-actions {
  margin-top: 0.35rem;
  font-size: 0.92rem;
}

.comment-actions .text-button {
  color: var(--silk-faint);
}

.comment-actions .text-button:hover {
  color: var(--copper-hi);
}

.comment-actions .is-sure {
  color: var(--warn);
}

.comment-form {
  display: grid;
  gap: 0.9rem;
  justify-items: start;
  padding: 1.35rem;
  border: 1px solid var(--line-strong);
  border-radius: 16px;
  background: var(--ink-1);
}

.comment-form label {
  display: grid;
  gap: 0.4rem;
  width: 100%;
  font-weight: 600;
}

.comment-form input, .comment-form textarea {
  padding: 0.6rem 0.75rem;
  border: 1px solid var(--line-strong);
  border-radius: 10px;
  background: var(--ink-0);
  font-weight: 400;
}

.comment-form input {
  max-width: 20rem;
}

.comment-form textarea {
  min-height: 7rem;
  field-sizing: content;
  resize: vertical;
}

.comment-help, .comment-as {
  color: var(--silk-dim);
  font-size: 0.95rem;
}

.comment-as b {
  color: var(--silk);
}

.comment-problem {
  color: var(--warn);
}

.comment-problem:empty {
  display: none;
}

.comment-sign-in {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1.1rem;
  align-items: center;
  color: var(--silk-dim);
}

.post-foot {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 2.5rem;
  justify-content: space-between;
  padding: 1.5rem 0;
  color: var(--silk-dim);
}

.more-builds {
  margin-top: 2rem;
}

/* ---- Pages of words ---- */

.words {
  max-width: 46rem;
  padding-top: 2.5rem;
  font-size: 1.1rem;
  line-height: 1.7;
}

.words h1 {
  font-size: clamp(2.1rem, 5vw, 3rem);
}

.words h2 {
  margin: 2.25rem 0 0.7rem;
  font-size: 1.5rem;
}

.words p + p {
  margin-top: 0.9rem;
}

.words li {
  margin-bottom: 0.5rem;
}

.words .button {
  margin-top: 1rem;
}

/* ---- Dialogs ---- */

dialog::backdrop {
  background: rgb(3 7 5 / 0.82);
  backdrop-filter: blur(5px);
}

.zoom {
  max-width: 100vw;
  max-height: 100dvh;
  width: 100vw;
  height: 100dvh;
  padding: 1.25rem;
  border: 0;
  background: none;
  cursor: zoom-out;
}

.zoom img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.zoom img.is-paper {
  background: #fff;
  border-radius: 12px;
}

.zoom p {
  position: absolute;
  inset: auto 0 0;
  padding: 2.5rem 1.5rem 1.25rem;
  background: linear-gradient(transparent, rgb(4 9 7 / 0.9));
  color: var(--silk);
  text-align: center;
}

.zoom-close {
  position: absolute;
  top: 1rem;
  right: 1rem;
  width: 2.75rem;
  height: 2.75rem;
  border: 1px solid var(--line-strong);
  border-radius: 50%;
  background: var(--ink-1);
  cursor: pointer;
}

.report {
  width: min(27rem, 100vw - 2rem);
  padding: 1.5rem;
  border: 1px solid var(--line-strong);
  border-radius: 18px;
  background: var(--ink-1);
  color: var(--silk);
}

.report h2 {
  margin-bottom: 0.9rem;
  font-size: 1.35rem;
}

.report label {
  display: flex;
  gap: 0.6rem;
  align-items: center;
  padding: 0.3rem 0;
  cursor: pointer;
}

.report input {
  width: 1.1rem;
  height: 1.1rem;
  accent-color: var(--copper);
}

.report-note {
  flex-direction: column;
  align-items: stretch !important;
  margin-top: 0.6rem;
}

.report textarea {
  padding: 0.6rem 0.75rem;
  border: 1px solid var(--line-strong);
  border-radius: 10px;
  background: var(--ink-0);
  resize: vertical;
}

.report-result {
  min-height: 1.5rem;
  color: var(--warn);
}

.report-actions {
  display: flex;
  gap: 0.6rem;
  justify-content: flex-end;
}

.toast {
  position: fixed;
  left: 50%;
  bottom: 1.5rem;
  z-index: 60;
  max-width: calc(100vw - 2rem);
  padding: 0.7rem 1.2rem;
  border: 1px solid var(--copper);
  border-radius: 99px;
  background: var(--ink-1);
  box-shadow: 0 14px 34px rgb(0 0 0 / 0.5);
  font-weight: 600;
  opacity: 0;
  pointer-events: none;
  translate: -50% 1rem;
  transition: opacity 0.2s, translate 0.2s;
}

.toast.is-shown {
  opacity: 1;
  translate: -50% 0;
}

/* ---- Smaller screens ---- */

@media (max-width: 960px) {
  .is-front .hero-inner, .call, .board-columns, .post-body {
    grid-template-columns: minmax(0, 1fr);
  }

  .is-front .hero-inner {
    padding: 2.75rem 0;
  }

  .hero::before {
    -webkit-mask-image: linear-gradient(180deg, transparent, #000 160%);
    mask-image: linear-gradient(180deg, transparent, #000 160%);
  }

  /* The words take the whole width: only the lights above them are left. */
  .hero > .hero-lights i:nth-child(n + 4) {
    display: none;
  }

  .hero > .hero-lights i:nth-child(1) { --col: 5; --row: 0; }
  .hero > .hero-lights i:nth-child(2) { --col: 8; --row: 1; }
  .hero > .hero-lights i:nth-child(3) { --col: -1; --row: 1; }

  .post-body {
    gap: 2.25rem;
    margin-top: 1.5rem;
    margin-bottom: 3rem;
  }

  /* Reacting and opening a copy come before the story, the rest of what stood beside it after. */
  .post-side {
    display: contents;
  }

  .leds, .side-card:not(.facts) {
    order: -1;
  }

  .board-pictures {
    position: static;
  }

  .bar {
    flex-direction: column-reverse;
    align-items: stretch;
  }

  .search {
    flex: none;
  }

  /* One line of chips to swipe along. */
  .bar .chips {
    flex-wrap: nowrap;
    overflow-x: auto;
    margin-inline: -1.25rem;
    padding: 0.15rem 1.25rem;
    scrollbar-width: none;
  }
}

@media (max-width: 800px) {
  .top {
    gap: 0.75rem;
  }

  .top-nav a:nth-child(n + 3) {
    display: none;
  }

  .top-nav {
    gap: 1rem;
  }

  .brand-name, .top .wide {
    display: none;
  }

  .stage {
    width: 100%;
  }

  .stage-screen {
    height: 78vw;
    max-height: 70vh;
    border-inline: 0;
    border-radius: 0;
  }

  .thumbs {
    padding-inline: 1.25rem;
  }

  .stage-arrow {
    display: none;
  }

  .slide figcaption {
    padding: 2.5rem 1.25rem 4.25rem;
    font-size: 0.98rem;
  }

  .stage-3d {
    padding: 0.55rem 0.9rem;
  }

  .call {
    gap: 1.75rem;
    padding: 1.5rem;
  }

  .author-head {
    gap: 1rem;
  }

  .author-head .avatar {
    width: 4.5rem;
    height: 4.5rem;
  }

  .nets li {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.4rem;
  }

  .steps ul span, .steps ul em {
    display: block;
    margin-left: 0;
  }
}

@media (max-width: 380px) {
  .top {
    gap: 0.5rem;
    padding-inline: 0.75rem;
  }

  .top-nav {
    gap: 0.625rem;
  }

  .top .button {
    padding-inline: 0.6rem;
  }

  .brand .ring {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation: none !important;
    transition: none !important;
    scroll-behavior: auto !important;
  }

  @view-transition {
    navigation: none;
  }

  .hero-lights i:nth-child(3n + 1) {
    background: rgb(var(--glow));
    box-shadow: 0 0 8px rgb(var(--glow) / 0.95), 0 0 30px 6px rgb(var(--glow) / 0.35);
  }
}

.comment-attachments, .comment-images {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.comment-images {
  margin-top: 0.75rem;
}

.comment-attachments .comment-images {
  flex-basis: 100%;
  margin: 0;
}

.comment-images:empty {
  display: none;
}

.comment-images img {
  display: block;
  width: clamp(72px, 18vw, 144px);
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid var(--line);
}

.comment-images a {
  cursor: zoom-in;
}

.comment-images > div {
  display: grid;
  justify-items: center;
  gap: 0.35rem;
}

.comment-form[data-sending] .comment-attachments {
  pointer-events: none;
  opacity: 0.6;
}

.story pre {
  padding: 1rem;
  overflow: auto;
  background: var(--ink-1);
  border-radius: 10px;
}

.story figure {
  margin: 1.5rem 0;
}

.story figure img {
  display: block;
  max-width: 100%;
  border-radius: 12px;
}

.story figcaption {
  margin-top: 0.4rem;
  color: var(--silk-dim);
}

/* Board revisions sit with the status. Their links open the read-only board viewer. */
.revision-history {
  margin-top: 1.15rem;
  background: var(--ink-1);
  border: 1px solid var(--line-strong);
  border-radius: 0.85rem;
  overflow-wrap: anywhere;
}
.revision-history summary {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem 1rem;
  align-items: baseline;
  padding: 0.9rem 1.15rem;
  cursor: pointer;
}
.revision-history summary span {
  flex: 1 1 14rem;
  color: var(--silk-dim);
}
.revision-history summary b {
  margin-left: auto;
  color: var(--copper-hi);
}
.revision-history summary b::after { content: "  \uFF0B"; }
.revision-history[open] summary b::after { content: "  \u2212"; }
.revision-history[open] summary span { display: none; }
.revision-history ol {
  margin: 0;
  padding: 0 1.15rem;
  list-style: none;
  max-height: 22rem;
  overflow-y: auto;
}
.revision-history li {
  border-top: 1px solid var(--line-strong);
  padding: 0.9rem 0;
}
.revision-history li time, .comment-version {
  font-size: 0.92rem;
  color: var(--silk-dim);
}
.revision-history li time { margin-left: 1rem; }
.revision-history li p { margin: 0.3rem 0 0; }
a.comment-version, .comment-actions [data-resolve] { color: var(--copper-hi); }
.comment-actions [data-resolve] { margin-right: 1rem; }
.comment-fixed {
  border-radius: 0.4rem;
  color: #72ed9c;
  background: rgb(114 237 156 / 0.1);
  padding: 0.12rem 0.45rem;
  font-size: 0.88rem;
  font-weight: 600;
}

/* Build activity, discussions and personal collections. */
.explore + .bar { margin-top: 0.9rem; }
.build-tools, .pin-tools:not([hidden]), .card-stats, .comment-context:not([hidden]), .library-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem 0.8rem;
  align-items: center;
}
.build-tools, .author-head button { margin-top: 1rem; }
.build-tools .button, .pin-tools .button, .author-head button {
  padding: 0.42rem 0.88rem;
  font-size: 0.96rem;
}
.button[aria-pressed="true"], .card-text .card-question, .feedback-question strong, .library-row strong { color: rgb(var(--clean)); }
.build-tools > span, .card-stats, .remix-credit { color: var(--silk-dim); font-size: 0.94rem; }
.card-question, .card-stats { font-size: 0.91rem; line-height: 1.35; overflow-wrap: anywhere; }
.card-stats { justify-content: space-between; }
.feedback-question {
  margin-block: 1.8rem;
  padding: 1.2rem 1.5rem;
  border-left: 3px solid rgb(var(--clean));
  background: var(--ink-2);
  border-radius: 0 14px 14px 0;
  overflow-wrap: anywhere;
}
.feedback-question p { margin: 0.35rem 0; font-size: 1.2rem; }
.comment.is-reply { margin-left: clamp(1rem, 5vw, 3.2rem); border-left: 2px solid var(--line-strong); padding-left: 1rem; }
.reply-origin, .pin-link, .comment-context, .pin-tools { color: var(--copper-hi); font-size: 0.94rem; }
.pin-link { cursor: pointer; margin-right: 0.65rem; background: var(--ink-2); padding: 0.1rem 0.55rem; border-radius: 6px; border: 0; }
.reply-origin { display: inline-block; margin-right: 0.65rem; }
.comment-form .made-check { display: flex; gap: 0.5rem; align-items: center; cursor: pointer; }
.made-check input { width: 1.1rem; height: 1.1rem; accent-color: var(--copper); }
.pin-tools { margin-bottom: 0.85rem; }
.pin-tools select, .compare-options select, .collection input {
  border-radius: 0.55rem;
  border: 1px solid var(--line-strong);
  background: var(--ink-0);
  font: inherit;
  color: var(--silk);
  padding: 0.5rem;
  max-width: 100%;
}
.view-frame.picking, .view-frame.picking img { cursor: crosshair; }
.pin-highlight {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  color: var(--warn);
}
.pin-highlight > * {
  stroke: currentColor;
  stroke-width: 3px;
  vector-effect: non-scaling-stroke;
  fill: currentColor;
  fill-opacity: 0.2;
}
.pin-highlight polyline { fill: none; stroke-width: 5px; stroke-linecap: round; opacity: 0.88; }
.library { max-width: 50rem; margin-block: 3rem; overflow-wrap: anywhere; }
.library h2 { margin: 2rem 0 0.75rem; }
.library h2 button { margin-left: 1rem; font-size: 1rem; }
.library p, .library-row strong { font-size: 1rem; }
.library-row { border-bottom: 1px solid var(--line-strong); padding: 0.8rem 0; }
.library-row a { flex: 1 1 12rem; }
.library-row button { color: var(--silk-dim); }
.collection label { flex-direction: column; align-items: stretch; }
.collection input { width: 100%; height: auto; }
.revision-history [data-compare] { margin: 0 1.15rem 1rem; }
.comparison {
  background: var(--ink-1);
  border: 1px solid var(--line-strong);
  border-radius: 16px;
  color: var(--silk);
  width: min(94vw, 72rem);
  max-height: 90dvh;
  padding: clamp(0.9rem, 2vw, 1.6rem);
}
.comparison header, .compare-options { display: flex; gap: 0.65rem; align-items: center; margin-bottom: 0.9rem; }
.comparison header { justify-content: space-between; }
.comparison h2 { margin: 0; font-size: 1.4rem; }
.compare-pair { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr)); gap: 1rem; }
.compare-pair figure { margin: 0; padding: 0.8rem; border-radius: 10px; background: var(--ink-0); }
.compare-pair figcaption { margin-bottom: 0.5rem; color: var(--silk-dim); }
.compare-pair figure div { position: relative; }
.compare-pair img { width: 100%; height: auto; display: block; }
.comparison ul { list-style: none; padding: 0; }
.comparison .added { color: rgb(var(--clean)); }
.comparison .removed { color: #ff8282; }
.comparison .changed { color: var(--warn); }
.comparison li strong { display: inline-block; width: 5.4rem; text-transform: capitalize; }
@media (max-width: 425px) {
  .top-nav a:first-child { display: none; }
  .compare-options select { min-width: 0; font-size: 0.92rem; }
}
`,bn={board:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 9h.01M12 9h.01M16 9h.01M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01" stroke-width="2.4"/>',open:'<path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',steps:'<path d="M10 6h10M10 12h10M10 18h10"/><path d="m3.5 6 1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17"/>',cube:'<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',share:'<circle cx="6" cy="12" r="2.5"/><circle cx="17.5" cy="5.5" r="2.5"/><circle cx="17.5" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.1-4M8.2 13.2l7.1 4"/>',flag:'<path d="M5 21V4M5 4.5c5-2.5 8 2.5 14 0V14c-6 2.5-9-2.5-14 0"/>',check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',plus:'<path d="M12 5v14M5 12h14"/>',left:'<path d="m14.5 5-7 7 7 7"/>',right:'<path d="m9.5 5 7 7-7 7"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',expand:'<path d="M9 4H4v5M20 9V4h-5M15 20h5v-5M4 15v5h5"/>',chip:'<rect x="7" y="5" width="10" height="14" rx="1.5"/><path d="M7 8.5H4M7 12H4M7 15.5H4M20 8.5h-3M20 12h-3M20 15.5h-3"/>',wire:'<circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="5.5" r="2"/><path d="M7.5 18.5H12a2 2 0 0 0 2-2v-9a2 2 0 0 1 2-2h.5"/>',nets:'<circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v5M12 12H7a2 2 0 0 0-2 2v3M12 12h5a2 2 0 0 1 2 2v3"/>',iron:'<path d="m4 20 6-6M8.5 12.5l3 3L20 7a2.1 2.1 0 0 0-3-3l-8.5 8.5Z"/>',ruler:'<rect x="2.5" y="8" width="19" height="8" rx="1.5"/><path d="M6.5 8v3.5M10.2 8v2.5M13.8 8v3.5M17.5 8v2.5"/>',download:'<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14"/>',star:'<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8L12 3.5Z"/>',pencil:'<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1Z"/>',link:'<path d="M10 14a4 4 0 0 0 5.7 0l3.1-3.1a4 4 0 0 0-5.7-5.7L12 6.3M14 10a4 4 0 0 0-5.7 0l-3.1 3.1a4 4 0 0 0 5.7 5.7l1.1-1.1"/>',schematic:'<path d="M2.5 12H6l1.5-4 3 8 3-8 3 8L18 12h3.5"/>',eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>',clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',bolt:'<path d="M13 3 5 14h6l-1 7 8-11h-6l1-7Z"/>',ground:'<path d="M12 4v8M5 12h14M8 16h8M10.5 20h3"/>',camera:'<path d="M4 8a2 2 0 0 1 2-2h2l1.5-2h5L16 6h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z"/><circle cx="12" cy="12.5" r="3.5"/>',rss:'<path d="M5 11a8 8 0 0 1 8 8M5 5a14 14 0 0 1 14 14"/><circle cx="6" cy="18" r="1.2"/>'},f=e=>y(`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${bn[e]}</svg>`);function V(e,n=!1){const r=K(e),a=n?t`<a class="badge label-feedback" href="#comments" title="Jump to comments">${B}</a>`:t`<span class="badge label-feedback">${B}</span>`;return t`<span class="badge label-${r}">${Q[r]}</span>${e.feedback&&a}`}const O={perfboard:"Perfboard",stripboard:"Stripboard",breadboard:"Breadboard"},A=(e,n,r=`${n}s`)=>`${e.toLocaleString("en")} ${e===1?n:r}`,un=new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}),j=e=>t`<time datetime="${new Date(e).toISOString()}">${un.format(e)}</time>`,U=e=>y(Y(e)),fn=t`<small class="moderator-badge">Moderator</small>`;function F(e){return e.status!=="live"||!e.reviewedAt||e.reviewedAt<e.updatedAt?t``:t`<span class="badge is-reviewed" title="A moderator reviewed this post for community guidelines. The circuit has not been independently tested.">${f("check")}Reviewed</span>`}function Z(e,n,r=!0){const a=t`${U(n.authorHandle)}<span>${n.authorName}</span>${n.authorModerator&&fn}`;return r?t`<a class="by" href="${e.author(n.authorHandle)}">${a}</a>`:t`<span class="by">${a}</span>`}function vn(e,n){return n?t`<span class="mini-leds" title="${A(n,"reaction")}">${I.map(({id:r})=>t`<i class="led-${r}${e[r]?" is-lit":""}"></i>`)}<b>${n.toLocaleString("en")}</b><span class="sr"> ${n===1?"reaction":"reactions"}</span></span>`:t``}const E=(e,n)=>e.caption??(e.render?`${n}, the board in 3D`:`${n}, photo of the build`),wn=(e,n,r)=>r.smallWidth<r.width?`${e.file(n,r.small)} ${r.smallWidth}w, ${e.file(n,r.name)} ${r.width}w`:`${e.file(n,r.name)} ${r.width}w`;function xn(e,n,r){const[a]=n.photos,s=r?y('fetchpriority="high"'):y('loading="lazy" decoding="async"');if(a)return t`<img src="${e.file(n,a.small)}" width="${a.smallWidth}" height="${a.smallHeight}" alt="${E(a,n.title)}" ${s}>`;const i=n.files.pictures.find(o=>o.kind==="top")??n.files.pictures[0];return i?t`<img class="is-board" src="${e.file(n,i.name)}" width="${i.width}" height="${i.height}" alt="${`${n.title}, the board layout`}" ${s}>`:t`<span class="no-cover">${f("board")}</span>`}function yn(e,n,{heading:r=2,first:a=!1}={}){const s=e.url(`/${n.slug}-${n.id}/`),i=y(`h${r}`);return t`<article class="card">
  <div class="card-picture" style="view-transition-name:build-${n.id}">${xn(e,n,a)}${F(n)}<span class="card-board">${O[n.boardType]}</span><span class="card-labels">${V(n)}</span></div>
  <div class="card-text">
    <${i}><a href="${s}">${n.title}</a></${i}>
    <p>${n.summary}</p>
    ${n.feedback&&n.question&&t`<p class="card-question">${n.question}</p>`}
    ${(n.difficulty||!!n.makes)&&t`<div class="card-stats">${n.difficulty&&t`<span>${n.difficulty}</span>`}${!!n.makes&&t`<span>Built by ${n.makes} ${n.makes===1?"reader":"readers"}</span>`}</div>`}
    <div class="card-foot">${Z(e,n)}${vn(n.reactions,n.reactionTotal)}</div>
  </div>
</article>`}function kn(e,n,r=[]){const a=zn(n),s=[];let i=[],o=!1;const l=()=>{const m=i.join(`
`);s.push(o?t`<pre><code>${m}</code></pre>`.text:X(m,a)),i=[]};for(const m of e.split(`
`)){const g=!o&&/^!\[photo ([1-6])\]$/.exec(m);/^```[\w+-]*\s*$/.test(m)?(l(),o=!o):g&&r[Number(g[1])-1]?(l(),s.push(r[Number(g[1])-1].text)):i.push(m)}l();const p=s.join(""),b=["h2","h3","h4"].filter(m=>p.includes(`<${m}>`));return y(p.replace(/(<\/?)(h[2-4])>/g,(m,g,w)=>`${g}h${b.indexOf(w)+2}>`))}const $n=/^(?:\d{1,2}|[A-Z0-9+\-_/]{1,12})$/;function zn(e){const n=new Map(e.parts.flatMap(r=>r.refs.map(a=>[a,r.value?`${r.name} ${r.value}`:r.name])));return(r,a)=>{const s=n.get(r);if(!(s===void 0||!e.boxes[r]))return a===void 0?{ref:r,title:s}:$n.test(a)?{ref:r,title:`${s}, pin ${a}`}:void 0}}const Mn=e=>e.updatedAt-(e.publishedAt??e.createdAt)>24*60*60*1e3;function Ln(e,n,r,a){const s=O[n.boardType],{details:i}=n,o=t`
      ${En(n)}
      ${r>0&&t`<a class="author-card" href="${e.author(n.authorHandle)}">${U(n.authorHandle)}<span><b>${n.authorName}</b><span>${r>1?`See all ${r} builds`:"View profile"}</span></span>${f("right")}</a>`}`;return t`
  <header class="post-head">
    <p class="crumbs"><a href="${e.url("/")}">Builds</a><span aria-hidden="true">/</span><a href="${e.url(`/${n.boardType}/`)}">${s}</a></p>
    <h1>${n.title}</h1>
    <p class="lead">${n.summary}</p>
    <div class="post-by">${Z(e,n,r>0)}<span class="dot-list">${j(n.publishedAt??n.createdAt)}${Mn(n)&&t`<span>updated ${j(n.updatedAt)}</span>`}${a!==void 0&&t`<span><a href="#comments" data-comment-link>${a?A(a,"comment"):"Add a comment"}</a></span>`}</span>
      ${F(n)}
      ${V(n,a!==void 0)}</div>
    ${n.original&&t`<p class="remix-credit">Remixed from <a href="${e.url(`/${n.original.slug}-${n.original.id}/`)}">${n.original.title}</a> by ${n.original.authorName}</p>`}
    <div class="build-tools">
      ${i.difficulty&&t`<span title="Estimated from part count, solder joints, wire routes and board density">${i.difficulty} · estimated</span>`}
      <button class="button" type="button" data-follow-post>Follow build</button>
      <button class="button" type="button" data-save-post>Save</button>
      ${a!==void 0&&t`<a class="button" href="#comments" data-made>I built this${!!n.makes&&t` · ${n.makes}`}</a>`}
    </div>
    ${An(e,n)}
  </header>
  ${Sn(e,n)}
  <div class="post-body">
    <div class="post-main">
      ${n.story?t`<div class="story">${kn(n.story,i,n.photos.map(l=>t`<figure><img src="${e.file(n,l.name)}" alt="${E(l,n.title)}" loading="lazy">${l.caption&&t`<figcaption>${l.caption}</figcaption>`}</figure>`))}</div>`:t`<div class="post-overview">${o}</div>`}
      ${n.tags.length>0&&t`<nav class="chips post-tags" aria-label="Tags">${n.tags.map(l=>n.status==="live"?t`<a class="chip" href="${e.tag(l)}">${N(l)}</a>`:t`<span class="chip">${N(l)}</span>`)}</nav>`}
    </div>
    <aside class="post-side">
      ${jn(n)}
      <div class="side-card">
        <a class="button primary wide" href="${e.editor}#open-build=${n.id}" data-original hidden>${f("open")}Open original project</a>
        <a class="button primary wide" href="${e.openCopy(n)}" data-opened>${f("open")}Open a copy in the designer</a>
        <a class="button wide" href="${e.buildGuide(n)}">${f("steps")}Build it step by step</a>
        <p class="side-links"><button type="button" class="text-button" data-share hidden>${f("share")}Share</button><a class="text-button" href="${e.board(n)}" download="${n.slug}.json">${f("download")}Project file</a></p>
        <p class="side-links"><span data-owner-prompt>Your build?</span> <a href="${e.editor}#edit-build=${n.id}">Update board or edit post</a></p>
      </div>
      ${n.story&&o}
    </aside>
  </div>
  ${Bn(e,n,a!==void 0)}
  ${n.feedback&&n.question&&t`<aside class="feedback-question wrap">
    <strong>${n.authorName} asks</strong><p>${n.question}</p>
    ${a!==void 0&&t`<a href="#comments">Join the discussion ↓</a>`}</aside>`}`}function An(e,n){const[r,...a]=n.revisions??[];return!r||r.revision===1?!1:t`<details class="revision-history" id="versions">
    <summary><strong>Version ${r.revision}</strong>
      ${r.revisionNote&&t`<span>${r.revisionNote}</span>`}<b>Version history</b></summary>
    ${a.length>0&&t`<button class="button small" data-compare type="button">Compare versions</button>`}
    <ol>${[r,...a].map(s=>t`<li>
      ${s===r?t`<strong>Version ${s.revision} · Current</strong>`:t`<a href="${e.revision(n,s.revision)}" target="_blank" rel="noopener">View version ${s.revision} ↗</a>`}
      ${j(s.revisionAt)}
      ${s.revisionNote&&t`<p>${s.revisionNote}</p>`}
    </li>`)}
    </ol>
  </details>`}function Sn(e,n){const{photos:r}=n,a=n.files.pictures[0],s=r.map((i,o)=>t`<figure class="slide" id="photo-${o+1}" data-slide style="--blur:url('${e.file(n,i.small)}')">
      <a href="${e.file(n,i.name)}" data-zoom>${Tn(e,n,i,o===0)}</a>${i.caption&&t`<figcaption>${i.caption}</figcaption>`}</figure>`);return!r.length&&a&&s.push(t`<figure class="slide is-board" data-slide><img src="${e.file(n,a.name)}" width="${a.width}" height="${a.height}" alt="${`${n.title}, the board layout`}" fetchpriority="high"></figure>`),t`<section class="stage" aria-label="Pictures" data-stage>
    <div class="stage-screen" style="view-transition-name:build-${n.id}">
      <div class="slides" data-slides tabindex="0">${s}</div>
      <div class="three-d" data-three-d hidden></div>
      <button type="button" class="stage-arrow is-left" data-step="-1" aria-label="Previous picture" hidden>${f("left")}</button>
      <button type="button" class="stage-arrow is-right" data-step="1" aria-label="Next picture" hidden>${f("right")}</button>
      <button type="button" class="button stage-3d" data-open-3d hidden>${f("cube")}<span>Spin it in 3D</span></button>
    </div>
    ${r.length>1&&t`<div class="thumbs">${r.map((i,o)=>t`<a href="#photo-${o+1}" data-thumb="${o}"${o===0&&y(' aria-current="true"')}><img src="${e.file(n,i.small)}" width="${i.smallWidth}" height="${i.smallHeight}" alt="Picture ${o+1}" loading="lazy" decoding="async"></a>`)}</div>`}
  </section>`}const _n="(min-width: 1180px) 1132px, 100vw",Tn=(e,n,r,a)=>t`<img src="${e.file(n,r.name)}" srcset="${wn(e,n,r)}" sizes="${_n}"
        width="${r.width}" height="${r.height}" alt="${E(r,n.title)}" ${a?y('fetchpriority="high"'):y('loading="lazy" decoding="async"')}>`;function jn(e){return t`<div class="leds" data-leds>
      <p class="leds-title">Light one up</p>
      <div class="leds-row">${I.map(({id:n,label:r})=>t`<button type="button" class="led led-${n}" data-react="${n}" aria-pressed="false">
        <span class="bulb" aria-hidden="true"></span><span class="led-label">${r}</span><span class="led-count" data-count>${(e.reactions[n]??0).toLocaleString("en")}</span></button>`)}</div>
    </div>`}function En(e){const{details:n}=e,{counts:r}=n,a=[["board","Board",n.board],...n.size?[["ruler","Size",n.size]]:[],["chip","Parts",r.parts],["wire","Wires",r.wires],...r.joints?[["iron","Solder joints",r.joints]]:[],...e.opened>2?[["eye","Copies opened",e.opened]]:[]];return t`<dl class="side-card facts">${a.map(([s,i,o])=>t`<div>${f(s)}<dt>${i}</dt><dd>${typeof o=="number"?o.toLocaleString("en"):o}</dd></div>`)}</dl>`}const R={top:"Layout",circuit:"Circuit",bottom:"Solder side",schematic:"Schematic",breadboard:"Breadboard"},Dn={top:"the board layout from above",circuit:"the circuit view, each connection in its own colour",bottom:"the solder side, seen from below",schematic:"the schematic",breadboard:"the breadboard layout"};function Bn(e,n,r){const{details:a}=n,{pictures:s}=n.files;return t`<section class="board" id="board">
    <div class="board-inner">
      <h2>The board</h2>
      <p class="board-note">Every picture here is drawn from the project itself, so it matches what opens in the designer.</p>
      <div class="board-columns">
        <div class="board-pictures" data-views>
          ${s.length>1&&t`<div class="views" role="tablist" aria-label="How to show the board">${s.map(({kind:i},o)=>t`<button type="button" role="tab" id="tab-${i}" aria-controls="view-${i}" aria-selected="${o===0?"true":"false"}"${o>0&&y(' tabindex="-1"')} data-view="${i}">${R[i]}</button>`)}</div>`}
          ${r&&t`<div class="pin-tools" hidden data-pin-tools>
            <button type="button" class="button" data-pick aria-pressed="false">Pin feedback</button>
            <select aria-label="Choose a part or wire to comment on" data-pin-options><option value="">Part or wire…</option></select>
            <span data-pick-tip hidden>Pick a part or wire on the layout.</span>
          </div>`}
          ${s.map(({kind:i,name:o,width:l,height:p},b)=>t`<figure class="view${i==="schematic"?" is-paper":""}" id="view-${i}" data-kind="${i}"${s.length>1&&t` role="tabpanel" aria-labelledby="tab-${i}"`}>
            <a href="${e.file(n,o)}" data-zoom><span class="view-frame"><img src="${e.file(n,o)}" width="${l}" height="${p}" alt="${`${n.title}: ${Dn[i]}`}" loading="lazy" decoding="async">${b===0&&t`<span class="spot" data-spot hidden></span>`}</span></a>
            <figcaption>${R[i]}</figcaption></figure>`)}
        </div>
        <div class="board-parts">
          <div class="parts-heading">
            <h3 id="parts-heading">Parts <span>${a.counts.parts}</span></h3>
            ${r&&t`<a class="text-button" href="#comments">Jump to comments</a>`}
          </div>
          ${Nn(a)}
        </div>
      </div>
      <div class="folds">
        ${Hn(e,n)}
        ${Pn(a)}
        ${Rn(a)}
      </div>
    </div>
  </section>`}const _=(e,n)=>e?t`<p class="more">and ${A(e,`more ${n}`)} in the project itself.</p>`:"";function Nn(e){var n;return t`<div class="scroller" role="region" aria-labelledby="parts-heading" tabindex="0"><table class="parts">
    <thead><tr><th scope="col">Part</th><th scope="col">Value</th><th scope="col">Qty</th><th scope="col">Name</th></tr></thead>
    <tbody>${e.parts.map(r=>t`<tr>
      <td><span class="part-name">${r.icon?t`<img src="${r.icon}" width="24" height="24" alt="" loading="lazy" decoding="async">`:t`<span class="part-blank"></span>`}<span>${r.name}</span></span></td>
      <td>${r.value??""}</td><td>${r.refs.length}</td>
      <td class="refs">${r.refs.map(a=>e.boxes[a]?t`<button type="button" class="ref" data-ref="${a}">${a}</button>`:t`<span class="ref">${a}</span>`)}</td></tr>`)}</tbody>
  </table></div>${_((n=e.more)==null?void 0:n.parts,"kind of part")}`}const Cn=16;function Hn(e,n){const{steps:r,more:a}=n.details;if(!r.length)return!1;const s=r.reduce((i,o)=>i+o.items.length,0);return t`<details class="fold"${s<=Cn&&y(" open")}><summary>${f("steps")}How to build it <span>${A(r.length,"step")}</span></summary>
    <p class="fold-note">Work through it with ticks and pictures in the <a href="${e.buildGuide(n)}">step-by-step guide</a>.</p>
    <ol class="steps">${r.map(i=>t`<li><h3>${i.title}${i.copperSide&&t`<span class="side-tag">Copper side up</span>`}</h3>${i.note&&t`<p>${i.note}</p>`}
      <ul>${i.items.map(o=>t`<li><b>${o.name}</b> ${o.what}${o.where&&t`<span>${o.where}</span>`}${o.tip&&t`<em>${o.tip}</em>`}</li>`)}</ul></li>`)}</ol>${_(a==null?void 0:a.steps,"line")}</details>`}function Pn(e){var n;return e.wires.length?t`<details class="fold"><summary>${f("wire")}Wires to cut <span>${A(e.counts.wires,"wire")}</span></summary>
    ${e.wireNote&&t`<p class="fold-note">${e.wireNote}</p>`}
    <div class="scroller"><table><thead><tr><th scope="col">Wire</th><th scope="col">What</th><th scope="col">Colour</th><th scope="col">Cut</th><th scope="col">Strip</th></tr></thead>
    <tbody>${e.wires.map(r=>t`<tr><td><b>${r.name}</b></td><td>${r.what}</td><td><span class="swatch"${r.swatch&&t` style="--wire:${r.swatch}"`}></span>${r.color}</td><td class="number">${r.cut}</td><td>${r.strip??""}</td></tr>`)}</tbody></table></div>${_((n=e.more)==null?void 0:n.wires,"wire")}</details>`:!1}function Rn(e){var n;return e.nets.length?t`<details class="fold"><summary>${f("nets")}What's connected to what <span>${A(e.counts.nets,"net")}</span></summary>
    <p class="fold-note">Each line is one net: pins the board joins together.</p>
    <ul class="nets">${e.nets.map(r=>t`<li><b>${r.rail&&f(r.rail==="ground"?"ground":"bolt")}${r.name}</b><span>${r.pins.map(a=>t`<code>${a}</code>`)}</span></li>`)}</ul>${_((n=e.more)==null?void 0:n.nets,"net")}</details>`:!1}const W=y('<svg class="ring" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#d08c4c"/><circle cx="16" cy="16" r="6" fill="#0b1411"/></svg>');function Wn(e,n){return t`<header class="top">
  <a class="brand" href="${e.url("/")}">${W}<span class="brand-name">Perfboard Designer</span><span class="brand-part">Builds</span></a>
  <nav class="top-nav" aria-label="Main">
    <a href="${e.url("/")}"${n.section==="builds"&&y(' aria-current="page"')}>New</a>
    <a href="${e.url("/library/")}" data-library>Library</a>
    <a href="${e.url("/top/")}"${n.section==="top"&&y(' aria-current="page"')}>Most loved</a>
    <a href="${e.page("learn/")}">Learn</a>
    <a href="${e.editor}">Designer</a>
  </nav>
  <a class="button primary small" href="${e.publish()}">${f("plus")}<span>Publish <span class="wide">your build</span></span></a>
</header>
<main id="main">${n.body}</main>
<footer class="foot">
  <div class="foot-inner">
    <p class="foot-about">${W}<span>Builds from people who design their boards in <a href="${e.page("")}">Perfboard Designer</a>, a free and open-source layout tool for perfboard, stripboard and breadboard.</span></p>
    <nav aria-label="Footer">
      <a href="${e.url("/rules/")}">What belongs here</a>
      <a href="${e.url("/feed.xml")}">RSS</a>
      <a href="${e.page("guide/")}">User guide</a>
      <a href="${e.page("privacy/")}">Privacy</a>
      <a href="${e.signIn()}">Sign in or out</a>
      <a href="#cookie-settings" data-consent-settings>Cookie settings</a>
      <a href="https://github.com/MaurerKrisztian/perfboard-designer">GitHub</a>
    </nav>
  </div>
</footer>`}const L=(e,n)=>Array.from(n.querySelectorAll(e)),M=(e,n)=>n.querySelector(e);function qn(e,n){const r=e.ownerDocument.defaultView,a=M("[data-slides]",e),s=M("[data-three-d]",e),i=M("[data-open-3d]",e),o=i&&M("span",i);if(!r||!a||!s||!i||!o)return;const l=L("[data-slide]",a),p=L("[data-thumb]",e),b=L("[data-step]",e);let m=0;const g=(h,k=!0)=>{m=(h+l.length)%l.length,a.scrollTo({left:l[m].offsetLeft-a.offsetLeft,behavior:k?"smooth":"instant"}),w()},w=()=>{for(const[h,k]of p.entries())h===m?k.setAttribute("aria-current","true"):k.removeAttribute("aria-current")};for(const[h,k]of p.entries())k.addEventListener("click",S=>{S.preventDefault(),v(),g(h)});for(const h of b)h.hidden=l.length<2,h.addEventListener("click",()=>g(m+Number(h.dataset.step)));a.addEventListener("keydown",h=>{const k=h.key==="ArrowRight"?1:h.key==="ArrowLeft"?-1:0;!k||l.length<2||(h.preventDefault(),g(m+k))});let x;a.addEventListener("scroll",()=>{r.clearTimeout(x),x=r.setTimeout(()=>{const h=Math.round(a.scrollLeft/Math.max(1,a.clientWidth));h!==m&&l[h]&&(m=h,w())},90)},{passive:!0});const d=o.textContent;i.hidden=!1;let c;const u=()=>{s.hidden=!1,c=n(s),e.classList.add("is-3d"),o.textContent="Back to the pictures"},v=()=>{s.hidden||(c==null||c(),s.replaceChildren(),s.hidden=!0,e.classList.remove("is-3d"),o.textContent=d)};return i.addEventListener("click",()=>s.hidden?u():v()),v}function In(e,n){var x;const r=e.ownerDocument.defaultView,a=M("[data-views]",e);if(!a||!r)return;const s=L("[data-view]",a),i=L(".view",a),o=(d,c=!1)=>{for(const u of s){const v=u.dataset.view===d;u.setAttribute("aria-selected",String(v)),u.tabIndex=v?0:-1,v&&c&&u.focus()}for(const u of i)u.hidden=u.dataset.kind!==d};s.length&&(a.classList.add("is-live"),o(s[0].dataset.view));for(const[d,c]of s.entries())c.addEventListener("click",()=>o(c.dataset.view)),c.addEventListener("keydown",u=>{const v=u.key==="ArrowRight"?1:u.key==="ArrowLeft"?-1:0;v&&o(s[(d+v+s.length)%s.length].dataset.view,!0)});const l=M("[data-spot]",a),p=(x=i[0])==null?void 0:x.dataset.kind;let b;const m=d=>{const c=d?n[d]:void 0;for(const S of L("[data-ref]",e))S.classList.toggle("is-lit",!!c&&S.dataset.ref===d);if(!l||(l.hidden=!c,!c))return;s.length&&o(p);const[u,v,h,k]=c;l.style.cssText=`left:${u}%;top:${v}%;width:${h}%;height:${k}%`,l.dataset.name=d},g=d=>{var c;return d.target instanceof r.Element?(c=d.target.closest("[data-ref]"))==null?void 0:c.dataset.ref:void 0};e.addEventListener("pointerover",d=>{d.pointerType==="mouse"&&m(g(d)??b)});const w=d=>{b=b===d?void 0:d,m(b);const c=a.getBoundingClientRect();b&&(c.bottom<120||c.top>r.innerHeight-120)&&a.scrollIntoView({behavior:"smooth",block:"center"})};e.addEventListener("click",d=>{const c=g(d);c&&w(c)}),e.addEventListener("keydown",d=>{const c=g(d);!c||d.key!=="Enter"&&d.key!==" "||d.target instanceof r.HTMLButtonElement||(d.preventDefault(),w(c))})}const Vn=[400,600,700].map(e=>{const n=new URL(Object.assign({"../../build-page/fonts/barlow-400.woff2":ln,"../../build-page/fonts/barlow-600.woff2":dn,"../../build-page/fonts/barlow-700.woff2":cn,"../../build-page/fonts/barlow-ext-400.woff2":mn,"../../build-page/fonts/barlow-ext-600.woff2":pn,"../../build-page/fonts/barlow-ext-700.woff2":hn})[`../../build-page/fonts/barlow-${e}.woff2`],self.location);return`@font-face{font-family:Barlow;font-weight:${e};font-display:swap;src:url("${n.href}")}`}).join(""),On=`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>${Vn}${gn}
  .preview-card {width:min(360px, 100% - 2rem); margin:2rem auto;}
  .three-d canvas {width:100%;height:100%;display:block}
  a:not([data-thumb]), button:disabled {pointer-events:none}
</style></head><body><main></main></body></html>`;async function Un(e){const{parts:n,wires:r,type:a}=nn(e),s=await Promise.all([P(e),e.breadboard&&P(en(e))]),i=on(e,new URL("../",location.href).href),o=sn(e,l=>{var p;return s[0](l)??((p=s[1])==null?void 0:p.call(s,l))}).map(({svg:l,...p})=>({...p,name:URL.createObjectURL(new Blob([l],{type:"image/svg+xml"}))}));return{parts:n,wires:r,boardType:a,details:i,files:{pictures:o,board:""}}}function q(e){for(const n of e.files.pictures)URL.revokeObjectURL(n.name)}const $=()=>"#",T={editor:"",revision:$,url:$,author:$,tag:$,board:$,openCopy:$,buildGuide:$,file:(e,n)=>n};function Fn(e,n,r,a,s){var w,x,d;const i=rn(e),{post:o}=e,l=Date.now(),p=(w=H.own)==null?void 0:w.author,b=(p==null?void 0:p.name)===i.author?p.url.split("/").filter(Boolean).pop():void 0,m={revisions:o&&s?[{revision:(o.revision??1)+1,revisionAt:l,revisionNote:tn(e.revisionNote)},...o.status==="live"?o.revisions??[]:((x=o.revisions)==null?void 0:x.slice(1))??[]]:o==null?void 0:o.revisions,...n,difficulty:n.details.difficulty,...i,id:"draft",slug:C(i.title),status:"live",title:i.title||"Your title",summary:i.summary||"What your project does",authorName:i.author||"Your name",authorHandle:b??C(i.author),authorModerator:!1,createdAt:(o==null?void 0:o.createdAt)??l,updatedAt:l,publishedAt:(o==null?void 0:o.createdAt)??l,reviewedAt:null,featuredAt:null,reactions:(o==null?void 0:o.reactions)??{},reactionTotal:o?an(o.reactions):0,opened:(o==null?void 0:o.opened)??0,photos:e.photos.map(({url:c,width:u,height:v,caption:h,render:k})=>({name:c,small:c,width:u,height:v,smallWidth:u,smallHeight:v,caption:h.trim()||void 0,...k?{render:!0}:{}}))};if(r)return t`<div class="preview-card">${yn(T,m,{first:!0})}</div>`;const g=t`<article class="post">${Ln(T,m,((d=H.own)==null?void 0:d.posts.length)||1)}</article>`;return a?Wn({...T,page:$,publish:$,signIn:$},{body:g}):t`<main>${g}</main>`}function Zn(e,n,r){e.querySelectorAll("a:not([data-thumb])").forEach(i=>i.removeAttribute("href")),e.querySelectorAll("[data-react], [data-follow-post], [data-save-post], [data-compare]").forEach(i=>{i.disabled=!0});const a=e.querySelector(".post"),s=e.querySelector("[data-stage]");if(!(!a||!s))return In(a,n.details.boxes),qn(s,i=>{let o=!1,l;return G(()=>import("./turntable.44b79965.js"),["./turntable.44b79965.js","./board-model.d74efd66.js","./project-storage.5079b17e.js","./lead-parts.988d1731.js","./board-holes.4956242a.js","./screens.ad536d90.js","./camera-rig.a7cc1bf8.js","./RoomEnvironment.34759e1a.js","./table.da6d05bd.js"],import.meta.url).then(({Turntable:p})=>{if(o)return;const b=new p(r);l=()=>b.dispose(),b.mount(i,{spin:!0})}).catch(()=>{i.textContent="The 3D preview needs WebGL."}),()=>{o=!0,l==null||l()}})}function oe({board:e,draft:n,mode:r,full:a,revising:s}){const[i,o]=z.exports.useState(null),[l,p]=z.exports.useState(),[b,m]=z.exports.useState(!1);z.exports.useEffect(()=>{let x=!1,d;return p(void 0),m(!1),Un(e).then(c=>{if(x)return q(c);d=c,p(c)}).catch(()=>{x||m(!0)}),()=>{x=!0,d&&q(d)}},[e]);const g=r==="card",w=z.exports.useMemo(()=>l&&Fn(n,l,g,a,s),[l,n,g,a,s]);return z.exports.useLayoutEffect(()=>{if(!(!i||!w||!l))return i.body.innerHTML=w.text,Zn(i,l,e)},[i,w,l,e]),J("div",{className:`preview-frame is-${r}`,children:[!l&&D("p",{role:"status",children:b?"Preview unavailable. Your draft is still editable.":"Preparing the board\u2026"}),D("iframe",{title:"Private build preview",hidden:!l,sandbox:"allow-same-origin",srcDoc:On,onLoad:x=>o(x.currentTarget.contentDocument)})]})}export{oe as BuildPreview};
