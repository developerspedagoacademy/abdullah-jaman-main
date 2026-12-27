import { z } from "zod";

import { lines, readContent, sectionText, text } from "@/lib/cms";
import homeData from "@/lib/data/home.json";

const link = z.object({ label: text, href: text });
const chip = z.object({ title: text, subtitle: text });

/**
 * The homepage's words, edited in the CMS under "Homepage". The owner's notes
 * on where each passage came from, and on what may and may not be claimed in
 * it, are kept beside the exports in profile.ts and leadership.ts.
 */
export const home = readContent(
  "home.json",
  z.object({
    hero: z.object({
      headline: text,
      lede: text,
      primaryCta: link,
      secondaryCta: link,
      credentials: lines,
      // The four small cards floating round his photograph. Their colours and
      // positions are fixed in Hero.tsx; the first one's number is the "Years"
      // figure from the achievements, so only the words under it are here.
      chips: z.object({ experience: text, scholar: chip, university: chip, cambridge: chip }),
    }),
    founderMessage: z.object({
      eyebrow: text,
      heading: text,
      basmalah: text,
      basmalahTranslation: text,
      lead: text,
      body: lines,
      refrain: lines,
      signoff: text,
      cta: link,
    }),
    verse: z.object({ arabic: text, translation: text, reference: text, note: text }),
    aboutTeaser: z.object({ eyebrow: text, headline: text, body: lines, cta: link }),
    leadershipTeaser: z.object({ eyebrow: text, headline: text, body: text, cta: link, achievementsLinkLabel: text }),
    closingStatement: z.object({ eyebrow: text, marker: text, text }),
    // Labels of the homepage sections whose words live in other files
    // (the schools, awards, books and media sections).
    sections: z.object({
      institutions: sectionText,
      awards: z.object({ marker: text, heading: text, linkLabel: text }),
      books: z.object({ marker: text, linkLabel: text }),
      media: z.object({ marker: text, heading: text, linkLabel: text }),
      // The button under the Past events and video sections that opens their group on /media.
      viewAllLabel: text,
    }),
  }),
  homeData,
);
