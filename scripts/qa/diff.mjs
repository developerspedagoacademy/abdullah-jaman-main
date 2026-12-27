/**
 * Compares two captures picture by picture and says where they differ.
 *
 *   node scripts/qa/diff.mjs --a baseline --b current [--expect none]
 *
 * For each picture: how much of it changed, and the vertical ranges the change
 * sits in (so "the hero moved" is distinguishable from "the footer moved").
 * Changed pictures also get a red-on-grey map in <out>/<b>/diff/. A page whose
 * height changed is reported as such: everything below the first difference
 * will then differ too, so read the first range.
 *
 * `--expect none` fails if anything differs: use it to prove two captures of
 * one build are identical, or that a phase changed nothing it should not.
 */
import fs from "node:fs";
import path from "node:path";

import { DIFF_TOLERANCE } from "./config.mjs";
import { isDirectRun, labelDir, loadPlaywright, parseArgs, resolveOut, writeJson } from "./lib.mjs";

/** Runs in a blank page. */
async function compare({ a64, b64, tolerance, wantMap }) {
  const decode = async (s) => {
    const bytes = Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
    const bmp = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
    const canvas = new OffscreenCanvas(bmp.width, bmp.height);
    const cx = canvas.getContext("2d", { willReadFrequently: true });
    cx.drawImage(bmp, 0, 0);
    return { w: bmp.width, h: bmp.height, cx, bmp };
  };
  const A = await decode(a64);
  const B = await decode(b64);
  const w = Math.min(A.w, B.w);
  const h = Math.min(A.h, B.h);
  const da = A.cx.getImageData(0, 0, w, h).data;
  const db = B.cx.getImageData(0, 0, w, h).data;

  let changed = 0, minX = w, minY = h, maxX = -1, maxY = -1;
  const rows = new Uint32Array(h);
  const map = wantMap ? new Uint8ClampedArray(w * h * 4) : null;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const d = Math.max(Math.abs(da[i] - db[i]), Math.abs(da[i + 1] - db[i + 1]), Math.abs(da[i + 2] - db[i + 2]));
      const hit = d > tolerance;
      if (hit) {
        changed++;
        rows[y]++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
      if (map) {
        const g = Math.round((db[i] + db[i + 1] + db[i + 2]) / 3 * 0.35 + 150);
        map[i] = hit ? 230 : g; map[i + 1] = hit ? 40 : g; map[i + 2] = hit ? 40 : g; map[i + 3] = 255;
      }
    }
  }

  // Merge changed rows into ranges, bridging gaps under 24px.
  const ranges = [];
  for (let y = 0; y < h; y++) {
    if (!rows[y]) continue;
    const last = ranges[ranges.length - 1];
    if (last && y - last[1] <= 24) last[1] = y;
    else ranges.push([y, y]);
  }

  let mapB64 = null;
  if (map && changed) {
    const scale = Math.min(1, 900 / w);
    const full = new OffscreenCanvas(w, h);
    full.getContext("2d").putImageData(new ImageData(map, w, h), 0, 0);
    const small = new OffscreenCanvas(Math.round(w * scale), Math.round(h * scale));
    small.getContext("2d").drawImage(full, 0, 0, small.width, small.height);
    const buf = new Uint8Array(await (await small.convertToBlob({ type: "image/png" })).arrayBuffer());
    let bin = "";
    for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    mapB64 = btoa(bin);
  }
  return {
    heightA: A.h, heightB: B.h, widthA: A.w, widthB: B.w,
    changed, pct: +((changed / (w * h)) * 100).toFixed(3),
    bbox: changed ? [minX, minY, maxX, maxY] : null,
    ranges: ranges.slice(0, 6),
    mapB64,
  };
}

export async function diff({ out, a, b, expectNone = false }) {
  const { chromium } = loadPlaywright();
  const dirA = path.join(out, a, "shots");
  const dirB = path.join(out, b, "shots");
  const mapDir = labelDir(out, b, "diff");
  const filesA = fs.readdirSync(dirA).filter((f) => f.endsWith(".png")).sort();
  const filesB = new Set(fs.readdirSync(dirB).filter((f) => f.endsWith(".png")));

  const browser = await chromium.launch();
  const page = await (await browser.newContext()).newPage();
  const rows = [];
  const missing = [];
  for (const file of filesA) {
    if (!filesB.has(file)) {
      missing.push(file);
      continue;
    }
    const r = await page.evaluate(compare, {
      a64: fs.readFileSync(path.join(dirA, file)).toString("base64"),
      b64: fs.readFileSync(path.join(dirB, file)).toString("base64"),
      tolerance: DIFF_TOLERANCE,
      wantMap: true,
    });
    if (r.mapB64) fs.writeFileSync(path.join(mapDir, file), Buffer.from(r.mapB64, "base64"));
    delete r.mapB64;
    rows.push({ file, ...r });
  }
  await browser.close();

  const differing = rows.filter((r) => r.changed > 0 || r.heightA !== r.heightB || r.widthA !== r.widthB);
  writeJson(path.join(out, b, "diff.json"), { a, b, compared: rows.length, missing, differing });

  console.log(`diff '${a}' -> '${b}': ${rows.length} pictures compared, ${differing.length} differ, ${missing.length} missing in '${b}'`);
  for (const r of differing) {
    const h = r.heightA !== r.heightB ? `  height ${r.heightA}->${r.heightB}` : "";
    const where = r.ranges.map(([s, e]) => `${s}-${e}`).join(", ");
    console.log(`  ${r.file}: ${r.pct}% (${r.changed}px)${h}  y: ${where}`);
  }
  missing.forEach((f) => console.log(`  MISSING ${f}`));
  return { ok: !expectNone || (differing.length === 0 && missing.length === 0) };
}

if (isDirectRun(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  if (!args.a || !args.b) {
    console.error("usage: node scripts/qa/diff.mjs --a <label> --b <label> [--expect none] [--out <dir>]");
    process.exit(2);
  }
  const result = await diff({ out: resolveOut(args), a: args.a, b: args.b, expectNone: args.expect === "none" });
  process.exit(result.ok ? 0 : 1);
}
