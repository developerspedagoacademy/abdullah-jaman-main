import { mediaGroups } from "./media";
import type { ImageAsset } from "./types";

/**
 * Events that have already happened, shown in their own homepage section and
 * as the first group on the Media page.
 *
 * The entries live on the Media page (`src/lib/data/media.json`), which the CMS
 * at /admin edits. Each began as a banner in the slider at the top of the page
 * (see ./banners.ts); once an event's day has passed its banner moves here,
 * newest first, so the artwork stays on the site as a record.
 */
export type PastEvent = {
  title: string;
  /** When it took place, as a reader would say it. */
  date: string;
  /** Where, when the banner names a venue. */
  venue?: string;
  /** The banner artwork, unchanged. Its alt text carries the full details. */
  image: ImageAsset;
};

export const pastEvents: PastEvent[] = mediaGroups.pastEvents.events;

/** The section's small label and heading. */
export const pastEventsSection = {
  marker: mediaGroups.pastEvents.marker,
  heading: mediaGroups.pastEvents.heading,
};
