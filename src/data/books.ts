/**
 * The bibliography, loaded from src/lib/data/books.json.
 *
 * Every field here was supplied by the owner from the published editions and
 * the retailer's listing. Nothing is derived, rounded or inferred - if a field
 * is not below, it is not known, and the UI is built to render a book without
 * it rather than to fill the gap. The Bangla title, the Bangla publisher and
 * subject, the binding, the shop and the link to buy are all optional for that
 * reason.
 *
 * ON PRICE. `listPrice` is the printed list price and the only price this site
 * will ever show. The retailer discounts, and a discounted figure or a
 * percentage off is a number that is wrong within the month and visibly dates
 * the page. Show the list price, or show no price.
 *
 * ON COVERS. `coverImage` points at a file under /public/images/books/ — the
 * retailer's CDN is never hotlinked. The files currently expected there are
 * low-resolution and stand in for print-quality scans, so every component that
 * renders one fixes its own box and lets the picture sit inside it. A sharper
 * file dropped in at the same path changes nothing about the layout.
 */

import { z } from "zod";

import type { ImageAsset } from "@/content/types";
import { lines, optionalText, optionalUrl, picture, readContent, text } from "@/lib/cms";
import data from "@/lib/data/books.json";

/**
 * The raw shape in src/lib/data/books.json. Add a title by appending an object
 * to `books`. Everything on the site — the books page, the homepage section,
 * the detail pages, the sitemap — iterates over this list, so a new entry
 * appears everywhere with no code change.
 *
 * Every title, a boxed set included, is one flat record with the same fields.
 * `retailer` and `purchaseUrl` are optional: a title without them shows no
 * "Available at" button. Leave a field out rather than guess it.
 */
export type Book = {
  slug: string;
  titleEn: string;
  /** Left out for a book that has only an English title. */
  titleBn?: string;
  /** The language the book is written in. Decides the language of its title and its structured data. */
  language: "bn" | "en";
  publisherEn: string;
  publisherBn?: string;
  subjectEn: string;
  subjectBn?: string;
  pages: number;
  /** The binding, e.g. Hardcover. Left out when it isn't known. */
  format?: string;
  edition: string;
  year: number;
  listPrice: number;
  currency: string;
  /** Path under /public. Never a remote URL. */
  coverImage: string;
  retailer?: string;
  purchaseUrl?: string;
  description: string;
  /** The series it belongs to, e.g. "Islamic Studies Text Books". Books with the same name are shown together. */
  series?: string;
  /** Where it sits in that series, e.g. "Grade 3". */
  volume?: string;
  /** A few sample pages, in reading order. Never the whole book. */
  preview: ImageAsset[];
  /** What is inside: parts, each with its chapter titles. */
  contents: { title: string; chapters: string[] }[];
};

/** A few words about a series, shown above its books on the Books page. */
export type SeriesIntro = { name: string; text: string };

/**
 * What the CMS saves is checked here, so a mistake in a title fails the build
 * with the book and the field named. The address (`slug`) becomes the page's
 * URL, so it is lowercase words joined by hyphens and must be unique.
 */
const booksList = readContent(
  "books.json",
  z
    .object({
      books: z
        .array(
          z.object({
            slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "use lowercase letters, numbers and hyphens only, e.g. my-new-book"),
            titleEn: text,
            titleBn: optionalText,
            language: z.enum(["bn", "en"]).default("bn"),
            publisherEn: text,
            publisherBn: optionalText,
            subjectEn: text,
            subjectBn: optionalText,
            pages: z.coerce.number().int().positive(),
            format: optionalText,
            edition: text,
            year: z.coerce.number().int(),
            listPrice: z.coerce.number().nonnegative(),
            currency: text,
            coverImage: text,
            retailer: optionalText,
            purchaseUrl: optionalUrl,
            description: text,
            series: optionalText,
            volume: optionalText,
            // Each sample page is a picture the build can find, with a short
            // description for screen readers, e.g. "Page 6: contents".
            preview: z.array(picture).default([]),
            contents: z
              .array(z.object({ title: text, chapters: lines.transform((list) => list.map((c) => c.trim()).filter(Boolean)) }))
              .default([]),
          }),
        )
        .default([]),
      seriesIntros: z.array(z.object({ name: text, text })).default([]),
    })
    .superRefine((value, context) => {
      const seen = new Set<string>();
      value.books.forEach((book, index) => {
        if (seen.has(book.slug)) {
          context.addIssue({ code: "custom", path: ["books", index, "slug"], message: `"${book.slug}" is used by another book; each needs its own address` });
        }
        seen.add(book.slug);
      });
    }),
  data,
);

export const books: Book[] = booksList.books;

export const seriesIntros: SeriesIntro[] = booksList.seriesIntros;

export function getBook(slug: string) {
  return books.find((book) => book.slug === slug);
}

/**
 * The title as a reader should see it: the Bangla one when the book has it,
 * otherwise the English one. `lang` and `bangla` say which face and language
 * to set it in, so a screen reader pronounces it correctly and the type is
 * the right one. `subtitle` is the English title shown beside a Bangla one.
 */
export function bookTitle(book: Book) {
  return book.titleBn
    ? { text: book.titleBn, lang: "bn" as const, bangla: true, subtitle: book.titleEn }
    : { text: book.titleEn, lang: "en" as const, bangla: false, subtitle: undefined };
}

/** Every book in the same series, in list order, the book itself included. Empty for a book with no series. */
export function seriesOf(book: Book) {
  return book.series ? books.filter((entry) => entry.series === book.series) : [];
}

/** The text written about a series, if there is any. */
export function seriesIntro(name: string) {
  return seriesIntros.find((entry) => entry.name === name)?.text;
}

/**
 * The books grouped for the Books page: each series together, in the order its
 * first book appears, and the books with no series last, as "Other titles".
 */
export function bookShelves() {
  const shelves: { name?: string; books: Book[] }[] = [];
  for (const book of books) {
    if (!book.series) continue;
    const shelf = shelves.find((entry) => entry.name === book.series);
    if (shelf) shelf.books.push(book);
    else shelves.push({ name: book.series, books: [book] });
  }
  const loose = books.filter((book) => !book.series);
  if (loose.length > 0) shelves.push({ books: loose });
  return shelves;
}

/**
 * The titles to suggest at the foot of a detail page. The rest of the book's
 * series is shown on its own page, so these are the others, in list order.
 * Capped so a long bibliography does not turn the foot of every page into a
 * second index.
 */
export function relatedBooks(book: Book, limit = 3) {
  return books.filter((entry) => entry.slug !== book.slug && (!book.series || entry.series !== book.series)).slice(0, limit);
}

/**
 * Prices are printed as "৳1,200" — the currency is BDT throughout and the
 * symbol is the one a Bangladeshi reader expects. The grouping is explicit
 * rather than locale-derived so a build machine's locale cannot change it.
 *
 * Split into symbol and amount, and that is not fussiness. U+09F3 TAKA SIGN
 * lives in the Bengali block, and neither Inter nor Fraunces carries it: set
 * in either, the browser quietly substitutes some system face for that one
 * character, which is a different font from its own digits on the same line
 * and is missing outright on machines with no Bengali coverage. The symbol is
 * therefore rendered in the Bangla face and the digits in the surrounding one
 * — see the Price component.
 */
export function priceParts(amount: number, currency: string) {
  const value = new Intl.NumberFormat("en-US").format(amount);
  return currency === "BDT"
    ? { symbol: "৳", value, spaced: false }
    : { symbol: currency, value, spaced: true };
}

/** The same figure as a plain string, for `alt`, metadata and structured data. */
export function formatPrice(amount: number, currency: string) {
  const { symbol, value, spaced } = priceParts(amount, currency);
  return `${symbol}${spaced ? " " : ""}${value}`;
}
