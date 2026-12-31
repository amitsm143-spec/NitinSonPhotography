/**
 * Downloads the 36 demo photographs used by the seed script.
 *
 * The generated files are intentionally gitignored (about 10 MB). On a fresh
 * checkout run:
 *
 *   cd backend
 *   npm run fetch-placeholders
 *   npm run seed
 *
 * These are random stock photographs from picsum.photos. Every seeded record is
 * flagged `isPlaceholder: true` and must be replaced with the photographer's
 * own work before launch. Pass --force to re-download existing files.
 */
import { createWriteStream } from "node:fs";
import { access, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const outputDir = join(root, "seed-assets", "generated");
const force = process.argv.includes("--force");

const sets = [
  { prefix: "p", count: 12, width: 1200, height: 1500 },
  { prefix: "l", count: 12, width: 2000, height: 1333 },
  { prefix: "s", count: 4, width: 1400, height: 1400 },
  { prefix: "h", count: 2, width: 2400, height: 1350 },
  { prefix: "c", count: 6, width: 1600, height: 1000 },
];

const files = sets.flatMap((set) =>
  Array.from({ length: set.count }, (_, index) => {
    const name = `${set.prefix}${String(index + 1).padStart(2, "0")}`;
    return { name, ...set };
  }),
);

await mkdir(outputDir, { recursive: true });

let downloaded = 0;
let skipped = 0;

for (const file of files) {
  const target = join(outputDir, `${file.name}.jpg`);
  if (!force) {
    try {
      await access(target);
      skipped += 1;
      continue;
    } catch {
      // File is missing: download it.
    }
  }

  const url = `https://picsum.photos/seed/ns-${file.name}/${file.width}/${file.height}`;
  let lastError;

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, { redirect: "follow" });
      if (!response.ok || !response.body) {
        throw new Error(`HTTP ${response.status}`);
      }
      await pipeline(
        Readable.fromWeb(response.body),
        createWriteStream(target),
      );
      downloaded += 1;
      console.log(`  ${file.name}.jpg  ${file.width}x${file.height}`);
      lastError = undefined;
      break;
    } catch (error) {
      lastError = error;
      console.warn(`  retry ${attempt}/3 for ${file.name}: ${error.message}`);
    }
  }

  if (lastError) {
    throw new Error(`Could not download ${file.name}.jpg: ${lastError.message}`);
  }
}

console.log(`\nDone. ${downloaded} downloaded, ${skipped} already present.`);
console.log(`Directory: ${outputDir}\n`);
