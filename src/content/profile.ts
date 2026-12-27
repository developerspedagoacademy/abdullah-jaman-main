import { z } from "zod";

import { lines, optionalText, optionalUrl, readContent, sectionText, seoText, text } from "@/lib/cms";
import profileData from "@/lib/data/profile.json";
import { home } from "./home";
import { photos } from "./photos";
import { site } from "./site";
import type {
  Certification,
  EducationEntry,
  ImageAsset,
  Organization,
} from "./types";

/**
 * Everything on the About page that is a list or a block of words, from
 * src/lib/data/profile.json, edited in the CMS under "About page".
 */
const profile = readContent(
  "profile.json",
  z.object({
    aboutPage: z.object({
      eyebrow: text,
      headline: text,
      lede: text,
      facts: z.array(z.object({ label: text, value: text })).default([]),
    }),
    organizations: z
      .array(
        z.object({
          name: text,
          shortName: optionalText,
          role: text,
          location: optionalText,
          summary: optionalText,
          href: optionalUrl,
        }),
      )
      .default([]),
    education: z
      .array(
        z.object({
          institution: text,
          qualification: optionalText,
          field: optionalText,
          period: optionalText,
          note: optionalText,
        }),
      )
      .default([]),
    professionalDevelopment: z.array(z.object({ title: text, issuer: text })).default([]),
    roleLine: lines,
    expertise: lines,
    biography: z.array(z.object({ heading: text, body: lines })).default([]),
    seo: seoText,
    sections: z.object({
      profileMarker: text,
      institutions: sectionText,
      study: sectionText,
      certificatesHeading: text,
    }),
  }),
  profileData,
);

/**
 * VERIFIED unless marked otherwise.
 *
 * Biography, career narrative and leadership philosophy are all still TO
 * COLLECT. They are deliberately absent rather than approximated — the About
 * page renders only what exists.
 */

/**
 * VERIFIED — supplied by the owner.
 *
 * The speaking frame, cropped square on the About page with the crop weighted
 * to his face. The alt text names him
 * and stops there: it is a photograph of a person, not a claim about a role,
 * and a caption that editorialises is a claim the image cannot support.
 *
 * Setting this to null is still supported everywhere — the hero and About
 * both fall back to the decorative plate below.
 */
export const portrait: ImageAsset | null = photos.portrait;

/**
 * VERIFIED — supplied by the owner, for the homepage hero and the second
 * photograph on the leadership page. Shown whole at its own 1101:1600 ratio,
 * so nothing is cut to fit.
 */
export const heroPhoto: ImageAsset = photos.heroPhoto;

/**
 * Decorative only. An abstract plate, not a photograph and not a likeness, so
 * it makes no claim about anyone. The empty `alt` hides it from assistive
 * technology. Now that a real portrait exists it is only the fallback, kept so
 * that clearing `portrait` never leaves a hole in the layout.
 */
export const heroPanel: ImageAsset = {
  src: "/images/panel-hero.webp",
  alt: "",
  width: 1200,
  height: 1500,
};

/**
 * VERIFIED — supplied by the owner. The two guests are not identified: no
 * names were given, and inventing them would be the same failure as inventing
 * an award.
 */
export const booksFeature: ImageAsset = photos.booksFeature;

export const aboutFeature: ImageAsset = photos.aboutFeature;

export const hero = {
  eyebrow: site.positioning,
  ...home.hero,
};

/**
 * VERIFIED — the roles and the WIS website are confirmed.
 */
export const organizations: Organization[] = profile.organizations satisfies Organization[];

/**
 * VERIFIED — supplied by the owner from his current Wheaton profile.
 *
 * This replaces a single placeholder entry that named Cambridge and admitted
 * it knew nothing else. The wording is kept as supplied rather than tidied
 * into a house style: "Postgraduate Advanced Certificate in Educational
 * Studies (Assessment)" is the qualification's name, not a description of it,
 * and paraphrasing a credential is how credentials drift.
 *
 * Still absent, and still not guessed: the years. None were supplied, so none
 * are shown.
 */
export const education: EducationEntry[] = profile.education satisfies EducationEntry[];

/**
 * VERIFIED — from his founder page, supplied by the owner as the final source.
 *
 * Certificates rather than degrees, so they are kept out of the ledger above.
 * The Level 7 psychology entry used to sit in that ledger as "Child
 * Psychology, Level 7, United Kingdom"; the source names it and its provider
 * precisely, so it is recorded here in those words.
 */
export const professionalDevelopment: Certification[] = profile.professionalDevelopment satisfies Certification[];

/** VERIFIED — the role line and areas of expertise from his founder page. */
export const roleLine = profile.roleLine;

export const expertise = profile.expertise;

/** The About page's search title and description, and its section headings. */
export const aboutSeo = profile.seo;

export const aboutSections = profile.sections;

/**
 * VERIFIED — his own words, from the message on his founder page.
 *
 * This is the quotation the site did not have, and it is set as one. It is an
 * extract: whole sentences are left out, and nothing that remains is reworded,
 * except that "Here, we believe" opens as "We believe".
 */
export const founderMessage = home.founderMessage;

/** The verse that closes his founder page. Scripture, cited, not a claim. */
export const verse = home.verse;

/**
 * The philosophy teaser.
 *
 * APPROVED FRAMING, not a verified quotation. The owner asked for his
 * educational philosophy to be introduced, and this is written from the
 * documented material — the integration of academic standards with character
 * and Islamic values. It states a position rather than reporting words he
 * said, and nothing here is presented as his phrasing.
 */
export const aboutTeaser = home.aboutTeaser;

/**
 * The closing statement.
 *
 * NOT A QUOTATION, and deliberately not typeset as one — no quotation marks,
 * no attribution rule, no name beneath it. No verified quotation from him has
 * been supplied, and setting composed words in quote marks under his name
 * would be inventing a quotation, which is the one thing a page like this must
 * not do. It reads as the site's statement of his position, which is what it
 * is. Replace it the moment something he actually said is on the record.
 */
export const closingStatement = home.closingStatement;

export const aboutPage = {
  ...profile.aboutPage,
  /**
   * Biography sections, from `biography` in src/lib/data/profile.json. Each
   * entry is a heading and its paragraphs; the About page renders them in
   * order, and renders nothing while the list is empty.
   */
  sections: profile.biography,
};
