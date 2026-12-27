/**
 * Puts the CMS's own code (Decap CMS) into public/admin/decap/<version>/, so /admin
 * loads it from this site instead of from unpkg.com:
 *
 *   node scripts/vendor-decap.mjs 3.19.0
 *
 * Why: the CMS runs with the editor's GitHub login in the same browser
 * storage, so whatever serves its code can act as the editor. Served from
 * here, it is exactly the reviewed files in this repository, and /admin no
 * longer depends on a third-party host being up.
 *
 * Run it only to change the CMS version, never during a build (a build that
 * needs the network can break for reasons outside the site). It downloads the
 * package from the npm registry, checks it against the registry's published
 * SHA-512, and copies only the files /admin uses (about 6 MB): the main
 * decap-cms.js, the ~95 chunk files it loads from the same folder on demand,
 * and two .wasm files. Source maps (55 MB) and the separate cms.js build stay out.
 *
 * The folder is named after the version because its chunk files are not:
 * browsers may keep them for a year, so a new version needs a new address.
 * Any other version's folder is removed. Then change the version in the
 * script address in public/admin/index.html, commit, and run `npm run qa:cms`.
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtemp, readdir, rm, writeFile, cp, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const version = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(version ?? "")) {
  console.error("Usage: node scripts/vendor-decap.mjs <version>, e.g. 3.19.0");
  process.exit(1);
}

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const parent = join(root, "public", "admin", "decap");
const target = join(parent, version);

const meta = await (await fetch(`https://registry.npmjs.org/decap-cms/${version}`)).json();
const { tarball, integrity } = meta.dist ?? {};
if (!tarball || !integrity?.startsWith("sha512-")) throw new Error(`No sha512 integrity for decap-cms@${version}`);

const bytes = Buffer.from(await (await fetch(tarball)).arrayBuffer());
const actual = "sha512-" + createHash("sha512").update(bytes).digest("base64");
if (actual !== integrity) throw new Error(`decap-cms@${version}: checksum mismatch (${actual} != ${integrity})`);

const work = await mkdtemp(join(tmpdir(), "decap-"));
try {
  await writeFile(join(work, "package.tgz"), bytes);
  execFileSync("tar", ["-xzf", "package.tgz", "package/dist"], { cwd: work });
  await rm(parent, { recursive: true, force: true });
  await mkdir(target, { recursive: true });
  const dist = join(work, "package", "dist");
  let count = 0;
  for (const name of await readdir(dist)) {
    // decap-cms.js is the full build /admin loads; it pulls in its numbered
    // chunks and the .wasm files. Leave out the source maps and the separate
    // cms.js build (and its cms.css), which nothing here loads.
    if (!/^(\d+\.)?decap-cms\.js$|^decap-cms\.js\.LICENSE\.txt$|\.wasm$/.test(name)) continue;
    await cp(join(dist, name), join(target, name), { recursive: true });
    count++;
  }
  console.log(`decap-cms@${version}: checksum ok, ${count} files in public/admin/decap/${version}/`);
} finally {
  await rm(work, { recursive: true, force: true });
}
