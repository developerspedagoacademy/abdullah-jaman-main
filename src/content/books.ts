import { z } from "zod";

import { lines, readContent, sectionText, seoText, text } from "@/lib/cms";
import booksData from "@/lib/data/books.json";

/** The page's framing text, from src/lib/data/books.json. The titles are read in src/data/books.ts. */
const booksText = readContent(
  "books.json",
  z.object({
    intro: z.object({ eyebrow: text, headline: text, lede: text }),
    authorNote: z.object({ eyebrow: text, headline: text, body: lines }),
    seo: seoText,
    // The rest are the headings on each book's own page.
    sections: z.object({
      titles: sectionText,
      bookAbout: sectionText,
      bookPreview: sectionText,
      bookContents: sectionText,
      bookMore: sectionText,
    }),
  }),
  booksData,
);

/**
 * The framing around the bibliography.
 *
 * The titles themselves live in src/data/books.ts — real, published, and
 * supplied by the owner. What is here is the editorial matter the page is
 * built on: what the writing is for, and how it relates to the classroom work.
 *
 * Note what is gone. This file used to carry an empty `books` array and a
 * "nothing is listed until it is confirmed" note, which was the right thing to
 * publish while no title had been supplied and is now simply untrue. The
 * placeholder is not softened or kept for later — the content exists, so the
 * apology for its absence is deleted.
 */

export const booksIntro = booksText.intro;

export const booksSeo = booksText.seo;

export const booksSections = booksText.sections;


/**
 * The author's-approach section. Drawn from the Daily Star interview and the
 * owner's brief, and deliberately about method rather than achievement.
 */
export const authorNote = booksText.authorNote;
