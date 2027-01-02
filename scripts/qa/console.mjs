/**
 * Anything the browser complains about while a page loads and is scrolled:
 * console errors and warnings (React's hydration mismatch is one), uncaught
 * exceptions, and this site's own files that fail to load.
 *
 * Every page is loaded twice, once as a reader who prefers reduced motion and
 * once as one who does not, because the two render different things (the
 * hydration mismatch this kit first found only happened to the first).
 *
 * Other sites' files (video thumbnails, say) can fail in a restricted network
 * without being a fault of this site, so they are counted but not failed on.
 */
import path from "node:path";

import { CHECK_WIDTHS, PAGES, THEMES } from "./config.mjs";
import {
  isDirectRun,
  list,
  loadPlaywright,
  newContext,
  open,
  parseArgs,
  resolveOut,
  siteUrl,
  writeJson,
} from "./lib.mjs";

export async function consoleCheck({ url, out, label, pages = PAGES, widths = CHECK_WIDTHS, themes = THEMES }) {
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const origin = new URL(url).origin;
  const problems = [];
  let checked = 0;
  let external = 0;

  for (const motion of [false, true]) {
    for (const theme of themes) {
      for (const w of widths) {
        const ctx = await newContext(browser, { w, h: 900, theme, motion });
        const mode = motion ? "motion" : "reduced";
        for (const page of pages) {
          const p = await ctx.newPage();
          const here = (kind, text) => problems.push({ page, theme, mode, width: w, kind, text: text.slice(0, 220) });
          p.on("console", (m) => {
            if (m.type() !== "error" && m.type() !== "warning") return;
            const where = m.location().url || "";
            if (where && !where.startsWith(origin) && /failed to load resource/i.test(m.text())) {
              external++;
              return;
            }
            here(`console.${m.type()}`, m.text());
          });
          p.on("pageerror", (e) => here("pageerror", String(e)));
          p.on("response", (r) => {
            if (r.status() >= 400 && r.url().startsWith(origin)) here(`http ${r.status()}`, r.url());
          });
          await open(p, url + page);
          checked++;
          await p.close();
        }
        await ctx.close();
      }
    }
  }

  await browser.close();
  writeJson(path.join(out, label, "console.json"), { checked, external, problems });
  console.log(
    problems.length
      ? `console: ${problems.length} problem(s) in ${checked} loads\n` +
          problems.map((x) => `  ${x.theme} ${x.mode} ${x.page} @${x.width} ${x.kind}: ${x.text}`).join("\n")
      : `console: ${checked} loads, no errors, warnings or failed files${external ? ` (${external} other-site files not counted)` : ""}`,
  );
  return { ok: problems.length === 0 };
}

if (isDirectRun(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const widths = list(args.widths, null)?.map(Number);
  const result = await consoleCheck({
    url: siteUrl(args),
    out: resolveOut(args),
    label: args.label || "current",
    pages: list(args.pages, PAGES),
    themes: list(args.themes, THEMES),
    ...(widths ? { widths } : {}),
  });
  process.exit(result.ok ? 0 : 1);
}
