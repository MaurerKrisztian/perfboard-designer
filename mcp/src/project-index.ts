import {DurableObject, DurableObjectNamespace, DurableObjectState} from "cloudflare:workers";
import {StoredProject, storedAddresses} from "./stored-projects";

type ProjectEntry = Pick<StoredProject, "id" | "name" | "storedAt">;
type ProjectRow = {id: string; name: string | null; storedAt: number};

export interface ProjectQuery {
  query: string;
  limit: number;
  owner?: string;
  cursor?: {storedAt: number; id: string};
}

export class StoredProjectIndex extends DurableObject {
  constructor(ctx: DurableObjectState, env: unknown) {
    super(ctx, env);
    ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS projects (id TEXT PRIMARY KEY, name TEXT, storedAt INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS projects_created ON projects (storedAt DESC, id DESC);
    `);
    // Existing indexes predate ownership. NULL rows are public, unclaimed snapshots.
    const columns = ctx.storage.sql.exec<{name: string}>("PRAGMA table_info(projects)").toArray();
    if (!columns.some(column => column.name === "owner")) ctx.storage.sql.exec("ALTER TABLE projects ADD COLUMN owner TEXT");
    ctx.storage.sql.exec("CREATE INDEX IF NOT EXISTS snapshots_by_owner ON projects (owner, storedAt DESC, id DESC) WHERE owner IS NOT NULL");
  }

  async put(entry: ProjectEntry, owner?: string): Promise<void> {
    this.ctx.storage.sql.exec(
      `INSERT INTO projects (id, name, storedAt, owner) VALUES (?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET name = excluded.name, storedAt = excluded.storedAt, owner = excluded.owner`,
      entry.id, entry.name ?? null, entry.storedAt, owner ?? null,
    );
  }

  // How many there are, and how many were stored each week (UTC, from Monday), oldest first: for
  // the maintainers' stats.
  async summary(): Promise<{total: number; byWeek: {week: string; count: number}[]}> {
    const total = this.ctx.storage.sql.exec<{n: number}>("SELECT count(*) AS n FROM projects").toArray()[0]?.n ?? 0;
    const byWeek = this.ctx.storage.sql.exec<{week: string; count: number}>(
      `SELECT date(storedAt / 1000, 'unixepoch', 'weekday 0', '-6 days') AS week, count(*) AS count
       FROM projects GROUP BY week ORDER BY week`,
    ).toArray();
    return {total, byWeek};
  }

  async remove(id: string, storedAt: number): Promise<void> {
    this.ctx.storage.sql.exec("DELETE FROM projects WHERE id = ? AND storedAt = ?", id, storedAt);
  }

  async list({query, limit, cursor, owner}: ProjectQuery): Promise<{projects: ProjectEntry[]; nextCursor: string | null}> {
    const conditions: string[] = [];
    const bindings: (string | number)[] = [];
    if (owner !== undefined) {
      conditions.push("owner = ?");
      bindings.push(owner);
    }
    if (query) {
      conditions.push("(instr(lower(id), ?) > 0 OR instr(lower(coalesce(name, '')), ?) > 0)");
      bindings.push(query.toLowerCase(), query.toLowerCase());
    }
    if (cursor) {
      conditions.push("(storedAt, id) < (?, ?)");
      bindings.push(cursor.storedAt, cursor.id);
    }
    const rows = this.ctx.storage.sql.exec<ProjectRow>(
      `SELECT id, name, storedAt FROM projects ${conditions.length ? `WHERE ${conditions.join(" AND ")}` : ""} ORDER BY storedAt DESC, id DESC LIMIT ?`,
      ...bindings, limit + 1,
    ).toArray();
    const projects = rows.slice(0, limit).map(({id, name, storedAt}) => ({id, ...(name === null ? {} : {name}), storedAt}));
    const last = projects.at(-1);
    return {projects, nextCursor: rows.length > limit && last ? `${last.storedAt}:${last.id}` : null};
  }
}

// The one index of stored projects.
export const storedProjectIndex = (namespace: DurableObjectNamespace<StoredProjectIndex>) => namespace.get(namespace.idFromName("stored-projects"));

export async function handleListProjectsRequest(
  request: Request, index: Pick<StoredProjectIndex, "list">,
  scope: {owner: string} | {base: string; editorBase: string},
): Promise<Response> {
  const headers = {"Cache-Control": "no-store"};
  const error = (status: number, message: string) => Response.json({error: message}, {status, headers});
  const params = new URL(request.url).searchParams;
  const rawLimit = params.get("limit") ?? "20";
  const limit = Number(rawLimit);
  if (!/^\d+$/.test(rawLimit) || !Number.isInteger(limit) || limit < 1 || limit > 100) {
    return error(400, "limit must be an integer between 1 and 100.");
  }
  const query = params.get("q")?.trim() ?? "";
  if (query.length > 200) return error(400, "q must be at most 200 characters.");
  const rawCursor = params.get("cursor");
  let cursor: ProjectQuery["cursor"];
  if (rawCursor !== null) {
    const match = /^(\d{1,16}):([a-z0-9-]{3,105})$/.exec(rawCursor);
    if (!match || !Number.isSafeInteger(Number(match[1]))) return error(400, "Invalid cursor. Use nextCursor from the previous response.");
    cursor = {storedAt: Number(match[1]), id: match[2]};
  }
  try {
    const page = await index.list({query, limit, cursor, ...("owner" in scope ? {owner: scope.owner} : {})});
    if ("owner" in scope) return Response.json(page, {headers});
    return Response.json({
      projects: page.projects.map(entry => ({...entry, ...storedAddresses(scope.base, entry.id, scope.editorBase, entry.name)})),
      nextCursor: page.nextCursor,
    }, {headers});
  } catch {
    return error(503, "Projects could not be listed. Try again later.");
  }
}
