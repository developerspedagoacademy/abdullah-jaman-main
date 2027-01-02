# Content manager (Decap CMS)

Editors change the site's words, lists and photographs at `/admin`. Each save is
a commit to this repository's `main` branch, and the site redeploys from it.
There is no database and no extra service.

What it edits: the homepage (its order, words and banners),
every page's headings, section labels, lists and search-result text, the books,
and the site's photographs and their captions. Editors have a plain-English
guide at `/admin/help.html` (`public/admin/help.html`), linked from the editor
itself.

## How the editor itself is built

`public/admin/` holds the editor's own files, all plain (no build step):

- `index.html` loads Decap CMS (pinned at 3.19.0) and the two files below.
  Decap's code is served from this site, out of `decap/3.19.0/`, not from a
  public CDN: the editor's GitHub login sits in this site's browser storage, so
  only reviewed code should run beside it. Never edit those files by hand (see
  **Changing the CMS itself**).
- `cms.css` is an additive stylesheet: plainer field labels, readable hints,
  and a layout that fits a phone (stock Decap forces an 800px minimum). It
  matches the readable parts of Decap's generated class names, so keep Decap
  pinned; if a selector stops matching, that part just looks like stock Decap.
- `widgets.js` registers the **Order of the sections** control (`sectionorder`):
  plain names, up/down arrows and a Shown/Hidden button. It saves exactly the
  `[{ key, show }]` list the standard list control saved, so `homeSections.json`
  is unchanged. A section key it does not know shows under its raw key; add its
  plain name to `NAMES` in that file when a new homepage section is added.
- Every list names its Add button (`label_singular`), every image field hides
  the "paste a web address" option (`choose_url: false`; the site only accepts
  its own pictures), and every screen has a `preview_path` so **View Live**
  opens the page being edited.

The email address and social links live in `contactDetails.json`, not in
`site.ts`, because `site.ts` is imported by the header, which runs in the
browser, and reading JSON through zod there would put zod in the browser bundle.

## The Media page and the homepage

`media.json` is the one source for five groups, in this order on `/media`:
Past events, Promo Videos, Press and Media, Talkshow and Review. They are edited
only on the **Pages → Media** screen. The newspaper and magazine items that follow the
videos in Press and Media are not in this file: see "The Articles page" below.
The homepage's Past events and the three video sections show all of the same
data in sliders (so they keep working as items are added), each with a "View all"
button to `/media#media-past-events`, `#media-promo`, `#media-press` or
`#media-talkshow` (see `src/lib/media-groups.ts`).

**Review** is the exception on the homepage. It is not one of the three video
bands near the foot: it has its own entry (`review`, in `src/app/page.tsx`) and
takes the fourth place, on a navy band, where the Leadership section used to be
(that section is still in the list, switched off in `homeSections.json`, and
comes back from **Homepage → Order of the sections**). Its videos show two
across, in the Past events cards' style. While there is only one video, a quiet
"more reviews coming soon" tile (the `placeholder` text) holds the second place;
it goes away on its own with the second video, and clearing the text hides it.

## The Articles page

`articles.json` is the one source for the newspaper and magazine items, edited
on **Pages → Articles page**. They appear in three places, all read from that
list:

- the Articles page (`/articles`), the first one large and the rest in two columns;
- the homepage's Articles section (a slider whose "All articles" link goes to `/articles`; its
  key in `homeSections.json` is still `media`);
- the Press and Media group on `/media`, as cards after its videos, and in that
  group's homepage slider.

While the list is empty the Articles page shows its "coming soon" box and is kept
out of Google and the sitemap; both change on their own once an item is added.
`media.json` still has a separate "Articles and publications" list (his own
published writing); it is hidden while empty.

## Where each screen's content lives

| Editor screen | File in `src/lib/data` | Read by |
| --- | --- | --- |
| Homepage → Order of the sections | `homeSections.json` | `src/content/homeSections.ts`, `src/app/page.tsx` |
| Homepage → Words on the homepage | `home.json` | `src/content/home.ts` (re-exported from `profile.ts`, `leadership.ts`) |
| Homepage → Banners at the top | `banners.json` | `src/content/banners.ts` |
| Pages → About | `profile.json` | `src/content/profile.ts` |
| Pages → Leadership | `leadership.json` | `src/content/leadership.ts` |
| Pages → Achievements | `achievements.json` | `src/content/achievements.ts` |
| Pages → Books | `books.json` | `src/content/books.ts`, `src/data/books.ts` |
| Pages → Media | `media.json` | `src/content/media.ts` (the homepage's Past events and video sections read it through `pastEvents.ts` and `videoSections.ts`) |
| Pages → Articles | `articles.json` | `src/content/articles.ts` |
| Pages → Contact | `contact.json` | `src/content/contact.ts` |
| Pages → Contact details and social links | `contactDetails.json` | `src/content/contactDetails.ts` |
| Photos → Site photos | `photos.json` | `src/content/photos.ts` |

## Text inside pages and components

Every visible string that belongs to a page or a homepage section is in the JSON
file of that page, so a page's screen is the one place to change it. Each page
screen ends with two collapsed groups:

- **Section headings and labels** (`sections`): for each section, the small
  label beside its number (`marker`), its heading, and, where one is shown, the
  line under the heading (`intro`). Shape: `sectionText` in `src/lib/cms.ts`.
- **How this page appears on Google** (`seo`): the page's search title and
  description. Shape: `seoText`. Pages pass them to `pageMetadata`
  (`src/lib/seo.ts`), which adds " - Abdullah Jaman" to a title unless the page
  sets `absolute` (only About does), and trims a description to about 158
  characters. The hints in the config say so.

Other places the same idea appears:

| Where | Key | Holds |
| --- | --- | --- |
| `articles.json` | `comingSoon` | the badge, heading, message and two buttons of the placeholder box, shown only while there are no articles |
| `contact.json` | `sections` | the form's heading and line, the reasons heading, the "Elsewhere" heading |
| `contact.json` | `cta.buttonLabel` | the button of the slim invitation band at the end of the homepage |
| `home.json` | `hero.chips` | the four small cards round the hero photo (colours and places stay in `Hero.tsx`; the first card's number is the Years figure) |
| `home.json` | `sections` | marker, heading and link texts of the schools, awards, books and articles sections |
| `home.json` | `closingStatement.marker`, `leadershipTeaser.achievementsLinkLabel` | one label each |
| `home.json` | `sections.viewAllLabel` | the text of the "View all" buttons under the homepage's Past events and video sections |
| `photos.json` | `<slot>.caption` | the line under the About and Leadership photos, kept with the picture so a swap prompts a new caption |
| `books.json` | `sections.bookAbout`, `sections.bookPreview`, `sections.bookContents`, `sections.bookMore` | the four headings on every book's own page |

Several fields called "Small label" in the config (`eyebrow`) are the section
marker of a homepage or page section; they used to be saved but never shown.
They are now wired, with the same wording as before. `closingStatement.eyebrow`
is the closing section's heading for screen readers only.

The achievements `intro` is also used on the homepage (the figures strip), and
the config hint says so.

### Left in code on purpose

Navigation, the footer (including "All rights reserved"), social links and the
site name and settings (`src/content/site.ts`), the **homepage's own Google
title and description** (also `site.ts`), the 404 and status pages, screen-reader
and other accessibility labels, the contact form's field labels and messages,
the book facts' labels (Publisher, Subject, Pages…), the Location and Period
labels on cards, section numbers (01, 02…), and where each button or link goes.
A mistyped link or setting there can break every page, or nothing in the CMS
would warn about it.

### Moving another string into the CMS

1. Add the key to the page's JSON, with the current wording.
2. Add it to that file's schema in `src/content` and export it.
3. Read it in the page or component in place of the literal.
4. Add the field to `public/admin/config.yml` (reuse `*sectionFields`,
   `*sectionNoIntro`, `*markerField`, `*seoFields` where they fit). Put the
   `*word*` hint only on fields that reach `emphasise()` (section headings via
   `SectionHeading`, page titles via `PageHeader`); anywhere else the asterisks
   would show.
5. Keep a component that is a client component (`"use client"`) free of
   `src/content` imports other than `contactForm.ts`; pass strings in as props.

Do not add a field that nothing displays: an editor who changes it will see
nothing happen.

## How a bad edit is handled

Three layers, from the moment of typing to just after the save.

**1. The editor refuses it.** `config.yml` gives fields the same rules the
build enforces, so most mistakes never leave the browser. Every required text
field has `pattern: *notBlank`, because Decap's own `required` only refuses an
empty box and lets one full of spaces through. Pictures have `*pictureFile`
(JPG, PNG, WebP, AVIF or GIF). The email address, links (a page like `/books`,
or a full `https://` address with a dot in its host, never `//host`) and crop
positions (each from 0% to 100%) have their own patterns. Decap appends its own
full stop to a pattern's message, so the messages here end without one. Two
things about how Decap 3 applies these, both measured in the real editor:

- On an image field, the pattern is tested against the **file name** only
  (`speaking-mic.webp`), not the stored path. A picture pattern that starts
  with `^/images/` refuses every picture.
- A list's own `required` is not enforced: an editor can remove every item and
  save. That is one reason every list in the schemas may be empty.

A refused field inside a closed group outlines the group in red. The message
is under the field once the group is opened.

**2. The build refuses it.** Each file is read through a `zod` schema
(`src/lib/cms.ts` has the shared pieces). A mistake fails the build with the
file and field named, for example
`photos.json › aboutFeature: the picture … was not found`, so the live site
keeps its last good version. Rules the schemas follow, because of how Decap
behaves: a cleared optional field comes back as `""` or `null` and counts as
unset, and every list may be empty (an empty list hides its section).

**3. The content check reports it.** `npm run check:content`
(`scripts/check-content.mjs`) reads every file the way the build does, but
lists every mistake instead of stopping at the first. It also checks what the
build doesn't: files in `public/images` the site can't show (HEIC, SVG, PDF,
damaged files), book covers that are missing or can't be shown, YouTube links
the player can't read, and links to pages that don't exist. (A video's player,
YouTube or Facebook, comes from its link, see `videoSource` in
`src/lib/video.ts`; the CMS has no separate setting to disagree with it.) `.github/workflows/content-check.yml` runs it
on every push to `main` (each CMS save is one), on pull requests, and by hand
from the Actions tab. A failed run lists the problems in its summary, each with
its screen in the CMS. GitHub notifies whoever triggered the run, which for a
CMS save is the editor's GitHub account, if that account has notifications for
Actions turned on (GitHub → Settings → Notifications). The check never blocks a
deploy, and it only runs where the repository has GitHub Actions enabled.

`src/content/contactForm.ts` is deliberately separate from `contact.ts`: the
contact form is a client component, and this keeps `zod` out of the browser.

## Pictures

Editors never type a width or height. `scripts/image-sizes.mjs` measures every
picture under `public/images` and writes `src/lib/data/image-sizes.json`. It
runs whenever Next loads its config (`next.config.ts`), so `dev`, `build` and
Vercel all refresh it whatever the build command is. The file is committed too,
so type-checking works without running it. Only JPG, PNG, WebP, AVIF and GIF
are recorded. Decap's picture chooser lists only picture files, so an uploaded
iPhone HEIC never appears in it; an SVG, BMP or TIFF does appear, and the
picture pattern refuses it. A picture field pointing at a file that isn't
recorded fails the build with a message that says to re-upload it as JPG, PNG
or WebP.

Book covers are the exception. `coverImage` is plain text in the schema, and a
cover that isn't recorded (not uploaded yet, deleted, or a kind the site can't
show) falls back to a typographic plate in the same box
(`src/lib/book-cover.ts`). The content check names every such cover.

A book's sample pages (`preview`) are ordinary pictures, so they follow the
picture rules above: a page whose file isn't recorded fails the build with the
book and page named. They sit under `public/images/books/<book>/`.

New uploads go to `public/images`, beside the existing photos.

Every file under `/images` is served with a sandboxing security policy
(`next.config.ts`). A picture opened on its own is a page of this site, and an
SVG can carry a script; the sandbox stops any script in an uploaded file from
running, so it can't reach an editor's login.

## Changing the CMS itself

- Add or change a field in `public/admin/config.yml` **and** in the matching
  schema under `src/content`. A key that is in the JSON but not in the config is
  dropped the next time an editor saves that screen.
- Each JSON file belongs to exactly one Decap screen. Never point two screens at
  the same file.
- Keep keys in each JSON file in the order the config lists them. Decap writes
  them in that order, so the first save from the editor then makes no noise.
  (Some larger objects, such as a book entry or the homepage's founder message,
  are reordered by Decap whatever you do; that is harmless.)
- To change Decap's version, run `npm run vendor:decap -- 3.20.0` (the version
  you want). It downloads that release from npm, checks it against npm's
  published checksum, and replaces `public/admin/decap/` with a folder named
  after the version. Then change the version in the script address in
  `index.html`, check `cms.css` still matches, and run `npm run qa:cms`.
- `*name` and `&name` in `config.yml` are YAML anchors: a shared set of fields,
  defined at its first use.

## One-time setup

1. **Create a GitHub OAuth App** on the GitHub account that owns the live
   repository (Settings, Developer settings, OAuth Apps, New):
   - Homepage URL: `https://abdullahjaman.com`
   - Authorization callback URL: `https://abdullahjaman.com/api/decap/callback`
   - Use the same address, with or without `www`, that the live site is served from.
2. **Add two environment variables** in the host (Vercel, Project Settings,
   Environment Variables), then redeploy:
   - `DECAP_GITHUB_CLIENT_ID`
   - `DECAP_GITHUB_CLIENT_SECRET`
3. **Check `public/admin/config.yml`**: `backend.repo` must be the repository
   the host deploys from. It is currently
   `developerspedagoacademy/abdullah_jaman_frontend`.

Never commit the client secret.

## Who can edit

Anyone who signs in with a GitHub account that has **write access** to that
repository. The commit is authored by whoever signed in, so contributions are
credited to that account.

## Trying it on your own computer

```bash
npm run dev
npx decap-server
```

Open `http://localhost:3000/admin`. On localhost, with the proxy running, it
edits the files on disk and skips the GitHub login. Without the proxy it falls
back to the normal login.

To test every screen at once, `npm run qa:cms -- --url http://localhost:3000`
saves each content file through the real editor and checks that exactly one
value changed and the layout was kept (see `scripts/qa/README.md`). Run it after
touching `public/admin/config.yml` or a data file's shape. It cannot test the
GitHub login or the commit a real save makes; try one real save on the live site
after any change to the CMS.

## If an edit breaks the build

`src/content/media.ts` checks what the CMS saved on the Media page (its four
groups feed the homepage as well). A missing title, a bad platform or a missing image size fails the
build with the entry's position, so the live site keeps its last good version.
Fix the entry in the CMS and save again. `npm run check:content`, or the
failed Content check run on GitHub, lists every mistake at once, where the
build log shows only the first file's.

## Books

One entry in Pages → Books page → Books makes one book page, and the Books page
and the homepage slider (three covers across, two on a phone) are built from the
same list.

- **Required for every book:** web address ending, English title, publisher
  (English), subject (English), pages, edition, year, printed price, currency,
  cover and description. A fact that isn't known is left out rather than
  guessed, so the Bangla title, Bangla publisher and subject, the binding, the
  shop and the link to buy are all optional. An English-only book is set in
  English everywhere (`language: en`), including in search results.
- **Series:** books whose `series` is spelled exactly the same are shown
  together on the Books page, and each one's page gets a row to jump to the
  others. `volume` (for example "Grade 3") is the name shown on its card inside
  the series. The few words above a series come from "About each series", whose
  name has to match. A book with no series appears under "Other titles".
- **Sample pages (`preview`):** three or four pictures of pages, in reading
  order, each with a short description (used by screen readers; say the printed
  page number, for example "Grade 3, page 5: the manners of purification"). On
  the book's page they open like a printed book: the front cover on its own
  first, then two pages side by side, so **add them in pairs that face each
  other** (printed pages 4 and 5, then 6 and 7: an even page on the left, the
  next odd one on the right) and an even number of them. They are for looking
  inside, so never upload the whole book. A book with none has no "Look inside"
  button. Render a page from a PDF with
  `pdftoppm -r 130 -f 6 -l 6 -png -singlefile book.pdf page`, then save it as a
  WebP of about 1100 pixels wide (a page is ~100 KB).
- **Contents:** parts, each with its chapter titles, no page numbers. Leave it
  empty to hide the section.
- Where this is read: `src/data/books.ts` (the schema and the helpers
  `bookTitle`, `bookShelves`, `seriesOf`), `src/components/books/`.
