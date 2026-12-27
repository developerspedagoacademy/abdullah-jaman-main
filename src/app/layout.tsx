import type { Metadata, Viewport } from "next";

import { PagePager } from "@/components/layout/PagePager";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { brand } from "@/lib/brand";
import { site } from "@/content/site";
import { JsonLd } from "@/components/seo/JsonLd";
import { plain } from "@/lib/emphasis";
import { preloadFont } from "@/lib/fonts";
import { metaDescription, siteJsonLd } from "@/lib/seo";
import { themeInitScript } from "@/lib/theme";
import { revealInitScript } from "@/lib/reveal";
import "./fonts.css";
import "./globals.css";

/* The four typefaces are plain @font-face rules in fonts.css, served from
   /public/fonts; see the note at the top of that file for why they are not
   fetched from Google. Every page sets its text in the Latin cuts of the
   display and body faces, so those are preloaded here. The Bengali and Arabic
   cuts are declared per script range, so a page fetches them only if it shows
   those scripts. They are not preloaded on the homepage either: Next prefetches
   it from every page, and its preload hints would come along, fetching them
   everywhere. The homepage shows those scripts only below its first screen. */
const preloadedFonts = ["cormorant-garamond-normal-latin", "cormorant-garamond-italic-latin", "dm-sans-normal-latin"];

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  // Kept near 60 characters, which is what a results page shows before it
  // cuts the title off; the school names carry in the description instead.
  title: {
    default: `${site.name} - ${site.positioning}, ${site.role} in Dhaka`,
    template: `%s - ${site.name}`,
  },
  description: metaDescription(site.seoDescription),
  applicationName: site.name,
  authors: [{ name: site.name }],
  creator: site.name,
  keywords: [
    "Abdullah Jaman",
    "Wheaton International School",
    "Guidance International School",
    "WIS Dhaka",
    "GIS Dhaka",
    "school principal Dhaka",
    "education leader Bangladesh",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    siteName: site.name,
    title: plain(site.title),
    description: plain(site.seoDescription),
    url: "/",
    locale: site.locale,
  },
  twitter: {
    card: "summary_large_image",
    title: plain(site.title),
    description: plain(site.seoDescription),
  },
  formatDetection: { telephone: false, email: false, address: false },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  // Google Search Console ownership. Renders
  // <meta name="google-site-verification" …> in every page's <head>.
  verification: {
    google: "YOwN4pVcKzCxwoHJQ5fv3B7uwfdsBmhmWX61-qBpMSs",
  },
};

/**
 * Declared once, at the root, and never overridden by a route. Both values
 * come from the single brand token — the chrome should not change colour
 * because a reader moved from the homepage to the books page.
 */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: brand.parchment },
    { media: "(prefers-color-scheme: dark)", color: brand.navy },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  for (const name of preloadedFonts) preloadFont(name);

  return (
    // The init script writes data-theme onto this element before React
    // hydrates, so the server markup and the live DOM legitimately differ.
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className="h-full antialiased"
    >
      <head>
        {/* Blocking and first, so a saved theme is applied before first paint
            and the page never flashes the wrong one. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {/* The WebSite and the Person, which every page's own structured
            data points back to by @id. */}
        <JsonLd data={siteJsonLd()} />
        <noscript>
          {/* Scroll-reveals start at opacity 0; without JS they must not stay
              there. `clip-path` is in the list for the Framer image reveals,
              whose initial state Framer renders server-side and would never
              clear if its own script never arrived. */}
          <style>{`[data-reveal]{opacity:1!important;transform:none!important;clip-path:none!important;scale:1!important}`}</style>
        </noscript>
      </head>
      <body className="flex min-h-full flex-col bg-surface">
        <a
          href="#main"
          className="sr-only rounded-control focus:not-sr-only focus:absolute focus:left-6 focus:top-6 focus:z-[60] focus:bg-action focus:px-5 focus:py-3 focus:text-sm focus:text-on-action"
        >
          Skip to content
        </a>
        <ScrollProgress />
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        {/* Derived from the path rather than placed by each page, so a route
            cannot join the navigation and be left out of the sequence. */}
        <PagePager />
        <SiteFooter />
        {/* Last in the body, so every reveal block exists when it runs. */}
        <script dangerouslySetInnerHTML={{ __html: revealInitScript }} />
      </body>
    </html>
  );
}
