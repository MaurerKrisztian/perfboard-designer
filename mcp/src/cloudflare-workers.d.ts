// A .wasm file the Worker is uploaded with (build.mjs copies resvg's next to it), imported as a
// compiled module: Workers can't compile WebAssembly at run time.
declare module "*.wasm" {
  const module: WebAssembly.Module;
  export default module;
}

// The Workers runtime's own cache, at each data center (the Cache API's caches.default).
interface CacheStorage {
  readonly default: Cache;
}

// What a Worker's fetch handler is handed besides the request: waitUntil keeps it running for work
// left after the response, such as filling the cache.
interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
}

// A D1 database (SQLite), an R2 bucket (files) and a rate limiter, as far as build posts use them
// (build-posts/). A batch is one transaction.
interface D1Result<T> {
  results: T[];
  meta: {changes?: number};
}
interface D1PreparedStatement {
  bind(...values: (string | number | null)[]): D1PreparedStatement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<D1Result<T>>;
  run(): Promise<D1Result<unknown>>;
}
interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T>(statements: D1PreparedStatement[]): Promise<D1Result<T>[]>;
}
interface R2ObjectBody {
  body: ReadableStream;
  size: number;
}
interface R2Bucket {
  get(key: string): Promise<R2ObjectBody | null>;
  put(key: string, value: Uint8Array | string, options?: {httpMetadata?: {contentType?: string}}): Promise<unknown>;
  // Up to 1000 at a time.
  delete(keys: string[]): Promise<void>;
  list(options: {prefix: string; cursor?: string}): Promise<{objects: {key: string}[]; truncated: boolean; cursor?: string}>;
}
interface RateLimit {
  limit(options: {key: string}): Promise<{success: boolean}>;
}

// Cloudflare's WebSocket Hibernation API.
declare const WebSocketPair: new () => {0: WebSocket; 1: WebSocket};
declare class WebSocketRequestResponsePair {
  constructor(request: string, response: string);
}
interface ResponseInit {
  webSocket?: WebSocket;
}

// The little of the Workers runtime worker.ts uses. Declared here rather than taken from
// @cloudflare/workers-types, whose globals clash with the DOM and Node types the rest of the
// server is checked against.
declare module "cloudflare:workers" {
  interface DurableObjectStorage {
    sql: {
      exec<T>(query: string, ...bindings: (string | number | null)[]): {toArray(): T[]};
    };
    get<T>(key: string): Promise<T | undefined>;
    put<T>(key: string, value: T): Promise<void>;
    delete(key: string): Promise<boolean>;
    deleteAlarm(): Promise<void>;
    deleteAll(): Promise<void>;
    getAlarm(): Promise<number | null>;
    setAlarm(scheduledTime: number): Promise<void>;
  }

  export interface DurableObjectState {
    id: DurableObjectId;
    storage: DurableObjectStorage;
    acceptWebSocket(socket: WebSocket): void;
    getWebSockets(): WebSocket[];
    setWebSocketAutoResponse(pair: WebSocketRequestResponsePair): void;
  }

  export abstract class DurableObject<Env = unknown> {
    protected ctx: DurableObjectState;
    protected env: Env;
    constructor(ctx: DurableObjectState, env: Env);
  }

  // A named export other Workers can bind to (a service binding); no route leads to it.
  export abstract class WorkerEntrypoint<Env = unknown> {
    protected ctx: ExecutionContext;
    protected env: Env;
    constructor(ctx: ExecutionContext, env: Env);
  }

  interface DurableObjectId {
    toString(): string;
  }

  // A stub calls the object's methods over RPC; theirs all return promises already.
  export interface DurableObjectNamespace<T> {
    idFromName(name: string): DurableObjectId;
    // Throws for a string that isn't one of this namespace's ids.
    idFromString(id: string): DurableObjectId;
    get(id: DurableObjectId): T;
  }
}
