import type { MetadataRoute } from "next";

import { articleItems } from "@/content/articles";
import { primaryNav, site } from "@/content/site";
import { books } from "@/data/books";
import { coverExists } from "@/lib/book-cover";
import { portrait } from "@/content/profile";

const absolute = (path: string) => new URL(path, site.url).toString();

/**
 * Derived from the same nav the header renders, so a new page cannot be added
 * to the site and forgotten here.
 *
 * No `lastModified`. It used to be the build time on every entry, which tells
 * a crawler every page changed on every deploy; Google stops trusting a
 * lastmod that is always "now", so an honest absence is better than that.
 * Images ride along with their pages so the portrait and the covers can be
 * found in image search.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const portraitImage = portrait ? [absolute(portrait.src)] : [];

  return [
    {
      url: site.url,
      changeFrequency: "monthly",
      priority: 1,
      images: portraitImage,
    },
    // Articles is noindex while it has nothing to list; a noindex URL in the
    // sitemap is a Search Console error.
    ...primaryNav.filter((item) => item.href !== "/articles" || articleItems.length > 0).map((item) => ({
      url: absolute(item.href),
      changeFrequency: "monthly" as const,
      priority: 0.8,
      ...(item.href === "/about" ? { images: portraitImage } : {}),
      ...(item.href === "/books"
        ? {
            images: books
              .filter((book) => coverExists(book.coverImage))
              .map((book) => absolute(book.coverImage)),
          }
        : {}),
    })),
    ...books.map((book) => ({
      url: absolute(`/books/${book.slug}`),
      changeFrequency: "yearly" as const,
      priority: 0.6,
      ...(coverExists(book.coverImage)
        ? { images: [absolute(book.coverImage)] }
        : {}),
    })),
  ];
}
