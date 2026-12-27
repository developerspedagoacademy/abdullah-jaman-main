/**
 * Checks everything the CMS saves, all at once: `npm run check:content`.
 *
 * .github/workflows/content-check.yml runs it on every push to main, so a save
 * that would stop the build, or quietly put something broken on the site, ends
 * in a failed check that names the page and the field. GitHub tells the person
 * whose save started the run (see docs/cms.md).
 *
 * What it checks:
 *  1. Every content file reads the way the build reads it (src/lib/cms.ts). The
 *     build stops at the first file with a mistake; this lists them all.
 *  2. Every file under public/images is a picture the site can show. An iPhone
 *     photo (HEIC), an SVG, a PDF or a damaged file is named so it can be
 *     replaced or deleted. An SVG is worse than useless: opened at its own
 *     address, it can run code as if it were part of the site.
 *  3. Every book cover is there and can be shown. A missing one does not stop
 *     the build (the book gets a plain cover), so nothing else would say so.
 *  4. Every video can be played: a YouTube link the player can read, and the
 *     "Where it is" choice matching the link.
 *  5. Every link to a page on this site goes to a page that exists.
 *
 * None of this stops a deploy: Vercel builds whatever is pushed, and the build
 * has its own checks (1 and the pictures it uses). This makes sure somebody
 * hears about the rest the day it happens.
 */
import { existsSync } from "node:fs";
import { appendFile, readdir, readFile } from "node:fs/promises";
import { basename, dirname, extname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { createJiti } from "jiti";

import { writeImageSizes } from "./image-sizes.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = join(root, "src", "lib", "data");
const publicDir = join(root, "public");

/** Each problem: where it is (a file, or "Pictures"), and what is wrong, in plain words. */
const problems = [];
const add = (where, what) => {
  if (!problems.some((p) => p.where === where && p.what === what)) problems.push({ where, what });
};
const counts = { files: 0, pictures: 0, covers: 0, videos: 0, links: 0 };

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else yield path;
  }
}

/** Calls `visit(value, path)` for every value in a parsed JSON file. */
function visitAll(value, visit, path = []) {
  visit(value, path);
  if (Array.isArray(value)) value.forEach((item, i) => visitAll(item, visit, [...path, i]));
  else if (value && typeof value === "object")
    for (const [key, item] of Object.entries(value)) visitAll(item, visit, [...path, key]);
}

const at = (file, path) => [file, ...path.map(String)].join(" › ");

// --- The files the CMS saves ------------------------------------------------

const dataFiles = (await readdir(dataDir)).filter((f) => f.endsWith(".json") && f !== "image-sizes.json").sort();
const data = {};
for (const file of dataFiles) {
  try {
    data[file] = JSON.parse(await readFile(join(dataDir, file), "utf8"));
    counts.files++;
  } catch (error) {
    add(file, `is not valid JSON, so nothing in it can be read (${error.message}). Fix this first: the rest of the content is checked once it reads.`);
  }
}

// The same picture list the build makes, from the files as they are now.
const sizes = await writeImageSizes();

// 1. Every content module, each loaded on its own so one mistake doesn't hide
// the next. A module that reads a broken file fails with that file's message,
// and the same message from two modules is listed once.
if (problems.length === 0) {
  const modules = [];
  for (const dir of ["content", "data"]) {
    for (const name of (await readdir(join(root, "src", dir))).sort()) {
      if (!name.endsWith(".ts")) continue;
      const source = await readFile(join(root, "src", dir, name), "utf8");
      if (source.includes("readContent(")) modules.push(join(root, "src", dir, name));
    }
  }
  for (const path of modules) {
    const jiti = createJiti(import.meta.url, { alias: { "@": join(root, "src") }, moduleCache: false, fsCache: false });
    try {
      await jiti.import(path);
    } catch (error) {
      const [first, ...rest] = String(error?.message ?? error).split("\n");
      if (first.startsWith("The content has a mistake")) {
        for (const line of rest.filter(Boolean)) {
          const cut = line.indexOf(" › ");
          const colon = line.indexOf(": ");
          if (cut > 0) add([line.slice(0, cut), ...line.slice(cut + 3, colon).split(" › ")].join(" › "), line.slice(colon + 2));
          else add("Content", line);
        }
      } else {
        add(relative(root, path), `could not be read: ${first}`);
      }
    }
  }
}

// --- 2. The pictures folder -------------------------------------------------

const SHOWN = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"]);
function whyNot(ext) {
  if (ext === ".heic" || ext === ".heif")
    return "is an iPhone photo (HEIC), which the site can't show. Save it as a JPG, upload that, and delete this one.";
  if (ext === ".svg")
    return "is an SVG, which isn't allowed: opened at its own address it can run code as if it were part of the site. Delete it, and upload the picture as a PNG or JPG instead.";
  if (ext === ".pdf") return "is a PDF, not a picture, so the site can't show it. Delete it.";
  if (SHOWN.has(ext)) return "is damaged and can't be read. Upload the picture again, and delete this one.";
  return `is a ${ext || "file with no ending"}, which the site can't show. Use a JPG, PNG or WebP picture, and delete this one.`;
}
for await (const file of walk(join(publicDir, "images"))) {
  if (basename(file).startsWith(".")) continue; // .gitkeep, .DS_Store
  counts.pictures++;
  const key = "/" + relative(publicDir, file).split(sep).join("/");
  if (!sizes[key]) add("Pictures", `${key} ${whyNot(extname(file).toLowerCase())}`);
}

// --- 3. Book covers ---------------------------------------------------------

(data["books.json"]?.books ?? []).forEach((book, i) => {
  const cover = book?.coverImage;
  if (typeof cover !== "string" || !cover) return; // the build reports an empty one
  counts.covers++;
  const where = at("books.json", ["books", i, "coverImage"]);
  const name = book.titleEn || book.titleBn || `book ${i + 1}`;
  if (sizes[cover]) return;
  if (!cover.startsWith("/images/") || !existsSync(join(publicDir, cover)))
    add(where, `the cover of "${name}" (${cover}) isn't on the site, so the book shows a plain cover. Upload the picture again.`);
  else add(where, `the cover of "${name}" (${cover}) ${whyNot(extname(cover).toLowerCase())}`);
});

// --- 4. Videos --------------------------------------------------------------

const jiti = createJiti(import.meta.url, { alias: { "@": join(root, "src") } });
const { youtubeId, videoSource } = await jiti.import(join(root, "src", "lib", "video.ts"));

// A video is any entry in a "videos" list: the site picks its player from the link.
for (const [file, content] of Object.entries(data)) {
  visitAll(content, (value, path) => {
    if (!Array.isArray(value) || path[path.length - 1] !== "videos") return;
    value.forEach((video, i) => {
      if (!video || typeof video !== "object" || typeof video.href !== "string" || !video.href) return;
      counts.videos++;
      const where = at(file, [...path, i, "href"]);
      const title = video.title ? `"${video.title}"` : "This video";
      const source = videoSource(video.href);
      // A link to anywhere else is already reported by the Media page's schema.
      if (source === "youtube" && !youtubeId(video.href)) {
        add(
          where,
          `${title}: the site's player can't read this YouTube link. Open the video, press Share, then Copy link, and paste that (it looks like https://youtu.be/...).`,
        );
      }
    });
  });
}

// --- 5. Links to pages on this site -----------------------------------------

const routes = [];
for await (const file of walk(join(root, "src", "app"))) {
  if (basename(file) !== "page.tsx") continue;
  const segments = relative(join(root, "src", "app"), dirname(file))
    .split(sep)
    .filter((s) => s && s !== "." && !/^\(.*\)$/.test(s) && !s.startsWith("@"));
  routes.push(segments);
}
const bookSlugs = new Set((data["books.json"]?.books ?? []).map((b) => b?.slug));
function pageExists(href) {
  const path = href.split(/[?#]/)[0].replace(/\/+$/, "");
  const parts = path.split("/").filter(Boolean);
  if (routes.some((r) => r.length === parts.length && r.every((s, i) => s === parts[i]))) return true;
  // The one page made per entry: /books/<web address ending>.
  if (parts.length === 2 && parts[0] === "books") return bookSlugs.has(parts[1]);
  // A file put in /public on purpose, like a PDF to download.
  return path !== "" && existsSync(join(publicDir, ...parts)) && !path.startsWith("/images/");
}
for (const [file, content] of Object.entries(data)) {
  visitAll(content, (value, path) => {
    if (path.at(-1) !== "href" || typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) return;
    counts.links++;
    if (!pageExists(value)) add(at(file, path), `the link ${value} goes to a page that doesn't exist.`);
  });
}

// --- Report -----------------------------------------------------------------

/** "home.json" -> "Homepage › Words on the homepage", read from the CMS settings. */
async function cmsNames() {
  const names = {};
  const lines = (await readFile(join(publicDir, "admin", "config.yml"), "utf8")).split("\n");
  let collection = "";
  lines.forEach((line, i) => {
    if (/^ {2}- name:/.test(line)) collection = (lines[i + 1].match(/^ {4}label:\s*"?([^"]+)"?\s*$/) ?? [])[1] ?? "";
    const file = line.match(/^\s+file:\s*"?src\/lib\/data\/([\w-]+\.json)"?\s*$/)?.[1];
    const label = lines[i - 1]?.match(/^\s+label:\s*"?([^"]+)"?\s*$/)?.[1];
    if (file && label) names[file] = collection ? `${collection} › ${label}` : label;
  });
  return names;
}

const total = `${counts.files} content files, ${counts.pictures} pictures, ${counts.covers} book covers, ${counts.videos} videos and ${counts.links} links to pages`;
const summary = [];
if (problems.length === 0) {
  console.log(`Content check passed: ${total} checked.`);
  summary.push(`### Content check passed`, ``, `${total} checked. Nothing to fix.`);
} else {
  const names = await cmsNames().catch(() => ({}));
  const groups = new Map();
  for (const p of [...problems].sort((a, b) => (a.where === "Pictures") - (b.where === "Pictures"))) {
    const file = p.where.split(" › ")[0];
    if (!groups.has(file)) groups.set(file, []);
    groups.get(file).push(p);
  }
  const s = problems.length === 1 ? "" : "s";
  console.log(`Content check found ${problems.length} problem${s}:\n`);
  summary.push(`### Content check found ${problems.length} problem${s}`, ``);
  for (const [file, list] of groups) {
    const title = names[file] ? `${file} (in the CMS: ${names[file]})` : file;
    console.log(title);
    summary.push(`**${title}**`, ``);
    for (const p of list) {
      // Lists count from 1 here, as an editor would ("videos › #3" is the third).
      const field = p.where
        .split(" › ")
        .slice(1)
        .map((part) => (/^\d+$/.test(part) ? `#${Number(part) + 1}` : part))
        .join(" › ");
      console.log(`  - ${field ? `${field}: ` : ""}${p.what}`);
      summary.push(`- ${field ? `${field}: ` : ""}${p.what}`);
    }
    console.log("");
    summary.push(``);
  }
  console.log(`(${total} checked.)`);
  summary.push(`${total} checked. Fix the problems above in the CMS and save again; this check runs after every save.`);
}
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, summary.join("\n") + "\n");
process.exitCode = problems.length ? 1 : 0;
