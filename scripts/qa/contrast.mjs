/**
 * Text contrast, measured on the real pixels behind each piece of text.
 *
 * How: the page is read once for every line of visible text (its position, its
 * colour and size), then photographed again with all text made transparent.
 * The pixels inside each line's box in that second picture are what the text
 * sits on: a flat colour, a gradient, or a photograph with its dark wash. The
 * text colour is laid over those pixels and the contrast measured. Because it
 * reads pixels rather than CSS, text over photos and gradients is covered, which
 * a CSS-only check cannot do.
 *
 * What it judges is the worst WORST_PERCENTILE of the pixels in each line's box,
 * not the average, so a photograph that is dark on average but pale where a word
 * lands is caught.
 *
 * What it does not do: text that is itself a gradient or image, and text inside
 * a closed menu or an off-screen slide (those are skipped, not failed).
 *
 * With --baseline <label> only NEW failures (against that earlier run) fail the
 * check, and fixed ones are listed. Without it, any failure fails. --record
 * saves the numbers and never fails (use it to take the baseline).
 */
import path from "node:path";

import { CHECK_WIDTHS, CONTRAST, PAGES, THEMES, WORST_PERCENTILE } from "./config.mjs";
import {
  isDirectRun,
  list,
  loadPlaywright,
  newContext,
  open,
  parseArgs,
  readJson,
  resolveOut,
  siteUrl,
  writeJson,
} from "./lib.mjs";

/** Runs in the page: every visible line of text, with its box in page coordinates. */
function collectText() {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 1;
  const cx = cv.getContext("2d", { willReadFrequently: true });
  const parse = (s) => {
    cx.clearRect(0, 0, 1, 1);
    cx.fillStyle = "#000";
    cx.fillStyle = s;
    cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  };

  const items = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const text = node.textContent.trim();
    if (text.length < 2) continue;
    const el = node.parentElement;
    if (!el || el.closest(".sr-only,[aria-hidden='true'],script,style,noscript,[hidden]")) continue;
    // Text folded away inside a closed <details> is not painted, so there is
    // nothing on screen to measure there. Only its <summary> is.
    const folded = el.closest("details:not([open])");
    if (folded && !folded.querySelector(":scope > summary")?.contains(el)) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none") continue;

    let opacity = 1;
    for (let n = el; n; n = n.parentElement) opacity *= parseFloat(getComputedStyle(n).opacity);
    if (opacity < 0.05) continue;

    const range = document.createRange();
    range.selectNodeContents(node);
    const clips = [];
    for (let n = el.parentElement; n && n !== document.documentElement; n = n.parentElement) {
      const c = getComputedStyle(n);
      if (c.overflowX !== "visible" || c.overflowY !== "visible") clips.push(n.getBoundingClientRect());
    }
    const rects = [...range.getClientRects()]
      .filter((r) => r.width >= 2 && r.height >= 2)
      .map((r) => {
        let L = r.left, T = r.top, R = r.right, B = r.bottom;
        for (const c of clips) {
          L = Math.max(L, c.left); T = Math.max(T, c.top);
          R = Math.min(R, c.right); B = Math.min(B, c.bottom);
        }
        return { L, T, R, B, full: r.width * r.height };
      })
      // A line that is mostly cut off by a carousel or a scroll box is not on screen.
      .filter((r) => r.R - r.L >= 2 && r.B - r.T >= 2 && (r.R - r.L) * (r.B - r.T) >= 0.5 * r.full);
    if (!rects.length) continue;

    const fg = parse(cs.color);
    fg[3] *= opacity;
    const size = parseFloat(cs.fontSize);
    const bold = parseInt(cs.fontWeight, 10) >= 700;
    items.push({
      text: text.slice(0, 48),
      tag: el.tagName.toLowerCase(),
      size,
      large: size >= 24 || (size >= 18.66 && bold),
      fg,
      rects: rects.map((r) => [
        Math.max(0, Math.round(r.L + window.scrollX)),
        Math.max(0, Math.round(r.T + window.scrollY)),
        Math.round(r.R - r.L),
        Math.round(r.B - r.T),
      ]),
    });
  }
  return items;
}

/** Runs in a blank page: decodes the picture and measures each line's worst pixels. */
async function measure({ b64, items, percentile }) {
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const full = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
  const lum = (r, g, b) => {
    const f = (c) => {
      c /= 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };

  const out = [];
  for (const it of items) {
    const [fr, fgc, fb, fa] = it.fg;
    const ratios = [];
    for (const [x, y, w0, h0] of it.rects) {
      const w = Math.min(w0, full.width - x);
      const h = Math.min(h0, full.height - y);
      if (w < 1 || h < 1) continue;
      const bmp = await createImageBitmap(full, x, y, w, h);
      const canvas = new OffscreenCanvas(w, h);
      const cx = canvas.getContext("2d", { willReadFrequently: true });
      cx.drawImage(bmp, 0, 0);
      const data = cx.getImageData(0, 0, w, h).data;
      const step = Math.max(1, Math.floor(Math.sqrt((w * h) / 1500)));
      for (let yy = 0; yy < h; yy += step) {
        for (let xx = 0; xx < w; xx += step) {
          const i = (yy * w + xx) * 4;
          const br = data[i], bg = data[i + 1], bb = data[i + 2];
          const l1 = lum(fr * fa + br * (1 - fa), fgc * fa + bg * (1 - fa), fb * fa + bb * (1 - fa));
          const l2 = lum(br, bg, bb);
          ratios.push((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05));
        }
      }
      bmp.close();
    }
    if (!ratios.length) {
      out.push(null);
      continue;
    }
    ratios.sort((a, b) => a - b);
    out.push(+ratios[Math.floor(percentile * (ratios.length - 1))].toFixed(2));
  }
  return out;
}

const keyOf = (r) => `${r.theme}|${r.width}|${r.page}|${r.text}|${r.size}`;

export async function contrast({
  url,
  out,
  label,
  baseline,
  record = false,
  pages = PAGES,
  widths = CHECK_WIDTHS,
  themes = THEMES,
}) {
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const helperCtx = await browser.newContext();
  const helper = await helperCtx.newPage();
  const measured = [];

  for (const theme of themes) {
    for (const w of widths) {
      const ctx = await newContext(browser, { w, h: 900, theme });
      for (const page of pages) {
        const p = await ctx.newPage();
        await open(p, url + page);
        const items = await p.evaluate(collectText);
        const style = await p.addStyleTag({
          content:
            "*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;" +
            "text-shadow:none!important;text-decoration-color:transparent!important;caret-color:transparent!important}",
        });
        // "disabled" as in capture.mjs: otherwise finished entrance animations go unpainted.
        const png = await p.screenshot({ fullPage: true, animations: "disabled" });
        await style.evaluate((n) => n.remove());
        await p.close();

        const ratios = await helper.evaluate(measure, { b64: png.toString("base64"), items, percentile: WORST_PERCENTILE });
        items.forEach((it, i) => {
          if (ratios[i] !== null) {
            measured.push({ page, theme, width: w, text: it.text, tag: it.tag, size: it.size, large: it.large, ratio: ratios[i] });
          }
        });
      }
      await ctx.close();
    }
  }

  await helperCtx.close();
  await browser.close();

  const need = (r) => (r.large ? CONTRAST.large : CONTRAST.normal);
  const failing = new Map();
  for (const r of measured) {
    if (r.ratio < need(r)) {
      const k = keyOf(r);
      if (!failing.has(k) || failing.get(k).ratio > r.ratio) failing.set(k, { ...r, need: need(r), key: k });
    }
  }
  const failures = [...failing.values()].sort((a, b) => a.ratio - b.ratio);

  const before = baseline ? readJson(path.join(out, baseline, "contrast.json")) : null;
  const beforeKeys = new Set((before?.failures || []).map((f) => f.key));
  const nowKeys = new Set(failures.map((f) => f.key));
  const added = before ? failures.filter((f) => !beforeKeys.has(f.key)) : failures;
  const fixed = before ? before.failures.filter((f) => !nowKeys.has(f.key)) : [];

  writeJson(path.join(out, label, "contrast.json"), { checked: measured.length, failures });

  const show = (f) =>
    `  ${f.ratio.toFixed(2)} (needs ${f.need})  ${f.size}px  ${f.theme} ${f.page} @${f.width}  "${f.text}"`;
  console.log(`contrast: ${measured.length} lines of text measured, ${failures.length} below the line`);
  if (before) {
    console.log(`  against '${baseline}': ${added.length} new, ${fixed.length} fixed`);
    added.slice(0, 20).forEach((f) => console.log("  NEW" + show(f).slice(1)));
    fixed.slice(0, 20).forEach((f) => console.log("  FIXED" + show(f).slice(1)));
  } else {
    failures.slice(0, 25).forEach((f) => console.log(show(f)));
    if (failures.length > 25) console.log(`  ... and ${failures.length - 25} more (see contrast.json)`);
  }
  return { ok: record || added.length === 0 };
}

if (isDirectRun(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const widths = list(args.widths, null)?.map(Number);
  const result = await contrast({
    url: siteUrl(args),
    out: resolveOut(args),
    label: args.label || "current",
    baseline: typeof args.baseline === "string" ? args.baseline : undefined,
    record: Boolean(args.record),
    pages: list(args.pages, PAGES),
    themes: list(args.themes, THEMES),
    ...(widths ? { widths } : {}),
  });
  process.exit(result.ok ? 0 : 1);
}
