import { Award, BookOpen, GraduationCap, Star } from "lucide-react";
import type { ReactNode } from "react";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Figure } from "@/components/ui/Figure";
import { GeometricPattern } from "@/components/ui/GeometricPattern";
import { ImageReveal } from "@/components/ui/ImageReveal";
import { statistics } from "@/content/achievements";
import { hero, heroPhoto } from "@/content/profile";
import { site } from "@/content/site";

/**
 * The hero opens on navy, which is the single biggest thing the page does.
 *
 * A personal site whose first screen is the brand colour states what it is
 * before a word of it is read; one that opens on paper waits to be read
 * before it says anything. It also gives the lattice somewhere to be plainly
 * visible at the top of the site rather than halfway down it.
 */
export function Hero() {
  const image = heroPhoto;
  // The key figure an editor switched on for the photo (Achievements page),
  // not one found by its wording, which an editor may change.
  const experience = statistics.find((s) => s.yearsBadge);

  return (
    <section className="geo-parallax-host relative isolate overflow-hidden bg-surface-inverse pb-16 pt-10 text-on-inverse sm:pb-20 sm:pt-14 lg:pb-20 lg:pt-16">
      {/* Large, and deliberately cut off. The figure runs past the top and the
          right of the band, so what shows is part of something bigger rather
          than a tile repeating politely inside its box — the section's own
          `overflow-hidden` is what does the cropping. */}
      <GeometricPattern
        intensity="soft"
        size="xl"
        fade="radial"
        parallax
        className="inset-auto -right-24 -top-28 -z-10 h-[150%] w-[78%]"
      />

      <Container>
        {/* Three grid items, not two columns. On phones they stack as name and
            title, then the photograph, then the rest, so his face is on the
            first screen. From `sm` up the text halves share the left column
            and the photograph spans both rows on the right, exactly as before. */}
        <div className="grid gap-10 md:grid-cols-12 md:grid-rows-[auto_auto] md:gap-x-10 md:gap-y-0 lg:gap-x-12">
          <div className="md:col-span-7 md:self-end lg:pr-8">
            <div className="animate-rise">
              <Eyebrow tone="inverse" drawRule={false}>{hero.eyebrow}</Eyebrow>
            </div>

            <h1
              className="animate-rise mt-7 text-display-2xl text-on-inverse"
              style={{ animationDelay: "80ms" }}
            >
              {site.name}
            </h1>

            <p
              className="animate-rise mt-7 max-w-xl font-display text-display-md font-semibold text-accent-on-inverse"
              style={{ animationDelay: "160ms" }}
            >
              {hero.headline}
            </p>
          </div>

          <div className="order-3 md:order-none md:col-span-7 md:col-start-1 md:row-start-2 md:self-start lg:pr-8">
            <p
              className="animate-rise max-w-xl text-lede text-on-inverse-muted md:mt-7"
              style={{ animationDelay: "240ms" }}
            >
              {hero.lede}
            </p>

            <div
              className="animate-rise mt-11 flex flex-col gap-3.5 md:flex-row md:items-center md:gap-4"
              style={{ animationDelay: "320ms" }}
            >
              <Button href={hero.primaryCta.href} variant="primary" size="lg" className="whitespace-nowrap">
                {hero.primaryCta.label}
              </Button>
              <Button
                href={hero.secondaryCta.href}
                variant="secondaryInverse"
                size="lg"
                className="whitespace-nowrap"
              >
                {hero.secondaryCta.label}
              </Button>
            </div>

            {/* One credential line as a rule under the buttons: where the work
                has been done, as plain text, so the institutions read as facts
                rather than as categories the page has been filed under. What
                he studied sits on the photograph, in its floating cards. */}
            <div
              className="animate-rise mt-10 border-t border-line-inverse pt-6 text-sm leading-relaxed text-on-inverse-muted"
              style={{ animationDelay: "400ms" }}
            >
              <Facts items={hero.credentials} />
            </div>
          </div>

          <div className="order-2 md:order-none md:col-span-5 md:col-start-8 md:row-span-2 md:row-start-1 md:self-center">
            {/* The photograph as a card: all four corners rounded and his name
                set into the navy foot, with four floating badges carrying
                verified facts from his founder page. How many show depends on
                the room: phones get two (experience and Cambridge), tablets
                add Dhaka University on the left, and Al Madinah, a size
                smaller and hanging off the right edge, joins only from `lg`,
                where the photograph is wide enough for it to clear his face.
                Experience leads top left (top right on phones) and Cambridge
                sits bottom right. The badges bob slowly, each on its own
                timing; all of that motion is `motion-safe:`, so reduced
                motion gets them still. Nothing sits behind the photograph:
                no glow, ring or brackets. */}
            <div className="relative mx-auto max-w-[18rem] px-3 sm:max-w-[22rem] md:max-w-none md:px-0">
              <div className="relative">
                <ImageReveal className="rounded-3xl">
                  <Figure
                    image={image}
                    ratio={`${image.width} / ${image.height}`}
                    priority
                    frame="none"
                    className="overflow-hidden rounded-3xl shadow-panel"
                    sizes="(min-width: 1024px) 38vw, (min-width: 640px) 36vw, 90vw"
                  />
                </ImageReveal>

                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 px-6 pb-14 md:px-5 md:pb-14 lg:px-8 lg:pb-16">
                  <p className="font-display text-2xl font-bold leading-tight text-white lg:text-3xl">
                    {site.name}
                  </p>
                  <p className="mt-1 text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-white/80">
                    {hero.headline}
                  </p>
                </div>
              </div>

              {experience ? (
                <div
                  className="animate-rise absolute -top-3 right-0 md:-left-4 md:right-auto md:top-[6%] lg:-left-8 xl:-left-10"
                  style={{ animationDelay: "520ms" }}
                >
                  <Badge
                    icon={<Star aria-hidden="true" className="size-3.5 lg:size-4" strokeWidth={2} />}
                    tint="bg-[#fde7e3] text-[#ef3e26]"
                    title={`${experience.value} Years`}
                    subtitle={hero.chips.experience}
                    float="motion-safe:animate-float"
                  />
                </div>
              ) : null}

              <div
                className="animate-rise absolute hidden lg:-right-12 lg:top-[22%] lg:block xl:-right-14"
                style={{ animationDelay: "600ms" }}
              >
                <Badge
                  icon={<Award aria-hidden="true" className="size-3 md:size-3.5" strokeWidth={2} />}
                  tint="bg-[#f6ecd6] text-[#a07a2c]"
                  title={hero.chips.scholar.title}
                  subtitle={hero.chips.scholar.subtitle}
                  float="motion-safe:animate-float-mid"
                  small
                />
              </div>

              <div
                className="animate-rise absolute -left-1 top-[51%] hidden sm:block md:-left-4 md:top-[50%] lg:-left-8 lg:top-[52%] xl:-left-10"
                style={{ animationDelay: "640ms" }}
              >
                <Badge
                  icon={<GraduationCap aria-hidden="true" className="size-3.5 lg:size-4" strokeWidth={2} />}
                  tint="bg-[#e2f3ea] text-[#1f7a4d]"
                  title={hero.chips.university.title}
                  subtitle={hero.chips.university.subtitle}
                  float="motion-safe:animate-float"
                />
              </div>

              <div
                className="animate-rise absolute -bottom-4 right-0 md:-right-4 lg:-right-8 xl:-right-10"
                style={{ animationDelay: "680ms" }}
              >
                <Badge
                  icon={<BookOpen aria-hidden="true" className="size-3.5 lg:size-4" strokeWidth={2} />}
                  tint="bg-[#e4eaf6] text-[#244092]"
                  title={hero.chips.cambridge.title}
                  subtitle={hero.chips.cambridge.subtitle}
                  float="motion-safe:animate-float-late"
                />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

/** A floating fact card on the hero photograph. */
function Badge({
  icon,
  tint,
  title,
  subtitle,
  float,
  small = false,
}: {
  icon: ReactNode;
  tint: string;
  title: string;
  subtitle: string;
  /** The bobbing animation, already behind `motion-safe:`. */
  float: string;
  /** A size down at every breakpoint, for the badge that sits by his face. */
  small?: boolean;
}) {
  if (small) {
    return (
      <div
        className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-white px-2 py-1 shadow-panel sm:gap-2 sm:rounded-xl sm:px-2.5 sm:py-1.5 ${float}`}
      >
        <span className={`flex size-5 shrink-0 items-center justify-center rounded-md sm:size-6 lg:size-7 ${tint}`}>
          {icon}
        </span>
        <span className="leading-tight">
          <span className="block text-[0.62rem] font-bold text-[#1e2a42] sm:text-[0.7rem] lg:text-xs">{title}</span>
          <span className="block text-[0.56rem] text-[#5a6682] sm:text-[0.62rem] lg:text-[0.68rem]">{subtitle}</span>
        </span>
      </div>
    );
  }

  return (
    <div
      // Compact until `lg`: below it the photograph is narrow, and four
      // full-size badges would cover the face.
      className={`flex items-center gap-2 whitespace-nowrap rounded-xl bg-white px-2.5 py-1.5 shadow-panel lg:gap-3 lg:rounded-2xl lg:px-4 lg:py-3 ${float}`}
    >
      <span className={`flex size-7 shrink-0 items-center justify-center rounded-lg lg:size-9 ${tint}`}>
        {icon}
      </span>
      <span className="leading-tight">
        <span className="block text-xs font-bold text-[#1e2a42] lg:text-[0.95rem]">{title}</span>
        <span className="block text-[0.68rem] text-[#5a6682] lg:text-xs">{subtitle}</span>
      </span>
    </div>
  );
}

/**
 * A line of short facts separated by dots. Each fact is kept whole, so a long
 * line wraps between them rather than through the middle of a name; the dot
 * trails its fact, so a wrapped line never opens with one.
 */
function Facts({ items }: { items: readonly string[] }) {
  return (
    <p>
      {items.map((entry, i) => (
        <span key={entry}>
          <span className="whitespace-nowrap">
            {entry}
            {i < items.length - 1 ? (
              <span aria-hidden="true" className="pl-2 pr-1 text-accent-on-inverse">
                &middot;
              </span>
            ) : null}
          </span>
          {i < items.length - 1 ? " " : null}
        </span>
      ))}
    </p>
  );
}
