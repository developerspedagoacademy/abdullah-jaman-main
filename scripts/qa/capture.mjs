/**
 * Photographs every page, in both themes, at every width in SIZES, full length,
 * with motion reduced so that two captures of one build are identical.
 *
 *   node scripts/qa/capture.mjs --url http://localhost:3000 --label baseline
 */
import path from "node:path";

import { PAGES, SIZES, THEMES } from "./config.mjs";
import {
  gitSha,
  isDirectRun,
  labelDir,
  list,
  loadPlaywright,
  newContext,
  open,
  parseArgs,
  pool,
  resolveOut,
  siteUrl,
  slug,
  writeJson,
} from "./lib.mjs";

export async function capture({ url, out, label, pages = PAGES, sizes = SIZES, themes = THEMES, concurrency = 4 }) {
  const { chromium } = loadPlaywright();
  const dir = labelDir(out, label, "shots");
  const browser = await chromium.launch();

  const jobs = [];
  for (const theme of themes) for (const size of sizes) for (const page of pages) jobs.push({ theme, size, page });

  const files = await pool(jobs, concurrency, async ({ theme, size, page }) => {
    const ctx = await newContext(browser, { ...size, theme });
    const p = await ctx.newPage();
    await open(p, url + page);
    const file = `${theme}-${slug(page)}-${size.w}.png`;
    // "disabled" matters: without it Chromium leaves out elements whose entrance
    // animation has already finished (the hero's side badges) when it paints
    // beyond the window, so the picture would be of a page that is not there.
    await p.screenshot({ path: path.join(dir, file), fullPage: true, animations: "disabled" });
    const height = await p.evaluate(() => document.documentElement.scrollHeight);
    await ctx.close();
    return { file, page, theme, width: size.w, height };
  });

  await browser.close();
  writeJson(path.join(out, label, "capture.json"), {
    url,
    label,
    commit: gitSha(),
    date: new Date().toISOString(),
    motion: "reduced",
    files,
  });
  console.log(`capture: ${files.length} pictures -> ${dir}`);
  return { ok: true, count: files.length };
}

if (isDirectRun(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const widths = list(args.widths, null)?.map(Number);
  const result = await capture({
    url: siteUrl(args),
    out: resolveOut(args),
    label: args.label || "current",
    pages: list(args.pages, PAGES),
    themes: list(args.themes, THEMES),
    sizes: widths ? SIZES.filter((s) => widths.includes(s.w)) : SIZES,
  });
  process.exit(result.ok ? 0 : 1);
}
