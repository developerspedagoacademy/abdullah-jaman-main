import type { Metadata } from "next";

import { Container } from "@/components/layout/Container";
import { CountUp } from "@/components/ui/CountUp";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/layout/Section";
import { ListRow } from "@/components/ui/ListRow";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  achievementsIntro,
  achievementsSections,
  achievementsSeo,
  awards,
  milestones,
  statistics,
} from "@/content/achievements";
import { organizations } from "@/content/profile";
import { JsonLd } from "@/components/seo/JsonLd";
import { distinctLabel } from "@/lib/emphasis";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: achievementsSeo.title,
  description: achievementsSeo.description,
  path: "/achievements",
});

export default function AchievementsPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Achievements", path: "/achievements" }])} />
      <PageHeader
        eyebrow={achievementsIntro.eyebrow}
        title={achievementsIntro.headline}
        lede={achievementsIntro.lede}
        variant="ornament"
      />

      {/* Leading both institutions is what the record establishes, so it
          carries the page while awards and figures are outstanding. */}
      <Section
        divider={false}
        index="01"
        indexLabel={distinctLabel(achievementsSections.institutions.marker, achievementsSections.institutions.heading)}
        aria-labelledby="institutions-heading"
      >
        <Container>
          <SectionHeading
            id="institutions-heading"
            title={achievementsSections.institutions.heading}
            lede={achievementsSections.institutions.intro}
          />

          {/* A strip, not a second set of the homepage's cards.
              This page and the homepage were both opening with two large
              bordered cards carrying the same two names, the same role and the
              same city — the second one read as a page that had been copied.
              Here the institutions are a credential rather than the subject,
              so they are a ruled row: monogram, name, role, and the link out.
              Same facts, a quarter of the height, and no reader will think
              they have pressed back. */}
          <ul className="mt-10 border-t border-line lg:mt-12">
            {organizations.map((organization, i) => (
              <li key={organization.name} className="group/row relative border-b border-line">
                <Reveal from="scale" step={i}>
                  <div className="flex flex-col gap-4 py-7 sm:flex-row sm:items-center sm:gap-8 sm:py-8">
                    <span
                      aria-hidden="true"
                      className="w-16 shrink-0 font-display text-2xl font-semibold text-accent transition-transform duration-500 ease-editorial group-hover/row:translate-x-1"
                    >
                      {organization.shortName}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="font-display text-2xl leading-snug text-content">
                        {organization.href ? (
                          <a
                            href={organization.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="link-underline transition-colors after:absolute after:inset-0 after:content-[''] group-hover/row:text-accent"
                          >
                            {organization.name}
                            <span className="sr-only"> (opens in a new tab)</span>
                          </a>
                        ) : (
                          organization.name
                        )}
                      </p>
                    </div>

                    <p className="shrink-0 text-ui font-medium uppercase tracking-[0.08em] text-ink sm:w-56 sm:text-right lg:w-80">
                      {organization.role}
                    </p>

                    {organization.location ? (
                      <p className="shrink-0 text-sm text-content-subtle sm:w-40 sm:text-right">
                        {organization.location}
                      </p>
                    ) : null}
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>

          {statistics.length > 0 ? (
            <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-8 sm:gap-x-10 lg:grid-cols-4">
              {statistics.map((statistic, i) => (
                <Reveal from="scale"
                  key={statistic.label}
                  step={i}
                  className="border-t border-line pt-6"
                >
                  <dt className="sr-only">{statistic.label}</dt>
                  <dd>
                    <span className="block font-display text-display-xl text-content">
                      <CountUp value={statistic.value} />
                    </span>
                    {/* The homepage strip's label, so the same four figures
                        are captioned the same way wherever they appear. */}
                    <span
                      aria-hidden="true"
                      className="mt-3 block text-xs font-semibold uppercase tracking-[0.08em] text-content-subtle sm:text-eyebrow"
                    >
                      {statistic.label}
                    </span>
                  </dd>
                </Reveal>
              ))}
            </dl>
          ) : null}

        </Container>
      </Section>

      {awards.length > 0 ? (
        <Section
          tone="soft"
          index="02"
          indexLabel={distinctLabel(achievementsSections.awards.marker, achievementsSections.awards.heading)}
          accent="red"
          aria-labelledby="awards-page-heading"
        >
          <Container>
            <SectionHeading
              id="awards-page-heading"
              title={achievementsSections.awards.heading}
              accent="red"
            />

            <ul className="mt-10 border-t border-line lg:mt-12">
              {awards.map((award, i) => (
                <ListRow key={award.title}>
                  <Reveal from="left" step={i}>
                    <article className="grid gap-3 py-8 transition-[padding] group-hover/row:pl-4 sm:grid-cols-12 sm:items-baseline sm:gap-8">
                      <p className="font-display text-lg text-content-subtle transition-colors group-hover/row:text-accent sm:col-span-2">
                        {award.year}
                      </p>
                      <div className="sm:col-span-6">
                        <h3 className="font-display text-xl leading-snug text-content transition-colors group-hover/row:text-accent">
                          {award.title}
                        </h3>
                        {award.description ? (
                          <p className="mt-2 max-w-md text-sm leading-relaxed text-content-subtle">
                            {award.description}
                          </p>
                        ) : null}
                      </div>
                      <p className="text-sm text-content-subtle transition-colors group-hover/row:text-content-muted sm:col-span-4 sm:text-right">
                        {award.issuer}
                      </p>
                    </article>
                  </Reveal>
                </ListRow>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}

      {milestones.length > 0 ? (
        <Section
          index="03"
          indexLabel={distinctLabel(achievementsSections.milestones.marker, achievementsSections.milestones.heading)}
          accent="gold"
          separator="quiet"
          aria-labelledby="milestones-heading"
        >
          <Container>
            <SectionHeading
              id="milestones-heading"
              title={achievementsSections.milestones.heading}
            />

            <ol className="mt-10 lg:mt-12">
              {milestones.map((milestone, i) => (
                <li key={milestone.year} className="group/row">
                  <Reveal from="left" step={i}>
                    <div className="grid gap-4 sm:grid-cols-12 sm:gap-8">
                      <p className="font-display text-lg text-content-subtle transition-colors group-hover/row:text-accent sm:col-span-2">
                        {milestone.year}
                      </p>
                      <div className="relative pb-10 sm:col-span-10 sm:border-l sm:border-line sm:pl-10">
                        <span
                          aria-hidden="true"
                          className="absolute -left-[3px] top-2.5 hidden size-1.5 rounded-full bg-accent-solid transition-transform group-hover/row:scale-150 sm:block"
                        />
                        <h3 className="font-display text-xl leading-snug text-content transition-colors group-hover/row:text-accent">
                          {milestone.title}
                        </h3>
                        <p className="mt-3 max-w-xl text-sm leading-relaxed text-content-muted">
                          {milestone.description}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </Container>
        </Section>
      ) : null}
    </>
  );
}
