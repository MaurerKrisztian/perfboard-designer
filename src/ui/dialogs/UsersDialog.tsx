import {useCallback, useEffect, useState} from "react";
import {listUsers, setUserBanned, UserEntry, UserList} from "../../features/account/account-api";
import {askConfirm, tell} from "../../features/ask-dialog";
import {AccountState} from "../../state/AccountState";
import {Modal} from "../components/Modal";
import {cx} from "../lib/class-names";
import {SegmentedControl} from "../components/SegmentedControl";
import {SiteStats} from "./SiteStats";

// Users and stats, for the site's maintainers (the Worker's ADMIN_EMAILS; the server refuses anyone
// else): an Overview of counts and how they've gone (SiteStats.tsx), and the users list: everyone
// who has signed in, newest first, 100 at a time, searchable, with a ban for each and the list as CSV.
// The server keeps it (accounts/user-index.ts): Google doesn't give a site one.

type View = "overview" | "users";

const VIEWS: {value: View; label: string}[] = [
  {value: "overview", label: "Overview"},
  {value: "users", label: "Users"},
];

const day = (time: number) => new Date(time).toLocaleDateString();
const size = (bytes: number) => bytes < 1000 ? `${bytes} B` : bytes < 1_000_000 ? `${Math.round(bytes / 1000)} kB` : `${(bytes / 1_000_000).toFixed(1)} MB`;

function csvOf(users: UserEntry[]): string {
  const cell = (value: string | number | boolean) => {
    const text = String(value);
    // A leading =, +, - or @ would be a formula in a spreadsheet.
    const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
    return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  const rows = users.map(u => [u.email, u.name ?? "", new Date(u.createdAt).toISOString(), new Date(u.lastSeenAt).toISOString(), u.projects, u.bytes, u.banned]);
  return [["email", "name", "joined", "last_seen", "projects", "bytes", "banned"], ...rows].map(row => row.map(cell).join(",")).join("\n");
}

function download(text: string, fileName: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], {type: "text/csv"}));
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(link.href);
}

export function UsersDialog({onClose}: {onClose: () => void}) {
  const [view, setView] = useState<View>("overview");
  return (
    <Modal title="Users and stats" className="users-card" onClose={onClose}>
      <div className="modal-body">
        <SegmentedControl id="usersView" options={VIEWS} value={view} onChange={setView}/>
        {view === "overview" ? <SiteStats/> : <UsersView/>}
      </div>
      <div className="modal-footer">
        <button className="btn-primary" onClick={onClose}>Close</button>
      </div>
    </Modal>
  );
}

function UsersView() {
  const [query, setQuery] = useState("");
  const [list, setList] = useState<UserList>();
  const [problem, setProblem] = useState<string>();
  const [busy, setBusy] = useState(false);
  const me = AccountState.user?.email;

  const load = useCallback(async (search: string, offset: number) => {
    setBusy(true);
    try {
      const page = await listUsers(search, offset);
      setList(previous => offset > 0 && previous ? {...page, users: [...previous.users, ...page.users]} : page);
      setProblem(undefined);
    } catch (err) {
      setProblem(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(query.trim(), 0), 250);
    return () => window.clearTimeout(timer);
  }, [query, load]);

  const ban = async (user: UserEntry, banned: boolean) => {
    if (banned && !await askConfirm(`Ban ${user.email}?`,
      "They're signed out everywhere, can't sign in again, and their live links stop working. Their projects are kept, and you can let them back in here.",
      "Ban", true)) return;
    try {
      await setUserBanned(user.sub, banned);
      setList(current => current && {
        ...current,
        banned: current.banned + (banned ? 1 : -1),
        users: current.users.map(u => u.sub === user.sub ? {...u, banned} : u),
      });
    } catch (err) {
      void tell("Couldn't change it", err instanceof Error ? err.message : String(err));
    }
  };

  const more = list && list.users.length < list.matching;
  return (
    <>
        <p className="share-note">
          {list ? `${list.total} ${list.total === 1 ? "user" : "users"} in all, ${list.banned} banned.` : "Loading..."}
          {list && query.trim() && ` ${list.matching} match.`}
        </p>
        <input type="search" className="projects-search" placeholder="Search by email or name..." aria-label="Search users"
          value={query} onChange={e => setQuery(e.target.value)}/>
        {problem && <p className="share-note is-warning">{problem}</p>}
        <div className="users-table-wrap">
          <table className="users-table">
            <thead>
              <tr><th>Email</th><th>Name</th><th>Joined</th><th>Last seen</th><th>Projects</th><th/></tr>
            </thead>
            <tbody>
              {list?.users.map(user => (
                <tr key={user.sub} className={cx(user.banned && "is-banned")}>
                  <td>{user.email}</td>
                  <td>{user.name ?? ""}</td>
                  <td>{day(user.createdAt)}</td>
                  <td>{day(user.lastSeenAt)}</td>
                  <td title={size(user.bytes)}>{user.projects}</td>
                  <td>
                    {user.email !== me && (user.banned
                      ? <button className="btn" onClick={() => void ban(user, false)}>Let back in</button>
                      : <button className="btn" onClick={() => void ban(user, true)}>Ban</button>)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      <div className="account-actions">
        {more && <button className="btn" disabled={busy} onClick={() => void load(query.trim(), list.users.length)}>Show more</button>}
        <button className="btn" disabled={!list?.users.length} title="The users shown, as a spreadsheet"
          onClick={() => list && download(csvOf(list.users), "perfboard-users.csv")}>Download CSV</button>
      </div>
    </>
  );
}
