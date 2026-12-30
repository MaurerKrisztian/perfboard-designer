# Accounts

Signing in is optional. Without an account the editor works as it always has: projects are saved in
the browser, and share links carry the board in the link. Signed in with Google, the projects a user
keeps in their account are also saved on Perfboard Designer's project storage (the Worker in `mcp/`).
They open on any device the user signs in on, and each can be shared by a **live link** that shows
the board as it's saved, until its owner stops sharing it. The site's maintainers can see who has
signed in and ban accounts. The editor requires a session to publish a snapshot. MCP can publish
without an account through `make_share_link`. Snapshots are public and expire after a year unopened.
In **My shared links**, the creator can delete snapshots published from their account on any device.
An account can also publish a build, a page about a board somebody made, with photos and its story:
[build posts](build-posts.md).

Each account has a random private owner key generated on demand. Only the server uses it.
The snapshot holder checks that key before deletion. The project index adds a nullable owner
column to existing installations. Existing snapshots and anonymous MCP snapshots have no owner.
Deleting an account discards its key and leaves public snapshots online. Signing up again creates
a new key. Delete unwanted snapshots before deleting the account. The builds it published are deleted
with it.

The welcome card appears for guests on the first direct visit and once more after at least
30 days. The browser stores the last display time and whether that was the reminder in
`sign_in_welcome`. Shared boards skip it. The Projects dialog offers sync after three projects
until dismissed (`hide_sync_tip`). The existing consent setting controls `login_prompt` and
`sign_in` analytics, including `sign_in_source`.

The editor never contacts the account server for someone who hasn't signed in on that browser. If
the server is off, unreachable or not configured, sign-in isn't offered, or the editor carries on
from the browser's storage and syncs once it can.

## Setting it up

Sign in with Google is free: there's no charge per user or per sign-in.

Perfboard Designer's own setup is already in place:
- **Google Cloud**: the project *Perfboard Designer* (`perfboard-designer`) has the Google Auth
  Platform configured: an External app called Perfboard Designer, with only the basic scopes
  (`openid`, `email`, `profile`), which Google doesn't need to verify. Its branding links the home
  page and the privacy policy (`privacy/`, https://perfboarddesigner.com/privacy/). The web client
  *Perfboard Designer web* allows the JavaScript origins `https://perfboarddesigner.com`,
  `http://localhost:3000` and `http://localhost`, with no redirect URIs, since the button uses a
  popup. Its client id is public (every page that signs in carries it) and is written in
  `mcp/wrangler.toml` (`GOOGLE_CLIENT_ID`) and `vite.config.ts` (`PUBLIC_GOOGLE_CLIENT_ID`).
- **Publishing**: the app is *In production* (*Audience*), so anyone with a Google account can
  sign in. With only the basic scopes and no logo it needs no verification, and the 100-user cap
  Google shows there applies only to sensitive or restricted scopes. Adding a logo would need
  Google's brand verification. *Back to testing* would let only the listed test users sign in.

To turn it on, the Worker needs two secrets, which stay out of the repository:
```bash
cd mcp
openssl rand -base64 48 | npx wrangler secret put SESSION_SECRET
npx wrangler secret put ADMIN_EMAILS    # the maintainers' Google emails, comma-separated
npm run worker:deploy
```
`SESSION_SECRET` signs session cookies: a long random string, at least 32 characters. Changing it
signs everyone out. The deploy also runs the `v4` migration, which creates the `AccountHolder` and
`UserIndex` Durable Objects. Then deploy the site (`npm run deploy`). A build uses the public client
id unless `PERFBOARD_GOOGLE_CLIENT_ID` says otherwise (`off` for no accounts). The dev server uses
none by default, because a local Worker has no accounts.

For local work, put `SESSION_SECRET=…` (and `ADMIN_EMAILS=…` if wanted) in `mcp/.dev.vars`
(ignored by git), run the Worker with `cd mcp && npm run worker:dev`, and run the editor against it:
```bash
PERFBOARD_PROJECTS_URL=http://localhost:8787 PERFBOARD_GOOGLE_CLIENT_ID=948437971111-tjjclq5gsaachbilim3gvvf0sp8jhdnp.apps.googleusercontent.com npm run start
```

A copy of Perfboard Designer on another domain needs its own Google client id and its own Worker,
with that domain in `ACCOUNT_ORIGINS`.

Accounts only work on `perfboarddesigner.com` itself (and `localhost` for development). The session
cookie belongs to `projects.perfboarddesigner.com`, which is the same site as the editor, so it's a
first-party cookie. A copy on another domain, such as the `github.io` address, would be a different
site: it isn't in `ACCOUNT_ORIGINS` and Google wouldn't allow it either.

That cookie reaches no other host. `SHARED_COOKIE_DOMAIN` (`mcp/wrangler.toml`) turns on a second one,
`pd_identity`, for services on other subdomains to know who's signed in. Every host of the domain
receives it, so it's good only for `GET /account/identity` and for that account's reactions and comments on the
builds site ([build posts](build-posts.md)): it can't read or change an account or its projects. Without it nobody
can react or comment there. Leave the setting unset for a server that has no such services.

## How it works

- **Signing in.** Google's button (Google Identity Services, loaded when a sign-in option is visible) gives the page an ID token. The page posts it to `/account/sign-in`. The Worker checks
  the token's signature against Google's published keys, and checks that it was made for this
  client id, is current, and has a verified email. Then it sets an `HttpOnly`, `SameSite=Lax`
  session cookie signed with `SESSION_SECRET`, good for 30 days. The page can't read it. The identity
  cookie comes with it and ends with it. A session from before there was one gets it from `GET /account`,
  which the editor asks when it opens.
- **Other services** pass the `pd_identity` cookie they were sent to `GET /account/identity`, with an
  allowed `Origin`. The Worker checks the signature and asks the account, so signing out everywhere, a
  ban and deleting the account count there at once. `npm --prefix mcp test` covers both cookies.
- **Storage.** Each account is one Durable Object (`AccountHolder`, named by Google's `sub` id). It
  holds the profile and a SQLite table of projects (name, file, revision, share key). Limits: 150
  projects, 50 MB per account, 1 MB per project (`MAX_ACCOUNT_PROJECTS` and `MAX_ACCOUNT_BYTES` in
  `account-holder.ts`, `MAX_STORED_BYTES` in `stored-projects.ts`). Projects are kept as the reader
  reads them, as stored projects are.
- **A full account.** Only a new project is refused, so an account holding more than the limit
  (after it was lowered) keeps them all and keeps saving their changes. The editor never stops
  anyone making a project, since guests make as many as they like in the browser: a project the
  account won't take stays in the browser only (its sync record is dropped, so its card offers
  *Keep in account* again), the user is told why, and the other projects carry on syncing. Changes
  to a project the account already holds that no longer fit (the account out of space, or the
  project over 1 MB) wait in the browser, and the account button says so. From 90% of the limit the
  Projects dialog says how many the account holds, of how many; full, *Keep in account* says why it
  can't, and so does making a live link for a project not in the account. The Account dialog
  always says how many, of how many. The limit was 300 until December 2026, when the most projects
  in one account was 115.
- **Sync** (`src/features/account/account-sync.ts`). The browser's storage stays the working copy.
  Each project kept in an account has a sync record in `localStorage` (`project-sync:<id>`): which
  account it belongs to, the revision it last had from there, and whether it has changed since. A
  change is sent a few seconds after it's saved. Projects saved from elsewhere are fetched at
  startup, after signing in, and when the tab comes back into view. Every save raises the
  project's revision. If a project changed both here and elsewhere, both versions are kept: the
  other one becomes a new project called "… (saved elsewhere)". A project deleted here is recorded
  (`project-deleted:<id>`) until the account has deleted it too. One tab syncs at a time (Web
  Locks).
- **Live links.** Sharing gives a project a random key of 16 characters, and the link is
  `#live=<key>` ([share links](share-links.md)). The project's file is served at
  `/live/<key>.json` (and `.svg` and `.png`). Each key has a small Durable Object of its own
  (`LiveLinkHolder`) that says which account it belongs to, so the link names neither the account
  nor anything about it. The account remains the judge of what a key shows. Making the project
  private removes the key, and so do deleting it and deleting the account. Sharing it again makes
  a new key, so the old link stays dead.
- **Signing out** sends any unsent changes first, then asks whether to remove the account's
  projects from this browser. *Sign out everywhere* ends every session made before now.
  *Delete account* deletes the account, its projects, the builds it published, its reactions and its comments from the server; the
  copies in the browser stay, saved there only.
- **Published builds** ([build posts](build-posts.md)) are kept apart from the account's projects, each with
  a copy of its board of its own. The account button has a number while they have reactions or comments their author hasn't
  seen (asked at most every 3 days on a browser that hasn't published any), and the Account dialog opens
  **My builds**.
- **The users list** (`UserIndex`, one Durable Object for the site) has everyone who has signed in:
  email, name, when they joined, when they were last seen, and how many projects they have, how
  big, and how many are shared. Google doesn't give a site this list, so this is the only copy.
  Accounts update it when they sign in, gain or lose a project, or share one or stop, and at most
  hourly otherwise. It also keeps a row of totals for each day something changed (users, projects,
  their size, how many are shared): counts only. For accounts whose email is in `ADMIN_EMAILS`,
  the Account dialog shows **Moderate builds** (the page for looking after what people publish,
  [build posts](build-posts.md), Moderation) and **Users and stats…**:
  - **Overview** (`SiteStats.tsx`): totals (users, new and active in the last 7 and 30 days,
    projects in accounts and their size, shared ones, snapshot links stored, banned), sign-ups per
    week, users and projects in accounts day by day, and snapshot links stored per week (that one
    goes back to the start, from the stored projects' own dates).
  - **Users** includes *Make moderator* and *Remove moderator* when builds are enabled.
    Moderators see *Moderate builds* in their account menu. Admins keep exclusive access to
    *Users and stats*. A ban removes the moderator role and ends the account's
    sessions, stops it signing in, turns off its live links and takes its published builds and its comments off the
    builds site. Its projects, builds and comments are kept, and letting it back in brings them back. The
    *Emails* column says what each user gets.
  - **Subscribers**: everyone who agreed to be emailed (see Emails below), banned accounts left
    out, with *Download CSV*.

- **The list for other Workers** (`UserDirectory`, `mcp/src/accounts/user-directory.ts`). A Worker on
  the same Cloudflare account can read ids and emails through a service binding to this entrypoint:
  `GET /users?q=&offset=&limit=` answers `{users: [{sub, email}], more}`, at most 100 at a time, and
  `GET /users/<sub>` one of them. No route leads to it, so it isn't on the internet, and it checks no
  session: the Worker bound to it must show the list to maintainers only.

## Emails

Perfboard Designer may email someone news only if they asked for it. Signing in with Google isn't
consent, and under GDPR a box ticked for them isn't either.

- **The question.** One box covers new features, tips and articles, and deals on parts (discounts
  from electronics shops, some of which pay a commission). Its wording is `EMAIL_CONSENT` in
  `src/features/account/email-consent.ts`. It's never ticked for anyone and signing in never
  depends on it. It's asked once after signing in (`askAboutEmails()` in `account.ts`), and
  at startup for an account that signed in before this was asked, unless another question is open.
  Either answer is kept, and closing the question counts as a no. The Account dialog has the box
  to change it any time.
- **The record.** Each account keeps its choice (`news`, `deals`, when, `source`: `prompt`,
  `account` or `unsubscribe`, and `wording`: the version of the text the person saw), plus a log
  of its last 100 changes. That's the proof of consent. When the wording changes, give it a new
  `version`: people who agreed to an older one agreed to that one. The `UserIndex` keeps a copy,
  to list subscribers. Deleting the account deletes all of it.
- **Unsubscribing.** Every email must carry the person's unsubscribe link,
  `/unsubscribe?u=<sub>&t=<token>`. The token is the account id signed with `SESSION_SECRET`, so
  the link needs no sign-in and can't be made for anyone else. (Changing `SESSION_SECRET` breaks
  links in emails already sent.) Opening it shows a page and changes nothing, since mail scanners
  open links. Its buttons stop the deals only or everything. Send the same link as the email's
  `List-Unsubscribe` header, with `List-Unsubscribe-Post: List-Unsubscribe=One-Click`. Mail apps'
  own Unsubscribe then POSTs to it (RFC 8058) and stops everything. Gmail and Yahoo require this
  for bulk mail.
- **Sending.** Download the subscribers CSV (*Users and stats › Subscribers*: email, name,
  `news`, `deals`, `consented_at`, `wording`, `unsubscribe_url`) just before each send, and send
  through an email delivery service with SPF, DKIM and DMARC set up on the sending domain. Send news
  to those with `news`, and deals only to those with `deals`. Name the service in the privacy
  policy's *Other services* before the first send.
- **Service emails** about the account or the site itself (a change to the privacy policy, the
  service closing, a security problem) need no consent and may go to everyone, as long as they
  promote nothing.

## HTTP API

On the project storage (`https://projects.perfboarddesigner.com`). `/account` and `/admin` answer
only pages at `ACCOUNT_ORIGINS` (`https://perfboarddesigner.com` unless set). They use credentialed
CORS for that origin only, and refuse requests without an allowed `Origin`, which also guards
against cross-site requests. Bodies are JSON. Errors are `{"error": "…"}`. A `401` also carries
`reason`: `signed-out` or `banned`.

| Request | Body | Answer |
|---|---|---|
| `POST /projects` | `{project, id?, name?}` | Public snapshot and picture links |
| `GET /account/snapshots?cursor=…` | | Own `{projects: [{id, name?, storedAt}], nextCursor}` |
| `DELETE /account/snapshots/<id>` | | `{deleted: true}`, or 404 for a missing or unowned snapshot |
| `POST /account/sign-in` | `{credential}`: Google's ID token | `{user}`, and the session and identity cookies |
| `POST /account/sign-out` | `{everywhere?: true}` | clears the cookies (`everywhere` ends every session) |
| `GET /account/identity` | | by the identity cookie alone: `{sub, user: {email, admin?}}` |
| `GET /account` | | `{user: {email, name?, picture?, admin?, emails?: {news, deals, at}}}`: `emails` is absent until they've answered |
| `PUT /account/emails` | `{news, deals, wording, source: "account" \| "prompt"}` | `{emails}`: the full record |
| `DELETE /account` | | deletes the account, its projects, its published builds, its reactions and its comments |
| `GET /account/projects` | | `{projects: [{id, name, revision, updatedAt, shareKey?, live?}], limit}`: `limit`, how many projects the account may hold |
| `GET /account/projects/<id>` | | the same for one, plus `project`: its file |
| `PUT /account/projects/<id>` | `{name, project, baseRevision}` | `{revision}`, or `409` with `current` when it was saved meanwhile from elsewhere, or `413` with `reason`: `project-limit` (a new project, the account holding `limit` already), `storage-full` or `too-big` |
| `DELETE /account/projects/<id>` | | |
| `POST /account/projects/<id>/share` | `{shared: true \| false}` | `{shared, shareKey?, live?: {file, svg, png}}` |
| `GET /unsubscribe?u=&t=` | | the unsubscribe page, for anyone with the link; a `POST` with `action=deals` or `action=all` (its buttons) or `List-Unsubscribe=One-Click` changes it |
| `GET /live/<key>.json` (`.svg`, `.png`) | | a shared project's file (or pictures), for anyone (CORS `*`), `404` once private |
| `GET /admin/users?q=&offset=&subscribed=1` | | `{users, total, matching, banned, subscribed, moderationEnabled}`, including admin and moderator flags, 100 at a time |
| `GET /admin/subscribers` | | `{subscribers: [{sub, email, name?, news, deals, at, wording, unsubscribe}]}`: everyone who gets emails, banned accounts left out |
| `POST /admin/users/<sub>` | `{banned: true \| false}` | `{sub, banned}` |
| `POST /admin/users/<sub>` | `{moderator: true \| false}` | `{sub, moderator}` |
| `GET /admin/stats` | | `{users, projects, signupsByWeek, daily, shortLinks}`: counts only, for `ADMIN_EMAILS` |
| `/account/builds…`, `/admin/builds…`, `/admin/build-…` | | published builds: [build posts](build-posts.md), The API |

Project ids are the editor's own (4–40 lowercase letters and digits), the same in the browser and in
the account.
