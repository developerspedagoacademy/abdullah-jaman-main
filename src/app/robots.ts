import type { MetadataRoute } from "next";

import { site } from "@/content/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // The CMS and its login are for editors, not for search results.
      disallow: ["/admin", "/api/"],
    },
    sitemap: new URL("/sitemap.xml", site.url).toString(),
  };
}
