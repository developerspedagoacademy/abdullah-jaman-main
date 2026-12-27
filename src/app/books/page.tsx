import { ChevronDown } from "lucide-react";
import type { Metadata } from "next";
 
import { BookCard } from "@/components/books/BookCard";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/layout/Section";
import { Reveal } from "@/components/ui/Reveal";
import { authorNote, booksIntro, booksSections, booksSeo } from "@/content/books";
import { bookShelves, books, seriesIntro } from "@/data/books";
import { JsonLd } from "@/components/seo/JsonLd";
import { emphasise, plain } from "@/lib/emphasis";
import { bookListJsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: booksSeo.title,
  description: booksSeo.description,
  path: "/books",
});

/**
 * The books, and very little else.
 *
 * The page opens on a slim header with no photograph and goes straight to the
 * covers: someone here is here for the books, so nothing stands between them
 * and the shelf. The author's note comes after the last book, small.
 *
 * Every count, name and year on it is derived from src/lib/data/books.json,
 * so adding a title there is the whole of adding it here.
 */
export default function BooksPage() {
  const shelves = bookShelves();
  const named = shelves.length > 1 || Boolean(shelves[0]?.name);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Books", path: "/books" }])} />
      {books.length > 0 ? <JsonLd data={bookListJsonLd(books)} /> : null}
      <PageHeader
        eyebrow={booksIntro.eyebrow}
        title={booksIntro.headline}
        lede={booksIntro.lede}
        variant="plain"
      />

      {/* The titles come first: a reader on this page is here for the books,
          and the page opens on them. Books in a series sit together on a shelf
          of their own, with a few words about the series; the rest follow as
          "Other titles". With no titles in the list, the section is left out
          rather than shown with nothing under its heading. */}
      {books.length > 0 ? (
        <Section divider={false} spacing="compact" aria-labelledby="titles-heading">
          <Container>
            {/* The page's heading already says what this is; the section's own
                is kept for the outline, and for a screen reader. */}
            <h2 id="titles-heading" className="sr-only">
              {plain(booksSections.titles.heading)}
            </h2>

            <div className="flex flex-col gap-14 lg:gap-16">
              {shelves.map((shelf) => {
                const intro = shelf.name ? seriesIntro(shelf.name) : undefined;
                const headingId = shelf.name ? `shelf-${shelf.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : "shelf-other";
                return (
                  <div key={shelf.name ?? "other"} role="group" aria-labelledby={named ? headingId : undefined}>
                    {named ? (
                      <div className="mb-6 max-w-3xl">
                        <h3 id={headingId} className="break-words font-display text-3xl text-content">
                          {shelf.name ?? "Other titles"}
                        </h3>
                        {/* A few sentences about the series are a click away,
                            not between the reader and the books. */}
                        {intro ? (
                          <details className="group mt-1">
                            <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-full text-ui font-semibold text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
                              About this series
                              <ChevronDown
                                aria-hidden="true"
                                className="size-4 transition-transform duration-300 group-open:rotate-180"
                              />
                            </summary>
                            <p className="pb-2 text-base leading-relaxed text-content-muted">{intro}</p>
                          </details>
                        ) : null}
                      </div>
                    ) : null}
                    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
                      {shelf.books.map((book, i) => (
                        <li key={book.slug} className="min-w-0">
                          <Reveal from="scale" step={Math.min(i, 3)} className="h-full">
                            <BookCard book={book} />
                          </Reveal>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </Container>
        </Section>
      ) : null}

      {/* The author's approach, after the books and kept small: how the
          writing is done matters to a reader who has seen what it produced,
          and to no one who has not. */}
      <Section spacing="tight" aria-labelledby="author-note-heading">
        <Container>
          <div className="grid gap-6 lg:grid-cols-12 lg:gap-12">
            <h2 id="author-note-heading" className="font-display text-2xl text-content lg:col-span-4">
              {emphasise(authorNote.headline)}
            </h2>
            <div className="flex flex-col gap-4 text-base leading-relaxed text-content-muted lg:col-span-8">
              {authorNote.body.map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
