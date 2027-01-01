# Build posts

People can publish what they built: a page with photos, the story of the build and the board itself, for
others to find, react to, comment on and open a copy of. The site calls them **community builds**; the code calls one a
**build post**, so it isn't mistaken for the build guide (how to solder a board).

- **The builds site**, `https://builds.perfboarddesigner.com`, shows them: a gallery, a page for each build,
  lists by tag, board type and author. The Worker in `mcp/` serves it as whole HTML pages.
- **Publishing** is in the editor: **Share › Community › Preview my build**, **File › Publish Build…**, or the build
  guide's *Show it off* once every step is ticked. It needs an account ([accounts](accounts.md)).
- **Moderating** is at `https://perfboarddesigner.com/moderate/` for admins and the moderators they appoint.

Like accounts and snapshot links, it's an optional extra: no feature of the editor needs it. Without its two
storage bindings the Worker turns it off, and everything else works.

## Setting it up

1. **Turn on R2** for the Cloudflare account, once, in the dashboard (*Storage & databases › R2*). It has a
   checkout of its own, though the free amount covers this for a long time (see Costs). A deploy fails until
   it's on.
2. **Accounts** must be on: `SESSION_SECRET` and `ADMIN_EMAILS` ([accounts](accounts.md)).
3. **Deploy the Worker**: `npm run worker:deploy`. The first deploy makes the D1 database and the R2 bucket
   (both `perfboard-builds`, from `mcp/wrangler.toml`) and connects the domain
   `builds.perfboarddesigner.com`. The Worker makes the tables itself, the first time it needs them.
4. **Deploy the site** after that: `npm run deploy`. Its pages link to the builds site, so it has to be there
   first.
5. Publish a build and check `https://builds.perfboarddesigner.com/`. If it needs review it will be in **To look at**.
6. Tell Google: add `https://builds.perfboarddesigner.com/sitemap.xml` in Search Console. A property for the
   whole domain (`perfboarddesigner.com`) already covers the subdomain.

Optional:
- **Hear of new builds, comments and reports** in a Discord or Slack channel: `npx wrangler secret put
  BUILDS_WEBHOOK_URL` in `mcp/`, with the channel's webhook address.
- **Analytics**: `publish_from`, `publish_action` and `publish_photos` need registering in GA4 as custom
  dimensions, like the editor's other event parameters.

### On your own computer

```bash
cd mcp && npm run worker:dev        # the Worker, with a database and bucket of its own in mcp/.wrangler
PERFBOARD_PROJECTS_URL=http://localhost:8787 PERFBOARD_BUILDS_URL=http://localhost:8787/builds \
  PERFBOARD_GOOGLE_CLIENT_ID=<the client id in mcp/wrangler.toml> npm run start
```

The builds site is then at `http://localhost:8787/builds/`, and the moderation page at
`http://localhost:3000/moderate/`. `mcp/.dev.vars` needs `SESSION_SECRET=…` and `ADMIN_EMAILS=<your
email>`. `PERFBOARD_BUILDS_URL=off` runs or builds an editor that publishes nothing.

## Moderation

A new build has a working link at once. Live builds appear in the gallery and sitemap and can be indexed.
The default for new sites is **Only suspicious ones wait for me**. Saved settings are preserved.

- **Only suspicious ones wait for me** publishes ordinary builds immediately. Flagged submissions wait for review.
- **I look at every build first** keeps each new build in *To look at* until it's approved.

Either way, builds of an author you **trust** go live at once.

**Reviewed** means a moderator or admin approved this version of the post. On a live build use
**Mark reviewed**. Editing the post clears the badge until the next review. **Built and working**
is a separate claim made by the author.

Admins can grant or remove the **Moderator** role under **Account › Users and stats › Users**.
The role follows the signed-in account and adds a public badge beside its author name.
Moderators can review, feature, unlist or take down other people's builds, approve or take down their
comments, and handle reports of either.
Their own posts and comments are excluded from their lists, and the server rejects an entire batch if it contains one.
Only admins see account emails and the moderation log (**What was done**) or manage users,
author trust, settings, undo and permanent deletion. Removing a role takes effect on the next
request. Banning or deleting an account also revokes the role.

| A build is | Its link | Gallery, sitemap, search engines |
|---|---|---|
| waiting | works, `noindex` | no |
| live | works | yes |
| by link only | works, `noindex` | no |
| taken down | answers 410 | no |

J and K move, A approves, L keeps a build to its link, X takes it down, S selects it and / searches.
Admins can also press T to approve and trust an author or Z to undo the last moderation action.

**What the server points out** (`mcp/src/build-posts/flags.ts`), none of which refuses a build:
- suspicious, so it waits under either setting: links to sites it doesn't know (in what's written, or in
  the board: the datasheets of the author's own parts, or a note), words spam uses, an email address or
  phone number, a public name that could be taken for the site's own, the same board as somebody else's
  earlier build, a title in capitals;
- only worth knowing: no photo, little text, the author's first build.

**Changes.** A live build its author changes stays live, and comes back to *To look at* marked as changed. It
waits again only if it gained something suspicious. One that was taken down and is sent in again waits.

**Reports.** Any reader can report a build. After three reports from different networks (a setting) a live
one leaves the gallery until you've looked. *Nothing wrong with it* closes the reports, and puts a build they
took off back in the gallery; after that they can't take it off again unless it's changed.

**Comments** have a view of their own on the moderation page, with a light and a number while there are some to
look at: those that wait, the oldest first, and those readers reported. *Approve* puts one on its build's page,
*Take down* takes it off (its writer still sees it there, and that it was taken down), and either can be turned
round later. Admins can also delete one for good and block its writer. Four choices in **Settings**:

- **Every comment shows at once** (the default): nothing waits. What looks suspicious about one is marked in the list.
- **Only suspicious ones wait for me**: a comment shows at once, but for one with images, links to sites the
  server doesn't know, contact details, words spam uses, a name that looks official, or all in capitals.
- **I look at every comment first.**
- **Nobody can comment**: the form is gone and what's there stays.

An author you **trust** never waits, and you aren't told of their comments. The number of reports that takes a
build out of the gallery takes a comment off its page too. Once a moderator has looked at one it stays until
they take it down, however many report it: it can't be changed, so what they looked at is what's there.

**Authors.** Trust one, or block one: a blocked author's builds and comments disappear, and they can't publish or
comment. Whoever has only commented is in the list too. Banning
the whole account (in the users list, or from the same page) does that too, and ends their sessions.

**Settings** also pauses publishing altogether; what's published stays. *What was done* lists every decision,
whose it was and when.

## The rules a build has to meet

They're in `src/project-file/build-post.ts`, which the editor and the Worker share, so what the dialog allows
is what the server takes. The server checks everything again.

- A title of 5 to 90 characters, a summary of 20 to 170, a public name of 2 to 40, up to 5 tags, a board with
  at least 2 parts.
- Photos and stories are optional. The editor offers a 3D cover, with the layout as a fallback.
- The author selects Work in progress (`progress`), Ready to build (`ready`) or Built and working (`built`).
  The separate `feedback` flag can be turned on at any stage. Neither field changes the moderator's
  visibility rules. Older posts with `built` set keep that stage. Others start at Work in progress.
  Authors can change these labels in My builds without replacing their published board.
- At most 40,000 holes, 1,000 parts and 1,000 wires, and pictures of 5 MB each: far more than anybody solders.
  Past that, drawing the board takes the Worker too long and showing it takes a reader's browser too long.
- Up to 6 photos. The browser makes each 1600 px at most, with a copy of 800 px for cards.
- 5 new builds and 60 changes a day, and 100 builds, for one account.
- One project has one build per account. The editor opens the existing build for updates.

A build keeps **a copy of the board as it was published**. Changing the project changes nothing on the site
until its author presses *Update*; the dialog says when the two differ.

**A comment** is 2 to 2,000 characters, 30 a day for one account, by anyone signed in, whether they've published
or not. It uses their public author name, chosen on their first build or comment. It takes the same Markdown as a story, a
heading becoming a bold line, and a part's name in it (`R1`, `U1.8`) finds that part on the board's picture.

## The site

Every page is complete HTML with nothing to load before it can be read; its one script adds the lightbox, the
switch between board pictures, reactions, comments, reports and the counts.

| Address | What it is |
|---|---|
| `/`, `/top/` | newest, and most loved |
| `/perfboard/`, `/stripboard/`, `/breadboard/`, `/tag/<tag>/` | lists, each with `/page/<n>/`, 24 to a page |
| `/<title>-<id>/` | a build. Only the id counts: a changed title redirects the old address |
| `/by/<author>/`, `/search/?q=`, `/rules/` | an author, a search, what belongs here |
| `/media/<id>/<file>`, `/boards/<id>.json` | a build's pictures, and its board (CORS `*`) |
| `/sitemap.xml`, `/feed.xml`, `/robots.txt` | for programs |

Gallery links keep the selected board and tag, `?stage=ready` and `feedback=1` across pages.
Stage counts include the current board, tag and feedback selection. The feedback count includes the
selected stage. Filtered lists bypass the shared path cache. `?show=unanswered` selects requests
without a visible reader comment on the current revision. `?show=updated` orders revised boards
by their most recent circuit change. The difficulty estimate uses parts, solder joints, wire
routes, bends and board density.

Opening a copy records its source in this browser’s project metadata. Publishing it as a new build
links back to the original when both are listed. Builders’ profiles include their public projects,
comment and follower counts, and other builds they’ve confirmed working.

The Library page loads private collections and follows separately from the public page cache.
Following a build shows new revisions and public comments from its author. Following a builder
shows new listings. Notifications appear in the site navigation and Library. Marking them read
uses the time the list was requested so newer events remain unread.

**What search engines get**: a title, description and canonical address for every page; `BlogPosting`,
`BreadcrumbList`, `CollectionPage` and `ProfilePage` structured data; a 1200 × 630 picture for links; image
entries in the sitemap; and plain links between everything. Pages with nothing much to find are `noindex` and
left out of the sitemap: builds that aren't live, searches, tags with fewer than 3 builds, authors with fewer
than 2. A deleted build answers 410 for good, and its id is never used again.

**Board versions.** A post starts at version 1. Changing its public project snapshot increments
`revision`. Every update must include the `baseRevision` and `baseUpdatedAt` from the copy opened
for editing. The timestamp advances even when the circuit stays the same. A stale or missing
value returns HTTP 409. A board update may include a `revisionNote` of up to 240 characters. Editing post text, labels or pictures alone keeps the same version. Only a
previously live board is archived. Its JSON stays in R2, counted towards the storage limit, while
`boardRevisions` in D1 records its file name, version, note and date. The read-only viewer loads
`/boards/<id>/v<number>.json` with a fresh visibility check. Deleting a build removes the history.

Comments store the version the reader saw. Old part references do not highlight parts on the new
layout. Comments predating the last edit at migration are labeled “Before version history” because
their exact circuit is unknown. A stale comment form gets HTTP 409. Only the builder can mark
feedback on earlier versions as fixed in the current version or undo the mark.
The comparison dialog renders the two selected main layouts side by side. It marks parts and
wires and lists changes to other sections such as the schematic or programs.

A feedback request can include a question of up to 220 characters. A comment can reference
a visible parent on the same post or pin a part or wire on the main layout. A reader can
confirm a successful build once per post. Confirmations use the normal comment moderation flow.

**Comment images.** A comment can include up to three images alongside its text. The browser resizes them to
1,280 pixels on the longest side and compresses each to at most 400 KB. The server checks the files, strips
camera metadata and counts them against the build storage limit. Images follow their comment through review,
reports and deletion. The public image route checks visibility on each request. Moderators use the authenticated
build file route.

**Comments.** A build's page has them as everyone sees them (the latest 200), for search engines and readers without
scripts. Once a reader comes near, the script asks for them again, as they are at that moment and for whoever is
signed in: with their own that wait, and the form. The server makes both, with the same code
(`site/comments-section.ts`). `/<title>-<id>/#comment-<id>` leads to one comment. There are no
replies and no editing: a comment can be deleted and written again.

**Reactions and signing in.** Each account can leave one of each reaction per build, including **Nice work**. Reactions sync across devices
(`reactions.ts`). The page is the same for everyone, so its script asks which are the reader's own once it's open.
Whoever clicks one, or *Sign in to comment*, without being signed in gets a small window with the main site's
`sign-in/` page (`src/sign-in-page/`). It tells the build's page when they're in and closes, and the reaction they
clicked is lit. Where the browser lets no window open, the page goes there and is sent back. *Sign in or out* in the
footer opens the same page. Signing in there doesn't sign the designer in, which would sync their projects.

**Opening the board.** *Open a copy* is a `src=` [share link](share-links.md) to `/boards/<id>.json`, whose
description is the build's story and says whose it is. *Build it step by step* opens the same link on `view/`
with `&guide=1`, and *Spin it in 3D* loads `embed/` in a frame only when it's pressed. The editor, `view/` and
`embed/` fetch the builds site's boards without asking, as they're the site's own.

## How it works

- **Shared**: `src/project-file/build-post.ts` (limits, checks, tags, addresses, the shapes the editor and
  the Worker send each other) and `build-post-moderation.ts` (the same for moderating). Pure, like the rest of
  that folder.
- **The editor**: `src/features/build-posts/` (`build-posts.ts` drafts and publishing, `build-posts-api.ts`
  the HTTP API, `photos.ts` shrinking them, `link-picture.ts` the picture for links), `BuildPostState`, and the
  UI in `src/ui/posts/`. Drafts and their compressed pictures stay in IndexedDB on this device.
  New project drafts also keep text in `project-post:<id>`. Publishing and starting over clear the draft.
- **The preview** uses the public article, card, board drawings, controls and styles from
  `src/build-page/` in a sandboxed frame. It does not publish or count views.
- **The moderation page**: `moderate/index.html` and `src/moderate-page/`.
- **The Worker**: `mcp/src/build-posts/`. `publish.ts`, `moderation.ts` and `readers.ts` are the three ways in
  (authors, maintainers, readers), with comments in `comment-requests.ts` (readers) and `comment-moderation.ts`
  (maintainers), `posts.ts` reads posts and `comments.ts` comments, `database.ts` makes the tables, `files.ts` keeps the
  files, and `site/` makes the pages.

**Where things are kept.** Posts, authors (whoever has published or commented), comments, reactions, bookmarks, follows, reports, settings
and the log are rows in D1. Photos,
the board file and its pictures are in R2, as `<post id>/<kind>-<random>.<type>`. A file never changes: a
changed build gets files with new names, so a browser may keep one for good. Board pictures are drawn once, when
the build is published. What a page says of its board (parts, wires, nets, build steps) is worked out then too,
and again on the next visit when `DETAILS_VERSION` in `board-details.ts` goes up.

**To change a table**, add an entry to `VERSIONS` in `database.ts` and never edit one that's been deployed.
The Worker brings the tables up to date when a question finds something missing. D1 can go back to any minute
of the last 30 days (`npx wrangler d1 time-travel restore perfboard-builds --timestamp=…`).

**Caching.** Pages are kept for 2 minutes in each of Cloudflare's data centres, the sitemap and the feed for
10, so what a moderator does shows at once near them and within that time elsewhere. A photo of a build
that's taken down can linger for 10 minutes. Counts on a page are brought up to date by its script.

**Safety.**
- The site is an origin of its own, and the account cookie belongs to `projects.perfboarddesigner.com`, so a
  page there can't open or change anyone's account. It knows who's signed in by the identity cookie
  ([accounts](accounts.md)), which is good there for that account’s reactions, comments, follows and saved builds. Its Content-Security-Policy lets only its own script run, and Google
  Analytics' once a visitor allows it.
- What people write is a small part of Markdown (`description.ts`), escaped, with links marked
  `nofollow ugc noopener`. There's no HTML in it.
- A photo is drawn again in the browser, and the server strips everything from the file but the picture
  (`photo-check.ts`), so where it was taken never gets there, whatever sent it.
- A reaction is kept under the account's id, which no page or list shows, a report under a hash of the post, the
  network and `SESSION_SECRET`, which doesn't say who it was. Reactions from before they took an account are under
  a hash too, and still count.
- Reacting, commenting, reporting and being counted are each limited to 40 a minute for one address.

**Leaving.** An author can delete a build in My Builds, with the comments under it, and anyone their own comments
where they are. Deleting the account deletes all of its builds, with their files, reactions, comments and reports,
its reactions and comments elsewhere, and what the moderation log says of either.

## The API

On the project storage (`https://projects.perfboarddesigner.com`), under the same rules as the rest of the
account API ([accounts](accounts.md), HTTP API): JSON, the session cookie, and only from `ACCOUNT_ORIGINS`.

**Authors**

| Request | Body | Answer |
|---|---|---|
| `GET /account/builds` | | `{author?: {name, url}, posts}`: their own builds (`OwnPost`), with reactions, others' comments and views |
| `POST /account/builds` | multipart: `post` (a `SentPost`), `board` (the project file), `preview` (the picture for links), and `photo-0`, `small-0`, `photo-1`… | `{post, author}`. Create only. A duplicate project returns HTTP 409 |
| `POST /account/builds/seen` | | they've looked at their new reactions and comments |
| `GET /account/builds/<id>` | | `{post}`: everything it takes to change it (`EditablePost`) |
| `PUT /account/builds/<id>` | as for `POST`, plus `baseRevision` and `baseUpdatedAt`. Include `board` and `preview` only when they change | `{post, author}` |
| `DELETE /account/builds/<id>` | | `{deleted: true}` |

**Moderation** (see `build-post-moderation.ts`). Moderators can list and update builds and comments and fetch builds'
files. Only admins can set `trust`, receive an undo record or use the other routes below.

| Request | Body | Answer |
|---|---|---|
| `GET /admin/builds?list=&q=&offset=` | | `{posts, total, counts, settings}`, 20 at a time. `list`: `queue`, `reported`, `live`, `unlisted`, `removed` or `all` |
| `POST /admin/builds` | `{ids, status?, note?, featured?, closeReports?, trust?}`, up to 50 ids | `{posts, counts, undo?}` |
| `POST /admin/builds/undo` | the `undo` a change was answered with | `{posts, counts}` |
| `DELETE /admin/builds/<id>` | | deletes it for good |
| `GET /admin/builds/<id>/files/<name>` | | a picture of it, also of one that's taken down |
| `GET /admin/build-comments?list=&q=&offset=` | | `{comments, total, counts}`, 30 at a time. `list`: `queue`, `live`, `removed` or `all` |
| `POST /admin/build-comments` | `{ids, status: "live" \| "removed"}`, up to 50 ids | `{comments, counts}`. Closes their reports |
| `DELETE /admin/build-comments/<id>` | | deletes it for good; admins only |
| `GET /admin/build-authors?q=&offset=` | | `{authors}`, 50 at a time |
| `POST /admin/build-authors/<id>` | `{trusted?, blocked?}` | `{author}` |
| `GET`, `PUT /admin/build-settings` | `{open, approval: "all" \| "flagged", reportLimit, comments: "none" \| "flagged" \| "all" \| "off"}` | `{settings, webhook, storage: {used, limit}}`, the last two for `GET` |
| `GET /admin/build-log?offset=` | | `{entries}`, 100 at a time |

**Readers**, on the builds site itself, only from its own pages: `POST /api/seen`, `/api/opened`,
`/api/reactions`, `/api/react` and `/api/report` (`mcp/src/build-posts/readers.ts`), and for comments `/api/comments`, `/api/comment`,
`/api/comment-resolve`, `/api/comment-delete` and `/api/comment-report` (`comment-requests.ts`). Reacting, and writing and deleting a
comment, take the identity cookie, or on a local Worker the session's. The optional `images` field on
`POST /api/comment` holds an array of base64 strings without data URL prefixes.
`POST /api/compare` takes a post ID and two revision numbers, `from` and `to`.
`/api/library`, `/api/follow`, `/api/bookmark` and `/api/mark-read` return private JSON.

## Costs

It runs on the Workers Paid plan the Worker already needs ($5 a month), which includes far more than it uses:

| | Included each month | What one use takes |
|---|---|---|
| Worker requests | 10 million, then $0.30 a million | a build read to its end by a new reader: about 20 (the page, its pictures, the site's style, script and fonts, the count). So about half a million readers |
| D1 | 25 billion rows read, 50 million written, 5 GB | a page made: tens to hundreds of rows, then kept for 2 minutes |
| R2 | 10 GB, 10 million reads; nothing for traffic | a build: about 1 to 3 MB with its photos, so a few thousand builds |

**The storage limit.** Cloudflare bills what's above the free 10 GB and has no limit of its own to set on R2, so
the Worker has one: once all the builds' files take 8 GB (`BUILDS_STORAGE_GB` in `mcp/wrangler.toml` for another
number), new builds, new photos and changed boards are refused. What's published stays, its words can still be
changed, and deleting builds makes room. Each file's size is noted in D1 as it's stored (`storedFiles`,
`mcp/src/build-posts/files.ts`), and **Settings** on the moderation page shows how much is used. It limits storage
only: reads past 10 million a month are still billed, $0.36 a million. A budget alert (*Manage account › Billing ›
Billable usage*) emails you if anything is.

Nothing here is drawn or worked out again for each visitor, which is what would cost processor time.
