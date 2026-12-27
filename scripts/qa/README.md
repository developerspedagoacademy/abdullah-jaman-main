# QA kit

Checks the built site in a real browser: errors, sideways scrolling, text
contrast, and picture-by-picture comparison with an earlier version. It changes
nothing in the repository and writes its results outside it.

## What you need

- A **production** build running: `npm run build && npm run start` (default
  `http://localhost:3000`). The checks must see what visitors get; `next dev`
  differs.
- Playwright, which is not a dependency of the site:

  ```bash
  npm i -D playwright && npx playwright install chromium
  ```

  (a global install also works)

## The one command

```bash
npm run qa -- --url http://localhost:3000 --label current --baseline baseline
```

Runs console, overflow, contrast and capture, then diffs against `baseline`.
Exit code 1 means a check failed. Results go to `<tmp>/abdullah-qa/<label>/`
(change with `--out`, which must be outside the repository).

## Taking a baseline

Build and start the version you want to compare against (normally `main`), then:

```bash
npm run qa -- --label baseline --record
```

`--record` saves the numbers and never fails, because a baseline is allowed to
contain today's known problems. Later runs only fail on **new** ones.

## The checks, one at a time

Each runs alone: `node scripts/qa/<name>.mjs --url … --label …`.

| Check | Looks for | Fails when |
| --- | --- | --- |
| `console` | console errors and warnings (hydration mismatches included), uncaught exceptions, this site's own files that fail to load. 8 pages × 390/1440 px × light/dark, each with motion reduced and with it on | anything is reported |
| `overflow` | a page wider than the window. 8 pages × 7 widths (320–2560) × light/dark | any page overflows (the widest element is named) |
| `contrast` | text colour against the **real pixels behind it**, photos and gradients included. 8 pages × 390/1440 px × light/dark | a line is below 4.5:1 (3:1 for large text), or, with `--baseline`, is a new failure |
| `capture` | photographs every page full length. 8 pages × 6 widths (390–2560) × light/dark, motion reduced | never; it makes the pictures |
| `cms` | saves every content file through the real content manager (Decap, on the local backend) and reads it back. See below | a file saves more than one changed value, is not valid JSON, or is laid out differently. A reshuffled key order is only noted |
| `diff` | `--a <label> --b <label>`: where two captures differ, as a percentage and as vertical ranges, with a red-on-grey map in `<label>/diff/` | only with `--expect none` |

## The content manager check

`cms` is separate from `run.mjs` because it needs a second program and briefly
edits the content files (it puts them back, and says so if it could not). Start
the local backend from the repository root, with the site served as above:

```bash
npx decap-server
```

```bash
npm run qa:cms -- --url http://localhost:3000
```

It opens each screen of `public/admin/config.yml` in the real Decap CMS, changes
one field (a word added to the first text field, or the first Shown / Hidden
button of the section order), publishes it, and checks the saved file against the
original: one value changed, same layout, still valid JSON. `--only a,b` limits it
to named entries (`home_text`, `books`, ...). Decap is loaded from the address in
`public/admin/index.html`, so it needs network access to that. It never talks to
GitHub: the GitHub login and the commit a real save makes can only be tried by
hand on the live site.

## Reading a result

- **`diff` ranges** are in page pixels from the top: `y: 0-540` is the header
  area. A page whose height changed is flagged; everything below the first
  difference then differs too, so read the first range.
- **Contrast** judges the worst 5% of the pixels in each line of text, so a
  photo that is dark on average but pale where a word lands is caught.
- **Two captures of the same build are identical.** Motion is reduced for every
  picture: no autoplay, no entrance animation, counters at their final value.
  Prove it with `node scripts/qa/diff.mjs --a one --b two --expect none`.

## Things that make a comparison untrustworthy, and what the kit does about them

- **Photographs that fade in when seen** can be missed by a fast scroll. Before
  every picture the kit scrolls the page, then goes back to any such photograph
  that is still hidden.
- **Lazy images** are forced to load, and the kit waits until each is decoded
  (5 s at most, so a broken one cannot hang the run).
- **Finished entrance animations** are left out of a full-page picture by
  Chromium unless animations are disabled for the shot, which the kit does.
- A page that will not settle within 60 s fails loudly instead of hanging.

## What it does not do

- Look at animation or motion (pictures are taken with motion reduced).
- Judge taste: a person looks at the pictures and the diff maps.
- Measure text that is itself an image or a gradient, or text inside a closed
  menu or an off-screen slide (skipped).
- Run on real devices, or save through the CMS to GitHub.

Edit `config.mjs` when a page or breakpoint is added.
