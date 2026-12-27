"use client";

import { Play } from "lucide-react";
import { useRef, useState } from "react";

import { VideoThumb } from "@/components/media/VideoThumb";
import { GeometricPattern } from "@/components/ui/GeometricPattern";
import type { ShowcaseVideo } from "@/content/videoSections";
import { cn } from "@/lib/cn";
import { embedUrl, youtubeId } from "@/lib/video";

/**
 * A 16:9 video that loads its player only when pressed.
 *
 * Until then it is a poster and a play button: YouTube's own thumbnail, or,
 * for Facebook, a drawn card naming the channel. Facebook's thumbnails are
 * signed links that expire, and they are frames the site does not choose. No
 * YouTube or Facebook script loads with the page, which keeps the homepage as
 * light with six videos as with none.
 */
export function VideoPlayer({
  video,
  size = "card",
  sizes,
}: {
  video: ShowcaseVideo;
  size?: "card" | "feature";
  /** For the YouTube thumbnail. */
  sizes: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const feature = size === "feature";
  const id = video.source === "youtube" ? youtubeId(video.href) : null;

  const play = () => setSrc(embedUrl(video.source, video.href, frame.current?.offsetWidth ?? 640));

  return (
    <div ref={frame} className="relative isolate aspect-video overflow-hidden bg-surface-inverse">
      {src ? (
        <iframe
          src={src}
          title={video.title}
          allow="autoplay; encrypted-media; picture-in-picture; web-share; fullscreen"
          allowFullScreen
          className="absolute inset-0 size-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={play}
          // Where the poster shows the channel's name, the spoken name includes
          // it, so someone using voice control can say what they see.
          aria-label={id ? `Play: ${video.title}` : `Play ${video.outlet} video: ${video.title}`}
          className="group/play absolute inset-0 flex items-center justify-center"
        >
          <GeometricPattern intensity="soft" fade="radial" className="-z-10" />
          {id ? (
            <VideoThumb id={id} sizes={sizes} />
          ) : (
            // The channel's name, set large, stands in for a picture.
            <span
              aria-hidden="true"
              className={cn(
                "absolute inset-x-0 bottom-0 -z-10 bg-[linear-gradient(to_top,rgb(8_18_44/0.75),transparent)] px-5 pb-4 pt-12 font-display font-semibold leading-none text-white sm:px-6",
                feature ? "text-4xl" : "text-2xl",
              )}
            >
              {video.outlet}
            </span>
          )}

          {/* The play button: the same red in both themes. `emphasis-solid`
              lightens to salmon in the dark one, and a white arrow on that
              all but disappears. */}
          <span aria-hidden="true" className="relative flex items-center justify-center">
            <span
              className={cn(
                "relative flex items-center justify-center rounded-full bg-[var(--red-solid)] text-white shadow-card transition-transform duration-300 ease-editorial group-hover/play:scale-110 group-focus-visible/play:scale-110",
                feature ? "size-20 sm:size-24" : "size-14",
              )}
            >
              <Play fill="currentColor" strokeWidth={0} className={cn("translate-x-0.5", feature ? "size-8 sm:size-9" : "size-6")} />
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
