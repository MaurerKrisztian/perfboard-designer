// The demo video's page (watch/index.html). A chapter's link (?t=79) plays the video from there rather
// than opening the page again, a link that arrives with ?t= (a chapter shown in a search result) starts
// the video there, and the chapter playing is marked in the list. The page reads fine without it: the
// links then just open the page.

const video = document.getElementById("demoVideo") as HTMLVideoElement | null;
const chapterLinks = [...document.querySelectorAll<HTMLAnchorElement>(".watch-chapters a[data-seek]")];

// The seconds a link's ?t= says, if it says any.
function secondsIn(href: string): number | undefined {
  const t = new URL(href, location.href).searchParams.get("t");
  const seconds = t === null ? NaN : Number(t);
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : undefined;
}

function seek(player: HTMLVideoElement, seconds: number, play: boolean) {
  const go = () => {
    player.currentTime = seconds;
    if (play) void player.play().catch(() => undefined);
  };
  if (player.readyState >= HTMLMediaElement.HAVE_METADATA) go();
  else player.addEventListener("loadedmetadata", go, {once: true});
}

// The chapter list's entry for the moment playing, marked.
function markChapter(player: HTMLVideoElement) {
  let current: HTMLAnchorElement | undefined;
  for (const link of chapterLinks) if ((secondsIn(link.href) ?? Infinity) <= player.currentTime + 0.25) current = link;
  for (const link of chapterLinks) link.classList.toggle("is-current", link === current);
}

if (video) {
  const player = video;
  document.addEventListener("click", e => {
    const link = (e.target as Element).closest<HTMLAnchorElement>("a[data-seek]");
    const seconds = link ? secondsIn(link.href) : undefined;
    if (seconds === undefined || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    history.replaceState(null, "", `?t=${seconds}`);
    player.scrollIntoView({behavior: "smooth", block: "center"});
    seek(player, seconds, true);
  });
  player.addEventListener("timeupdate", () => markChapter(player));
  // Arriving at a chapter, the page opens on the video, cued there (no smooth scroll: the page's
  // scroll-behavior would animate it while the page is still loading).
  const start = secondsIn(location.href);
  if (start !== undefined) {
    seek(player, start, false);
    player.scrollIntoView({behavior: "instant", block: "center"});
  }
}
