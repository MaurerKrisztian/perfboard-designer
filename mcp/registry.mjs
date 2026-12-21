// The MCP Registry's DNS login is independent of npm. Sign a timestamp locally
// so neither the signing key nor the short-lived token appears in CLI arguments.
import {execFileSync} from "node:child_process";
import {sign} from "node:crypto";
import {readFileSync} from "node:fs";
import {homedir} from "node:os";
import {join} from "node:path";

const registry = "https://registry.modelcontextprotocol.io/v0.1";
const domain = "perfboarddesigner.com";
const keyFile = join(homedir(), ".config/mcp-registry/key.pem");

async function post(path, body, token) {
  const headers = {"Content-Type": "application/json"};
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(registry + path, {
    method: "POST", headers, body: JSON.stringify(body), redirect: "error", signal: AbortSignal.timeout(30000),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(`MCP Registry ${path} (${response.status}): ${result.detail ?? response.statusText}`);
  return result;
}

async function run() {
  const args = process.argv.slice(2);
  if (args.some(arg => !["--publish", "--dry-run"].includes(arg))) throw new Error("Use npm run registry:check or npm run registry:publish.");
  const publish = args.includes("--publish") && !args.includes("--dry-run") && process.env.npm_config_dry_run !== "true";
  const server = JSON.parse(readFileSync(new URL("./server.json", import.meta.url), "utf8"));
  const {name, version, mcpName} = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));
  const entry = server.packages.find(pkg => pkg.registryType === "npm" && pkg.identifier === name);
  if (server.name !== mcpName || server.version !== version || entry?.version !== version) {
    throw new Error("Check the names and versions in mcp/server.json and mcp/package.json.");
  }

  execFileSync("mcp-publisher", ["validate", "server.json"], {cwd: import.meta.dirname, stdio: "inherit"});
  const npm = await fetch(`https://registry.npmjs.org/${encodeURIComponent(name)}/${version}`, {signal: AbortSignal.timeout(15000)});
  if (!npm.ok) throw new Error(`npm returned ${npm.status} for ${name}@${version}. Wait until this version is public before updating the registry.`);
  const pkg = await npm.json();
  if (pkg.name !== name || pkg.version !== version || pkg.mcpName !== server.name) {
    throw new Error("The published npm package does not match server.json.");
  }

  const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
  const signature = sign(null, Buffer.from(timestamp), readFileSync(keyFile));
  const {registry_token: token} = await post("/auth/dns", {domain, timestamp, signed_timestamp: signature.toString("hex")});
  if (!token) throw new Error("MCP Registry login returned no token.");
  console.log(`Verified ${name}@${version} on npm and authenticated ${domain} with the MCP Registry.`);
  if (!publish) {
    console.log("Check complete. Nothing published.");
    return;
  }
  await post("/publish", server, token);
  console.log(`Published ${server.name}@${version} to the MCP Registry.`);
}

try {
  await run();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
