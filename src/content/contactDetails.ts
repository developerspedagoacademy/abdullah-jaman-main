import { z } from "zod";

import { optionalText, readContent, text } from "@/lib/cms";
import contactDetailsData from "@/lib/data/contactDetails.json";

/**
 * How to reach him, edited in the CMS under "Contact details and social links"
 * (src/lib/data/contactDetails.json).
 *
 * Kept apart from `site.ts` on purpose: that file is imported by the header,
 * which runs in the browser, and reading this one goes through zod, which must
 * stay out of the browser bundle. Everything that imports this is server code.
 *
 * VERIFIED — the profiles were supplied by the owner. They are shown as icons
 * in the footer and on the contact page, and listed as `sameAs` in the Person
 * structured data, which is how a search engine ties them to this site. Every
 * email link on the site renders only when an address is set, so a blank one
 * simply hides.
 */
const networks = ["facebook", "linkedin", "x", "youtube"] as const;

const details = readContent(
  "contactDetails.json",
  z.object({
    email: optionalText.refine((value) => value === undefined || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), {
      message: "must be an email address such as name@example.com",
    }),
    socialLinks: z
      .array(
        z.object({
          label: text,
          network: z.enum(networks),
          /** The profile's name on the network, shown on the contact page. */
          handle: text,
          href: z.string().trim().regex(/^https?:\/\//, "must be a full web address starting with https://"),
        }),
      )
      .default([]),
  }),
  contactDetailsData,
);

export type SocialLink = { label: string; href: string; network: (typeof networks)[number]; handle: string };

/** Blank until an address is set: every email link then stays hidden. */
export const contactEmail: string = details.email ?? "";

export const socialLinks: SocialLink[] = details.socialLinks;
