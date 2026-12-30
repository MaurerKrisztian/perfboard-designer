import type {PostPhoto} from "../../editor";
import type {Post, PostCard} from "../posts";
import {photoAlt} from "./cards";
import {SITE_NAME} from "./layout";
import type {Site} from "./site";

// What the pages say of themselves to search engines, as schema.org objects.

const iso = (time: number) => new Date(time).toISOString();

const publisher = (site: Site) => ({
  "@type": "Organization", "@id": `${site.page("")}#organization`, name: SITE_NAME, url: site.page(""),
  logo: {"@type": "ImageObject", url: site.page("favicon.png")},
});

const author = (site: Site, post: Pick<PostCard, "authorName" | "authorHandle">) => ({
  "@type": "Person", "@id": `${site.author(post.authorHandle)}#person`, name: post.authorName, url: site.author(post.authorHandle),
});

const image = (site: Site, post: Post, photo: PostPhoto) => ({
  "@type": "ImageObject", url: site.file(post, photo.name), width: photo.width, height: photo.height, caption: photoAlt(photo, post.title),
  creditText: post.authorName,
});

export function articleData(site: Site, post: Post, url: string, preview: {url: string; width: number; height: number} | undefined, words: number, comments: number): object {
  return {
    "@type": "BlogPosting", "@id": `${url}#article`, mainEntityOfPage: url, url, headline: post.title.slice(0, 110), description: post.summary,
    image: [
      ...post.photos.map(photo => image(site, post, photo)), ...(preview ? [{"@type": "ImageObject", ...preview}] : []),
      ...post.files.pictures.slice(0, 1).map(({name, width, height}) => ({"@type": "ImageObject", url: site.file(post, name), width, height, caption: `${post.title}, the board layout`})),
    ],
    datePublished: iso(post.publishedAt ?? post.createdAt), dateModified: iso(Math.max(post.updatedAt, post.publishedAt ?? 0)),
    author: author(site, post), publisher: publisher(site), inLanguage: "en", isAccessibleForFree: true,
    ...(post.tags.length ? {keywords: post.tags.join(", ")} : {}), ...(words ? {wordCount: words} : {}),
    ...(comments ? {commentCount: comments, discussionUrl: `${url}#comments`} : {}),
    ...(post.reactionTotal ? {interactionStatistic: {"@type": "InteractionCounter", interactionType: {"@type": "LikeAction"}, userInteractionCount: post.reactionTotal}} : {}),
  };
}

export const breadcrumbs = (steps: {name: string; url: string}[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: steps.map(({name, url}, i) => ({"@type": "ListItem", position: i + 1, name, item: url})),
});

export const listData = (site: Site, url: string, name: string, description: string, posts: PostCard[]) => ({
  "@type": "CollectionPage", "@id": url, url, name, description, isPartOf: {"@type": "WebSite", name: `${SITE_NAME} builds`, url: site.url("/")},
  mainEntity: {
    "@type": "ItemList", itemListElement: posts.map((post, i) => ({"@type": "ListItem", position: i + 1, url: site.url(`/${post.slug}-${post.id}/`), name: post.title})),
  },
});

export const profileData = (site: Site, handle: string, name: string, since: number, posts: number, reactions: number) => ({
  "@type": "ProfilePage", "@id": site.author(handle), url: site.author(handle), dateCreated: iso(since),
  mainEntity: {
    "@type": "Person", "@id": `${site.author(handle)}#person`, name, url: site.author(handle), identifier: handle,
    interactionStatistic: {"@type": "InteractionCounter", interactionType: {"@type": "LikeAction"}, userInteractionCount: reactions},
    agentInteractionStatistic: {"@type": "InteractionCounter", interactionType: {"@type": "WriteAction"}, userInteractionCount: posts},
  },
});
