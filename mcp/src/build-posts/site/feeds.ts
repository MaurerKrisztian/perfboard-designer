import type {Post, PostCard} from "../posts";
import {escaped} from "./html";
import {photoAlt} from "./cards";
import type {Site} from "./site";

// What the site tells programs: search engines what there is (sitemap.xml) and what to leave alone (robots.txt),
// and feed readers what's new (feed.xml).

export const robots = (site: Site) => `User-agent: *
Allow: /
Disallow: ${new URL(site.url("/api/")).pathname}

Sitemap: ${site.url("/sitemap.xml")}
`;

const day = (time: number) => new Date(time).toISOString().slice(0, 10);

interface SitemapParts {
  posts: Pick<PostCard, "id" | "slug" | "title" | "updatedAt" | "photos" | "files">[];
  tags: string[];
  boards: string[];
  authors: {handle: string; updatedAt: number}[];
}

export function sitemap(site: Site, {posts, tags, boards, authors}: SitemapParts): string {
  const newest = posts.reduce((time, post) => Math.max(time, post.updatedAt), 0);
  const entry = (url: string, updated?: number, images = "") => `<url><loc>${escaped(url)}</loc>${updated ? `<lastmod>${day(updated)}</lastmod>` : ""}${images}</url>`;
  const image = (url: string) => `<image:image><image:loc>${escaped(url)}</image:loc></image:image>`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${[
    ...(posts.length ? [entry(site.url("/"), newest), entry(site.url("/top/"), newest)] : []), entry(site.url("/rules/")),
    ...boards.map(board => entry(site.url(`/${board}/`))),
    ...tags.map(tag => entry(site.tag(tag))),
    ...authors.map(({handle, updatedAt}) => entry(site.author(handle), updatedAt)),
    ...posts.map(post => entry(site.url(`/${post.slug}-${post.id}/`), post.updatedAt, [
      ...post.photos.map(photo => image(site.file(post, photo.name))), ...post.files.pictures.slice(0, 1).map(picture => image(site.file(post, picture.name))),
    ].join(""))),
  ].join("\n")}
</urlset>
`;
}

export function feed(site: Site, posts: PostCard[]): string {
  const items = posts.map(post => {
    const url = site.url(`/${post.slug}-${post.id}/`);
    const [photo] = post.photos;
    const picture = photo && `<p><img src="${escaped(site.file(post, photo.small))}" width="${photo.smallWidth}" height="${photo.smallHeight}" alt="${escaped(photoAlt(photo, post.title))}"></p>`;
    return `<item><title>${escaped(post.title)}</title><link>${escaped(url)}</link><guid isPermaLink="false">${post.id}</guid>`
      + `<pubDate>${new Date(post.publishedAt ?? post.createdAt).toUTCString()}</pubDate><dc:creator>${escaped(post.authorName)}</dc:creator>`
      + post.tags.map(tag => `<category>${escaped(tag)}</category>`).join("")
      + `<description>${escaped(`${picture ?? ""}<p>${escaped(post.summary)}</p>`)}</description></item>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel>
<title>Perfboard Designer builds</title><link>${escaped(site.url("/"))}</link>
<atom:link href="${escaped(site.url("/feed.xml"))}" rel="self" type="application/rss+xml"/>
<description>Circuits on perfboard, stripboard and breadboard, by the people who made them.</description><language>en</language>
${items.join("\n")}
</channel></rss>
`;
}

// The words of a post, counted.
export const wordCount = (post: Post) => post.story.split(/\s+/).filter(Boolean).length;
