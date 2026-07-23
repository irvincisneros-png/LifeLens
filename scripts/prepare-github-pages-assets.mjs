import { copyFile, mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outputRoot = join(repositoryRoot, "dist-pages");

const assets = [
  ["public/images/mrs-gren-atlas.png", "images/mrs-gren-atlas.png"],
  ["public/images/classification-atlas-v1.png", "images/classification-atlas-v1.png"],
  ["public/images/sorting-specimens-v1.png", "images/sorting-specimens-v1.png"],
  ["public/images/taxonomy-atlas-v1.png", "images/taxonomy-atlas-v1.png"],
  ["public/icon-192.png", "icon-192.png"],
  ["public/icon-512.png", "icon-512.png"],
  ["public/og-lifelens-mrs-gren.png", "og.png"],
];

for (const [source, destination] of assets) {
  const target = join(outputRoot, destination);
  await mkdir(dirname(target), { recursive: true });
  await copyFile(join(repositoryRoot, source), target);
}

async function removeFinderMetadata(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.name === ".DS_Store" || entry.name.startsWith("._")) {
      await rm(path, { recursive: entry.isDirectory(), force: true });
    } else if (entry.isDirectory()) {
      await removeFinderMetadata(path);
    }
  }
}

await writeFile(join(outputRoot, ".nojekyll"), "", "utf8");
await removeFinderMetadata(outputRoot);
