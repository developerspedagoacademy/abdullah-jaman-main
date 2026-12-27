import { Fragment } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";

import { BookCover } from "./BookCover";
import { Price } from "./Price";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import { bookTitle, type Book } from "@/data/books";

/**
 * One book in a grid: the cover on a quiet plate, then what a reader decides
 * on - its name, how big it is, what it costs and whether they can look
 * inside. The whole card is the link.
 *
 * A book in a series is titled by its place in it ("Grade 3"), because the
 * shelf above it already says which series that is, and "Islamic Studies Text
 * Book, Grade 3" seven times over is seven lines of the same words. The full
 * name is still read out to a screen reader.
 */
export function BookCard({
  book,
  className,
  compact = false,
}: {
  book: Book;
  className?: string;
  /** Leaves out the line under the title, for a row of cards in a slider where the tallest card sets every card's height. */
  compact?: boolean;
}) {
  const title = bookTitle(book);
  const byVolume = Boolean(book.series && book.volume);

  const meta = [String(book.year), book.format, `${book.pages} pages`].filter(Boolean);

  return (
    <Card
      as="article"
      hover="lift"
      accent="gold"
      accentEdge="bottom"
      padding="none"
      className={cn("flex h-full flex-col", className)}
    >
      {/* Rounded to the card's own radius so the plate never squares off the
          corners; the card itself does not clip (see Card). */}
      <div
        className={cn(
          "rounded-t-card border-b border-line-card bg-surface-raised px-6 pb-5 pt-6 sm:px-8 sm:pt-8",
          // In a slider on a phone the longest title sets every card's height.
          // The cover's plate takes half of what a short one has to spare, so it
          // is not all a gap between the title and the price.
          compact && "max-sm:flex max-sm:grow max-sm:items-center",
        )}
      >
        <BookCover
          book={book}
          className="mx-auto w-full max-w-[13rem] transition-transform duration-500 ease-editorial group-hover/card:translate-y-[var(--hover-lift)]"
          sizes="(min-width: 1024px) 13rem, (min-width: 640px) 28vw, 40vw"
        />
      </div>

      <div className={cn("flex flex-col p-5 sm:flex-1 sm:p-6", compact ? "max-sm:grow" : "max-sm:flex-1")}>
        {/* A book on a series shelf is already under the series' name, so the
            subject is not repeated on every card. */}
        {byVolume ? null : <p className="text-[0.6875rem] font-semibold uppercase leading-snug tracking-[0.05em] text-accent sm:text-eyebrow">{book.subjectEn}</p>}

        <h3
          lang={byVolume ? "en" : title.lang}
          className={cn(
            byVolume ? "min-w-0 break-words leading-snug text-content" : "mt-2 min-w-0 break-words leading-snug text-content",
            byVolume ? "font-display text-2xl" : title.bangla ? "font-bangla text-xl sm:text-2xl" : "font-display text-xl sm:text-2xl",
          )}
        >
          <Link
            href={`/books/${book.slug}`}
            className="transition-colors after:absolute after:inset-0 after:content-[''] group-hover/card:text-accent"
          >
            {byVolume ? book.volume : title.text}
            {byVolume ? <span className="sr-only">, {book.series}</span> : null}
          </Link>
        </h3>

        {title.subtitle && !byVolume && !compact ? (
          <p className="mt-1.5 min-w-0 break-words text-ui text-content-muted">{title.subtitle}</p>
        ) : null}

        {/* Each fact is kept whole and its dot trails it, so a narrow card
            never breaks "275 pages" or opens a line with the dot. */}
        <p className="mt-3 text-sm leading-snug text-content-muted sm:text-ui">
          {meta.map((fact, i) => (
            <Fragment key={fact}>
              <span className="whitespace-nowrap">{i < meta.length - 1 ? `${fact} ·` : fact}</span>{" "}
            </Fragment>
          ))}
        </p>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-2 pt-5">
          <p className="font-display text-xl text-content">
            <Price amount={book.listPrice} currency={book.currency} />
          </p>
          {book.preview.length > 0 ? (
            <span className="flex items-center gap-1.5 whitespace-nowrap text-ui font-semibold text-accent">
              <BookOpen aria-hidden="true" className="size-4" />
              Look inside
            </span>
          ) : (
            <ArrowRight
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-5 shrink-0 text-accent transition-transform group-hover/card:translate-x-1"
            />
          )}
        </div>
      </div>
    </Card>
  );
}
