import { z } from "zod";

import { lines, optionalPicture, optionalText, optionalUrl, readContent, sectionText, seoText, text } from "@/lib/cms";
import leadershipData from "@/lib/data/leadership.json";
import { home } from "./home";
import { photos } from "./photos";
import type { ImageAsset, Initiative, Role } from "./types";

/** src/lib/data/leadership.json, edited in the CMS under "Leadership page". */
const leadership = readContent(
  "leadership.json",
  z.object({
    intro: z.object({ eyebrow: text, headline: text, lede: text }),
    philosophy: z.object({ eyebrow: text, headline: text, body: lines }),
    roles: z
      .array(
        z.object({
          slug: text,
          organization: text,
          title: text,
          period: optionalText,
          location: optionalText,
          summary: optionalText,
          highlights: lines,
          href: optionalUrl,
          current: z.boolean().optional(),
        }),
      )
      .default([]),
    initiatives: z
      .array(
        z.object({
          slug: text,
          title: text,
          category: text,
          summary: text,
          outcomes: lines,
          image: optionalPicture,
        }),
      )
      .default([]),
    seo: seoText,
    sections: z.object({ roles: sectionText, initiatives: sectionText }),
  }),
  leadershipData,
);

/**
 * VERIFIED: the two roles and the institutions.
 *
 * NOT verified, and therefore absent: start and end dates, responsibilities,
 * reporting lines, and any earlier positions. The available LinkedIn profile
 * shows a "2020–2023" range but gives no way to attach it to a specific post,
 * so it is not shown here.
 */

export const roles: Role[] = leadership.roles;

/**
 * VERIFIED — supplied by the owner. "Annual sports" is readable from the
 * banner in the frame and the school name from the students' kit; nothing
 * beyond that is claimed, and no one else in the photograph is identified.
 */
export const leadershipFeature: ImageAsset = photos.leadershipFeature;

/** The homepage teaser. Its own narrative, not a trimmed copy of the page. */
export const leadershipTeaser = {
  ...home.leadershipTeaser,
  // Weighted right of centre. At the frame's left edge a band of red curtain
  // was cropped into a hard vertical block that read as a rendering fault
  // rather than as part of the room (see `position` in photos.json).
  image: photos.leadershipTeaser,
};

/**
 * VERIFIED — supplied by the owner.
 *
 * This was the teacher-training frame, which is also the homepage's leadership
 * picture — the same photograph twice, once on the section that routes to this
 * page and again on the page it routes to. The speaking frame had been held in
 * reserve since it arrived; addressing a room is leadership in practice, which
 * is what the passage beside it is about.
 *
 * The alt text describes the frame and stops. No event, audience or occasion
 * is named, because none is readable from the picture.
 */
export const leadershipSecondary: ImageAsset = photos.leadershipSecondary;

/**
 * The philosophy passage on the leadership page. Approved framing drawn from
 * the documented material, not a quotation.
 */
export const leadershipPhilosophy = leadership.philosophy;

export const leadershipIntro = leadership.intro;

export const leadershipSeo = leadership.seo;

export const leadershipSections = leadership.sections;

/** Programmes, projects and institutional initiatives. Renders only when it has entries. */
export const initiatives: Initiative[] = leadership.initiatives;

