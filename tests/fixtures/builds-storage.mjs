import {DatabaseSync} from "node:sqlite";

// The builds site's two bindings, as far as its tests go: SQLite in memory, and a map.
export function storageOf(vars) {
  const sqlite = new DatabaseSync(":memory:");
  const prepare = (sql, values = []) => ({
    bind: (...bound) => prepare(sql, bound),
    first: async () => sqlite.prepare(sql).get(...values) ?? null,
    all: async () => ({results: sqlite.prepare(sql).all(...values), meta: {}}),
    run: async () => ({results: [], meta: {changes: Number(sqlite.prepare(sql).run(...values).changes)}}),
  });
  const bucket = new Map();
  const files = {
    get: async key => bucket.has(key) ? {body: bucket.get(key)} : null,
    put: async (key, value) => {
      if (key.endsWith("/broken")) throw new Error("The upload failed.");
      bucket.set(key, value);
    },
    delete: async keys => keys.forEach(key => bucket.delete(key)),
    list: async ({prefix}) => ({objects: [...bucket.keys()].filter(key => key.startsWith(prefix)).map(key => ({key})), truncated: false}),
  };
  const batch = async statements => {
    const results = [];
    for (const statement of statements) results.push(await statement.run());
    return results;
  };
  return {env: {...vars, BUILDS_DB: {prepare, batch}, BUILDS_FILES: files}, bucket};
}
