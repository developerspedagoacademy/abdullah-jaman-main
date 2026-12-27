/**
 * Records the pixel size of every picture under public/images, so nobody has to
 * type a width and height into the CMS. Written to src/lib/data/image-sizes.json,
 * which src/lib/cms.ts reads.
 *
 * It runs whenever Next loads its config (next.config.ts), so `next dev`, `next
 * build` and Vercel's build all refresh it, whatever the build command is. The
 * output is committed too, so type-checking works without running it first.
 *
 * Only formats a browser can show are listed. A picture saved in another format
 * (an iPhone's HEIC, say) is skipped here, and the site then fails the build
 * with a message that says to re-upload it as JPG, PNG or WebP.
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const imagesDir = join(root, "public", "images");
const outFile = join(root, "src", "lib", "data", "image-sizes.json");
const SHOWN = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"]);

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else yield path;
  }
}

export async function writeImageSizes() {
  const sizes = {};
  for await (const file of walk(imagesDir)) {
    if (!SHOWN.has(extname(file).toLowerCase())) continue;
    try {
      const { width, height, orientation } = await sharp(file).metadata();
      if (!width || !height) continue;
      // EXIF orientations 5-8 are shown turned on their side.
      const turned = orientation !== undefined && orientation >= 5;
      const key = "/" + relative(join(root, "public"), file).split("\\").join("/");
      sizes[key] = turned ? { width: height, height: width } : { width, height };
    } catch {
      // A damaged file is left out; using it then fails the build with a clear message.
    }
  }
  const sorted = Object.fromEntries(Object.entries(sizes).sort(([a], [b]) => a.localeCompare(b)));
  const next = JSON.stringify(sorted, null, 2) + "\n";
  const current = await readFile(outFile, "utf8").catch(() => "");
  if (current !== next) await writeFile(outFile, next);
  return sorted;
}

// Run directly (`node scripts/image-sizes.mjs`): no top-level await, because
// next.config.ts loads this file with require(), which cannot wait on one.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeImageSizes().then((sizes) => console.log(`image-sizes.json: ${Object.keys(sizes).length} pictures`));
}
