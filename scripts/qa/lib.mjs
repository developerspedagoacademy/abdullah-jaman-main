import { execSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const repoRoot = path.resolve(here, "..", "..");

/**
 * Playwright is a tool for the person running the checks, not a dependency of
 * the site, so it is not in package.json. `createRequire` (rather than
 * `import`) lets a globally installed copy be found as well as a local one.
 */
export function loadPlaywright() {
  const require = createRequire(import.meta.url);
  try {
    return require("playwright");
  } catch {
    console.error(
      "Playwright is not installed.\n  npm i -D playwright && npx playwright install chromium\n(or use a global install)",
    );
    process.exit(2);
  }
}

/** `--key value`, `--flag`, and comma lists are returned as given: callers split. */
export function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) {
      args._.push(a);
      continue;
    }
    const key = a.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith("--")) args[key] = true;
    else {
      args[key] = next;
      i++;
    }
  }
  return args;
}

export const list = (value, fallback) =>
  typeof value === "string" ? value.split(",").map((s) => s.trim()).filter(Boolean) : fallback;

export function isDirectRun(metaUrl) {
  return process.argv[1] && metaUrl === pathToFileURL(process.argv[1]).href;
}

/**
 * Pictures and reports go to a folder outside the repository. Screenshots are
 * large, change with every edit, and do not belong in version control, so a
 * folder inside the checkout is refused rather than trusted.
 */
export function resolveOut(args) {
  const out = path.resolve(args.out || path.join(os.tmpdir(), "abdullah-qa"));
  const rel = path.relative(repoRoot, out);
  if (!rel.startsWith("..") && !path.isAbsolute(rel)) {
    console.error(`--out must be outside the repository (got ${out}).`);
    process.exit(2);
  }
  fs.mkdirSync(out, { recursive: true });
  return out;
}

export function labelDir(out, label, ...sub) {
  const dir = path.join(out, label, ...sub);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export const slug = (page) => (page === "/" ? "home" : page.replace(/^\//, "").replace(/\//g, "-"));

export function siteUrl(args) {
  return (args.url || "http://localhost:3000").replace(/\/$/, "");
}

export function gitSha() {
  try {
    return execSync("git rev-parse --short HEAD", { cwd: repoRoot, stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return null;
  }
}

/** Runs `fn` over `items`, `n` at a time, keeping result order. */
export async function pool(items, n, fn) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        results[i] = await fn(items[i], i);
      }
    }),
  );
  return results;
}

/**
 * A context the way a reader with reduced motion sees the site: no autoplay,
 * no entrance animation, no counting numbers. That is what makes two captures
 * of the same build identical, and it is the only mode the pictures are
 * compared in.
 */
export function newContext(browser, { w, h, theme, motion = false }) {
  return browser.newContext({
    viewport: { width: w, height: h },
    colorScheme: theme,
    reducedMotion: motion ? "no-preference" : "reduce",
    deviceScaleFactor: 1,
  });
}

/** Loads a page and waits until it has stopped changing. */
export async function open(page, url) {
  const res = await page.goto(url, { waitUntil: "networkidle" });
  // page.evaluate has no timeout of its own: a stuck page must fail loudly, not hang the run.
  let timer;
  const watchdog = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`page did not settle within 60s: ${url}`)), 60_000);
  });
  try {
    await Promise.race([settle(page), watchdog]);
  } finally {
    clearTimeout(timer);
  }
  return res;
}

/**
 * Scrolls the whole page (so anything that loads or reveals on scroll does),
 * waits for fonts and images, and returns to the top.
 */
export async function settle(page) {
  await page.evaluate(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    // Lazy images are the main source of run-to-run noise (a frame that is still
    // empty when the picture is taken), so make them all load up front.
    for (const img of document.images) img.loading = "eager";
    const step = Math.max(300, Math.round(window.innerHeight * 0.6));
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await sleep(70);
    }
    await sleep(250);
    // A photograph that fades in when it is seen is only revealed if the browser
    // reported it on screen, and a fast scroll sometimes skips one. Visit any
    // that are still hidden, so the picture is never of an empty frame.
    for (let attempt = 0; attempt < 4; attempt++) {
      const hidden = [...document.querySelectorAll("[data-reveal]")].filter(
        (el) =>
          !el.hasAttribute("data-revealed") &&
          el.getClientRects().length > 0 &&
          Number(getComputedStyle(el).opacity) < 0.99,
      );
      if (!hidden.length) break;
      for (const el of hidden) {
        el.scrollIntoView({ block: "center" });
        await sleep(250);
      }
    }
    window.scrollTo(0, 0);
    await document.fonts.ready;
    // Loaded is not painted: wait until each image is decoded too. An image that
    // never loads (hidden at this width, or broken) must not hang the run, so
    // give up after 5s; a broken one is a console check's finding, not this one's.
    const decoded = [...document.images].map((img) => img.decode().catch(() => {}));
    await Promise.race([Promise.all(decoded), sleep(5000)]);
  });
  await page.waitForTimeout(600);
}

export function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

export function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}
