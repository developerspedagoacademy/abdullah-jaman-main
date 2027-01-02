/**
 * What the QA kit looks at. Edit here when a page or breakpoint is added.
 *
 * `PAGES` mirrors the primary navigation (src/content/site.ts) plus the
 * homepage. A book's own page and the 404 are not listed: they share every
 * component these pages use.
 */

export const PAGES = [
  "/",
  "/about",
  "/leadership",
  "/achievements",
  "/books",
  "/articles",
  "/media",
  "/contact",
];

/**
 * The matrix `capture` photographs. Heights only matter to `vh`-based layout
 * (the pages are captured full length), so they are typical device heights.
 */
export const SIZES = [
  { w: 390, h: 844 }, // phone
  { w: 768, h: 1024 }, // tablet, portrait
  { w: 1024, h: 768 }, // tablet, landscape / small laptop (first desktop layout)
  { w: 1440, h: 900 }, // laptop
  { w: 1920, h: 1080 }, // desktop
  { w: 2560, h: 1440 }, // large monitor
];

export const THEMES = ["light", "dark"];

/** `overflow` goes narrower and wider than `SIZES`: horizontal scroll hides there. */
export const OVERFLOW_WIDTHS = [320, 360, 390, 768, 1024, 1440, 2560];

/** `console` and `contrast` run at one phone and one laptop width. */
export const CHECK_WIDTHS = [390, 1440];

/**
 * WCAG 2.x contrast. "Large" text is 24px or more, or 18.66px or more in bold.
 * Form-field and other UI-component boundaries need 3:1 (1.4.11).
 */
export const CONTRAST = { normal: 4.5, large: 3 };

/**
 * `contrast` looks at the worst few percent of the pixels behind a piece of
 * text, not the average, because a photograph that is dark on average can
 * still be pale exactly where a word lands.
 */
export const WORST_PERCENTILE = 0.05;

/** `diff`: a pixel counts as changed when any colour channel moves by more than this. */
export const DIFF_TOLERANCE = 12;
