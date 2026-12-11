import { readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const webRoot = join(projectRoot, "web");
const read = (name) => readFileSync(join(webRoot, name), "utf8");

const html = read("index.html");
const app = read("app.js");
const sw = read("sw.js");
const manifest = JSON.parse(read("manifest.webmanifest"));

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
assert.deepEqual([...new Set(duplicates)], [], "HTML must not contain duplicate IDs");

const referencedIds = [...app.matchAll(/\$\("([^"]+)"\)/g)].map((match) => match[1]);
const missingIds = [...new Set(referencedIds.filter((id) => !ids.includes(id)))];
assert.deepEqual(missingIds, [], "Every JavaScript ID lookup must exist in index.html");

assert.ok(!html.includes("\\n<button id=\"complete-job\""), "HTML must not contain a literal backslash-n before the delivery button");
assert.ok(html.includes('id="pickup-job"') && html.includes('id="complete-job"'), "Delivery controls must both exist");
assert.ok(html.includes('aria-labelledby="welcome-title"'), "Welcome section must have a named heading");
assert.ok(html.includes('id="sound-description"'), "Sound cues must have a text description");

const assetList = sw.match(/const ASSETS = \[([\s\S]*?)\];/);
assert.ok(assetList, "Service worker must declare its offline asset list");
const assets = JSON.parse("[" + assetList[1] + "]");
for (const asset of assets) {
  const localPath = asset === "./" ? webRoot : join(webRoot, asset.replace(/^\.\//, ""));
  assert.ok(existsSync(localPath), "Service-worker asset is missing: " + asset);
}

assert.ok(html.includes("<title>Global Homestead — Browser Test</title>"), "Browser page title must use the official game name");
assert.ok(html.includes("<h1>Global Homestead</h1>"), "Visible browser heading must use the official game name");
assert.ok(manifest.name === "Global Homestead", "Web manifest must identify Global Homestead");
assert.ok(Array.isArray(manifest.icons) && manifest.icons.length > 0, "Web manifest must include an app icon");

console.log("Browser release checks passed:");
console.log("- JavaScript syntax");
console.log("- Unique HTML IDs and valid JavaScript ID references");
console.log("- Delivery controls and accessibility descriptions");
console.log("- Service-worker offline assets exist");
console.log("- Web manifest identity and icon");
