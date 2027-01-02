import imageSizes from "@/lib/data/image-sizes.json";
import type { ImageAsset } from "@/content/types";

/**
 * Whether a book's cover can be shown: its file is under /public/images and is
 * a picture a browser can show, read and measured by scripts/image-sizes.mjs
 * when the build starts (a JPG, PNG, WebP, AVIF or GIF that isn't damaged).
 *
 * A cover path in the data is not a guarantee. The file may not have been
 * uploaded yet, may have been deleted from the media library, or may be a kind
 * the site can't show (an iPhone's HEIC passes straight through Next's image
 * optimiser and most browsers then show nothing). A `next/image` pointed at any
 * of those is not a soft failure: the reader gets a broken picture where a book
 * should be, and `generateMetadata` would hand the same dead path to every
 * social card.
 *
 * So a cover that can't be shown falls back to a typographic plate in exactly
 * the same box, and the page's card falls back to the site's own. Uploading the
 * real file at the same path is the whole of the change: no component, no data
 * and no layout moves. `npm run check:content` names every such cover, so the
 * fallback never goes unnoticed for long.
 */
export function coverExists(src: string) {
  return Object.hasOwn(imageSizes, src);
}

/**
 * A book's cover as a picture with its measured size, for the places that lay
 * it out themselves (the page viewer). `undefined` when the cover can't be
 * shown, for the same reasons as above.
 */
export function coverAsset(src: string, alt: string): ImageAsset | undefined {
  if (!coverExists(src)) return undefined;
  const { width, height } = (imageSizes as Record<string, { width: number; height: number }>)[src];
  return { src, alt, width, height };
}
