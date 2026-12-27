/**
 * Saves through the real content manager and checks that nothing else moved.
 *
 *   npx decap-server &                       (from the repository root)
 *   node scripts/qa/cms.mjs --url http://localhost:3000
 *
 * For every file the content manager edits (public/admin/config.yml), this opens
 * its screen in the real Decap CMS, changes one field the way a person would
 * (a word appended to the first text field, or the first Shown / Hidden button of
 * the section order), publishes it, and reads the file back. It passes when:
 *
 *   - exactly one value differs from the file as it was (nothing dropped, added,
 *     retyped or emptied by the editor's own serialising);
 *   - the file is laid out the same way (indentation, final newline), so a real
 *     edit makes a small diff in git;
 *   - the file is still valid JSON.
 *
 * A change in the order of an object's keys is reported but does not fail: it
 * loses nothing, and it is Decap's own doing (see the note where it is checked).
 *
 * Whatever happens, the original bytes are written back afterwards. It needs the
 * local backend that `local_backend: true` in config.yml asks for, which only
 * works on localhost, and it needs `decap-server` to have been started in this
 * repository: it writes the files on disk and nothing else (no commits, nothing
 * sent to GitHub). Decap itself is loaded from the address in admin/index.html.
 *
 * What it cannot test: the GitHub login and the commit a real save makes. That
 * one is done by hand, once, on the live site.
 */
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

import {
  isDirectRun,
  list,
  loadPlaywright,
  parseArgs,
  repoRoot,
  resolveOut,
  siteUrl,
  writeJson,
} from "./lib.mjs";

const MARK = " QA";

/** The files the content manager edits: { collection, name, file } from config.yml. */
function cmsFiles() {
  const require = createRequire(import.meta.url);
  let yaml;
  try {
    yaml = require("js-yaml");
  } catch {
    console.error("js-yaml is not installed. Run `npm install` first (it comes with eslint).");
    process.exit(2);
  }
  const config = yaml.load(fs.readFileSync(path.join(repoRoot, "public/admin/config.yml"), "utf8"));
  const out = [];
  for (const collection of config.collections ?? []) {
    for (const f of collection.files ?? []) out.push({ collection: collection.name, name: f.name, file: f.file });
  }
  return out;
}

/** Every leaf (and every length, key set) that differs: { path, before, after }[]. */
function differences(a, b, at = "") {
  if (Array.isArray(a) && Array.isArray(b)) {
    const found = a.length !== b.length ? [{ path: `${at}.length`, before: a.length, after: b.length }] : [];
    for (let i = 0; i < Math.min(a.length, b.length); i++) found.push(...differences(a[i], b[i], `${at}[${i}]`));
    return found;
  }
  if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a) && !Array.isArray(b)) {
    const found = [];
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const here = at ? `${at}.${key}` : key;
      if (!(key in b)) found.push({ path: here, before: "present", after: "dropped" });
      else if (!(key in a)) found.push({ path: here, before: "absent", after: "added" });
      else found.push(...differences(a[key], b[key], here));
    }
    return found;
  }
  return Object.is(a, b) ? [] : [{ path: at, before: a, after: b }];
}

/** Key order of every object, as one string per object path, so a reshuffle shows. */
function keyOrder(value, at = "", into = {}) {
  if (Array.isArray(value)) value.forEach((v, i) => keyOrder(v, `${at}[${i}]`, into));
  else if (value && typeof value === "object") {
    into[at || "."] = Object.keys(value).join("|");
    for (const [k, v] of Object.entries(value)) keyOrder(v, at ? `${at}.${k}` : k, into);
  }
  return into;
}

/** How a file is laid out, apart from what it says. */
function layout(raw) {
  const second = raw.split("\n")[1] ?? "";
  return {
    indent: (second.match(/^\s*/) ?? [""])[0].length,
    finalNewline: raw.endsWith("\n"),
    crlf: raw.includes("\r\n"),
    escapedUnicode: /\\u[0-9a-f]{4}/i.test(raw),
  };
}

async function proxyIsUp(proxy) {
  try {
    const res = await fetch(`${proxy}/api/v1`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "info", params: {} }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Waits until the file on disk is not `raw` any more (the save has landed), or gives up. */
async function waitForWrite(file, raw, ms = 20_000) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    if (fs.readFileSync(file, "utf8") !== raw) return true;
    await new Promise((r) => setTimeout(r, 250));
  }
  return false;
}

/**
 * The file's text once it has stopped changing. The proxy writes by emptying the
 * file and then filling it, so a read in between sees nothing, and a restore made
 * in between is overwritten by the write that was still on its way.
 */
async function settled(file) {
  let last = null;
  for (let i = 0; i < 40; i++) {
    const now = fs.readFileSync(file, "utf8");
    if (now.length > 0 && now === last) return now;
    last = now;
    await new Promise((r) => setTimeout(r, 300));
  }
  return last;
}

/** Puts the original bytes back and makes sure no late write undoes it. */
async function restore(file, original) {
  for (let i = 0; i < 5; i++) {
    fs.writeFileSync(file, original);
    await new Promise((r) => setTimeout(r, 700));
    if (fs.readFileSync(file, "utf8") === original) return true;
  }
  return false;
}

/** Changes one thing in the open editor, as a person would. */
function edit() {
  const prose = (i) => !/^(\/|#|https?:|mailto:|tel:)/.test(i.value) && !/href|url|link|slug|email|phone/i.test(i.id);
  const setters = {
    input: Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set,
    textarea: Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set,
  };
  // Controls inside a collapsed group are in the page but not on screen; setting
  // the value and firing `input` is what typing does to them, shown or not.
  const field =
    [...document.querySelectorAll("input[type=text]")].find((i) => i.value && prose(i)) ??
    [...document.querySelectorAll("textarea")].find((t) => t.value && prose(t));
  if (field) {
    const before = field.value;
    setters[field.tagName.toLowerCase()].call(field, before + " QA");
    field.dispatchEvent(new Event("input", { bubbles: true }));
    return { kind: "text", where: field.id, before };
  }
  const toggle = [...document.querySelectorAll("button")].find((b) => /^(Shown|Hidden)$/.test(b.textContent.trim()));
  if (toggle) {
    const label = toggle.getAttribute("aria-label") || toggle.textContent.trim();
    toggle.click();
    return { kind: "toggle", where: label, before: toggle.textContent.trim() };
  }
  return null;
}

export async function cmsCheck({ url, out, label, proxy = "http://localhost:8081", only }) {
  if (!(await proxyIsUp(proxy))) {
    console.error(`cms: nothing answers at ${proxy}. Start it from the repository root: npx decap-server`);
    return { ok: false };
  }
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const results = [];

  for (const entry of cmsFiles().filter((e) => !only || only.includes(e.name))) {
    const file = path.join(repoRoot, entry.file);
    const original = fs.readFileSync(file, "utf8");
    const result = { ...entry, ok: false, notes: [], warnings: [] };
    const ctx = await browser.newContext({ viewport: { width: 1400, height: 1000 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
    try {
      await page.goto(`${url}/admin/index.html#/collections/${entry.collection}/entries/${entry.name}`, {
        waitUntil: "load",
      });
      await page.getByRole("button", { name: "Login" }).click({ timeout: 20_000 }).catch(() => {});
      await page
        .waitForSelector("input[type=text], textarea, button:text-matches('^(Shown|Hidden)$')", {
          state: "attached",
          timeout: 30_000,
        })
        .catch(() => {});
      await page.waitForTimeout(1500);

      const changed = await page.evaluate(edit);
      if (!changed) {
        result.notes.push("no field to change was found on the screen");
        continue;
      }
      result.edit = changed;

      await page.getByRole("button", { name: /^Publish/ }).first().click({ timeout: 10_000 });
      await page.getByText("Publish now", { exact: true }).click({ timeout: 10_000 });
      const landed = await waitForWrite(file, original);
      if (!landed) {
        const shown = await page.locator("body").innerText();
        const complaint = /missed a required field|error|failed/i.exec(shown)?.[0];
        result.notes.push(
          complaint
            ? `the editor refused to save ("${complaint}")`
            : "nothing was written: is decap-server running from this repository's root?",
        );
        continue;
      }

      const saved = await settled(file);
      let before, after;
      try {
        before = JSON.parse(original);
        after = JSON.parse(saved);
      } catch (e) {
        result.notes.push(`the saved file is not valid JSON: ${e.message}`);
        continue;
      }

      const diffs = differences(before, after);
      result.diffs = diffs.slice(0, 8);
      if (diffs.length !== 1) result.notes.push(`${diffs.length} values differ, expected 1`);
      else if (changed.kind === "text" && diffs[0].after !== `${diffs[0].before}${MARK}`)
        result.notes.push(`the one change is not the edit (${JSON.stringify(diffs[0])})`);
      else if (changed.kind === "toggle" && typeof diffs[0].after !== "boolean")
        result.notes.push(`the one change is not a switch (${JSON.stringify(diffs[0])})`);

      const orderBefore = keyOrder(before);
      const orderAfter = keyOrder(after);
      const reordered = Object.keys(orderBefore).filter((k) => orderBefore[k] !== orderAfter[k]);
      // Not a loss of anything, so a warning: Decap keeps an object's keys in
      // order only up to eight of them, and writes the rest back in its own order.
      // It makes the first real save a noisier diff in git than the edit itself.
      for (const at of reordered.slice(0, 3)) {
        result.warnings.push(`key order changed in ${at}: ${orderBefore[at]}  ->  ${orderAfter[at]}`);
      }

      const was = layout(original);
      const now = layout(saved);
      for (const key of Object.keys(was)) {
        if (was[key] !== now[key]) result.notes.push(`layout: ${key} was ${was[key]}, now ${now[key]}`);
      }
      if (errors.length) result.notes.push(`page errors: ${errors.join("; ")}`);
      result.ok = result.notes.length === 0;
    } catch (e) {
      result.notes.push(`${e.name}: ${String(e.message).split("\n")[0].slice(0, 180)}`);
    } finally {
      await ctx.close();
      if (!(await restore(file, original))) {
        result.ok = false;
        result.notes.push(`the original could not be put back: run \`git checkout -- ${entry.file}\``);
      }
      results.push(result);
    }
  }

  await browser.close();
  writeJson(path.join(out, label, "cms.json"), { results });

  const failed = results.filter((r) => !r.ok);
  for (const r of results) {
    const what = r.edit ? `${r.edit.kind} ${r.edit.where}` : "";
    console.log(`  ${r.ok ? "ok  " : "FAIL"} ${r.name.padEnd(16)} ${r.file}${what ? `  (${what})` : ""}`);
    for (const n of r.notes) console.log(`         ${n}`);
    for (const w of r.warnings) console.log(`         note: ${w}`);
  }
  const reshuffled = results.filter((r) => r.warnings.length).length;
  console.log(
    failed.length
      ? `cms: ${failed.length} of ${results.length} files did not round-trip cleanly`
      : `cms: ${results.length} files each saved through the editor with exactly one value changed and the layout kept` +
          (reshuffled ? ` (key order differs in ${reshuffled}: see the notes)` : ""),
  );
  return { ok: failed.length === 0 };
}

if (isDirectRun(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const result = await cmsCheck({
    url: siteUrl(args),
    out: resolveOut(args),
    label: args.label || "current",
    proxy: typeof args.proxy === "string" ? args.proxy : undefined,
    only: list(args.only, null),
  });
  process.exit(result.ok ? 0 : 1);
}
