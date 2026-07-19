import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const clientDirectory = join(process.cwd(), "dist", "client");
const manifestPath = join(clientDirectory, ".vite", "manifest.json");
const workerPath = join(clientDirectory, "sw.js");
const marker = "const BUILT_ASSET_PATHS = [];";

const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
const assets = new Set();

for (const entry of Object.values(manifest)) {
  if (!entry || typeof entry !== "object") continue;
  for (const key of ["file", "css", "assets"]) {
    const value = entry[key];
    const paths = Array.isArray(value) ? value : [value];
    for (const path of paths) {
      if (typeof path !== "string" || path.length === 0) continue;
      if (path.startsWith("/") || path.includes("..")) {
        throw new Error(`Unsafe Vite asset path: ${path}`);
      }
      assets.add(`/${path}`);
    }
  }
}

const worker = await readFile(workerPath, "utf8");
if (!worker.includes(marker)) {
  throw new Error("Service-worker precache marker is missing from the build output.");
}

const replacement = `const BUILT_ASSET_PATHS = ${JSON.stringify(
  [...assets].sort(),
  null,
  2,
)};`;
await writeFile(workerPath, worker.replace(marker, replacement));
console.log(`Injected ${assets.size} released build assets into dist/client/sw.js.`);
