import {COMMENT_LIMITS, COMMENT_REPORT_REASONS, type FindMention, POST_LIMITS} from "../../editor";
import type {PageComment, PostComments} from "../comments";
import type {Post} from "../posts";
import {avatar, date, moderatorBadge} from "./cards";
import {Html, html, raw} from "./html";
import {icon} from "./icons";
import type {Site} from "./site";
import {commentHtml, mentions} from "./written";

// The comments under a build. They're in its page as anyone may see them, for readers without scripts and for search
// engines. The page's script then gets the same parts made again (../comment-requests.ts), as they are now and for whoever is
// signed in: with their own that wait for a moderator, and the form to write one.

export function commentsSection(site: Site, post: Post, list: PostComments): Html {
  return html`<section class="comments" id="comments" data-comments>
    <h2>Comments <span data-comment-count>${list.total > 0 && list.total.toLocaleString("en")}</span></h2>
    <div data-comment-list>${commentItems(site, post, list)}</div>
    <div data-comment-form></div>
  </section>`;
}

export function commentItems(site: Site, post: Post, {comments, total}: PostComments): Html {
  if (!comments.length) return html`<p class="comments-none">Nobody has said anything yet. Built one too, or wondering about something?</p>`;
  const find = mentions(post.details);
  return html`${total > COMMENT_LIMITS.shown && html`<p class="comments-none">The latest ${COMMENT_LIMITS.shown} of ${total.toLocaleString("en")}.</p>`}
    <ol class="comment-list">${comments.map(comment => item(site, find, comment))}</ol>`;
}

const STANDING = {
  waiting: "Only you see this for now. It's here for everyone once a moderator has looked at it.",
  removed: "A moderator took this down. Only you still see it.",
};

function item(site: Site, find: FindMention, comment: PageComment): Html {
  const {id, status} = comment;
  const name = html`<b>${comment.authorName}</b>`;
  return html`<li class="comment${status !== "live" ? " is-unseen" : ""}" id="comment-${id}" data-comment="${id}">
      ${avatar(comment.authorHandle)}
      <div class="comment-body">
        <p class="comment-head">${comment.published ? html`<a href="${site.author(comment.authorHandle)}">${name}</a>` : name}${comment.builder && html`<small class="builder-badge">Builder</small>`}${comment.authorModerator && moderatorBadge}
          <a class="comment-date" href="#comment-${id}">${date(comment.createdAt)}</a></p>
        ${status !== "live" && html`<p class="comment-standing">${icon(status === "waiting" ? "clock" : "flag")}${STANDING[status]}</p>`}
        <div class="comment-text">${commentHtml(comment.text, find)}</div>
        ${comment.images.length > 0 && html`<div class="comment-images">${comment.images.map((image, i) => {
          const url = site.url(`/comment-images/${id}/${image}`);
          return html`<a href="${url}" data-zoom><img src="${url}" loading="lazy" alt="Image ${i + 1} from ${comment.authorName}"></a>`;
        })}</div>`}
        <p class="comment-actions">${comment.own
          ? html`<button type="button" class="text-button" data-delete-comment>Delete</button>`
          : html`<button type="button" class="text-button" data-report-comment hidden>Report</button>`}</p>
      </div></li>`;
}

// Whoever looks at the page, as the form is made for them.
export type Commenter = "closed" | "signed-out" | "blocked" | {
  // The name on what they've published or written before.
  name?: string;
};

export function commentForm(site: Site, post: Post, who: Commenter): Html {
  if (who === "closed") return html`<p class="comments-none">Comments are closed for now.</p>`;
  if (who === "blocked") return html`<p class="comments-none">This account can't comment any more.</p>`;
  if (who === "signed-out") {
    return html`<div class="comment-sign-in"><a class="button" href="${site.signIn(site.url(`/${post.slug}-${post.id}/#comments`))}" data-sign-in>Sign in to comment</a>
      <p>With your Perfboard Designer account.</p></div>`;
  }
  const {author} = POST_LIMITS;
  return html`<form class="comment-form">
      ${who.name ? html`<p class="comment-as">Commenting as <b>${who.name}</b></p>`
        : html`<label>Your name, as everyone will see it<input name="name" required minlength="${author.min}" maxlength="${author.max}" autocomplete="nickname"></label>`}
      <label>Your comment<textarea name="text" rows="4" maxlength="${COMMENT_LIMITS.text.max}" required aria-describedby="comment-help"></textarea></label>
      <p class="comment-help" id="comment-help">A part's name, like R1 or U1.8, finds it on the board. **Bold**, \`code\`, lists and links work too. <a href="${site.url("/rules/")}">What belongs here</a></p>
      <div class="comment-attachments">
        <button type="button" class="button" data-attach>Add images</button>
        <input type="file" accept="image/*" multiple hidden data-images data-limit="${COMMENT_LIMITS.images}" data-side="${COMMENT_LIMITS.imageSide}" data-bytes="${COMMENT_LIMITS.imageBytes}">
        <span class="comment-help">Choose, drop or paste up to ${COMMENT_LIMITS.images} images.</span>
        <div class="comment-images" data-previews></div>
      </div>
      <p class="comment-problem" role="alert"></p>
      <button type="submit" class="button primary">Post comment</button>
    </form>`;
}

export const commentReportDialog = () => html`<dialog class="report" data-comment-report-dialog aria-labelledby="comment-report-title">
  <form method="dialog">
    <h2 id="comment-report-title">What's wrong with this comment?</h2>
    ${COMMENT_REPORT_REASONS.map(({id, label}, i) => html`<label><input type="radio" name="reason" value="${id}"${i === 0 && raw(" checked")}>${label}</label>`)}
    <label class="report-note">Anything a moderator should know<textarea name="note" rows="3" maxlength="500"></textarea></label>
    <p class="report-result" role="status"></p>
    <p class="report-actions"><button type="submit" class="button" value="cancel" formnovalidate>Cancel</button><button type="button" class="button primary" data-send-report>Send</button></p>
  </form>
</dialog>`;
