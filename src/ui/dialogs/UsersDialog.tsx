import {useCallback, useEffect, useState} from "react";
import {listSubscribers, listUsers, setUserBanned, setUserModerator, Subscriber, UserEntry, UserList} from "../../features/account/account-api";
import {askConfirm, tell} from "../../features/ask-dialog";
import {AccountState} from "../../state/AccountState";
import {Modal} from "../components/Modal";
import {cx} from "../lib/class-names";
import {SegmentedControl} from "../components/SegmentedControl";
import {SiteStats} from "./SiteStats";

// Users and stats, for the site's maintainers (the Worker's ADMIN_EMAILS; the server refuses anyone
// else): an Overview of counts and how they've gone (SiteStats.tsx), and the users list: everyone
// who has signed in, newest first, 100 at a time, searchable, with a ban for each and the list as CSV.
// The server keeps it (accounts/user-index.ts): Google doesn't give a site one. Subscribers: everyone
// who agreed to be emailed (and isn't banned), as a CSV with each one's unsubscribe link, for an
// email service to send to.

type View = "overview" | "users" | "subscribers";

const VIEWS: {value: View; label: string}[] = [
  {value: "overview", label: "Overview"},
  {value: "users", label: "Users"},
  {value: "subscribers", label: "Subscribers"},
];

const day = (time: number) => new Date(time).toLocaleDateString();
const size = (bytes: number) => bytes < 1000 ? `${bytes} B` : bytes < 1_000_000 ? `${Math.round(bytes / 1000)} kB` : `${(bytes / 1_000_000).toFixed(1)} MB`;

function csv(rows: (string | number | boolean)[][]): string {
  const cell = (value: string | number | boolean) => {
    const text = String(value);
    // A leading =, +, - or @ would be a formula in a spreadsheet.
    const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
    return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  return rows.map(row => row.map(cell).join(",")).join("\n");
}

const emailsOf = (emails: UserEntry["emails"]) =>
  !emails || (!emails.news && !emails.deals) ? "" : emails.deals ? (emails.news ? "News, deals" : "Deals") : "News";

function csvOf(users: UserEntry[]): string {
  const rows = users.map(u => [u.email, u.name ?? "", new Date(u.createdAt).toISOString(), new Date(u.lastSeenAt).toISOString(), u.projects, u.bytes, u.banned, !!u.emails?.news, !!u.emails?.deals]);
  return csv([["email", "name", "joined", "last_seen", "projects", "bytes", "banned", "news_emails", "deal_emails"], ...rows]);
}

function subscribersCsv(subscribers: Subscriber[]): string {
  const rows = subscribers.map(s => [s.email, s.name ?? "", s.news, s.deals, new Date(s.at).toISOString(), s.wording, s.unsubscribe]);
  return csv([["email", "name", "news", "deals", "consented_at", "wording", "unsubscribe_url"], ...rows]);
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
        {view === "overview" ? <SiteStats/> : view === "users" ? <UsersView/> : <SubscribersView/>}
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
  const [changing, setChanging] = useState<string>();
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
      "They're signed out everywhere, their live links stop working and any moderator access is removed. Their projects are kept, and you can let them back in here.",
      "Ban", true)) return;
    try {
      await setUserBanned(user.sub, banned);
      setList(current => current && {
        ...current,
        banned: current.banned + (banned ? 1 : -1),
        users: current.users.map(u => u.sub === user.sub ? {...u, banned, moderator: false} : u),
      });
    } catch (err) {
      void tell("Couldn't change it", err instanceof Error ? err.message : String(err));
    }
  };

  const changeRole = async (user: UserEntry) => {
    const grant = !user.moderator;
    if (!await askConfirm(grant ? `Make ${user.email} a moderator?` : `Remove moderator access for ${user.email}?`,
      grant ? "They can review, feature and hide other people's builds, approve and take down comments, and handle reports. A Moderator badge will appear beside their public name."
        : "They'll lose access to moderation and their public Moderator badge. Their builds and past decisions will stay.",
      grant ? "Make moderator" : "Remove access", !grant)) return;
    setChanging(user.sub);
    try {
      const {moderator} = await setUserModerator(user.sub, grant);
      setList(current => current && {...current, users: current.users.map(u => u.sub === user.sub ? {...u, moderator} : u)});
    } catch (err) {
      void tell("Couldn't change access", err instanceof Error ? err.message : String(err));
    } finally {
      setChanging(undefined);
    }
  };

  const more = list && list.users.length < list.matching;
  return (
    <>
        <p className="share-note">
          {list ? `${list.total} ${list.total === 1 ? "user" : "users"} in all, ${list.banned} banned, ${list.subscribed} get emails.` : "Loading..."}
          {list && query.trim() && ` ${list.matching} match.`}
        </p>
        <input type="search" className="projects-search" placeholder="Search by email or name..." aria-label="Search users"
          value={query} onChange={e => setQuery(e.target.value)}/>
        {problem && <p className="share-note is-warning">{problem}</p>}
        <div className="users-table-wrap">
          <table className="users-table">
            <thead>
              <tr><th>Email</th>{list?.moderationEnabled && <th>Role</th>}<th>Name</th><th>Joined</th><th>Last seen</th><th>Projects</th><th>Emails</th><th/></tr>
            </thead>
            <tbody>
              {list?.users.map(user => (
                <tr key={user.sub} className={cx(user.banned && "is-banned")}>
                  <td>{user.email}</td>
                  {list?.moderationEnabled && (
                    <td>{user.admin ? "Admin" : user.banned ? "Banned" : (
                      <button className="btn" disabled={!!changing || user.email === me}
                        aria-label={`${user.moderator ? "Remove moderator" : "Make moderator"} · ${user.email}`}
                        onClick={() => void changeRole(user)}>
                        {changing === user.sub ? "Saving…" : user.moderator ? "Remove moderator" : "Make moderator"}
                      </button>
                    )}</td>
                  )}
                  <td>{user.name ?? ""}</td>
                  <td>{day(user.createdAt)}</td>
                  <td>{day(user.lastSeenAt)}</td>
                  <td title={size(user.bytes)}>{user.projects}</td>
                  <td title={user.emails ? `Chosen ${day(user.emails.at)}` : "Not asked yet"}>{emailsOf(user.emails)}</td>
                  <td>
                    {user.email !== me && (user.banned
                      ? <button className="btn" onClick={() => void ban(user, false)}>Let back in</button>
                      : <button className="btn" disabled={changing === user.sub} onClick={() => void ban(user, true)}>Ban</button>)}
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

// Everyone who agreed to be emailed, all at once (it's a short list), with what they get and since
// when. The CSV has each one's unsubscribe link: put it in their email, with List-Unsubscribe headers.
function SubscribersView() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>();
  const [problem, setProblem] = useState<string>();

  useEffect(() => {
    listSubscribers().then(setSubscribers, (err: unknown) => setProblem(err instanceof Error ? err.message : String(err)));
  }, []);

  const deals = subscribers?.filter(s => s.deals).length ?? 0;
  return (
    <>
      <p className="share-note">
        {subscribers
          ? `${subscribers.length} ${subscribers.length === 1 ? "person gets" : "people get"} emails, ${deals} with deals on parts. Banned accounts are left out.`
          : problem ? "" : "Loading..."}
      </p>
      <p className="share-note account-small">
        Send through an email service, never to anyone not on this list, and only what they agreed to (news, or deals too).
        Put each one's unsubscribe link in their email, and download the list again before each send: people unsubscribe.
      </p>
      {problem && <p className="share-note is-warning">{problem}</p>}
      <div className="users-table-wrap">
        <table className="users-table">
          <thead>
            <tr><th>Email</th><th>Name</th><th>Gets</th><th>Since</th><th>Wording</th></tr>
          </thead>
          <tbody>
            {subscribers?.map(subscriber => (
              <tr key={subscriber.sub}>
                <td>{subscriber.email}</td>
                <td>{subscriber.name ?? ""}</td>
                <td>{emailsOf(subscriber)}</td>
                <td>{day(subscriber.at)}</td>
                <td>{subscriber.wording}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="account-actions">
        <button className="btn" disabled={!subscribers?.length} title="Every subscriber, with their unsubscribe links, as a spreadsheet"
          onClick={() => subscribers && download(subscribersCsv(subscribers), "perfboard-subscribers.csv")}>Download CSV</button>
      </div>
    </>
  );
}
