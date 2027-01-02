import { z } from "zod";

import { readContent, seoText, text } from "@/lib/cms";
import contactData from "@/lib/data/contact.json";

export { contactForm } from "./contactForm";

/**
 * While the email address (contactDetails.json) is blank every email link on the site disappears, and the
 * contact page falls back to the verified route: the two school websites. Both
 * of them — he holds the same post at each, and sending every enquiry to one
 * of the pair implies a seniority between them that does not exist.
 *
 * Edited in the CMS under "Contact page" (src/lib/data/contact.json).
 */
const contact = readContent(
  "contact.json",
  z.object({
    intro: z.object({ eyebrow: text, headline: text, lede: text }),
    cta: z.object({ headline: text, lede: text, buttonLabel: text }),
    channels: z.array(z.object({ label: text, description: text })).default([]),
    seo: seoText,
    sections: z.object({
      marker: text,
      form: z.object({ heading: text, intro: text }),
      channelsHeading: text,
      elsewhereHeading: text,
    }),
  }),
  contactData,
);

export const contactIntro = contact.intro;

export const contactSeo = contact.seo;

export const contactSections = contact.sections;

export const contactChannels = contact.channels;

export const contactCta = contact.cta;
