import { z } from "zod";

import { optionalText, picture, readContent } from "@/lib/cms";
import photosData from "@/lib/data/photos.json";

/**
 * The photographs the pages use, one named slot for each, edited in the CMS
 * under "Site photos". A slot holds the file, its description for screen
 * readers and, rarely, where to centre the crop. Sizes are read from the files.
 *
 * Notes on individual slots (the slot is chosen by the page, so a replacement
 * should suit the same place):
 *  - portrait and heroPhoto are the speaking frame, shown whole at its own ratio.
 *  - aboutFeature has its subjects across the lower half, so its crop is weighted low.
 *  - leadershipSecondary is shown square, weighted to the top of the frame.
 *  - leadershipFeature runs full width behind the Leadership page's title from lg
 *    up, and is a band under the heading below it (PageHeader `photoBand`). It is
 *    a wide short strip either way: its crop is weighted to the top and the
 *    right, where his head is, so it never cuts it off (see `position` in
 *    photos.json).
 *  - mediaFeature (the teacher-training frame) opens the Media page: on the
 *    right of the masthead from lg up, a band under the heading below it
 *    (PageHeader `photoAside`). He stands at the left of the frame beside the
 *    whiteboard, so its crop is weighted left.
 *  - alt text names what is in the frame and stops there; it never names guests
 *    or events the picture does not show.
 */
export const photos = readContent(
  "photos.json",
  z.object({
    portrait: picture,
    heroPhoto: picture,
    aboutFeature: picture,
    booksFeature: picture,
    leadershipFeature: picture,
    leadershipTeaser: picture,
    leadershipSecondary: picture,
    mediaFeature: picture,
  }),
  photosData,
);

/**
 * The line shown under two of the photographs. It is kept with its photo so
 * that replacing the picture reminds the editor to change the words too.
 * Clearing it removes the caption.
 */
const caption = z.object({ caption: optionalText });
const captions = readContent(
  "photos.json",
  z.object({ aboutFeature: caption, leadershipSecondary: caption }),
  photosData,
);

export const photoCaptions = {
  about: captions.aboutFeature.caption,
  leadership: captions.leadershipSecondary.caption,
};
