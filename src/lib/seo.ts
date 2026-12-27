import type { Metadata } from "next";

import { education, expertise, organizations, portrait } from "@/content/profile";
import { contactEmail, socialLinks } from "@/content/contactDetails";
import { site } from "@/content/site";
import type { Book } from "@/data/books";
import { coverExists } from "@/lib/book-cover";
import { plain } from "@/lib/emphasis";

/**
 * The build-time card from `src/app/opengraph-image.tsx`, which Next serves at
 * this path. It has to be named explicitly: Next shallow-merges metadata, so a
 * page that declares its own `openGraph` object replaces the parent's entirely
 * — including the image the file convention attached at the root. Without this
 * every page but the homepage would share with no image at all.
 */
const siteCard = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${site.name} - ${site.positioning}, Wheaton International School and Guidance International School`,
};

type ShareImage = { url: string; width?: number; height?: number; alt: string };

type PageMetaInput = {
  /**
   * The page's own title. The root template appends " — Abdullah Jaman"; pass
   * `absolute` for a title that already carries the name.
   */
  title: string;
  absolute?: boolean;
  description: string;
  /** Route path, e.g. "/about". Use "/" for the homepage. */
  path: string;
  /** `profile` for the pages about the person, `book` for a title. */
  type?: "website" | "profile" | "book";
  image?: ShareImage;
  /** Keeps a page out of search results — used for the internal status page. */
  noIndex?: boolean;
};

/**
 * Builds per-page metadata from a single source of truth so canonical URLs,
 * Open Graph and Twitter cards can never drift apart.
 */
export function pageMetadata({
  title,
  absolute = false,
  description,
  path,
  type = "website",
  image = siteCard,
  noIndex = false,
}: PageMetaInput): Metadata {
  // Editors mark a stressed word with asterisks; a browser tab or a search
  // result has no italics to show, so the marks are dropped.
  title = plain(title);
  const fullTitle = absolute ? title : `${title} - ${site.name}`;
  const summary = metaDescription(description);

  return {
    title: absolute ? { absolute: title } : title,
    description: summary,
    alternates: { canonical: path },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      type,
      siteName: site.name,
      title: fullTitle,
      description: summary,
      url: path,
      locale: site.locale,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: summary,
      images: [image],
    },
  };
}

/**
 * Search results show about 155 characters of a description and cut the rest
 * mid-word. Long copy (a book's blurb) is trimmed at the last sentence that
 * fits, or failing that the last whole word, so the snippet always ends on
 * something a reader can finish.
 */
export function metaDescription(text: string, max = 158) {
  const clean = plain(text).replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;

  const cut = clean.slice(0, max);
  const sentence = cut.lastIndexOf(". ");
  if (sentence > max * 0.55) return cut.slice(0, sentence + 1);

  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:—–-]+$/, "")}…`;
}

/* ---------------------------------------------------------------------------
   Structured data

   One graph with stable `@id`s, so every page's markup points at the same
   Person and WebSite instead of each restating a slightly different one.
   Built only from the verified content the pages render: a field with nothing
   confirmed behind it is left out rather than emitted empty.
--------------------------------------------------------------------------- */

// The homepage is written exactly as the canonical, https://abdullahjaman.com,
// without the trailing slash `new URL` would add.
const absolute = (path: string) =>
  path === "/" ? site.url : new URL(path, site.url).toString();

export const ids = {
  website: `${site.url}/#website`,
  person: `${site.url}/#person`,
} as const;

/** The site and the person, on every page. */
export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": ids.website,
        url: site.url,
        name: site.name,
        description: site.description,
        inLanguage: "en",
        publisher: { "@id": ids.person },
      },
      {
        "@type": "Person",
        "@id": ids.person,
        name: site.name,
        url: site.url,
        jobTitle: site.role,
        description: site.description,
        ...(portrait ? { image: absolute(portrait.src) } : {}),
        ...(contactEmail ? { email: `mailto:${contactEmail}` } : {}),
        address: {
          "@type": "PostalAddress",
          addressLocality: "Dhaka",
          addressCountry: "BD",
        },
        knowsAbout: expertise,
        worksFor: organizations.map((organization) => ({
          "@type": "EducationalOrganization",
          name: organization.name,
          ...(organization.href ? { url: organization.href } : {}),
          address: {
            "@type": "PostalAddress",
            addressLocality: "Dhaka",
            addressCountry: "BD",
          },
        })),
        alumniOf: education.map((entry) => ({
          "@type": "EducationalOrganization",
          name: entry.institution,
        })),
        ...(socialLinks.length > 0
          ? { sameAs: socialLinks.map((link) => link.href) }
          : {}),
      },
    ],
  };
}

/** Home › Page (› Sub-page), for the trail Google shows in place of a URL. */
export function breadcrumbJsonLd(trail: { name: string; path: string }[]) {
  const items = [{ name: "Home", path: "/" }, ...trail];

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  };
}

/** The About page, marked as the profile of the person the site is about. */
export function profilePageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: absolute("/about"),
    name: `About ${site.name}`,
    isPartOf: { "@id": ids.website },
    // Named here as well as referenced, so the profile reads whole even to a
    // parser that does not join the separate blocks on a page.
    mainEntity: {
      "@id": ids.person,
      "@type": "Person",
      name: site.name,
      jobTitle: site.role,
      ...(portrait ? { image: absolute(portrait.src) } : {}),
    },
  };
}

/**
 * schema.org Book, built from the supplied fields and nothing else. No offer,
 * no availability, no rating: the retailer's price moves and its stock moves
 * with it, and structured data that asserts either would be wrong within the
 * month while claiming to be authoritative.
 */
export function bookJsonLd(book: Book) {
  return {
    "@context": "https://schema.org",
    "@type": "Book",
    "@id": `${absolute(`/books/${book.slug}`)}#book`,
    name: book.titleBn ?? book.titleEn,
    ...(book.titleBn ? { alternateName: book.titleEn } : {}),
    url: absolute(`/books/${book.slug}`),
    description: book.description,
    author: { "@id": ids.person, "@type": "Person", name: site.name },
    publisher: { "@type": "Organization", name: book.publisherEn },
    genre: book.subjectEn,
    about: book.subjectEn,
    numberOfPages: book.pages,
    bookEdition: book.edition,
    ...(book.format === "Hardcover"
      ? { bookFormat: "https://schema.org/Hardcover" }
      : {}),
    datePublished: String(book.year),
    inLanguage: book.language,
    ...(book.series ? { isPartOf: { "@type": "BookSeries", name: book.series } } : {}),
    ...(coverExists(book.coverImage) ? { image: absolute(book.coverImage) } : {}),
  };
}

/** The titles page as a list of the books on it, in the order shown. */
export function bookListJsonLd(list: Book[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Books by ${site.name}`,
    itemListElement: list.map((book, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: absolute(`/books/${book.slug}`),
      name: book.titleEn,
    })),
  };
}
