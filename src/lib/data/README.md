# Site data

Every list and block of words on the site is read from the JSON files in this
folder. Add, remove or reorder entries here and every page that shows them
updates on the next build. No component needs to change. The CMS at `/admin`
edits these same files; see `docs/cms.md` for which screen edits which file.

| File | What it holds | Where it shows |
| --- | --- | --- |
| `books.json` | `intro`, `authorNote`, `books`, `sections`, `seo` | Books page, homepage Books, `/books/[slug]` pages, sitemap |
| `media.json` | `intro`, `pastEvents`, `promo`, `press`, `talkshow`, `review`, `publications`, `sections`, `seo` | Media page (five groups); homepage Past Events, Promo / Press / Talkshow and Review previews |
| `achievements.json` | `intro`, `statistics`, `awards`, `milestones`, `sections`, `seo` | Homepage stats strip, Achievements page |
| `profile.json` | `aboutPage`, `organizations`, `education`, `professionalDevelopment`, `roleLine`, `expertise`, `biography`, `sections`, `seo` | About page, homepage Institutions, footer and contact links |
| `leadership.json` | `intro`, `philosophy`, `roles`, `initiatives`, `sections`, `seo` | Leadership page |
| `contact.json` | `intro`, `cta`, `channels`, `sections`, `seo` | Contact page |
| `contactDetails.json` | `email`, `socialLinks` | Footer, Contact page, invitation band, structured data |
| `home.json` | `hero`, `founderMessage`, `verse`, `aboutTeaser`, `leadershipTeaser`, `closingStatement`, `sections` | Homepage wording |
| `homeSections.json` | `sections` | Order and on/off switches for the homepage sections |
| `banners.json` | `banners` | Slider at the top of the homepage |
| `photos.json` | one entry per photo slot (three also have a `caption`) | Photographs across the site |
| `articles.json` | `intro`, `items`, `comingSoon`, `seo` | Articles page, homepage Articles slider, Press and Media on the Media page |
| `image-sizes.json` | generated | Picture sizes; do not edit by hand |

## Books

- **Add a title:** append an object to `books` with a unique `slug`. The slug
  becomes the page's URL: `/books/<slug>`. There are no series: every title,
  a boxed set included, is one flat record with the same fields.
- **Fields:** `titleBn`, `titleEn`, `publisherBn`/`En`, `subjectBn`/`En`,
  `pages`, `format`, `edition`, `year`, `listPrice`, `currency`,
  `coverImage` and `description` on every title. `retailer` and
  `purchaseUrl` are optional; without them the page shows no "Available at"
  button.
- **Cover image:** `coverImage` is a path under `/public`, cropped or padded
  to 3:4 (870×1160). Until that file exists, the site draws a cover from the
  title instead.

`seo` and `sections` on a page file hold that page's search-result title and
description and the label and heading of each of its sections. See
`docs/cms.md` for what each key controls and what stays in code.

Sections whose list is empty hide themselves. Leave an array as `[]` rather
than adding placeholder entries.
