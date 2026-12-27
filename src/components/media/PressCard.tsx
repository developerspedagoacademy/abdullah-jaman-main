import { ArrowUpRight, Newspaper } from "lucide-react";

import { Card } from "@/components/ui/Card";
import { GeometricPattern } from "@/components/ui/GeometricPattern";
import type { MediaItem } from "@/content/types";
import { cn } from "@/lib/cn";

/**
 * A press item. It has no thumbnail, so the outlet takes the place a video's
 * frame would fill, but only as much of it as a name and an icon need: a
 * 16:9 block for one line of type made five of these a long scroll on a phone.
 * The band has one height, so a row of press cards lines up; the text below
 * it takes up any slack, as it does on the video cards beside it.
 *
 * In a slider (`stretch`) every slot is as tall as the tallest card on any
 * slide, and that is a video card, so a short press card would end in a blank
 * body. There the band keeps the 16:9 of the video frame beside it, as it
 * always did, and only the icon and the name are laid out as in the grid.
 */
export function PressCard({ item, stretch = false }: { item: MediaItem; stretch?: boolean }) {
  return (
    <Card
      as="article"
      padding="none"
      hover={item.href ? "lift" : "quiet"}
      className="flex h-full flex-col overflow-hidden"
    >
      <div
        className={cn(
          "relative isolate flex items-center gap-4 overflow-hidden bg-surface-inverse px-6 py-4",
          stretch ? "aspect-video" : "min-h-24 shrink-0",
        )}
      >
        <GeometricPattern intensity="soft" fade="radial" className="-z-10" />
        <Newspaper aria-hidden="true" strokeWidth={1.5} className="size-7 shrink-0 text-accent-on-inverse" />
        <p className="font-display text-xl font-semibold leading-tight text-on-inverse sm:text-2xl">
          {item.outlet}
        </p>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-eyebrow font-semibold uppercase text-ink">
          Press · {item.type}
        </p>
        <h3 className="mt-3 font-display text-xl leading-snug text-content">
          {item.href ? (
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors after:absolute after:inset-0 after:content-[''] group-hover/card:text-accent"
            >
              {item.title}
              <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="ml-1.5 inline-block size-4 align-baseline" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            item.title
          )}
        </h3>
      </div>
    </Card>
  );
}
