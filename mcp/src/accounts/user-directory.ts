import {WorkerEntrypoint} from "cloudflare:workers";
import {AccountHolder, userIndex} from "./account-holder";
import {failure, json} from "./replies";

// Who has an account, for other Workers on the same Cloudflare account: they bind to this entrypoint by
// name (a service binding). No route leads to it, so it has no address on the internet and checks no
// session. A Worker that shows the list must check for itself that a maintainer is asking (the `admin`
// of GET /account/identity). Read only, and just ids and emails.

type Env = ConstructorParameters<typeof AccountHolder>[1];
const MAX_PAGE = 100;

export async function handleDirectoryRequest(request: Request, env: Env): Promise<Response> {
  if (request.method !== "GET") return failure(405, "This list is read only.");
  const {pathname, searchParams} = new URL(request.url);
  const users = userIndex(env);
  if (pathname === "/users") {
    const whole = (name: string, otherwise: number) => Math.max(0, Math.floor(Number(searchParams.get(name) ?? otherwise) || 0));
    const offset = whole("offset", 0);
    const limit = Math.min(MAX_PAGE, Math.max(1, whole("limit", MAX_PAGE)));
    const query = (searchParams.get("q") ?? "").trim().slice(0, 200);
    const page = await users.list({query, offset, limit});
    return json(200, {users: page.users.map(({sub, email}) => ({sub, email})), more: offset + page.users.length < page.matching});
  }
  const path = /^\/users\/([\w.-]{1,255})$/.exec(pathname);
  const user = path && await users.roleTarget(path[1]);
  return user ? json(200, {sub: path[1], email: user.email}) : failure(404, "There is no such user.");
}

export class UserDirectory extends WorkerEntrypoint<Env> {
  fetch(request: Request): Promise<Response> {
    return handleDirectoryRequest(request, this.env);
  }
}
