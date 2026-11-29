import {DurableObject, DurableObjectState} from "cloudflare:workers";
import type {AccountProfile} from "./account-holder";

// The list of everyone who has signed in, for the site's maintainers (ADMIN_EMAILS): one Durable
// Object for the whole site. Google doesn't tell a site who signed in to it, so this is the only
// list there is. Each account reports to it when it signs in and, at most hourly, how much it holds
// (account-holder.ts), so saving a project never waits on it. A ban is kept here, for the list, and
// in the account itself, which is what refuses it. It also keeps a row of totals for each day
// something changed (users, projects, their size, how many are shared), for the maintainers' timeline:
// counts only, nothing about anyone.

const DAY_MS = 24 * 60 * 60 * 1000;
// How far back the daily totals go in the stats.
const TIMELINE_DAYS = 366;

export interface UserStats {
  users: {total: number; banned: number; new7: number; new30: number; active7: number; active30: number};
  projects: {total: number; bytes: number; shared: number};
  // Sign-ups per week (UTC, from Monday), oldest first: only weeks that had any.
  signupsByWeek: {week: string; count: number}[];
  // The totals at the end of each day (UTC) they changed, oldest first.
  daily: {day: string; users: number; projects: number; bytes: number; shared: number}[];
}

export interface UserEntry {
  sub: string;
  email: string;
  name?: string;
  createdAt: number;
  lastSeenAt: number;
  projects: number;
  bytes: number;
  banned: boolean;
}

interface UserRow {
  sub: string;
  email: string;
  name: string | null;
  createdAt: number;
  lastSeenAt: number;
  projects: number;
  bytes: number;
  banned: number;
}

export interface UserQuery {
  query: string;
  limit: number;
  // Past this many, ordered newest first.
  offset: number;
}

const toEntry = (row: UserRow): UserEntry => ({
  sub: row.sub, email: row.email, ...(row.name ? {name: row.name} : {}), createdAt: row.createdAt,
  lastSeenAt: row.lastSeenAt, projects: row.projects, bytes: row.bytes, banned: row.banned === 1,
});

export class UserIndex extends DurableObject {
  constructor(ctx: DurableObjectState, env: unknown) {
    super(ctx, env);
    ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS users (
        sub TEXT PRIMARY KEY, email TEXT NOT NULL, name TEXT,
        createdAt INTEGER NOT NULL, lastSeenAt INTEGER NOT NULL,
        projects INTEGER NOT NULL DEFAULT 0, bytes INTEGER NOT NULL DEFAULT 0, banned INTEGER NOT NULL DEFAULT 0
      );
      CREATE INDEX IF NOT EXISTS users_created ON users (createdAt DESC);
      CREATE TABLE IF NOT EXISTS daily (
        day TEXT PRIMARY KEY, users INTEGER NOT NULL, projects INTEGER NOT NULL, bytes INTEGER NOT NULL, shared INTEGER NOT NULL
      );
    `);
    // Added after the table was first made: how many of a user's projects are shared by a live link.
    const columns = ctx.storage.sql.exec<{name: string}>("PRAGMA table_info(users)").toArray();
    if (!columns.some(column => column.name === "shared")) ctx.storage.sql.exec("ALTER TABLE users ADD COLUMN shared INTEGER NOT NULL DEFAULT 0");
  }

  // Today's row of totals, as they are now. (An upsert from a SELECT needs its WHERE, or SQLite takes
  // the ON CONFLICT for a join's ON.)
  private snapshot(now: number): void {
    const day = new Date(now).toISOString().slice(0, 10);
    this.ctx.storage.sql.exec(
      `INSERT INTO daily (day, users, projects, bytes, shared)
       SELECT ?, count(*), coalesce(sum(projects), 0), coalesce(sum(bytes), 0), coalesce(sum(shared), 0) FROM users WHERE true
       ON CONFLICT(day) DO UPDATE SET users = excluded.users, projects = excluded.projects, bytes = excluded.bytes, shared = excluded.shared`,
      day,
    );
  }

  async signedIn(profile: AccountProfile, now: number): Promise<void> {
    this.ctx.storage.sql.exec(
      `INSERT INTO users (sub, email, name, createdAt, lastSeenAt) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(sub) DO UPDATE SET email = excluded.email, name = excluded.name, lastSeenAt = excluded.lastSeenAt`,
      profile.sub, profile.email, profile.name ?? null, profile.createdAt, now,
    );
    this.snapshot(now);
  }

  async used(sub: string, now: number, projects: number, bytes: number, shared = 0): Promise<void> {
    this.ctx.storage.sql.exec("UPDATE users SET lastSeenAt = ?, projects = ?, bytes = ?, shared = ? WHERE sub = ?", now, projects, bytes, shared, sub);
    this.snapshot(now);
  }

  async setBanned(sub: string, banned: boolean): Promise<boolean> {
    const found = this.ctx.storage.sql.exec<{sub: string}>("SELECT sub FROM users WHERE sub = ?", sub).toArray().length > 0;
    if (found) this.ctx.storage.sql.exec("UPDATE users SET banned = ? WHERE sub = ?", banned ? 1 : 0, sub);
    return found;
  }

  async remove(sub: string): Promise<void> {
    this.ctx.storage.sql.exec("DELETE FROM users WHERE sub = ?", sub);
    this.snapshot(Date.now());
  }

  // The totals now, sign-ups per week and the daily totals of the last year: counts only.
  async stats(now: number): Promise<UserStats> {
    const one = <T>(sql: string, ...values: (string | number)[]) => this.ctx.storage.sql.exec<T>(sql, ...values).toArray()[0];
    const since = (days: number) => now - days * DAY_MS;
    const users = one<{total: number; banned: number | null; new7: number | null; new30: number | null; active7: number | null; active30: number | null; projects: number | null; bytes: number | null; shared: number | null}>(
      `SELECT count(*) AS total, sum(banned) AS banned,
        sum(createdAt >= ?) AS new7, sum(createdAt >= ?) AS new30, sum(lastSeenAt >= ?) AS active7, sum(lastSeenAt >= ?) AS active30,
        sum(projects) AS projects, sum(bytes) AS bytes, sum(shared) AS shared
       FROM users`,
      since(7), since(30), since(7), since(30),
    );
    // A week runs Monday to Sunday: SQLite's 'weekday 0' moves on to the Sunday, then back six days.
    const signupsByWeek = this.ctx.storage.sql.exec<{week: string; count: number}>(
      `SELECT date(createdAt / 1000, 'unixepoch', 'weekday 0', '-6 days') AS week, count(*) AS count
       FROM users GROUP BY week ORDER BY week`,
    ).toArray();
    const daily = this.ctx.storage.sql.exec<UserStats["daily"][number]>(
      "SELECT day, users, projects, bytes, shared FROM daily WHERE day >= ? ORDER BY day",
      new Date(since(TIMELINE_DAYS)).toISOString().slice(0, 10),
    ).toArray();
    return {
      users: {
        total: users?.total ?? 0, banned: users?.banned ?? 0, new7: users?.new7 ?? 0, new30: users?.new30 ?? 0,
        active7: users?.active7 ?? 0, active30: users?.active30 ?? 0,
      },
      projects: {total: users?.projects ?? 0, bytes: users?.bytes ?? 0, shared: users?.shared ?? 0},
      signupsByWeek,
      daily,
    };
  }

  // A page of the list, newest first, searched by email or name, with how many there are in all.
  async list({query, limit, offset}: UserQuery): Promise<{users: UserEntry[]; total: number; matching: number; banned: number}> {
    const needle = query.toLowerCase();
    const where = needle ? "WHERE instr(lower(email), ?) > 0 OR instr(lower(coalesce(name, '')), ?) > 0" : "";
    const bindings = needle ? [needle, needle] : [];
    const users = this.ctx.storage.sql.exec<UserRow>(
      `SELECT sub, email, name, createdAt, lastSeenAt, projects, bytes, banned FROM users ${where} ORDER BY createdAt DESC LIMIT ? OFFSET ?`,
      ...bindings, limit, offset,
    ).toArray().map(toEntry);
    const count = (sql: string, ...values: string[]) => this.ctx.storage.sql.exec<{n: number}>(sql, ...values).toArray()[0]?.n ?? 0;
    return {
      users,
      total: count("SELECT count(*) AS n FROM users"),
      matching: count(`SELECT count(*) AS n FROM users ${where}`, ...bindings),
      banned: count("SELECT count(*) AS n FROM users WHERE banned = 1"),
    };
  }
}
