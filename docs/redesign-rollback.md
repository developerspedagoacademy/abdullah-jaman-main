# The 2026-12 redesign: what changed, and how to undo it

The look of the site was reworked in six pull requests, one per phase, each
checked with the QA kit (`scripts/qa/`) against the one before it. Content, CMS
fields, schemas and URLs did not change in any of them, so undoing a phase never
touches what the editors wrote.

| Phase | Pull request | Merge commit | What it did |
| --- | --- | --- | --- |
| 0 | #15 | `284c3fe` | The QA kit and its first baseline. No change to the site. |
| 1 | #16 | `5477177` | Accessibility: a React hydration error for readers who prefer reduced motion (a new `useReducedMotionSafe` hook), text contrast, form outlines at 3:1, a larger theme switcher. |
| 2 | #17 | `40e00f5` | Calmer surfaces: no pale washes, blobs or looping animation, hairline dividers between sections, deeper navy bands in dark mode. |
| 3 | #18 | `8adf48c` | Quieter type: the red italic word only in page titles, sans for small interface text, tighter labels. CMS hint text reworded. |
| 4 | #19 | `b31cdfb` | Homepage first screen: no photo ornaments, two badges, no section numbers on the homepage. |
| 5 | #20 | `9281175` | Leadership photo band below `lg`, shorter press tiles. |

The site before all of it is `d1f30e3`.

## Undoing a phase

Each merge commit has two parents; `-m 1` keeps the main line. Phases touch the
same files, so undo the **newest first**. Reverting an older phase on its own,
with a newer one still in, can conflict.

```bash
# Phase 5 only
git revert -m 1 9281175

# Phases 5 and 4
git revert -m 1 9281175 b31cdfb

# Everything visual (keeps the QA kit from phase 0)
git revert -m 1 9281175 b31cdfb 8adf48c 40e00f5 5477177
```

Push the result to `main` through a pull request, as any change. The CMS commits
to `main` too, so the revert merges cleanly with whatever the editors have saved
since: it only changes code and styles.

If the host keeps earlier deployments, promoting the one from before the first
merge is the quickest way back while the revert is reviewed.

## Think before undoing phase 1

It is the one phase that fixes a fault rather than a look: without it the
homepage throws a React hydration error (#418) for every reader whose system
asks for reduced motion, and 65 lines of small text fall below the 4.5:1
contrast line. If one of its visual changes is the problem, change that value
forward instead of reverting the phase.

## What is not covered by a revert

- **Phase 3 reworded CMS text** (`public/admin/config.yml`, `help.html`,
  `src/lib/cms.ts`). Reverting phase 3 restores the old wording, which says the
  asterisks make a word "coloured". It is only text; no field was added,
  removed or renamed in any phase.
- **Phase 0** added only files under `scripts/qa/` and a `qa` script in
  `package.json`. Nothing in the site reads them.

## A known quirk of the content manager (not caused by the redesign)

`node scripts/qa/cms.mjs` saves every content file through the real editor and
checks that exactly one value changed. It passes for all twelve. In two files,
`home.json` (`founderMessage`) and `books.json` (each book), the editor writes
the keys of an object in its own order the first time it saves, because Decap
keeps order only for objects of eight keys or fewer. Nothing is lost and the site
reads the file the same; the first commit after such a save simply shows some
lines of that object moved. It happens once per file.
