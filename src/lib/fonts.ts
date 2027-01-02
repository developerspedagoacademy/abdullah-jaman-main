import { preload } from "react-dom";

/**
 * Asks the browser to fetch one of the files in /public/fonts early. Call it
 * from a server component (the root layout, or a page that needs a cut the
 * layout does not preload).
 */
export function preloadFont(name: string) {
  // Fonts are fetched with CORS even from the same origin, so `crossOrigin` is
  // required or the preload is thrown away and the file downloaded twice.
  preload(`/fonts/${name}.woff2`, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
}
