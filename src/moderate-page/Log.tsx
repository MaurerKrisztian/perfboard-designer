import {useCallback, useEffect, useState} from "react";
import type {ModerationLogEntry} from "../project-file/build-post-moderation";
import {addressOf} from "./desk";
import {fetchLog} from "./moderation-api";
import {ago, exactly} from "./words";

// What moderators did, the latest first.

const A_PAGE = 100;

export function Log() {
  const [entries, setEntries] = useState<ModerationLogEntry[]>();
  const [more, setMore] = useState(false);
  const [problem, setProblem] = useState("");

  const load = useCallback(async (had: ModerationLogEntry[]) => {
    try {
      const page = await fetchLog(had.length);
      setEntries([...had, ...page]);
      setMore(page.length === A_PAGE);
    } catch (err) {
      setProblem(err instanceof Error ? err.message : String(err));
    }
  }, []);
  useEffect(() => void load([]), [load]);

  return (
    <>
      <div className="desk-head"><h1>What was done</h1></div>
      {problem && <p className="desk-problem" role="alert">{problem}</p>}
      {entries?.length === 0 && <p className="desk-lead">Nothing yet.</p>}
      <ul className="desk-log">
        {entries?.map((entry, i) => (
          <li key={i}>
            <time title={exactly(entry.at)}>{ago(entry.at)}</time>
            <span><strong>{entry.action}</strong>{entry.title && <> {entry.postId ? <a href={addressOf("all", entry.postId)}>{entry.title}</a> : entry.title}</>}{entry.detail && <small>{entry.detail}</small>}</span>
            <span className="desk-who">{entry.who}</span>
          </li>
        ))}
      </ul>
      {more && entries && <button type="button" className="btn desk-more" onClick={() => void load(entries)}>Show more</button>}
    </>
  );
}
