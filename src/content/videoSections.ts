import { articleItems } from "./articles";
import { mediaGroups } from "./media";
import type { MediaItem } from "./types";

/**
 * The video groups, in the order the homepage shows them: Promo Videos, Press
 * and Media, Talkshow. Their entries live on the Media page (`media.json`,
 * edited in the CMS under "Media page"), which is the one place they are
 * changed; the homepage previews them and links to each group's place on
 * /media.
 *
 * Press and Media is SUPPLIED by the owner: three television reports on the
 * Cambridge school-leadership workshop, posted to Facebook by the channels
 * themselves. Titles are the channels' own captions.
 *
 * Review is SUPPLIED by the owner: video reviews on his own YouTube channel.
 *
 * Promo Videos and Talkshow are PLACEHOLDERS until their links are supplied:
 * they hold his existing YouTube videos so the sections can be seen working.
 * Swap each `href`, `title` and `outlet` when the real links arrive. The Promo
 * Video group repeats two Talkshow videos until then.
 */
export type ShowcaseVideo = {
  title: string;
  /** Who made or aired it: shown above the title, and on a Facebook poster. */
  outlet: string;
  source: "youtube" | "facebook";
  href: string;
  /** "bn" for a Bangla title, so it is set in the Bangla face and read as such. */
  lang?: "bn";
};

export type VideoSection = {
  key: string;
  /** The group's small label beside its number. */
  label: string;
  /** The heading, with *one word* set in the accent. */
  title: string;
  /**
   * "feature" shows one large player; "grid" shows cards, three across; "pair"
   * shows them two across, like the Past events cards (Review).
   */
  layout: "feature" | "grid" | "pair";
  videos: ShowcaseVideo[];
  /** Newspaper and magazine items, listed after the videos (Press and Media only). */
  articles: MediaItem[];
  /**
   * Shown in the empty second place while there is only one video (Review), so
   * the group reads as one that is still growing. Absent: no placeholder.
   */
  placeholder?: string;
};

type Group = {
  marker: string;
  heading: string;
  videos: (typeof mediaGroups)["promo"]["videos"];
};

const toSection = (
  key: string,
  group: Group,
  layout: VideoSection["layout"],
  articles: MediaItem[] = [],
): VideoSection => ({
  key,
  label: group.marker,
  title: group.heading,
  layout,
  videos: group.videos.map(({ lang, ...video }) => ({ ...video, ...(lang ? { lang } : {}) })),
  articles,
});

export const videoSections: VideoSection[] = [
  toSection("promo", mediaGroups.promo, mediaGroups.promo.layout),
  toSection("press", mediaGroups.press, mediaGroups.press.layout, articleItems),
  toSection("talkshow", mediaGroups.talkshow, mediaGroups.talkshow.layout),
];

/**
 * Review is not in the list above on purpose: the homepage places it by name
 * (fourth, where the Leadership section used to be) rather than after the
 * other video bands, and it keeps clear of their alternating tones.
 */
export const reviewSection: VideoSection = {
  ...toSection("review", mediaGroups.review, "pair"),
  ...(mediaGroups.review.placeholder ? { placeholder: mediaGroups.review.placeholder } : {}),
};
