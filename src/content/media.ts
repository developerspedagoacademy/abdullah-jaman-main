import { z } from "zod";

import { optionalText, picture, readContent, sectionText, seoText, text } from "@/lib/cms";
import mediaData from "@/lib/data/media.json";
import { videoSource } from "@/lib/video";
import { mediaItem } from "./articles";
import { photos } from "./photos";
import type { ImageAsset, MediaItem } from "./types";

/** A cleared "this title is in Bangla" choice comes back as "" or null: no language. */
const noneIfBlank = (value: unknown) => (value === "" || value === null ? undefined : value);

/**
 * Whether a video plays in YouTube's or Facebook's player comes from its link
 * (see videoSource): a separate setting could disagree with the link and leave
 * a player that plays nothing. A "source" left in older content is ignored.
 */
const showcaseVideo = z
  .object({
    title: text,
    outlet: text,
    href: text,
    lang: z.preprocess(noneIfBlank, z.enum(["bn"]).optional()),
  })
  .transform((video, context) => {
    const source = videoSource(video.href);
    if (!source) {
      context.addIssue({
        code: "custom",
        path: ["href"],
        message: "must be a YouTube or Facebook video's web address",
      });
      return z.NEVER;
    }
    return { ...video, source };
  });

/** One of the three video groups: Promo Videos, Press and Media, Talkshow. */
const videoGroup = z.object({
  marker: text,
  heading: text,
  layout: z.enum(["feature", "grid"]),
  videos: z.array(showcaseVideo).default([]),
});

/**
 * Review: video reviews, shown two to a row like the Past events cards. It has
 * no layout choice (always two across) and an optional `placeholder`, the quiet
 * "more soon" tile that fills the second place while there is only one video,
 * so a lone review does not read as the whole collection.
 */
const reviewGroup = z.object({
  marker: text,
  heading: text,
  placeholder: optionalText,
  videos: z.array(showcaseVideo).default([]),
});

/**
 * src/lib/data/media.json, edited in the CMS under "Media page". It is the
 * single source for the five groups the page is made of and the homepage
 * sections that preview them: Past events, Promo Videos, Press and Media,
 * Talkshow, Review. The homepage reads the same groups (see
 * ./videoSections.ts and ./pastEvents.ts) and links to each group's place on
 * this page.
 */
const media = readContent(
  "media.json",
  z.object({
    intro: z.object({ eyebrow: text, headline: text, lede: text }),
    pastEvents: z.object({
      marker: text,
      heading: text,
      events: z.array(z.object({ title: text, date: text, venue: optionalText, image: picture })).default([]),
    }),
    promo: videoGroup,
    // The newspaper and magazine items shown after its videos are not here:
    // they are edited on the Articles page (see ./articles.ts).
    press: videoGroup,
    talkshow: videoGroup,
    review: reviewGroup,
    publications: z.array(mediaItem).default([]),
    sections: z.object({ publications: sectionText }),
    seo: seoText,
  }),
  mediaData,
);

/**
 * VERIFIED — one item, with a live URL.
 *
 * LinkedIn activity is deliberately not listed. Sharing a post is not a
 * publication, and the available profile data does not let the rest of that
 * activity be classified with confidence.
 */

export const mediaIntro = media.intro;

/**
 * The photograph the page opens on: the teacher-training frame, which used to
 * be the homepage Leadership section's picture. Its own slot in photos.json, so
 * the crop (weighted left, where he stands) is set apart from the homepage's.
 * It opens the Media masthead on its right-hand side, or as a band under the
 * heading on phones and tablets, so he is not under the heading's wash.
 */
export const mediaFeature: ImageAsset = photos.mediaFeature;

export const mediaSeo = media.seo;

export const mediaSections = media.sections;

/** The five groups, as the CMS saves them. The homepage reads these too. */
export const mediaGroups = {
  pastEvents: media.pastEvents,
  promo: media.promo,
  press: media.press,
  talkshow: media.talkshow,
  review: media.review,
};

/** Articles, research, reports and other published writing. Renders only when it has entries. */
export const publications: MediaItem[] = media.publications satisfies MediaItem[];
