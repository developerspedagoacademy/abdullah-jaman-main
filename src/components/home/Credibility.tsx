import { ArrowUpRight, Building2 } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { Card } from "@/components/ui/Card";
import { IconChip } from "@/components/ui/IconChip";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { home } from "@/content/home";
import { organizations } from "@/content/profile";
import { distinctLabel } from "@/lib/emphasis";

/**
 * The institutions, and the qualifications underneath them.
 *
 * Both cards are identical in structure and both link out, which they could
 * not do until the Guidance address was supplied — one card lifting with an
 * arrow beside one that did neither made a pair of equals look like a
 * principal and an also-ran.
 *
 * The monogram replaces a building icon. A generic glyph from an icon set says
 * "this is an organisation", which the reader already knows from the name
 * underneath it; the institution's own initials in the display face say which
 * organisation, and at that size they are a graphic rather than a label.
 */
export function Credibility({ index }: { index?: string }) {
  if (organizations.length === 0) return null;

  return (
    <Section
      tone="ivory"
      index={index}
      indexLabel={distinctLabel(home.sections.institutions.marker, home.sections.institutions.heading)}
      accent="gold"
      aria-labelledby="credibility-heading"
    >
      <Container>
        <SectionHeading
          id="credibility-heading"
          title={home.sections.institutions.heading}
          lede={home.sections.institutions.intro}
          accent="gold"
        />

        <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:mt-12 lg:gap-6">
          {organizations.map((organization, i) => (
            <li key={organization.name}>
              <Reveal from="scale" step={i} className="h-full">
                <Card
                  as="article"
                  padding="lg"
                  hover={organization.href ? "lift" : "quiet"}
                  accent="gold"
                  accentEdge="bottom"
                  className="flex h-full flex-col"
                >
                  {/* The same head as the About page's institution cards —
                      the mark and the short name — so the two read as one
                      card wherever a school appears. */}
                  <div className="flex items-start justify-between gap-5">
                    <IconChip icon={Building2} />
                    {organization.shortName ? (
                      <span className="rounded-chip border border-line px-3 py-1 text-eyebrow font-semibold uppercase text-content-subtle transition-colors group-hover/card:border-line-accent group-hover/card:text-accent">
                        {organization.shortName}
                      </span>
                    ) : null}
                  </div>

                  <h3 className="mt-7 max-w-[22ch] font-display text-display-md text-content">
                    {organization.href ? (
                      <a
                        href={organization.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        // Stretched over the card, so the whole surface is the
                        // click target the hover has been promising.
                        className="transition-colors after:absolute after:inset-0 after:content-[''] group-hover/card:text-accent"
                      >
                        {organization.name}
                        <ArrowUpRight
                          aria-hidden="true"
                          strokeWidth={1.75}
                          // Inline after the last word, so it follows the
                          // name onto its second line instead of floating
                          // beside the first.
                          className="ml-2 inline-block size-5 align-baseline text-accent transition-transform group-hover/card:-translate-y-0.5 group-hover/card:translate-x-0.5"
                        />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    ) : (
                      organization.name
                    )}
                  </h3>

                  <p className="mt-5 text-ui font-medium uppercase tracking-[0.08em] text-ink">
                    {organization.role}
                  </p>

                  {organization.location ? (
                    <p className="mt-auto pt-10 text-sm text-content-subtle">
                      {organization.location}
                    </p>
                  ) : null}
                </Card>
              </Reveal>
            </li>
          ))}
        </ul>

      </Container>
    </Section>
  );
}
