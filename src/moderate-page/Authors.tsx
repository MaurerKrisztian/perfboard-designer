import {useCallback, useEffect, useState} from "react";
import {setUserBanned} from "../features/account/account-api";
import {askConfirm, tell} from "../features/ask-dialog";
import type {ModeratedAuthor} from "../project-file/build-post-moderation";
import {Icon} from "../ui/components/Icon";
import {cx} from "../ui/lib/class-names";
import {useStore} from "../ui/lib/store";
import {Mark} from "./BuildCard";
import {addressOf, desk, search, setAuthor} from "./desk";
import {fetchAuthors} from "./moderation-api";
import {count} from "./words";

// Everyone who has published or commented: whose builds go live by themselves, who can't do either any more.

const A_PAGE = 50;

export function Authors() {
  const query = useStore(desk, state => state.query);
  const me = useStore(desk, state => state.user?.email);
  const [authors, setAuthors] = useState<ModeratedAuthor[]>();
  const [more, setMore] = useState(false);
  const [problem, setProblem] = useState("");

  const load = useCallback(async (q: string, had: ModeratedAuthor[]) => {
    try {
      const page = await fetchAuthors(q, had.length);
      setAuthors([...had, ...page]);
      setMore(page.length === A_PAGE);
      setProblem("");
    } catch (err) {
      setProblem(err instanceof Error ? err.message : String(err));
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(query.trim(), []), 200);
    return () => window.clearTimeout(timer);
  }, [query, load]);

  const put = (now: ModeratedAuthor | undefined) => now && setAuthors(authors => authors?.map(author => author.id === now.id ? now : author));

  // The whole account: signed out everywhere, its projects' live links off too.
  const ban = async (author: ModeratedAuthor, banned: boolean) => {
    if (!author.sub) return;
    if (banned && !await askConfirm(`Ban ${author.email ?? author.name}?`,
      "Their whole account: they're signed out everywhere and can't sign in again, and their builds, comments and live links stop working. You can let them back in.", "Ban the account", true)) return;
    try {
      await setUserBanned(author.sub, banned);
      put({...author, banned});
    } catch (err) {
      void tell("Couldn't change it", err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <>
      <div className="desk-head">
        <h1>Authors</h1>
        <label className="desk-search">
          <Icon name="search"/>
          <input type="search" className="projects-search" placeholder="Name" aria-label="Search authors" value={query} onChange={e => search(e.target.value)}/>
        </label>
      </div>
      <p className="desk-lead">A trusted author's builds and comments go live without waiting. A blocked one can't publish or comment, and what they have is off the site.</p>
      {problem && <p className="desk-problem" role="alert">{problem}</p>}
      {authors?.length === 0 && <p className="desk-lead">{query ? "Nobody by that name." : "Nobody has published or commented yet."}</p>}
      <ul className="desk-people">
        {authors?.map(author => (
          <li key={author.id} className={cx((author.blocked || author.banned) && "is-out")}>
            <Mark author={author}/>
            <span className="desk-person">
              <a href={addressOf("all", author.name)}><strong>{author.name}</strong></a>
              {author.trusted && <em>Trusted</em>}{author.blocked && <em className="is-out">Blocked</em>}{author.banned && <em className="is-out">Banned</em>}
              <small>{[author.email, `${author.live} in the gallery`, author.removed && `${author.removed} taken down`, `${author.posts} in all`, author.comments > 0 && count(author.comments, "comment"), `since ${new Date(author.createdAt).toLocaleDateString()}`].filter(Boolean).join(" · ")}</small>
            </span>
            <span className="desk-actions">
              <button type="button" className="btn" onClick={() => void setAuthor(author, {trusted: !author.trusted}).then(put)}>{author.trusted ? "Stop trusting" : "Trust"}</button>
              <button type="button" className="btn" onClick={() => void setAuthor(author, {blocked: !author.blocked}).then(put)}>{author.blocked ? "Unblock" : "Block"}</button>
              {author.email !== me && <button type="button" className="btn btn-quiet" onClick={() => void ban(author, !author.banned)}>{author.banned ? "Lift the ban" : "Ban the account"}</button>}
            </span>
          </li>
        ))}
      </ul>
      {more && authors && <button type="button" className="btn desk-more" onClick={() => void load(query.trim(), authors)}>Show more</button>}
    </>
  );
}
