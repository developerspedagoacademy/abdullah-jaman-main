import type { ReactNode } from "react";

import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { PressCard } from "@/components/media/PressCard";
import { VideoPlayer } from "@/components/media/VideoPlayer";
import { Card } from "@/components/ui/Card";
import { Carousel } from "@/components/ui/Carousel";
import { Reveal } from "@/components/ui/Reveal";
import { SectionAction } from "@/components/ui/SectionAction";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SectionLink } from "@/components/ui/SectionLink";
import type { ShowcaseVideo, VideoSection } from "@/content/videoSections";
import { cn } from "@/lib/cn";
import { distinctLabel } from "@/lib/emphasis";

type Tone = "base" | "soft" | "inverse";

/**
 * One of the video groups: Promo Videos, Press and Media, Talkshow, Review. A
 * "feature" section is one large player on the navy band; a "grid" section is
 * cards, one, two or three across as the width allows; a "pair" section (Review)
 * is the same card laid two across, with the Past events cards' quiet hover. Every
 * player loads only when pressed; see VideoPlayer. Press and Media also carries
 * newspaper and magazine items, which are cards in the same list, after the videos.
 *
 * It serves two pages. The Media page lays every card out in the grid and
 * gives the section an `id` to scroll to. The homepage passes `slider`, which
 * puts every card in a slider instead, so a group can grow without the page
 * growing, and a "View all" button (`viewAll`) to the group's place on /media.
 */
export function VideoShowcase({
  section,
  index,
  tone = "base",
  id,
  slider = false,
  viewAll,
  divider,
}: {
  section: VideoSection;
  index?: string;
  tone?: Tone;
  /** Makes the section a target for a link such as /media#media-promo. */
  id?: string;
  /** Show every card in a slider (the homepage) rather than a grid. */
  slider?: boolean;
  viewAll?: { href: string; label: string };
  /** Pass false for the first section under a page header. */
  divider?: boolean;
}) {
  const { videos, articles } = section;
  if (videos.length === 0 && articles.length === 0) return null;
  const inverse = tone === "inverse";
  const headingId = `${section.key}-videos-heading`;
  const feature = section.layout === "feature";
  const pair = section.layout === "pair";

  const cards = [
    ...videos.map((video) =>
      feature ? (
        <Feature key={video.href} video={video} />
      ) : (
        <VideoTile key={video.href} video={video} quiet={pair} inverse={inverse} />
      ),
    ),
    ...articles.map((item) => <PressCard key={item.title} item={item} stretch={slider} />),
  ];

  // While there is a single video, its neighbour is a quiet "more soon" tile,
  // so the group reads as a collection still filling up rather than as one
  // video with a blank beside it. It leaves by itself with the second video.
  const soon =
    pair && videos.length === 1 && section.placeholder ? (
      <MoreSoon tone={inverse ? "inverse" : "base"}>{section.placeholder}</MoreSoon>
    ) : null;

  const sectionTone = inverse ? "inverse" : "base";
  const link = viewAll ? (
    <SectionLink href={viewAll.href} tone={sectionTone}>
      {viewAll.label}
    </SectionLink>
  ) : null;
  const linkBelow = viewAll ? (
    <SectionAction href={viewAll.href} tone={sectionTone}>
      {viewAll.label}
    </SectionAction>
  ) : null;

  // One review and nothing to put beside it: the heading takes the empty half
  // instead, and the video is given the width. It goes back to two across by
  // itself when a second review, or a placeholder message, is added.
  const alone = pair && cards.length === 1 && !soon;

  return (
    <Section
      id={id}
      className={id ? "scroll-mt-28" : undefined}
      divider={divider}
      index={index}
      indexLabel={distinctLabel(section.label, section.title)}
      tone={tone}
      accent={inverse ? "gold" : "red"}
      spacing="tight"
      aria-labelledby={headingId}
    >
      <Container>
        {alone ? (
          <div className="grid gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-14">
            {/* The link is beside the heading on a tablet, as in every other
                section, and under it once the two share the narrow column. */}
            <div className="sm:flex sm:items-center sm:justify-between sm:gap-8 lg:col-span-4 lg:block">
              <SectionHeading id={headingId} title={section.title} tone={sectionTone} />
              {link ? <Reveal className="hidden shrink-0 sm:-my-2 sm:block lg:mb-0 lg:mt-8">{link}</Reveal> : null}
            </div>
            <Reveal from="scale" className="block min-w-0 lg:col-span-8">
              {cards[0]}
            </Reveal>
          </div>
        ) : (
          <SectionHeading id={headingId} title={section.title} tone={sectionTone} aside={link} />
        )}

        {alone ? null : slider ? (
          <Reveal className="mt-8 block lg:mt-10">
            <Carousel
              label={section.label}
              itemLabel="item"
              perView={feature ? 1 : pair ? 2 : 3}
              autoplay={false}
              tone={sectionTone}
              filler={soon}
            >
              {cards}
            </Carousel>
          </Reveal>
        ) : feature ? (
          <>
            {videos[0] ? (
              <Reveal from="scale" className="mt-8 block lg:mt-10">
                <Feature video={videos[0]} />
              </Reveal>
            ) : null}
            {articles.length > 0 ? <Grid className={videos[0] ? "mt-10" : undefined}>{articles.map((item) => <PressCard key={item.title} item={item} />)}</Grid> : null}
          </>
        ) : (
          <Grid columns={pair || cards.length === 4 ? 2 : 3}>{soon ? [...cards, soon] : cards}</Grid>
        )}

        {linkBelow}
      </Container>
    </Section>
  );
}

/**
 * Cards in rows, as the width allows: one on a phone, two from `sm`, and three
 * from `lg`. A pair section such as Review stays at two, and so does a group of
 * exactly four, which would otherwise leave one card alone on a second row.
 */
function Grid({ children, className, columns = 3 }: { children: ReactNode[]; className?: string; columns?: 2 | 3 }) {
  return (
    <ul
      className={cn(
        "mt-8 grid gap-6 sm:grid-cols-2 lg:mt-10 lg:gap-8",
        columns === 3 && "lg:grid-cols-3",
        className,
      )}
    >
      {children.map((child, i) => (
        <li key={i} className="min-w-0">
          <Reveal step={i} className="block h-full">
            {child}
          </Reveal>
        </li>
      ))}
    </ul>
  );
}

/** The single large player: framed in brass, with its caption beneath. */
function Feature({ video }: { video: ShowcaseVideo }) {
  return (
    <figure className="mx-auto max-w-5xl">
      <div className="overflow-hidden rounded-panel shadow-panel ring-1 ring-accent-on-inverse/40">
        <VideoPlayer video={video} size="feature" sizes="(min-width: 1024px) 64rem, 100vw" />
      </div>
      <figcaption className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <span
          lang={video.lang}
          className={cn("font-display text-2xl text-on-inverse sm:text-3xl", video.lang === "bn" && "font-bangla")}
        >
          {video.title}
        </span>
        <span className="text-eyebrow font-semibold uppercase text-accent-on-inverse">{video.outlet}</span>
      </figcaption>
    </figure>
  );
}

/**
 * A card: the player on top, the outlet and title under it. `quiet` is the Past
 * events cards' hover (no lift), for the two-across Review cards.
 */
function VideoTile({
  video,
  quiet = false,
  inverse = false,
}: {
  video: ShowcaseVideo;
  quiet?: boolean;
  /** On the navy band. */
  inverse?: boolean;
}) {
  return (
    <Card
      as="article"
      padding="none"
      hover={quiet ? "quiet" : "lift"}
      className={cn(
        "flex h-full flex-col",
        // On navy the card's white fill shows through its faint border as a hard
        // white line around the picture. There the fill stops inside the border
        // and a soft ring draws the edge, so a poster that is itself navy (a
        // Facebook video, or a thumbnail that did not load) still has one.
        inverse && "bg-clip-padding ring-1 ring-on-inverse/20",
      )}
    >
      {/* One pixel inside the card's own radius, because it sits inside the
          card's border: at the same radius the fill shows at the corners. */}
      <div className="overflow-hidden rounded-t-[calc(var(--radius-card)-1px)]">
        <VideoPlayer
          video={video}
          sizes={
            quiet
              ? "(min-width: 1024px) 50vw, (min-width: 640px) 50vw, 100vw"
              : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          }
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-eyebrow font-semibold uppercase text-ink">
          {video.outlet}
          {video.outlet !== "YouTube" ? (
            <span className="text-content-subtle"> · {video.source === "facebook" ? "Facebook" : "YouTube"}</span>
          ) : null}
        </p>
        <h3
          lang={video.lang}
          className={cn(
            "mt-3 leading-snug text-content",
            video.lang === "bn" ? "font-bangla text-xl" : "font-display text-2xl",
          )}
        >
          {video.title}
        </h3>
      </div>
    </Card>
  );
}

/** A card-sized dashed tile that holds the place of the next video. */
function MoreSoon({ children, tone }: { children: ReactNode; tone: "base" | "inverse" }) {
  return (
    <div
      className={cn(
        "flex h-full min-h-48 items-center justify-center rounded-card border border-dashed p-8 text-center font-display text-2xl leading-snug",
        tone === "inverse"
          ? "border-on-inverse/30 text-on-inverse-muted"
          : "border-line-strong text-content-subtle",
      )}
    >
      <p>{children}</p>
    </div>
  );
}
