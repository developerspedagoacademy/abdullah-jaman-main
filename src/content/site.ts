import profileData from "@/lib/data/profile.json";
import type { NavItem } from "./types";

/**
 * VERIFIED unless marked otherwise.
 *
 * On positioning: the framing here is deliberately *educationist and education
 * leader*, not "founder of two schools" or "school builder". His titles —
 * Principal & Managing Director at Wheaton, Managing Director at Guidance —
 * appear against each institution, but they are not the summary of the
 * person: the remit is wider than either post.
 *
 * On counting: nothing here quantifies the institutions. Name them; do not add
 * them up.
 */

export const site = {
  name: "Abdullah Jaman",
  shortName: "Abdullah Jaman",
  /**
   * VERIFIED — his senior title: Principal & Managing Director of Wheaton
   * International School. At Guidance International School he is Managing
   * Director; each institution's own title is in `organizations`.
   */
  role: "Principal & Managing Director",
  /** How the site leads. Broader than the role title, and used in headlines. */
  positioning: "Educationist",
  title:
    "Abdullah Jaman - Educationist, Wheaton International School & Guidance International School",
  /**
   * VERIFIED. The strongest claim the available evidence supports. Do not
   * strengthen it without new source material.
   */
  description:
    "Abdullah Jaman is an educationist based in Dhaka, Bangladesh. He leads Wheaton International School and Guidance International School, and holds an association with the University of Cambridge.",
  /**
   * The search-snippet version, short enough (~150 characters) to show whole
   * in results. The same verified facts as `description`, nothing stronger.
   */
  seoDescription:
    "Abdullah Jaman is an educationist in Dhaka, Bangladesh: Principal & Managing Director of Wheaton International School and Managing Director of Guidance International School.",
  tagline:
    "Educationist - Wheaton International School & Guidance International School",

  /** Canonical URLs, Open Graph, the sitemap and robots.txt all derive from
   *  this. */
  url: "https://abdullahjaman.com",
  locale: "en_US",

  /** VERIFIED. */
  location: "Dhaka, Bangladesh",

  /** The email address and social links are edited in the CMS: see
   *  contactDetails.ts. These two are not shown anywhere yet. */
  phone: "",
  whatsapp: "",
} as const;

/**
 * Seven items is the ceiling, and this is it. Books and Articles earn a place
 * because writing is a distinct strand of the work rather than a subsection of
 * it; everything else that might want one goes inside an existing page.
 */
export const primaryNav: NavItem[] = [
  { label: "About", href: "/about" },
  { label: "Leadership", href: "/leadership" },
  { label: "Achievements", href: "/achievements" },
  { label: "Books", href: "/books" },
  { label: "Articles", href: "/articles" },
  { label: "Media", href: "/media" },
  { label: "Contact", href: "/contact" },
];

export const footerNav: NavItem[] = [
  { label: "Home", href: "/" },
  ...primaryNav,
];

/**
 * The institutions' own websites, derived from `organizations` in
 * src/lib/data/profile.json so a new institution with an `href` appears in the
 * footer and on the contact page with no code change. They double as the
 * contact route while no direct email is set.
 */
export const institutionLinks: NavItem[] = (
  profileData.organizations as Array<{ name: string; href?: string }>
)
  .filter((organization) => organization.href)
  .map((organization) => ({
    label: organization.name,
    href: organization.href as string,
    description: "Official school website",
  }));
