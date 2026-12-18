import {KeyboardEvent, PointerEvent, ReactNode, RefObject, useEffect, useRef, useState} from "react";
import {fetchStats, SiteStats as Stats, WeekCount} from "../../features/account/account-api";

// The Users dialog's Overview, for the site's maintainers: how many people have accounts and use
// them, how many projects they keep and share, how many snapshot links are stored, and how that has
// gone over time. Counts only, from the account server (`/admin/stats`): nothing about anyone in
// particular. Each chart is one series in copper, drawn as SVG at the size it's shown, with a
// readout on hover or keyboard focus and its numbers in a table below.

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEKS_SHOWN = 52;
// A chart of weeks shows at least this many, so a first week isn't one bar across the whole width.
const MIN_WEEKS = 8;
const CHART_HEIGHT = 150;
const PAD = {top: 12, right: 14, bottom: 22, left: 44};

// 1,284 under ten thousand, then 12.9K, 4.2M.
function compact(n: number): string {
  if (Math.abs(n) < 10_000) return n.toLocaleString();
  const [value, unit] = Math.abs(n) < 1_000_000 ? [n / 1000, "K"] : [n / 1_000_000, "M"];
  return `${value >= 100 ? Math.round(value) : value.toFixed(1).replace(/\.0$/, "")}${unit}`;
}

const size = (bytes: number) => bytes < 1000 ? `${bytes} B` : bytes < 1_000_000 ? `${Math.round(bytes / 1000)} kB` : `${(bytes / 1_000_000).toFixed(1)} MB`;

// Dates are UTC days, as the server counts them.
const isoDay = (time: number) => new Date(time).toISOString().slice(0, 10);
const dayTime = (day: string) => Date.parse(`${day}T00:00:00Z`);
const shortDate = (day: string) => new Date(dayTime(day)).toLocaleDateString(undefined, {day: "numeric", month: "short", timeZone: "UTC"});
const longDate = (day: string) => new Date(dayTime(day)).toLocaleDateString(undefined, {day: "numeric", month: "short", year: "numeric", timeZone: "UTC"});

function mondayOf(time: number): number {
  const day = new Date(isoDay(time) + "T00:00:00Z");
  return day.getTime() - ((day.getUTCDay() + 6) % 7) * DAY_MS;
}

// Every week from the first with any (at most a year back, at least MIN_WEEKS) to this one, the
// weeks without any as 0.
function weekSeries(counts: WeekCount[], now: number): {key: string; value: number}[] {
  const thisWeek = mondayOf(now);
  const earliest = counts.length ? dayTime(counts[0].week) : thisWeek;
  const start = Math.min(Math.max(earliest, thisWeek - (WEEKS_SHOWN - 1) * 7 * DAY_MS), thisWeek - (MIN_WEEKS - 1) * 7 * DAY_MS);
  const byWeek = new Map(counts.map(c => [c.week, c.count]));
  const series: {key: string; value: number}[] = [];
  for (let week = start; week <= thisWeek; week += 7 * DAY_MS) series.push({key: isoDay(week), value: byWeek.get(isoDay(week)) ?? 0});
  return series;
}

// Every day from the first recorded to today, a day without a row keeping the day before's total.
function daySeries(rows: {day: string; value: number}[], now: number): {key: string; value: number}[] {
  if (!rows.length) return [];
  const byDay = new Map(rows.map(r => [r.day, r.value]));
  const series: {key: string; value: number}[] = [];
  let value = rows[0].value;
  for (let day = dayTime(rows[0].day); day <= dayTime(isoDay(now)); day += DAY_MS) {
    value = byDay.get(isoDay(day)) ?? value;
    series.push({key: isoDay(day), value});
  }
  return series;
}

// Round ticks from 0, about four of them, at 1, 2 or 5 times a power of ten.
function ticksUpTo(max: number): number[] {
  if (max <= 0) return [0, 1];
  const rough = max / 3;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map(f => f * power).find(s => s >= rough) ?? rough;
  const ticks = [0];
  while (ticks[ticks.length - 1] < max) ticks.push(ticks[ticks.length - 1] + Math.max(1, step));
  return ticks;
}

// The width the chart is shown at, so its text stays its own size.
function useWidth(ref: RefObject<HTMLElement | null>): number {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

interface Readout {
  x: number;
  value: string;
  label: string;
}

interface ChartProps {
  title: string;
  // Says what the numbers are, under the title.
  note?: string;
  points: {key: string; value: number}[];
  // How a point's key reads in the readout and the table.
  keyLabel: (key: string) => string;
  valueLabel: (value: number) => string;
  kind: "bars" | "line";
  empty: string;
}

// One chart: bars for counts per week, a line for totals over time. Single series, so no legend: the
// title says what it is.
function Chart({title, note, points, keyLabel, valueLabel, kind, empty}: ChartProps) {
  const box = useRef<HTMLDivElement>(null);
  const width = useWidth(box);
  const [active, setActive] = useState<number>();

  const plotWidth = Math.max(0, width - PAD.left - PAD.right);
  const plotHeight = CHART_HEIGHT - PAD.top - PAD.bottom;
  const ticks = ticksUpTo(Math.max(0, ...points.map(p => p.value)));
  const top = ticks[ticks.length - 1];
  const y = (value: number) => PAD.top + plotHeight - (value / top) * plotHeight;
  const band = points.length ? plotWidth / points.length : 0;
  const x = (i: number) => kind === "bars" ? PAD.left + band * (i + 0.5) : PAD.left + (points.length > 1 ? (i / (points.length - 1)) * plotWidth : plotWidth / 2);
  const activePoint = active === undefined ? undefined : points[active];
  const readout: Readout | undefined = active === undefined || !activePoint ? undefined
    : {x: x(active), value: valueLabel(activePoint.value), label: keyLabel(activePoint.key)};

  const nearest = (e: PointerEvent<SVGSVGElement>) => {
    const left = e.currentTarget.getBoundingClientRect().left;
    const at = e.clientX - left;
    const i = kind === "bars" ? Math.floor((at - PAD.left) / band) : Math.round(((at - PAD.left) / plotWidth) * (points.length - 1));
    setActive(Math.min(points.length - 1, Math.max(0, i)));
  };
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const step = e.key === "ArrowLeft" ? -1 : 1;
    setActive(i => Math.min(points.length - 1, Math.max(0, (i ?? points.length - 1) + (i === undefined ? 0 : step))));
  };

  const last = points[points.length - 1];
  const linePath = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join("");
  const baseline = PAD.top + plotHeight;
  const barWidth = Math.max(1, Math.min(24, band - 2));

  return (
    <section className="stats-chart">
      <h3>{title}</h3>
      {note && <p className="stats-note">{note}</p>}
      <div ref={box} className="stats-plot">
        {!points.length ? <p className="stats-note">{empty}</p> : width > 0 && (
          <svg width={width} height={CHART_HEIGHT} role="img" tabIndex={0}
            aria-label={`${title}: ${valueLabel(last.value)} ${kind === "line" ? "now" : "this week"}. Use the arrow keys to read each ${kind === "bars" ? "week" : "day"}.`}
            onPointerMove={nearest} onPointerLeave={() => setActive(undefined)} onKeyDown={onKey} onBlur={() => setActive(undefined)}>
            {ticks.map(tick => (
              <g key={tick}>
                <line className="chart-grid" x1={PAD.left} x2={PAD.left + plotWidth} y1={y(tick)} y2={y(tick)}/>
                <text className="chart-axis" x={PAD.left - 8} y={y(tick)} dy="0.32em" textAnchor="end">{compact(tick)}</text>
              </g>
            ))}
            <text className="chart-axis" x={x(0)} y={CHART_HEIGHT - 6} textAnchor={kind === "bars" ? "middle" : "start"}>{shortDate(points[0].key)}</text>
            {points.length > 1 && (
              <text className="chart-axis" x={x(points.length - 1)} y={CHART_HEIGHT - 6} textAnchor={kind === "bars" ? "middle" : "end"}>{shortDate(last.key)}</text>
            )}
            {kind === "bars" ? points.map((p, i) => {
              const height = baseline - y(p.value);
              const r = Math.min(4, height, barWidth / 2);
              const left = x(i) - barWidth / 2;
              // Rounded at the data end, square at the baseline.
              const d = height <= 0 ? "" : `M${left},${baseline}V${baseline - height + r}Q${left},${baseline - height} ${left + r},${baseline - height}`
                + `H${left + barWidth - r}Q${left + barWidth},${baseline - height} ${left + barWidth},${baseline - height + r}V${baseline}Z`;
              return d && <path key={p.key} className={i === active ? "chart-bar is-active" : "chart-bar"} d={d}/>;
            }) : (
              <>
                <path className="chart-area" d={`${linePath}L${x(points.length - 1)},${baseline}L${x(0)},${baseline}Z`}/>
                <path className="chart-line" d={linePath}/>
                <circle className="chart-dot" cx={x(points.length - 1)} cy={y(last.value)} r={4}/>
              </>
            )}
            {kind === "line" && readout && activePoint && (
              <>
                <line className="chart-crosshair" x1={readout.x} x2={readout.x} y1={PAD.top} y2={baseline}/>
                <circle className="chart-dot" cx={readout.x} cy={y(activePoint.value)} r={4}/>
              </>
            )}
          </svg>
        )}
        {readout && (
          <div className="chart-readout" style={{left: Math.min(Math.max(readout.x, 70), width - 70)}} aria-live="polite">
            <strong>{readout.value}</strong>
            <span>{readout.label}</span>
          </div>
        )}
      </div>
      {points.length > 0 && (
        <details className="stats-numbers">
          <summary>Show the numbers</summary>
          <table>
            <tbody>
              {[...points].reverse().filter(p => kind === "line" || p.value > 0).map(p => (
                <tr key={p.key}><td>{keyLabel(p.key)}</td><td>{valueLabel(p.value)}</td></tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
    </section>
  );
}

function Tile({label, value, sub}: {label: string; value: string; sub?: ReactNode}) {
  return (
    <div className="stat-tile">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {sub && <span className="stat-sub">{sub}</span>}
    </div>
  );
}

const weekOf = (week: string) => `Week of ${longDate(week)}`;
const plural = (n: number, word: string) => `${n.toLocaleString()} ${word}${n === 1 ? "" : "s"}`;

export function SiteStats() {
  const [stats, setStats] = useState<Stats>();
  const [problem, setProblem] = useState<string>();
  const [now] = useState(() => Date.now());

  useEffect(() => {
    let current = true;
    fetchStats().then(s => {
      if (current) setStats(s);
    }, (err: unknown) => {
      if (current) setProblem(err instanceof Error ? err.message : String(err));
    });
    return () => {
      current = false;
    };
  }, []);

  if (problem) return <p className="share-note is-warning">{problem}</p>;
  if (!stats) return <p className="share-note">Loading...</p>;
  const {users, projects, shortLinks} = stats;
  const daily = (pick: (row: Stats["daily"][number]) => number) => daySeries(stats.daily.map(row => ({day: row.day, value: pick(row)})), now);

  return (
    <div className="site-stats">
      <div className="stats-tiles">
        <Tile label="Users" value={compact(users.total)} sub={`${users.new7.toLocaleString()} new this week, ${users.new30.toLocaleString()} this month`}/>
        <Tile label="Active this week" value={compact(users.active7)} sub={`${users.active30.toLocaleString()} in the last 30 days`}/>
        <Tile label="Projects in accounts" value={compact(projects.total)} sub={size(projects.bytes)}/>
        <Tile label="Shared by live link" value={compact(projects.shared)}/>
        <Tile label="Snapshot links stored" value={compact(shortLinks.total)} sub="including older guest links"/>
        <Tile label="Banned" value={compact(users.banned)}/>
      </div>
      <Chart title="Sign-ups per week" note="New accounts each week (Monday to Sunday, UTC)." kind="bars"
        points={weekSeries(stats.signupsByWeek, now)} keyLabel={weekOf} valueLabel={n => plural(n, "sign-up")} empty="No one has signed up yet."/>
      <div className="stats-pair">
        <Chart title="Users" note="Accounts in all, day by day." kind="line"
          points={daily(row => row.users)} keyLabel={longDate} valueLabel={n => plural(n, "user")} empty="Counted from the first sign-in on."/>
        <Chart title="Projects in accounts" note="Projects kept in accounts, day by day." kind="line"
          points={daily(row => row.projects)} keyLabel={longDate} valueLabel={n => plural(n, "project")} empty="Counted from the first sign-in on."/>
      </div>
      <Chart title="Snapshot links stored per week" note="Boards stored for snapshot links each week, still kept (unopened ones go after a year)." kind="bars"
        points={weekSeries(shortLinks.byWeek, now)} keyLabel={weekOf} valueLabel={n => plural(n, "snapshot link")} empty="No snapshot links are stored."/>
    </div>
  );
}
