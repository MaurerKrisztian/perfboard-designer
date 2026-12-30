import {useEffect, useState} from "react";
import type {BuildSettings, BuildStorage, CommentRule} from "../project-file/build-post-moderation";
import {cx} from "../ui/lib/class-names";
import {desk} from "./desk";
import {fetchSettings, sendSettings} from "./moderation-api";

// How much of the looking after is up to the maintainers: whether every build and comment waits for them or only what looks
// odd, whether people can publish or comment at all, and what readers' reports do. Saved as it's changed.

const APPROVAL: {value: BuildSettings["approval"]; title: string; text: string}[] = [
  {
    value: "all", title: "I look at every build first",
    text: "A new build's link works at once, but the gallery and search engines get it only when you've approved it. Authors you trust don't wait.",
  },
  {
    value: "flagged", title: "Only suspicious ones wait for me",
    text: "Builds go live by themselves, but for those with links to unknown sites, contact details, words spam uses, a name that looks official, somebody else's board or a title in capitals. You can still look over the rest whenever you like.",
  },
];

const COMMENTS: {value: CommentRule; title: string; text: string}[] = [
  {value: "none", title: "Every comment shows at once", text: "You take down what doesn't belong. What looks odd about one is marked in the list."},
  {value: "flagged", title: "Only suspicious ones wait for me", text: "Comments wait for review if they contain images, links to unknown sites, contact details, words spam uses, a name that looks official or all in capitals."},
  {value: "all", title: "I look at every comment first", text: "Only whoever wrote a comment sees it until you've approved it. Authors you trust don't wait."},
  {value: "off", title: "Nobody can comment", text: "The comments there are stay. Turn it on again whenever you like."},
];

const gb = (bytes: number) => `${(bytes / 1e9).toFixed(2).replace(/\.?0+$/, "")} GB`;

export function Settings() {
  const [settings, setSettings] = useState<BuildSettings>();
  const [webhook, setWebhook] = useState(false);
  const [storage, setStorage] = useState<BuildStorage>();
  const [problem, setProblem] = useState("");

  useEffect(() => {
    fetchSettings().then(answer => {
      setSettings(answer.settings);
      setWebhook(answer.webhook);
      setStorage(answer.storage);
    }, (err: unknown) => setProblem(err instanceof Error ? err.message : String(err)));
  }, []);

  if (!settings) return <><div className="desk-head"><h1>Settings</h1></div>{problem ? <p className="desk-problem" role="alert">{problem}</p> : <p className="desk-lead">Getting the settings…</p>}</>;

  const save = async (change: Partial<BuildSettings>) => {
    const before = settings;
    setSettings({...before, ...change});
    try {
      setSettings(await sendSettings({...before, ...change}));
      setProblem("");
      desk.set({done: {text: "Saved"}});
    } catch (err) {
      setSettings(before);
      setProblem(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <>
      <div className="desk-head"><h1>Settings</h1></div>
      {problem && <p className="desk-problem" role="alert">{problem}</p>}
      <fieldset className="desk-setting">
        <legend>Who looks at new builds?</legend>
        {APPROVAL.map(({value, title, text}) => (
          <label key={value} className={cx("desk-choice", settings.approval === value && "is-on")}>
            <input type="radio" name="approval" checked={settings.approval === value} onChange={() => void save({approval: value})}/>
            <i/><span><strong>{title}</strong>{text}</span>
          </label>
        ))}
      </fieldset>
      <fieldset className="desk-setting">
        <legend>Comments</legend>
        {COMMENTS.map(({value, title, text}) => (
          <label key={value} className={cx("desk-choice", settings.comments === value && "is-on")}>
            <input type="radio" name="comments" checked={settings.comments === value} onChange={() => void save({comments: value})}/>
            <i/><span><strong>{title}</strong>{text}</span>
          </label>
        ))}
      </fieldset>
      <fieldset className="desk-setting">
        <legend>When readers report a build or a comment</legend>
        <div className="desk-limit">
          <label htmlFor="reportLimit">A build leaves the gallery, a comment its page, until you've looked</label>
          <select id="reportLimit" value={settings.reportLimit} onChange={e => void save({reportLimit: Number(e.target.value)})}>
            {[...new Set([1, 2, 3, 5, 10, 0, settings.reportLimit])].map(n => <option key={n} value={n}>{n === 0 ? "never by itself" : n === 1 ? "after one report" : `after ${n} reports`}</option>)}
          </select>
        </div>
      </fieldset>
      <fieldset className="desk-setting">
        <legend>Publishing</legend>
        <label className={cx("desk-choice is-switch", settings.open && "is-on")}>
          <input type="checkbox" checked={settings.open} onChange={e => void save({open: e.target.checked})}/>
          <i/><span><strong>{settings.open ? "People can publish" : "Paused"}</strong>{settings.open ? "Turn it off to stop new builds and changes for a while. What's published stays." : "Nobody can publish or change a build until you turn it on again. What's published stays."}</span>
        </label>
      </fieldset>
      {storage && (
        <p className="desk-lead">
          Photos and boards take {gb(storage.used)} of the {gb(storage.limit)} they may.
          {storage.used >= storage.limit ? " It's full: nothing new can be published until builds are deleted." : " Once that's full, nothing new can be published; what's there stays."}
        </p>
      )}
      <p className="desk-lead">
        {webhook ? "New builds, comments and reports are announced in the channel your webhook leads to." : <>To hear of new builds, comments and reports in a Discord or Slack channel, give the server a webhook: <code>npx wrangler secret put BUILDS_WEBHOOK_URL</code> in <code>mcp/</code>.</>}
      </p>
    </>
  );
}
