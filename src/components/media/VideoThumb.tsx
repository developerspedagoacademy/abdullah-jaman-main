"use client";

import Image from "next/image";
import { useState } from "react";

/**
 * The YouTube thumbnail. Removes itself if it fails to load, so the card
 * falls back to its drawn navy frame instead of a broken-image icon.
 *
 * Loaded straight from YouTube, not through the site's image optimiser:
 * YouTube already serves a sized JPEG, and letting the optimiser fetch from
 * i.ytimg.com would let anyone spend the site's image allowance on any video.
 */
export function VideoThumb({ id, sizes }: { id: string; sizes: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    <>
      <Image
        src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
        alt=""
        fill
        sizes={sizes}
        unoptimized
        onError={() => setFailed(true)}
        className="-z-10 object-cover transition-transform duration-500 group-hover/card:scale-[1.03]"
      />
      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-scrim/25" />
    </>
  );
}
