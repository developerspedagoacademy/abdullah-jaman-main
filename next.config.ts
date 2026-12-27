import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from "next/constants";

import { writeImageSizes } from "./scripts/image-sizes.mjs";

/**
 * What the site's pages load, and from where. Videos: YouTube (no-cookie
 * player and its thumbnails) and Facebook's player. The contact form posts
 * to a Google Apps Script, which answers through googleusercontent.com.
 */
const sitePolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://i.ytimg.com",
  "font-src 'self'",
  "connect-src 'self' https://script.google.com https://script.googleusercontent.com",
  "frame-src https://www.youtube-nocookie.com https://www.facebook.com",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    // Turbopack's build cache is on by default from 16.3 and Vercel restores
    // it between deployments. A cache written against an earlier fetch of the
    // Google Fonts stylesheets breaks the build with "Can't resolve
    // '@vercel/turbopack-next/internal/font/google/font'" until it is cleared,
    // so builds start cold: slower by seconds, never stale.
    turbopackFileSystemCacheForBuild: false,
  },
  images: {
    // Placeholder art direction ships as JPEG; real photography should be
    // dropped in at the same paths. AVIF first keeps hero imagery light.
    formats: ["image/avif", "image/webp"],
    // No remote hosts: YouTube thumbnails load directly (see VideoThumb).
  },
  /**
   * /experience became /leadership when the page's remit widened past a list
   * of roles. Permanent, because the old path is in the wild — the site has
   * been deployed under it — and a 404 is a worse answer than a redirect.
   */
  async redirects() {
    return [
      { source: "/experience", destination: "/leadership", permanent: true },
      // The CMS is a static page (public/admin/index.html); this makes the short address work.
      { source: "/admin", destination: "/admin/index.html", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
        ],
      },
      {
        // Every page except the CMS and the picture files (they get their own
        // policies below). Report-only for now: the browser logs what this
        // policy would block in its own console, and blocks nothing. Nothing is
        // sent anywhere, so to make it enforcing (rename the header to
        // Content-Security-Policy), first open every page of the deployed site,
        // play a video and send the contact form with the browser's developer
        // tools open, and check no "Content Security Policy" warning appears.
        // 'unsafe-inline' scripts are needed
        // because the pages are prebuilt: Next's per-request nonces would make
        // every page render on demand.
        source: "/((?!admin|images).*)",
        headers: [{ key: "Content-Security-Policy-Report-Only", value: sitePolicy }],
      },
      {
        // The CMS keeps the editor's GitHub login in this site's browser
        // storage, so no other site may show it inside a frame (clickjacking).
        source: "/admin/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
        ],
      },
      {
        // Uploaded pictures. A picture opened on its own is a page of this
        // site, and an SVG can carry a script that would read that GitHub
        // login. The sandbox runs no script in it, whatever was uploaded.
        source: "/images/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; sandbox",
          },
        ],
      },
      {
        // The CMS code (scripts/vendor-decap.mjs). Its folder is named after
        // its version, so a file there never changes under the same name.
        source: "/admin/decap/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // The typefaces (see src/app/fonts.css). Files in public/ are otherwise
        // revalidated on every visit; these never change under the same name.
        source: "/fonts/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

/**
 * Next loads this file for every command (dev, build, start), so the picture
 * sizes the CMS pages rely on are refreshed whichever way the site is built.
 * See scripts/image-sizes.mjs.
 *
 * Only at build and dev time. A running server (`next start`, or a serverless
 * function on the host) may not have the public/ folder beside it, and the
 * sizes it needs are already baked into the build.
 */
export default async function config(phase: string): Promise<NextConfig> {
  if (phase === PHASE_PRODUCTION_BUILD || phase === PHASE_DEVELOPMENT_SERVER) await writeImageSizes();
  return nextConfig;
}
