import type { MetadataRoute } from "next";

import { site } from "@/content/site";
import { brand } from "@/lib/brand";

/** What a phone shows when the site is added to the home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.shortName,
    description: site.seoDescription,
    start_url: "/",
    display: "standalone",
    background_color: brand.parchment,
    theme_color: brand.navy,
    lang: "en",
    icons: [{ src: "/icon", sizes: "192x192", type: "image/png", purpose: "any" }],
  };
}
