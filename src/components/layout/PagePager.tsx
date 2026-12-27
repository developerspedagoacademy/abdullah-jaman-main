"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";

import { Container } from "./Container";
import { SectionSeparator } from "@/components/ui/SectionSeparator";
import { primaryNav } from "@/content/site";

/**
 * The way forward, above the footer, on every inner page.
 *
 * The site's pages are a sequence — about, leadership, achievements, books,
 * media, contact — and until now the only way to move along it was back up to
 * the header. A reader who has finished the leadership page has just told you
 * what they are interested in; handing them the next page is more useful than
 * handing them the navigation again.
 *
 * Forward only. A "previous" link duplicates the header nav a reader has
 * already used to get here, and a page has exactly one place after it in the
 * sequence — that is the one door worth pointing at.
 *
 * The order is `primaryNav` itself rather than a second list. A pager that
 * disagrees with the header about what follows what is worse than no pager.
 *
 * It lives in the root layout rather than in six pages, and derives its place
 * from the path, so a page cannot be added to the nav and left out of the
 * sequence. Anything not in the list — the homepage, a book's own page, a 404
 * — renders nothing, as does the last page in the sequence, which has nowhere
 * forward to point.
 *
 * Every route here is static, so Next's default prefetch already fetches the
 * destination in full as the button scrolls into view.
 */
export function PagePager() {
  const pathname = usePathname();
  const index = primaryNav.findIndex((item) => item.href === pathname);
  if (index === -1) return null;

  const next = index < primaryNav.length - 1 ? primaryNav[index + 1] : undefined;
  if (!next) return null;

  // One slim line rather than a card. At card size (a display-size name, a
  // 56px arrow, 32px of padding all round) the pager out-weighed the page it
  // closed; as a single row it is still the obvious next move and no longer
  // the loudest thing on the screen.
  return (
    <nav aria-label="Next page" className="relative bg-surface">
      {/* The lattice, the same course every section boundary opens with. */}
      <SectionSeparator variant="band" />
      <Container className="py-5 sm:py-6">
        <Link
          href={next.href}
          className="group/pager flex items-center justify-between gap-4 rounded-full border border-line-card bg-surface-raised py-2 pl-6 pr-2 transition-[transform,box-shadow,border-color,background-color] duration-300 ease-editorial hover:border-accent/60 hover:shadow-card active:translate-y-px sm:pl-7"
        >
          <span className="flex min-w-0 items-baseline gap-3">
            <span className="text-eyebrow font-semibold uppercase tracking-[0.08em] text-content-subtle">
              Next
            </span>
            <span className="truncate font-display text-xl font-semibold leading-none text-content transition-colors group-hover/pager:text-ink sm:text-2xl">
              {next.label}
            </span>
          </span>
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-soft text-ink transition-[background-color,color] duration-300 ease-editorial group-hover/pager:bg-ink-solid group-hover/pager:text-surface"
          >
            <ArrowRight className="size-[1.15rem] transition-transform duration-300 ease-editorial group-hover/pager:translate-x-0.5" />
          </span>
        </Link>
      </Container>
    </nav>
  );
}
