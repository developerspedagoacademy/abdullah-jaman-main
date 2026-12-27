import Image from "next/image";

import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { Card } from "@/components/ui/Card";
import { Carousel } from "@/components/ui/Carousel";
import { Reveal } from "@/components/ui/Reveal";
import { SectionAction } from "@/components/ui/SectionAction";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SectionLink } from "@/components/ui/SectionLink";
import { pastEvents, pastEventsSection } from "@/content/pastEvents";
import { distinctLabel } from "@/lib/emphasis";

/**
 * Events that have taken place, moved down from the banner slider once their
 * day passed. Each card is the original banner, shown whole (never cropped,
 * since the words are set into the artwork), with its date and venue beneath.
 *
 * The Media page lays every event out in a grid. The homepage passes `slider`
 * instead, so the list can grow without the page growing.
 */
export function PastEvents({
  index,
  tone = "soft",
  id,
  slider = false,
  viewAll,
  divider,
}: {
  index?: string;
  tone?: "base" | "soft";
  /** Makes the section a target for a link such as /media#media-past-events. */
  id?: string;
  /** Show every event in a slider (the homepage) rather than a grid. */
  slider?: boolean;
  viewAll?: { href: string; label: string };
  /** Pass false for the first section under a page header. */
  divider?: boolean;
}) {
  if (pastEvents.length === 0) return null;

  const cards = pastEvents.map((event) => (
    <Card key={event.title} as="article" padding="none" hover="quiet" className="flex h-full flex-col">
      <div className="overflow-hidden rounded-t-[calc(var(--radius-card)-1px)]">
        <Image
          src={event.image.src}
          alt={event.image.alt}
          width={event.image.width}
          height={event.image.height}
          sizes="(min-width: 640px) 50vw, 100vw"
          className="h-auto w-full"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-eyebrow font-semibold uppercase text-ink">{event.date}</p>
        <h3 className="mt-3 font-display text-2xl leading-snug text-content">{event.title}</h3>
        {event.venue ? <p className="mt-2 text-sm leading-relaxed text-content-subtle">{event.venue}</p> : null}
      </div>
    </Card>
  ));

  return (
    <Section
      id={id}
      className={id ? "scroll-mt-28" : undefined}
      divider={divider}
      index={index}
      indexLabel={distinctLabel(pastEventsSection.marker, pastEventsSection.heading)}
      tone={tone}
      accent="red"
      spacing="tight"
      aria-labelledby="past-events-heading"
    >
      <Container>
        <SectionHeading
          id="past-events-heading"
          title={pastEventsSection.heading}
          accent="red"
          aside={viewAll ? <SectionLink href={viewAll.href}>{viewAll.label}</SectionLink> : undefined}
        />

        {slider ? (
          <Reveal className="mt-8 block lg:mt-10">
            <Carousel label="Past events" itemLabel="event" perView={2}>
              {cards}
            </Carousel>
          </Reveal>
        ) : (
          <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:mt-10 lg:gap-8">
            {cards.map((card, i) => (
              <li key={i} className="min-w-0">
                <Reveal step={i} className="block h-full">
                  {card}
                </Reveal>
              </li>
            ))}
          </ul>
        )}

        {viewAll ? <SectionAction href={viewAll.href}>{viewAll.label}</SectionAction> : null}
      </Container>
    </Section>
  );
}
