/**
 * Horizontal overflow: the page must never be wider than the window. On a phone
 * that is a sideways scroll bar, and it is the commonest thing a new element
 * breaks. When a page does overflow, the widest culprit is named.
 */
import path from "node:path";

import { OVERFLOW_WIDTHS, PAGES, THEMES } from "./config.mjs";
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

export async function overflow({ url, out, label, pages = PAGES, widths = OVERFLOW_WIDTHS, themes = THEMES }) {
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const failures = [];
  let checked = 0;

  for (const theme of themes) {
    for (const w of widths) {
      const ctx = await newContext(browser, { w, h: 900, theme });
      const p = await ctx.newPage();
      for (const page of pages) {
        await open(p, url + page);
        const result = await p.evaluate(() => {
          const root = document.documentElement;
          const over = Math.max(root.scrollWidth - root.clientWidth, document.body.scrollWidth - root.clientWidth);
          if (over <= 0) return { over: 0 };
          let culprit = null;
          for (const el of document.querySelectorAll("body *")) {
            const r = el.getBoundingClientRect();
            if (r.right > root.clientWidth + 1 && r.width > 0 && (!culprit || r.right > culprit.right)) {
              culprit = { right: Math.round(r.right), tag: el.tagName.toLowerCase(), cls: String(el.className).slice(0, 80) };
            }
          }
          return { over, culprit };
        });
        checked++;
        if (result.over > 0) failures.push({ page, theme, width: w, ...result });
      }
      await ctx.close();
    }
  }

  await browser.close();
  writeJson(path.join(out, label, "overflow.json"), { checked, failures });
  console.log(
    failures.length
      ? `overflow: ${failures.length} of ${checked} FAIL\n` +
          failures.map((f) => `  ${f.theme} ${f.page} @${f.width}: +${f.over}px (${f.culprit?.tag} ${f.culprit?.cls})`).join("\n")
      : `overflow: ${checked} checks, none wider than the window`,
  );
  return { ok: failures.length === 0 };
}

if (isDirectRun(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const widths = list(args.widths, null)?.map(Number);
  const result = await overflow({
    url: siteUrl(args),
    out: resolveOut(args),
    label: args.label || "current",
    pages: list(args.pages, PAGES),
    themes: list(args.themes, THEMES),
    ...(widths ? { widths } : {}),
  });
  process.exit(result.ok ? 0 : 1);
}
