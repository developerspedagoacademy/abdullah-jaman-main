"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type AnimationEvent, type PointerEvent } from "react";

import type { ImageAsset } from "@/content/types";
import { cn } from "@/lib/cn";
import { useReducedMotionSafe } from "@/lib/use-reduced-motion";

/** Long enough to read a banner's words before it moves on. */
const DWELL_MS = 6000;
/** A horizontal drag past this many pixels counts as a swipe. */
const SWIPE_PX = 40;
/** easeInOutQuart: a slow start and a soft landing, for the curtain. */
const CURTAIN = [0.76, 0, 0.24, 1] as const;
const SECONDS = 1.15;

const SHOWN = "inset(0% 0% 0% 0%)";

/**
 * The banner slider at the top of the homepage, full width under the header.
 *
 * The change is a curtain: the incoming banner is uncovered from the side it
 * travels from, while its picture drifts the last few percent into place and
 * the outgoing one slides back and dims beneath it. Each banner is a finished
 * composition, so neither is ever cropped or shown as two halves side by side.
 *
 * The timer is the bar in the active progress segment: the next banner comes
 * in when that bar's animation ends, so the two cannot drift apart, and pausing
 * (pointer or keyboard focus inside, or the tab hidden) is pausing the animation. A
 * reader who prefers reduced motion gets no autoplay and an instant change.
 * Touch swipes; arrows show from `md` up.
 */
export function BannerSlider({ slides }: { slides: ImageAsset[] }) {
  const count = slides.length;
  const reduced = useReducedMotionSafe();
  const [view, setView] = useState({ index: 0, previous: -1, direction: 1 });
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const swipeFrom = useRef<number | null>(null);

  const go = useCallback(
    (target: number, direction: 1 | -1) =>
      setView((current) => {
        const index = ((target % count) + count) % count;
        return index === current.index ? current : { index, previous: current.index, direction };
      }),
    [count],
  );
  const next = () => go(view.index + 1, 1);
  const prev = () => go(view.index - 1, -1);

  useEffect(() => {
    const sync = () => setHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  if (count === 0) return null;

  const paused = hovered || focused || hidden;
  const autoplay = !reduced && count > 1;
  const { index, previous, direction } = view;
  const time = reduced ? 0 : SECONDS;

  const onProgressEnd = (event: AnimationEvent) => {
    if (event.animationName === "banner-progress") next();
  };

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") swipeFrom.current = event.clientX;
  };
  const onPointerUp = (event: PointerEvent) => {
    if (swipeFrom.current === null) return;
    const delta = event.clientX - swipeFrom.current;
    swipeFrom.current = null;
    if (Math.abs(delta) > SWIPE_PX) (delta < 0 ? next : prev)();
  };

  const arrow =
    "absolute top-1/2 z-30 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/20 text-white backdrop-blur-md transition-[opacity,background-color,color,border-color] duration-300 hover:border-white hover:bg-white hover:text-[#1e2a42] md:flex lg:size-12 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-visible:opacity-100";

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Announcements"
      className="relative"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      // Keyboard focus pauses; a mouse click on an arrow should not stop the
      // slider for good just because the button keeps focus afterwards.
      onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") next();
        if (e.key === "ArrowLeft") prev();
      }}
    >
      <div
        className="group relative aspect-[1600/590] w-full touch-pan-y overflow-hidden bg-[#0b1533]"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeFrom.current = null)}
      >
        <ul className="absolute inset-0">
          {slides.map((slide, i) => {
            const role = i === index ? "active" : i === previous ? "leaving" : "idle";
            // Uncovered from the side it travels from: the right edge going
            // forward, the left going back.
            const covered = direction > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)";

            return (
              <motion.li
                key={slide.src}
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}`}
                aria-hidden={role !== "active"}
                inert={role !== "active"}
                className="absolute inset-0 overflow-hidden"
                initial={false}
                animate={
                  role === "active"
                    ? { zIndex: 2, opacity: 1, x: "0%", clipPath: [covered, SHOWN] }
                    : role === "leaving"
                      ? { zIndex: 1, opacity: [1, 0.35], x: ["0%", `${-direction * 8}%`], clipPath: SHOWN }
                      : { zIndex: 0, opacity: 0, x: "0%", clipPath: SHOWN }
                }
                transition={
                  role === "idle"
                    ? { duration: 0 }
                    : {
                        default: { duration: time, ease: CURTAIN },
                        zIndex: { duration: 0 },
                        ...(role === "active" ? { opacity: { duration: 0 }, x: { duration: 0 } } : {}),
                      }
                }
              >
                <motion.div
                  className="absolute inset-0"
                  initial={false}
                  animate={
                    role === "active"
                      ? { x: [`${direction * 10}%`, "0%"], scale: [1.06, 1] }
                      : { x: "0%", scale: 1 }
                  }
                  transition={role === "active" ? { duration: time, ease: CURTAIN } : { duration: 0 }}
                >
                  <Image
                    src={slide.src}
                    alt={slide.alt}
                    fill
                    draggable={false}
                    sizes="100vw"
                    loading={i === 0 ? "eager" : "lazy"}
                    fetchPriority={i === 0 ? "high" : "auto"}
                    className="select-none object-cover"
                  />
                </motion.div>
              </motion.li>
            );
          })}
        </ul>

        {count > 1 ? (
          <>
            <button type="button" onClick={prev} aria-label="Previous banner" className={cn(arrow, "left-5 lg:left-8")}>
              <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={1.75} />
            </button>
            <button type="button" onClick={next} aria-label="Next banner" className={cn(arrow, "right-5 lg:right-8")}>
              <ChevronRight aria-hidden="true" className="size-5" strokeWidth={1.75} />
            </button>
          </>
        ) : null}
      </div>

      {count > 1 ? (
        <>
          {/* Progress, centred just under the banner on the navy band that
              opens the hero: inside the banner, any corner lands on some
              banner's words. */}
          <div className="absolute left-1/2 top-full z-30 mt-1.5 flex -translate-x-1/2 items-center sm:mt-3 lg:mt-4">
            {slides.map((slide, i) => {
              const current = i === index;
              return (
                <button
                  key={slide.src}
                  type="button"
                  onClick={() => go(i, i > index ? 1 : -1)}
                  aria-label={`Show banner ${i + 1}`}
                  aria-current={current}
                  className="group/seg flex h-6 items-center px-1 sm:h-8"
                >
                  <span
                    className={cn(
                      "relative block h-[3px] w-5 overflow-hidden rounded-full shadow-[0_1px_3px_rgb(0_0_0/0.35)] transition-[width,background-color] duration-500 sm:w-9 lg:w-12",
                      current
                        ? autoplay
                          ? "bg-white/45"
                          : "bg-accent-on-inverse"
                        : "bg-white/45 group-hover/seg:bg-white/80",
                    )}
                  >
                    {current && autoplay ? (
                      <span
                        key={index}
                        aria-hidden="true"
                        onAnimationEnd={onProgressEnd}
                        className="absolute inset-0 origin-left rounded-full bg-accent-on-inverse"
                        style={{
                          animation: `banner-progress ${DWELL_MS}ms linear forwards`,
                          animationPlayState: paused ? "paused" : "running",
                        }}
                      />
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      ) : null}
    </div>
  );
}
