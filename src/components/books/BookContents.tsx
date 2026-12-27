import { ChevronDown } from "lucide-react";

import type { Book } from "@/data/books";

/**
 * What a book is made of: its parts, each opening to the chapters in it. The
 * first part is open so the page is never a closed row of headings; the rest
 * fold away, since a long book lists a hundred lines.
 *
 * It is the browser's own disclosure, not a script: it works from the
 * keyboard, is announced as expandable, and still reads in full if styles or
 * scripts fail.
 */
export function BookContents({ parts }: { parts: Book["contents"] }) {
  return (
    <div className="flex flex-col gap-4">
      {parts.map((part, i) => (
        <details
          key={part.title}
          open={i === 0}
          className="group/part rounded-card border border-line-card bg-surface-raised shadow-card"
        >
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-card px-5 py-4 marker:content-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-6 [&::-webkit-details-marker]:hidden">
            <span className="min-w-0">
              <span className="block break-words font-display text-xl text-content">{part.title}</span>
              {part.chapters.length > 0 ? (
                <span className="mt-0.5 block text-ui text-content-muted">
                  {part.chapters.length} {part.chapters.length === 1 ? "chapter" : "chapters"}
                </span>
              ) : null}
            </span>
            <ChevronDown
              aria-hidden="true"
              className="size-5 shrink-0 text-accent transition-transform group-open/part:rotate-180"
            />
          </summary>

          {part.chapters.length > 0 ? (
            <ol className="border-t border-line-card px-5 py-5 sm:px-6 md:columns-2 md:gap-x-10">
              {part.chapters.map((chapter, n) => (
                <li
                  key={`${n}-${chapter}`}
                  className="flex min-w-0 break-inside-avoid gap-3 border-b border-line-card/60 py-2.5 text-ui text-content"
                >
                  <span aria-hidden="true" className="w-6 shrink-0 text-right font-semibold tabular-nums text-accent">
                    {n + 1}
                  </span>
                  <span className="min-w-0 break-words">{chapter}</span>
                </li>
              ))}
            </ol>
          ) : null}
        </details>
      ))}
    </div>
  );
}
