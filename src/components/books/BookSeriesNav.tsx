import Link from "next/link";

import { BookCover } from "./BookCover";
import { cn } from "@/lib/cn";
import type { Book } from "@/data/books";

/**
 * The other books in a series, as a row of small covers to jump between, the
 * one being read marked. For a series of grades it is a grade picker: a
 * parent looking at Grade 3 sees the whole run and can go straight to Grade 4.
 */
export function BookSeriesNav({ current, siblings }: { current: Book; siblings: Book[] }) {
  return (
    <ol className="grid grid-cols-4 gap-x-3 gap-y-6 sm:grid-cols-7 sm:gap-x-4">
      {siblings.map((book) => {
        const isCurrent = book.slug === current.slug;
        return (
          <li key={book.slug} className="min-w-0">
            <Link
              href={`/books/${book.slug}`}
              aria-current={isCurrent ? "page" : undefined}
              className={cn(
                "group/series block rounded-lg p-1.5 text-center transition-colors",
                isCurrent ? "bg-accent-soft" : "hover:bg-accent-soft/50",
              )}
            >
              <BookCover
                book={book}
                sizes="(min-width: 640px) 8rem, 22vw"
                className={cn(
                  "transition-transform duration-300 group-hover/series:-translate-y-0.5",
                  isCurrent && "border-accent",
                )}
              />
              <span
                className={cn(
                  "mt-2.5 block break-words text-ui font-semibold",
                  isCurrent ? "text-accent" : "text-content",
                )}
              >
                {book.volume ?? book.titleEn}
                <span className="sr-only">{isCurrent ? " (this book)" : `, ${book.titleEn}`}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
