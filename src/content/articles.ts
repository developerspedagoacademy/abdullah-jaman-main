import { z } from "zod";

import { optionalText, optionalUrl, readContent, seoText, text } from "@/lib/cms";
import articlesData from "@/lib/data/articles.json";
import type { MediaItem } from "./types";

/** One newspaper, magazine or similar item. Also the shape of the Media page's publications. */
export const mediaItem = z.object({
  title: text,
  outlet: text,
  type: z.enum(["Interview", "Feature", "Opinion", "Talk", "Publication"]),
  date: optionalText,
  summary: optionalText,
  href: optionalUrl,
});

/**
 * src/lib/data/articles.json, edited in the CMS under "Articles page". It is
 * the one source for the newspaper and magazine items: the Articles page lists
 * them, the homepage's Articles section previews them and links here, and the
 * Press and Media group on the Media page shows the same cards after its
 * videos. Until the first one is added the page shows the "coming soon" box.
 */
const articles = readContent(
  "articles.json",
  z.object({
    intro: z.object({ eyebrow: text, headline: text, lede: text }),
    items: z.array(mediaItem).default([]),
    seo: seoText,
    comingSoon: z.object({
      badge: text,
      heading: text,
      message: text,
      booksButton: text,
      contactButton: text,
    }),
  }),
  articlesData,
);

export const articlesIntro = articles.intro;

export const articlesSeo = articles.seo;

/** The newspaper and magazine items, newest first as the editor orders them. */
export const articleItems: MediaItem[] = articles.items satisfies MediaItem[];

/** The panel shown while no article is published. */
export const articlesComingSoon = articles.comingSoon;
