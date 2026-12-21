// npm run release[:check] -- [patch|minor|major], from the repo root or mcp/.
// Build and pack once. Only copy the new versions back after npm accepts that tarball.
import {execFileSync} from "node:child_process";
import {copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {createInterface} from "node:readline";
import {fileURLToPath} from "node:url";

const mcp = fileURLToPath(new URL(".", import.meta.url));
const manifests = ["package.json", "package-lock.json", "server.json"];
const read = (dir, file) => readFileSync(join(dir, file), "utf8");

function npm(cwd, args, capture = false) {
  // Use the npm that started this script, including on Windows.
  const cli = process.env.npm_execpath;
  return execFileSync(cli ? process.execPath : "npm", cli ? [cli, ...args] : args, {
    cwd, encoding: "utf8", stdio: capture ? ["inherit", "pipe", "inherit"] : "inherit",
  })?.trim();
}

async function confirm(question) {
  if (!process.stdin.isTTY) throw new Error("Run npm run release in a terminal to confirm, or use npm run release:check.");
  const prompt = createInterface({input: process.stdin, output: process.stdout});
  prompt.setPrompt(question);
  prompt.prompt();
  for await (const answer of prompt) {
    prompt.close();
    return /^(y|yes)$/i.test(answer.trim());
  }
  return false;
}

async function release(dir) {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run") || npm(mcp, ["config", "get", "dry-run"], true) === "true";
  const bumps = args.filter(arg => arg !== "--dry-run");
  const choices = ["patch", "minor", "major"];
  // npm consumes e.g. --major as a config flag instead of forwarding it to the script.
  const swallowed = choices.find(key => process.env[`npm_config_${key}`] === "true");
  if (swallowed) {
    const command = dryRun ? "release:check" : "release";
    throw new Error(`npm treated --${swallowed} as a flag. Use "npm run ${command} -- ${swallowed}" instead.`);
  }
  const bump = bumps[0] ?? "patch";
  if (bumps.length > 1 || !choices.includes(bump)) {
    throw new Error("Usage: npm run release[:check] -- [patch|minor|major]");
  }

  const original = Object.fromEntries(manifests.map(file => [file, read(mcp, file)]));
  const {name, version, mcpName} = JSON.parse(original["package.json"]);
  const server = JSON.parse(original["server.json"]);
  const entry = server.packages.find(pkg => pkg.registryType === "npm" && pkg.identifier === name);
  if (!entry || server.name !== mcpName) throw new Error("Check the MCP name and npm package in mcp/server.json.");

  const registry = dryRun ? null : npm(mcp, ["config", "get", "registry"], true);
  let account;
  if (!dryRun) {
    try {
      account = npm(mcp, ["whoami"], true);
    } catch {
      throw new Error(`Could not verify your npm account on ${registry}. For an authentication error, run "npm login" with an account that can publish ${name}, then retry.`);
    }
    const latest = JSON.parse(npm(mcp, ["view", name, "version", "--prefer-online", "--json"], true));
    if (latest !== version) throw new Error(`${registry} has ${name}@${latest}. Sync the local version before releasing.`);
  }

  for (const file of ["package.json", "package-lock.json", "README.md", "LICENSE"]) {
    copyFileSync(join(mcp, file), join(dir, file));
  }
  npm(dir, ["version", bump, "--no-git-tag-version", "--ignore-scripts"], true);
  const next = JSON.parse(read(dir, "package.json")).version;
  const lock = JSON.parse(read(dir, "package-lock.json"));
  if (lock.version !== next || lock.packages[""].version !== next) {
    throw new Error("npm did not update both versions in package-lock.json.");
  }
  server.version = entry.version = next;
  writeFileSync(join(dir, "server.json"), JSON.stringify(server, null, 2) + "\n");

  console.log(`${name}  ${version} → ${next} (${bump})`);
  npm(mcp, ["run", "typecheck"]);
  execFileSync(process.execPath, ["build.mjs", "--release-dir", dir], {cwd: mcp, stdio: "inherit"});
  const [pack] = JSON.parse(npm(dir, ["pack", "--json", "--ignore-scripts"], true));
  const files = pack.files.map(file => file.path);
  console.log(`${pack.filename} (${Math.ceil(pack.size / 1024)} KiB)\n  ${files.join("\n  ")}`);
  const expected = ["package.json", "README.md", "LICENSE", "dist/server.js", "dist/resvg.wasm"];
  if (pack.name !== name || pack.version !== next || files.length !== expected.length || expected.some(file => !files.includes(file))) {
    throw new Error("Unexpected npm package identity or contents. Check mcp/package.json and build.mjs.");
  }
  if (dryRun) {
    console.log("Preview only. Nothing published or changed.");
    return;
  }

  if (!await confirm(`Publish ${name}@${next} to ${registry} as ${account}? [y/N] `)) {
    console.log("Cancelled. Nothing published or changed.");
    return;
  }

  function checkUnchanged() {
    for (const file of manifests) {
      if (read(mcp, file) !== original[file]) throw new Error(`mcp/${file} changed during release. Check the versions manually.`);
    }
  }
  checkUnchanged();
  npm(mcp, ["publish", join(dir, pack.filename)]);
  console.log(`Published ${name}@${next}.`);
  checkUnchanged();
  for (const file of manifests) copyFileSync(join(dir, file), join(mcp, file));
  console.log("Updated mcp/package.json, package-lock.json and server.json. See mcp/README.md for Worker and MCP Registry steps.");
}

const dir = mkdtempSync(join(tmpdir(), "perfboard-release-"));
try {
  await release(dir);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  rmSync(dir, {recursive: true, force: true});
}
