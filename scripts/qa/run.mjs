/**
 * The whole gate, in one command.
 *
 *   npm run qa -- --url http://localhost:3000 --label current --baseline baseline
 *
 * Runs: console errors, horizontal overflow, text contrast, then (unless
 * --only says otherwise) a capture of every page and a picture-by-picture diff
 * against the baseline. Exits 1 if any check fails. See scripts/qa/README.md.
 *
 *   --url       the running production build (default http://localhost:3000)
 *   --label     name for this run's results                    (default current)
 *   --baseline  label of an earlier run to compare with (contrast, diff)
 *   --record    take the numbers without failing (use it for the baseline)
 *   --only      comma list of: console,overflow,contrast,capture,diff
 *   --out       results folder, outside the repo   (default <tmp>/abdullah-qa)
 *   --pages / --widths / --themes   narrow the matrix, comma lists
 */
import { capture } from "./capture.mjs";
import { consoleCheck } from "./console.mjs";
import { contrast } from "./contrast.mjs";
import { diff } from "./diff.mjs";
import { overflow } from "./overflow.mjs";
import { PAGES, SIZES, THEMES } from "./config.mjs";
import { list, parseArgs, resolveOut, siteUrl } from "./lib.mjs";

const args = parseArgs(process.argv.slice(2));
const url = siteUrl(args);
const out = resolveOut(args);
const label = args.label || "current";
const baseline = typeof args.baseline === "string" ? args.baseline : undefined;
const record = Boolean(args.record);
const pages = list(args.pages, PAGES);
const themes = list(args.themes, THEMES);
const widths = list(args.widths, null)?.map(Number);
const only = list(args.only, ["console", "overflow", "contrast", "capture", ...(baseline ? ["diff"] : [])]);

const common = { url, out, label, pages, themes };
const withWidths = widths ? { widths } : {};
const steps = {
  console: () => consoleCheck({ ...common, ...withWidths }),
  overflow: () => overflow({ ...common, ...withWidths }),
  contrast: () => contrast({ ...common, ...withWidths, baseline, record }),
  capture: () => capture({ ...common, sizes: widths ? SIZES.filter((s) => widths.includes(s.w)) : SIZES }),
  diff: () => diff({ out, a: baseline, b: label, expectNone: false }),
};

const summary = [];
for (const name of only) {
  if (!steps[name]) {
    console.error(`unknown step '${name}'`);
    process.exit(2);
  }
  if (name === "diff" && !baseline) {
    console.error("diff needs --baseline <label>");
    process.exit(2);
  }
  console.log(`\n== ${name} ==`);
  const result = await steps[name]();
  // A baseline run records numbers; a diff is for a person to read, not a pass/fail.
  summary.push([name, name === "diff" ? "see above" : result.ok ? "ok" : record ? "recorded (has findings)" : "FAIL"]);
}

console.log("\n== summary ==");
for (const [name, status] of summary) console.log(`  ${name.padEnd(9)} ${status}`);
console.log(`  results in ${out}/${label}`);
process.exit(summary.some(([, s]) => s === "FAIL") ? 1 : 0);
