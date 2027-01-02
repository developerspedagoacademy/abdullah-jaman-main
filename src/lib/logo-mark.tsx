import { ImageResponse } from "next/og";

const blue = "#244092";
const gold = "#f0b94a";

/**
 * The site's mark: an arch over two leaves sprouting from an open book.
 * The arch is the mihrab, the faith the schools are built on; the leaves are
 * a child's growth; the book is the teaching and the writing. White and gold
 * on the royal blue tile, as solid shapes, so it holds together down to a
 * 16px browser tab.
 *
 * `tone="clear"` is the same drawing in blue and gold for a light ground,
 * with no tile.
 *
 * One drawing for every size: the favicon, the app icons and the manifest.
 * So the browser tab, a phone's home screen and Google's result all show the
 * same thing.
 */
export function logoMark(size: number, tone: "tile" | "clear" = "tile") {
  const tile = tone === "tile";
  const ink = tile ? "#ffffff" : blue;
  // At tab size the mark fills more of the tile, so the arch and the leaves
  // stay apart instead of merging into one blot.
  const scale = size <= 32 ? 0.98 : 0.86;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          borderRadius: tile ? size * 0.22 : 0,
          backgroundColor: tile ? blue : "transparent",
        }}
      >
        <svg width={size} height={size} viewBox="0 0 100 100">
          <g transform={`translate(50 50) scale(${scale}) translate(-50 -50)`}>
            {/* The arch: one band, an ogee crown on two straight sides. */}
            <path
              d="M50 13 C55 21 77 25 77 38 V54 H71.5 V39 C71.5 30.5 55 26.5 50 19.5 C45 26.5 28.5 30.5 28.5 39 V54 H23 V38 C23 25 45 21 50 13 Z"
              fill={ink}
            />
            {/* The leaves, rising from the spine. */}
            <path d="M48.6 67 C38 61 32.5 52 33.5 42 C42 45.5 48 53 48.6 67 Z" fill={gold} />
            <path d="M51.4 67 C62 61 67.5 52 66.5 42 C58 45.5 52 53 51.4 67 Z" fill={gold} />
            {/* The book: two leaves of pages on each side, fanning to the spine. */}
            <path d="M16 57 C30 57.5 42 62.5 49.2 73.5 V78.5 C42 69 30 64 15 63.5 Z" fill={ink} />
            <path d="M12.5 67 C28 67.5 41.5 73 49.2 82 V87 C41.5 79 28 75 12 76 Z" fill={ink} />
            <path d="M84 57 C70 57.5 58 62.5 50.8 73.5 V78.5 C58 69 70 64 85 63.5 Z" fill={ink} />
            <path d="M87.5 67 C72 67.5 58.5 73 50.8 82 V87 C58.5 79 72 75 88 76 Z" fill={ink} />
          </g>
        </svg>
      </div>
    ),
    { width: size, height: size },
  );
}
