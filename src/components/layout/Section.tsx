import type { ReactNode } from "react";

import { Container } from "./Container";
import { Reveal } from "@/components/ui/Reveal";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { GeometricPattern } from "@/components/ui/GeometricPattern";
import { SectionSeparator } from "@/components/ui/SectionSeparator";
import { cn } from "@/lib/cn";
import type { Accent } from "@/lib/accent";

type Tone = "base" | "soft" | "raised" | "accent" | "ivory" | "inverse" | "gold";

type SectionProps = {
  children: ReactNode;
  id?: string;
  className?: string;
  tone?: Tone;
  /**
   * Vertical rhythm. "tight" is for a band that supports its neighbour;
   * "compact" is for a slim strip that is a single line of text and a button.
   */
  spacing?: "default" | "tight" | "loose" | "compact";
  /**
   * The decorative rule along the top edge. On by default: adjacent sections
   * in the same tone would otherwise run together, and the separator is what
   * makes every boundary legible rather than only the ones where the tone
   * happens to change.
   */
  divider?: boolean;
  /**
   * The section's accent, carried by its separator and its index marker.
   * Passed in by the page rather than chosen here: rhythm is a property of the
   * sequence, and a section cannot see the sequence it is in.
   */
  accent?: Accent;
  /**
   * Which divider the boundary above this section uses. A hairline by
   * default; `band` is the lattice course, edge to edge, kept for the few
   * boundaries a page wants to announce.
   */
  separator?: "band" | "quiet";
  /** Adds the geometric layer behind the band. Used sparingly — see below. */
  pattern?: boolean;
  /** Two-digit marker shown above the heading, e.g. "03". Optional: a label on its own is shown without a number. */
  index?: string;
  /**
   * Rendered beside the index, naming the section in the page's sequence. An
   * empty string keeps the marker's rule without a label (see `distinctLabel`);
   * leave it out, with no `index`, for no marker at all.
   */
  indexLabel?: string;
  /** `center` puts the marker over content that is itself centred. */
  markerAlign?: "start" | "center";
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

const tones: Record<Tone, string> = {
  base: "bg-surface text-content",
  soft: "bg-surface-soft text-content",
  raised: "bg-surface-raised text-content",
  /* The tinted band. Carries the brand hue at low saturation, so the page can
     change key without reaching for the full dark band every time. */
  accent: "bg-surface-accent text-content",
  /* Ivory — warmer than the blue-white paper, and reserved for the places
     where the writing itself is the subject. It is what makes the books
     material feel like a different kind of page without leaving the palette. */
  ivory: "bg-surface-ivory text-content",
  inverse: "bg-surface-inverse text-on-inverse",
  /* The accent at full strength, across a whole band. One per page. */
  gold: "bg-surface-gold text-on-gold",
};

/**
 * Top and bottom are declared separately rather than as `py-*` plus a `pt-*`
 * override: both compile to padding-top, so which one won would depend on
 * Tailwind's internal ordering rather than on anything stated here.
 *
 * An indexed section splits its top inset in two — most of it above the marker,
 * a small remainder below — so the marker, the heading and the lede read as one
 * block instead of the number floating alone at the top of the band.
 */
const spacings = {
  compact: {
    plain: "py-7 sm:py-8",
    marker: "pt-7 sm:pt-8",
    indexed: "pb-7 pt-3 sm:pb-8 sm:pt-3",
  },
  tight: {
    plain: "py-10 sm:py-12 lg:py-14",
    marker: "pt-10 sm:pt-12 lg:pt-12",
    indexed: "pb-10 pt-4 sm:pb-12 sm:pt-5 lg:pb-14",
  },
  default: {
    plain: "py-14 sm:py-16 lg:py-20",
    marker: "pt-12 sm:pt-14 lg:pt-16",
    indexed: "pb-14 pt-4 sm:pb-16 sm:pt-5 lg:pb-20 lg:pt-6",
  },
  loose: {
    plain: "py-16 sm:py-20 lg:py-24",
    marker: "pt-12 sm:pt-16 lg:pt-16",
    indexed: "pb-16 pt-4 sm:pb-20 sm:pt-5 lg:pb-24 lg:pt-6",
  },
} as const;

export function Section({
  children,
  id,
  className,
  tone = "base",
  spacing = "default",
  divider = true,
  accent = "gold",
  separator = "quiet",
  pattern = false,
  index,
  indexLabel,
  markerAlign = "start",
  ...aria
}: SectionProps) {
  const inverse = tone === "inverse";
  const gold = tone === "gold";
  const rhythm = spacings[spacing];
  // A label alone is a marker too: the homepage names its sections without
  // numbering them (see src/app/page.tsx), the inner pages do both.
  const marked = Boolean(index) || indexLabel !== undefined;

  return (
    <section
      id={id}
      className={cn(
        "relative isolate",
        // Hosts the view timeline the pattern inside drifts against.
        pattern && "geo-parallax-host",
        tones[tone],
        className,
      )}
      {...aria}
    >
      {pattern ? (
        <GeometricPattern
          intensity={inverse ? "soft" : "faint"}
          fade="radial"
          parallax
          className="-z-10"
        />
      ) : null}

      {divider ? (
        <SectionSeparator
          variant={separator}
          tone={inverse ? "inverse" : gold ? "gold" : "base"}
        />
      ) : null}

      {marked ? (
        <Container className={rhythm.marker}>
          <Reveal>
            <Eyebrow
              tone={inverse ? "inverse" : gold ? "gold" : "base"}
              accent={accent}
              index={index}
              align={markerAlign}
            >
              {indexLabel}
            </Eyebrow>
          </Reveal>
        </Container>
      ) : null}

      <div className={marked ? rhythm.indexed : rhythm.plain}>{children}</div>
    </section>
  );
}
