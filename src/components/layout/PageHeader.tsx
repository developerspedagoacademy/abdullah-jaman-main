import Image from "next/image";

import { Container } from "./Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Figure } from "@/components/ui/Figure";
import { GeometricPattern } from "@/components/ui/GeometricPattern";
import { GeometricStar } from "@/components/ui/GeometricStar";
import { ImageReveal } from "@/components/ui/ImageReveal";
import { emphasise } from "@/lib/emphasis";
import { cn } from "@/lib/cn";
import type { ImageAsset } from "@/content/types";

/**
 * How a page opens.
 *
 * `navy` is the default and the quiet one. `photo` runs a photograph full
 * bleed behind the title (Leadership and Media both open this way; Leadership
 * adds `photoBand`, Media `photoAside`). `arch` sets one into the masthead
 * beside it.
 * `ornament` is navy with the lattice's own figure at display size beside the
 * title, for the page that has no photograph of its own to open on.
 * `plain` is the small one: a white strip with the title and one line beside
 * it, no picture, for a page whose content should start under the fold's first
 * glance (Books).
 */
type Variant = "navy" | "photo" | "arch" | "ornament" | "plain";

type PageHeaderProps = {
  eyebrow: string;
  title: string;
  lede?: string;
  variant?: Variant;
  /** Required by `photo` and `arch`. */
  image?: ImageAsset;
  /** Adds the geometric layer. On for `navy` and `arch`; never over a photo. */
  pattern?: boolean;
  /**
   * For `photo`: keep the photograph out from under the text. From `lg` up it
   * is held to the right-hand side (about half the width), fading into the
   * navy on its left, with the title to the left of it. Below `lg`, where the
   * text runs the full width, it is a band under the text that fades up into
   * the navy. For a picture whose subject stands at its left, where the
   * full-width masthead's dark left side would hide him; the usual photograph
   * has its subject on the right and does not need it.
   */
  photoAside?: boolean;
  /**
   * For `photo`: show the photograph as a band under the text below `lg`, and
   * full bleed behind it from `lg` up, as usual. For a picture whose subject
   * stands on the right: from `lg` the title only fills the left half and the
   * subject shows, but below it the text runs the full width, the wash behind
   * it is at its heaviest, and the picture turns into a dark smudge. The band
   * gives it a clear strip of its own instead.
   */
  photoBand?: boolean;
};

/** Where `photoAside` puts the picture, and the wash that feathers its edge. */
const ASIDE_BOX =
  "inset-x-0 bottom-0 h-56 sm:h-64 lg:inset-y-0 lg:left-auto lg:h-auto lg:w-[46%]";

/** Where `photoBand` puts it: the same band below `lg`, the whole masthead from it. */
const BAND_BOX = "inset-x-0 bottom-0 h-56 sm:h-64 lg:inset-0 lg:h-auto";

/**
 * The masthead an inner page opens with.
 *
 * Every page used to open on the same pale band with the heading left and the
 * lede right, which made six pages that say very different things look like
 * six instances of one template. They share a rhythm now — eyebrow, title,
 * lede, in that order and at those sizes — and nothing else. Leadership and
 * Media open on their own photograph; Books opens on the arch; Achievements,
 * which has no picture of its own, opens on the lattice's figure.
 *
 * The photographic variants are why `--scrim` exists. A masthead carries a
 * display-sized heading over an image whose brightness nobody controls, so the
 * wash under it is not a mood — it is the thing that guarantees the title can
 * be read.
 */
export function PageHeader({
  eyebrow,
  title,
  lede,
  variant = "navy",
  image,
  pattern = false,
  photoAside = false,
  photoBand = false,
}: PageHeaderProps) {
  const onDark = variant === "photo" || variant === "navy" || variant === "ornament";

  const heading = (
    <>
      <div className="animate-rise">
        <Eyebrow tone={onDark ? "inverse" : "base"} pill>
          {eyebrow}
        </Eyebrow>
      </div>
      <h1
        className={cn(
          "animate-rise mt-7 text-display-xl",
          onDark ? "text-on-inverse" : "text-content",
        )}
        style={{ animationDelay: "80ms" }}
      >
        {emphasise(title)}
      </h1>
      <span
        aria-hidden="true"
        data-tone={onDark ? "inverse" : "base"}
        className="title-rule mt-6 block h-[3px] w-28 rounded-full sm:w-36"
      />
      {lede ? (
        <p
          className={cn(
            "animate-rise mt-6 max-w-2xl text-lede",
            onDark ? "text-on-inverse-muted" : "text-content-muted",
          )}
          style={{ animationDelay: "160ms" }}
        >
          {lede}
        </p>
      ) : null}
    </>
  );

  if (variant === "plain") {
    // One column, everything on the same left edge: the label, the title, and
    // the line under it. Two columns here left the title and its sentence
    // floating apart, and pushed the books down the screen.
    return (
      <div className="border-b border-line-card bg-surface">
        <Container className="pb-8 pt-9 sm:pb-9 sm:pt-11 lg:pt-12">
          <div className="animate-rise">
            <Eyebrow pill>{eyebrow}</Eyebrow>
          </div>
          <h1 className="animate-rise mt-5 text-display-lg text-content" style={{ animationDelay: "80ms" }}>
            {emphasise(title)}
          </h1>
          {lede ? (
            <p
              className="animate-rise mt-4 max-w-2xl text-base leading-relaxed text-content-muted"
              style={{ animationDelay: "160ms" }}
            >
              {lede}
            </p>
          ) : null}
        </Container>
      </div>
    );
  }

  if (variant === "photo" && image) {
    // Both put the picture in a band under the text below `lg`; they differ in
    // what happens from `lg` up.
    const bandBelow = photoAside || photoBand;
    const box = photoAside ? ASIDE_BOX : photoBand ? BAND_BOX : "inset-0";
    const wash = photoAside ? "scrim-aside" : photoBand ? "scrim-band" : "";

    return (
      <div className="relative isolate overflow-hidden bg-scrim">
        {/* The picture's own box: the whole masthead, or a band along its foot
            below `lg` (`photoAside`, `photoBand`) and, from `lg` up, its right
            ~46% (`photoAside`) or the whole masthead again (`photoBand`). The
            wash below shares the box, so its fade lands on the picture's edge
            and not on the masthead's. */}
        <div className={cn("absolute -z-20", box)}>
          <Image
            src={image.src}
            alt=""
            fill
            priority
            sizes={photoAside ? "(min-width: 1024px) 46vw, 100vw" : "100vw"}
            className="object-cover"
            style={image.position ? { objectPosition: image.position } : undefined}
          />
        </div>
        <span aria-hidden="true" className={cn("scrim-page pointer-events-none absolute -z-10", wash, box)} />
        <Container
          className={cn(
            "relative pt-14 sm:pt-20 lg:pb-20 lg:pt-24",
            // Below lg the band sits under the text, so the text leaves room for it.
            bandBelow ? "pb-[17rem] sm:pb-[19rem]" : "pb-14 sm:pb-16",
          )}
        >
          <div className={cn("max-w-3xl", photoAside && "lg:max-w-[30rem] xl:max-w-xl")}>{heading}</div>
        </Container>
      </div>
    );
  }

  if (variant === "arch" && image) {
    return (
      <div className="geo-parallax-host relative isolate overflow-hidden border-b border-line-accent bg-surface-ivory">
        <GeometricPattern fade="radial" parallax className="-z-10" />
        <Container className="relative pb-12 pt-10 sm:pb-14 sm:pt-14 lg:pb-16 lg:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">{heading}</div>
            <div className="lg:col-span-5">
              <div className="mx-auto w-full max-w-xs lg:max-w-none">
                <ImageReveal>
                  <Figure
                    image={image}
                    ratio="1 / 1"
                    priority
                    frame="none"
                    className="overflow-hidden rounded-figure"
                    sizes="(min-width: 1024px) 38vw, (min-width: 640px) 20rem, 80vw"
                  />
                </ImageReveal>
              </div>
            </div>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="geo-parallax-host relative isolate overflow-hidden bg-surface-inverse text-on-inverse">
      {pattern || variant === "ornament" ? (
        <GeometricPattern
          intensity="soft"
          size={variant === "ornament" ? "xl" : "field"}
          fade="radial"
          parallax
          className="-z-10"
        />
      ) : null}
      <Container className="relative pb-12 pt-10 sm:pb-14 sm:pt-14 lg:pb-16 lg:pt-20">
        {/* In the masthead's empty half, not over the title: above it, the
            figure pushed the page's name down and its own margin kept it off
            the left edge everything else starts on. Below `lg` the text runs
            the full width, so there is no half to put it in. */}
        {variant === "ornament" ? (
          <GeometricStar className="animate-rise pointer-events-none absolute right-10 top-1/2 hidden size-72 -translate-y-1/2 text-accent-on-inverse/60 [stroke-width:0.6] lg:block" />
        ) : null}
        <div className="max-w-3xl">{heading}</div>
      </Container>
    </div>
  );
}
