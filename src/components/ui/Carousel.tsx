"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode, type TouchEvent } from "react";

import { cn } from "@/lib/cn";
import { useReducedMotionSafe } from "@/lib/use-reduced-motion";

const AUTOPLAY_MS = 3000;
/** How far a finger travels, in pixels, before it counts as a swipe. */
const SWIPE_PX = 40;
/** Past this many stops a phone gets "3 / 10": the dots would wrap onto a second row. */
const MAX_PHONE_DOTS = 6;
const WIDE = "(min-width: 640px)";
const LARGE = "(min-width: 1024px)";

function subscribe(onChange: () => void) {
  const queries = [window.matchMedia(WIDE), window.matchMedia(LARGE)];
  for (const query of queries) query.addEventListener("change", onChange);
  return () => {
    for (const query of queries) query.removeEventListener("change", onChange);
  };
}

/**
 * How many cards fit: `phoneView` on a phone (one, unless the cards are small
 * enough for two), up to two from `sm`, up to three from `lg`.
 */
function cardsAcross(perView: 1 | 2 | 3, phoneView: 1 | 2) {
  if (window.matchMedia(LARGE).matches) return perView;
  if (window.matchMedia(WIDE).matches) return Math.min(perView, 2);
  return Math.min(perView, phoneView);
}

/**
 * The one slider on the site. The books section shows three covers at a time
 * (two on a phone), the media section two and the video sections three (fewer
 * on narrower screens);
 * everything else is shared: a smooth slide every three seconds that wraps at
 * the end, dots and arrows beneath, a swipe on a touch screen, a pause while the
 * pointer or focus is inside, and no autoplay for a reader who has asked for
 * reduced motion, where the change is instant instead. Once a reader has moved
 * it themselves it stops moving on its own, so it never slides away from the
 * card they chose. A slider of videos turns autoplay off: a
 * video that is playing must not slide away on its own.
 * Cards out of view are inert, so keyboard and screen-reader users only meet
 * the ones on screen.
 */
export function Carousel({
  label,
  itemLabel = "item",
  perView = 1,
  phoneView = 1,
  autoplay = true,
  tone = "base",
  filler,
  children,
}: {
  label: string;
  /** Names a single card in the controls, e.g. "Show book 2". */
  itemLabel?: string;
  /** Cards visible at once on a wide screen. */
  perView?: 1 | 2 | 3;
  /** Cards visible at once on a phone: one, unless each card is small enough for two. */
  phoneView?: 1 | 2;
  /** Slide on its own every few seconds. The arrows and dots always work. */
  autoplay?: boolean;
  /** "inverse" for a slider on the navy band. */
  tone?: "base" | "inverse";
  /**
   * A tile for an empty place: shown after the cards only while fewer cards
   * than fit across the width exist (one review on a wide screen, say). It is
   * not a slide, so it adds no stop, dot or arrow, and on a phone, where one
   * card fills the width, it is not shown at all.
   */
  filler?: ReactNode;
  children: ReactNode[];
}) {
  const count = children.length;
  const visible = useSyncExternalStore(
    subscribe,
    () => cardsAcross(perView, phoneView),
    () => perView,
  );
  const stops = Math.max(count - visible + 1, 1);
  const two = phoneView === 2 && perView > 1;
  const slideWidth =
    perView === 3
      ? two
        ? "w-1/2 lg:w-1/3"
        : "w-full sm:w-1/2 lg:w-1/3"
      : perView === 2
        ? two
          ? "w-1/2"
          : "w-full sm:w-1/2"
        : "w-full";

  const [position, setPosition] = useState(0);
  const [paused, setPaused] = useState(false);
  const [taken, setTaken] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const reduced = useReducedMotionSafe();
  const active = Math.min(position, stops - 1);

  const go = useCallback(
    (index: number) => setPosition(((index % stops) + stops) % stops),
    [stops],
  );

  /** The reader moved it: go there, and leave it to them from now on. */
  const choose = (index: number) => {
    setTaken(true);
    go(index);
  };

  const onTouchStart = (event: TouchEvent) => {
    const finger = event.touches.length === 1 ? event.touches[0] : null;
    touch.current = finger ? { x: finger.clientX, y: finger.clientY } : null;
  };

  const onTouchEnd = (event: TouchEvent) => {
    const start = touch.current;
    touch.current = null;
    const finger = event.changedTouches[0];
    if (!start || !finger || stops < 2) return;
    const dx = finger.clientX - start.x;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(finger.clientY - start.y)) return;
    // Unlike the arrows a swipe stops at the ends: a row dragged past its last
    // card should not fly back to the first.
    choose(Math.min(Math.max(active + (dx < 0 ? 1 : -1), 0), stops - 1));
  };

  useEffect(() => {
    if (!autoplay || paused || taken || reduced || stops < 2) return;
    const timer = window.setTimeout(() => go(active + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [active, autoplay, paused, taken, reduced, stops, go]);

  const inverse = tone === "inverse";
  const arrow = cn(
    "flex size-11 items-center justify-center rounded-full border transition-[background-color,color] active:scale-95",
    inverse
      ? "border-on-inverse/30 text-on-inverse hover:text-accent-on-inverse"
      : "border-line bg-surface-raised text-content shadow-card hover:text-accent",
  );

  return (
    // A group, not a region: every slider sits inside a section that is
    // already a landmark named by its heading, and a second landmark of the
    // same name inside it only lengthens the landmarks list.
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      className="min-w-0"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* The gutter lives on each card as padding, cancelled by the viewport's
          negative margin, so one step is always exactly one card wide. The
          viewport reaches a little past the cards on every side, so a card's
          shadow and its lift on hover are not cut off at the edge. */}
      <div
        // Up and down still scrolls the page and two fingers still zoom it;
        // sideways is the slider's.
        className="-mx-2.5 -my-4 touch-pan-y touch-pinch-zoom overflow-hidden py-4"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onTouchCancel={() => (touch.current = null)}
      >
        <ul
          className={cn(
            "flex",
            !reduced && "transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
          )}
          style={{ transform: `translateX(-${(active * 100) / visible}%)` }}
        >
          {children.map((child, i) => {
            const shown = i >= active && i < active + visible;
            return (
              <li
                key={i}
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}`}
                aria-hidden={!shown}
                inert={!shown}
                className={cn("shrink-0 px-2.5", slideWidth)}
              >
                {child}
              </li>
            );
          })}
          {filler && count < visible ? <li className={cn("shrink-0 px-2.5", slideWidth)}>{filler}</li> : null}
        </ul>
      </div>

      {stops > 1 ? (
        <div className="mt-6 flex items-center justify-between gap-4">
          {stops > MAX_PHONE_DOTS ? (
            <p
              className={cn(
                "text-ui font-medium tabular-nums sm:hidden",
                inverse ? "text-on-inverse-muted" : "text-content-muted",
              )}
            >
              <span className="sr-only">Showing {itemLabel} </span>
              {active + 1} <span aria-hidden="true">/</span>
              <span className="sr-only"> of </span> {stops}
            </p>
          ) : null}
          <div className={cn("min-w-0 flex-wrap items-center", stops > MAX_PHONE_DOTS ? "hidden sm:flex" : "flex")}>
            {Array.from({ length: stops }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => choose(i)}
                aria-label={`Show ${itemLabel} ${i + 1}`}
                aria-current={i === active}
                className="group flex h-6 min-w-6 items-center justify-center"
              >
                <span
                  className={cn(
                    "block h-1.5 rounded-full transition-[width,background-color] duration-500",
                    i === active
                      ? cn("w-8", inverse ? "bg-accent-on-inverse" : "bg-accent")
                      : cn("w-3", inverse ? "bg-on-inverse/30 group-hover:bg-on-inverse/60" : "bg-line group-hover:bg-content-subtle"),
                  )}
                />
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => choose(active - 1)} aria-label={`Previous ${itemLabel}`} className={arrow}>
              <ChevronLeft aria-hidden="true" className="size-5" />
            </button>
            <button type="button" onClick={() => choose(active + 1)} aria-label={`Next ${itemLabel}`} className={arrow}>
              <ChevronRight aria-hidden="true" className="size-5" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
