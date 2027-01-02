import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BookCard } from "@/components/books/BookCard";
import { BookContents } from "@/components/books/BookContents";
import { BookCover } from "@/components/books/BookCover";
import { BookPreview } from "@/components/books/BookPreview";
import { coverAsset } from "@/lib/book-cover";
import { BookSeriesNav } from "@/components/books/BookSeriesNav";
import { Price } from "@/components/books/Price";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { InlineLink } from "@/components/ui/InlineLink";
import { GeometricPattern } from "@/components/ui/GeometricPattern";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { booksSections } from "@/content/books";
import { site } from "@/content/site";
import { bookTitle, books, getBook, relatedBooks, seriesOf, type Book } from "@/data/books";
import { JsonLd } from "@/components/seo/JsonLd";
import { distinctLabel } from "@/lib/emphasis";
import { bookJsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

/**
 * One title, in full.
 *
 * Every route is known at build time and there are two of them, so the whole
 * set is prerendered and anything else 404s rather than being generated on
 * demand — a books route that answers to an arbitrary slug is a route that
 * will eventually be indexed with an arbitrary slug.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return books.map((book) => ({ slug: book.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/books/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const book = getBook(slug);
  if (!book) return {};

  // The share card is this book's own (opengraph-image.tsx beside this
  // file): the cover with its title, rather than the site's portrait card.
  return pageMetadata({
    title: `${book.titleEn}${book.titleBn ? ` - ${book.titleBn}` : ""} | ${site.name}`,
    absolute: true,
    description: book.description,
    path: `/books/${book.slug}`,
    type: "book",
    image: {
      url: `/books/${book.slug}/opengraph-image`,
      width: 1200,
      height: 630,
      alt: `${book.titleEn} by ${site.name} - front cover`,
    },
  });
}

/** One figure in the top band: a small label over the value, ruled above. */
function Spec({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5 border-t border-line-card pt-4">
      <dt className="text-eyebrow font-semibold uppercase text-accent">
        {label}
      </dt>
      <dd className="break-words text-ui text-content">{children}</dd>
    </div>
  );
}

/** A row of the details list: the label, then the value, with a rule between rows. */
function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 border-b border-line-card py-3.5 last:border-b-0 sm:flex-row sm:items-baseline sm:gap-6">
      <dt className="shrink-0 text-ui font-semibold text-content-muted sm:w-36">{label}</dt>
      <dd className="min-w-0 break-words text-ui text-content">{children}</dd>
    </div>
  );
}

/** The facts about a book that the top band does not show, in a fixed order, leaving out the ones that are not known. */
function details(book: Book) {
  const rows: ({ label: string; value: React.ReactNode } | null)[] = [
    book.series ? { label: "Series", value: book.volume ? `${book.series}, ${book.volume}` : book.series } : null,
    {
      label: "Publisher",
      value: (
        <>
          {book.publisherEn}
          {book.publisherBn ? (
            <span lang="bn" className="font-bangla text-content-muted">
              {" "}
              · {book.publisherBn}
            </span>
          ) : null}
        </>
      ),
    },
    {
      label: "Subject",
      value: (
        <>
          {book.subjectEn}
          {book.subjectBn ? (
            <span lang="bn" className="font-bangla text-content-muted">
              {" "}
              · {book.subjectBn}
            </span>
          ) : null}
        </>
      ),
    },
    book.format ? { label: "Binding", value: book.format } : null,
    // Pages, edition and price are in the band at the top of the page. The
    // year is only worth a row when the edition line does not already say it.
    book.edition.includes(String(book.year)) ? null : { label: "Year", value: book.year },
    { label: "Language", value: book.language === "bn" ? "Bangla" : "English" },
  ];
  return rows.filter((row) => row !== null);
}

export default async function BookPage({ params }: PageProps<"/books/[slug]">) {
  const { slug } = await params;
  const book = getBook(slug);
  if (!book) notFound();

  const title = bookTitle(book);
  const siblings = seriesOf(book);
  const related = relatedBooks(book);
  const hasPreview = book.preview.length > 0;
  const hasContents = book.contents.length > 0;
  const buyable = Boolean(book.purchaseUrl && book.retailer);

  // Section numbers follow what is actually on the page, so a book with no
  // sample pages or contents is not left with a gap in its numbering.
  let number = 0;
  const next = () => String(++number).padStart(2, "0");

  return (
    <>
      <JsonLd data={bookJsonLd(book)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Books", path: "/books" },
          { name: book.titleEn, path: `/books/${book.slug}` },
        ])}
      />

      {/* White, not the site's navy band: a book's own cover and colours are
          the brightest thing on its page, and a blue ground behind them only
          fights it. */}
      <div className="geo-parallax-host relative isolate overflow-hidden border-b border-line-card bg-surface text-content">
        <GeometricPattern intensity="soft" fade="radial" parallax className="-z-10" />

        <Container className="relative pb-16 pt-9 sm:pb-20 sm:pt-11 lg:pb-24 lg:pt-14">
          <nav aria-label="Breadcrumb" className="animate-rise">
            <ol className="flex flex-wrap items-center gap-x-3 gap-y-1 text-ui">
              <li>
                <InlineLink href="/books">
                  Books
                </InlineLink>
              </li>
              <li aria-hidden="true" className="text-content-subtle">
                /
              </li>
              {/* The current page is the last crumb and is not a link to
                  itself. */}
              <li
                aria-current="page"
                lang={title.lang}
                className={title.bangla ? "font-bangla text-content-muted" : "min-w-0 break-words text-content-muted"}
              >
                {title.text}
              </li>
            </ol>
          </nav>

          <div className="mt-10 grid gap-12 lg:mt-12 lg:grid-cols-12 lg:gap-12">
            {/* The cover, with the site's thin gold outline set down and to the
                right of it. Not the arch: a mihrab mask over a book cover cuts
                the top corners off the title, and a cover is a designed object
                that should be shown whole. */}
            <div className="lg:col-span-5">
              <div className="animate-rise relative w-full max-w-[19rem] lg:max-w-none">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 hidden translate-x-5 translate-y-5 rounded-figure border border-accent/60 sm:block"
                />
                <BookCover
                  book={book}
                  priority
                  size="lg"
                  className="relative"
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 19rem, 80vw"
                />
              </div>
            </div>

            <div className="min-w-0 lg:col-span-7">
              <div className="animate-rise">
                <Eyebrow>{book.series ?? book.subjectEn}</Eyebrow>
              </div>

              <h1
                lang={title.lang}
                className={
                  title.bangla
                    ? "animate-rise mt-7 break-words font-bangla text-display-lg leading-[1.25] text-content"
                    : "animate-rise mt-7 break-words text-display-lg text-content"
                }
                style={{ animationDelay: "80ms" }}
              >
                {title.text}
              </h1>

              {title.subtitle ? (
                <p
                  className="animate-rise mt-4 break-words text-lede text-content-muted"
                  style={{ animationDelay: "120ms" }}
                >
                  {title.subtitle}
                </p>
              ) : null}

              <dl
                className="animate-rise mt-10 grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-3"
                style={{ animationDelay: "180ms" }}
              >
                {/* The printed list price, and only ever that. The retailer
                    discounts; a discounted figure or a percentage off is a
                    number that is wrong within the month and visibly dates the
                    page. */}
                <Spec label="Printed price">
                  <span className="font-display text-2xl">
                    <Price amount={book.listPrice} currency={book.currency} />
                  </span>
                </Spec>
                <Spec label="Pages">{book.pages}</Spec>
                <Spec label="Edition">{book.edition}</Spec>
              </dl>

              {hasPreview || buyable ? (
                <div
                  className="animate-rise mt-10 flex flex-wrap gap-4"
                  style={{ animationDelay: "240ms" }}
                >
                  {hasPreview ? (
                    <Button href="#look-inside" variant={buyable ? "secondary" : "primary"} size="lg">
                      Look inside
                    </Button>
                  ) : null}
                  {buyable ? (
                    <Button href={book.purchaseUrl!} variant="primary" size="lg">
                      Available at {book.retailer}
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </Container>
      </div>

      {hasPreview ? (
        <Section
          id="look-inside"
          divider={false}
          index={next()}
          indexLabel={distinctLabel(booksSections.bookPreview.marker, booksSections.bookPreview.heading)}
          accent="gold"
          aria-labelledby="book-preview-heading"
        >
          <Container>
            <SectionHeading
              id="book-preview-heading"
              title={booksSections.bookPreview.heading}
              lede={`${book.preview.length} sample ${book.preview.length === 1 ? "page" : "pages"} from the book. Click a page, swipe or use the arrows to turn it.`}
              accent="gold"
            />
            <div className="mt-10 lg:mt-12">
              <BookPreview
                title={book.titleEn}
                cover={coverAsset(book.coverImage, `Front cover of ${book.titleEn}`)}
                pages={book.preview}
              />
            </div>
          </Container>
        </Section>
      ) : null}

      <Section
        index={next()}
        indexLabel={distinctLabel(booksSections.bookAbout.marker, booksSections.bookAbout.heading)}
        accent="gold"
        aria-labelledby="book-about-heading"
      >
        <Container>
          <SectionHeading
            id="book-about-heading"
            title={booksSections.bookAbout.heading}
            accent="gold"
          />

          <div className="mt-10 grid gap-10 lg:mt-12 lg:grid-cols-12 lg:gap-14">
            <Reveal from="up" className="block min-w-0 lg:col-span-7">
              <p className="max-w-2xl text-lede text-content-muted">{book.description}</p>
            </Reveal>
            <Reveal from="up" step={1} className="block min-w-0 lg:col-span-5">
              <dl className="rounded-card border border-line-card bg-surface-raised px-5 shadow-card sm:px-7">
                {details(book).map((row) => (
                  <Detail key={row.label} label={row.label}>
                    {row.value}
                  </Detail>
                ))}
              </dl>
            </Reveal>
          </div>
        </Container>
      </Section>

      {hasContents ? (
        <Section
          index={next()}
          indexLabel={distinctLabel(booksSections.bookContents.marker, booksSections.bookContents.heading)}
          accent="gold"
          aria-labelledby="book-contents-heading"
        >
          <Container>
            <SectionHeading
              id="book-contents-heading"
              title={booksSections.bookContents.heading}
              accent="gold"
            />
            <div className="mt-10 min-w-0 lg:mt-12">
              <BookContents parts={book.contents} />
            </div>
          </Container>
        </Section>
      ) : null}

      {siblings.length > 1 ? (
        <Section
          index={next()}
          indexLabel="In this series"
          accent="gold"
          aria-labelledby="book-series-heading"
        >
          <Container>
            <SectionHeading id="book-series-heading" title={book.series!} accent="gold" />
            <div className="mt-10 lg:mt-12">
              <BookSeriesNav current={book} siblings={siblings} />
            </div>
          </Container>
        </Section>
      ) : null}

      {related.length > 0 ? (
        <Section
          index={next()}
          indexLabel={distinctLabel(booksSections.bookMore.marker, booksSections.bookMore.heading)}
          accent="gold"
          separator="band"
          aria-labelledby="book-related-heading"
        >
          <Container>
            <SectionHeading
              id="book-related-heading"
              title={booksSections.bookMore.heading}
            />
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-8">
              {related.map((entry, i) => (
                <li key={entry.slug}>
                  <Reveal from="scale" step={i} className="h-full">
                    <BookCard book={entry} />
                  </Reveal>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}
    </>
  );
}
