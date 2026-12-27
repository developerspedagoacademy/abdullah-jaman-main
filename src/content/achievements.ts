import { z } from "zod";

import { optionalText, readContent, sectionText, seoText, text } from "@/lib/cms";
import achievementsData from "@/lib/data/achievements.json";
import type { Award, Statistic } from "./types";

/** src/lib/data/achievements.json, edited in the CMS under "Achievements page". */
const achievements = readContent(
  "achievements.json",
  z.object({
    intro: z.object({ eyebrow: text, headline: text, lede: text }),
    statistics: z
      .array(
        z.object({
          value: text,
          label: text,
          detail: optionalText,
          // Decap writes a cleared switch as false; an older entry has none.
          yearsBadge: z.boolean().optional(),
        }),
      )
      .default([]),
    awards: z
      .array(z.object({ title: text, issuer: text, year: text, description: optionalText }))
      .default([]),
    milestones: z.array(z.object({ year: text, title: text, description: text })).default([]),
    seo: seoText,
    sections: z.object({ institutions: sectionText, awards: sectionText, milestones: sectionText }),
  }),
  achievementsData,
);

/**
 * Only the statistics are populated, from the owner's final source.
 *
 * No awards, honours or dated milestones have been verified. Each
 * empty array removes its section from the site. Populate them only from
 * confirmed source material — invented figures on a personal-brand site are
 * the single easiest thing to be caught out on.
 */

export const achievementsIntro = achievements.intro;

export const achievementsSeo = achievements.seo;

export const achievementsSections = achievements.sections;

/**
 * VERIFIED — from his founder page, supplied by the owner as the final source,
 * in that page's order. "5+ Institutions founded" was held back at first under
 * the no-counting rule in site.ts; the owner has since asked for it to be
 * shown, which overrides that rule for this one figure.
 */
export const statistics: Statistic[] = achievements.statistics;

/** Awards: title, issuer, year and an optional description. */
export const awards: Award[] = achievements.awards;

/** Dated institutional milestones. Each section renders only when it has entries. */
export const milestones: Array<{
  year: string;
  title: string;
  description: string;
}> = achievements.milestones;
