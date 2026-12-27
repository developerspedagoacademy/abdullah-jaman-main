"use client";

import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";

import { cn } from "@/lib/cn";
import { useReducedMotionSafe } from "@/lib/use-reduced-motion";
import type { ImageAsset } from "@/content/types";

/** How long one page takes to turn. */
const TURN_MS = 750;
const EASE = "cubic-bezier(0.645, 0.045, 0.355, 1)";
/** How far away the reader seems to be: lower is a stronger turn. */
const PERSPECTIVE = "2600px";

/** One page of the book: its picture, what to call it, and which sample page it is. */
type Leaf = ImageAsset & { name: string; sample?: number };

/** What the reader sees at one moment: the page on the left and the one on the right. */
type Spread = { left?: Leaf; right?: Leaf };

/**
 * The reader's view of a book, laid out the way the printed one is: the front
 * cover on its own, then pairs of facing pages. The sample pages are taken in
 * the order the editor listed them, two to a spread; a book with no usable
 * cover opens at its first pair.
 */
function buildSpreads(cover: ImageAsset | undefined, pages: ImageAsset[]): Spread[] {
  const leaves: Leaf[] = pages.map((page, i) => ({ ...page, name: `sample page ${i + 1}`, sample: i + 1 }));
  const spreads: Spread[] = cover ? [{ right: { ...cover, name: "front cover" } }] : [];
  for (let i = 0; i < leaves.length; i += 2) spreads.push({ left: leaves[i], right: leaves[i + 1] });
  return spreads;
}

/** "Front cover", "Sample pages 1 and 2 of 4": what the reader is looking at. */
function describe(spread: Spread, total: number) {
  const numbers = [spread.left?.sample, spread.right?.sample].filter((n): n is number => n !== undefined);
  if (numbers.length === 0) return "Front cover";
  if (numbers.length === 1) return `Sample page ${numbers[0]} of ${total}`;
  return `Sample pages ${numbers[0]} and ${numbers[1]} of ${total}`;
}

/**
 * A few sample pages of one book, read the way a book is read.
 *
 * It opens closed, on the front cover. Turning the page opens it to two pages
 * side by side, and each turn after that moves on a spread, with the page
 * swinging over from the right. A click on the right-hand page turns forward,
 * a click on the left-hand one turns back; a swipe, the arrow buttons and the
 * left and right keys do the same.
 *
 * It is built from sheets laid in a pile, each with a page on its front and the
 * next on its back. Which are turned over is the only state, and the turning
 * itself is a CSS transition, so a quick run of clicks, a jump straight to the
 * last pages and a reader who has asked for reduced motion (the pages simply
 * change) all need no code of their own.
 */
export function BookPreview({
  title,
  cover,
  pages,
}: {
  title: string;
  /** The front cover, if there is a usable picture of it. */
  cover?: ImageAsset;
  pages: ImageAsset[];
}) {
  const reduced = useReducedMotionSafe();
  const spreads = useMemo(() => buildSpreads(cover, pages), [cover, pages]);
  const [index, setIndex] = useState(0);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  if (spreads.length === 0 || pages.length === 0) return null;

  const last = spreads.length - 1;
  const total = pages.length;
  // The width and height of one page, so the open book is exactly two of them.
  const ratio = (pages[0].width * 2) / pages[0].height;
  const closed = Boolean(cover) && index === 0;
  const here = spreads[index];
  const visible = [here.left, here.right].filter((leaf): leaf is Leaf => leaf !== undefined);

  const goTo = (target: number) => setIndex(Math.min(Math.max(target, 0), last));
  const turn = (direction: 1 | -1) => goTo(index + direction);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      turn(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      turn(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      goTo(0);
    } else if (event.key === "End") {
      event.preventDefault();
      goTo(last);
    }
  }

  function onPointerDown(event: PointerEvent<HTMLUListElement>) {
    drag.current = { x: event.clientX, y: event.clientY };
    swiped.current = false;
  }

  function onPointerUp(event: PointerEvent<HTMLUListElement>) {
    const start = drag.current;
    drag.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      swiped.current = true;
      turn(dx < 0 ? 1 : -1);
    }
  }

  function onClick(event: MouseEvent<HTMLUListElement>) {
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    const box = event.currentTarget.getBoundingClientRect();
    turn(event.clientX - box.left > box.width / 2 ? 1 : -1);
  }

  const motion = (properties: string) => (reduced ? "none" : properties);
  const arrow =
    "flex size-12 shrink-0 items-center justify-center rounded-full border border-line bg-surface-raised text-content shadow-card transition-[background-color,color,opacity] hover:text-accent active:scale-95 aria-disabled:pointer-events-none aria-disabled:opacity-35";

  return (
    <div role="group" aria-roledescription="book" aria-label={`Sample pages of ${title}`} onKeyDown={onKeyDown}>
      {/* The book. It is two pages wide when open, and slides to the middle
          while it is closed so the cover is not left sitting on one side. */}
      <div className="relative mx-auto w-full max-w-[52rem]" style={{ aspectRatio: ratio }}>
        <ul
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (drag.current = null)}
          onClick={onClick}
          className="absolute inset-0 cursor-pointer touch-pan-y select-none"
          style={{
            perspective: PERSPECTIVE,
            transform: `translateX(${closed ? "-25%" : "0"})`,
            transition: motion(`transform ${TURN_MS}ms ${EASE}`),
          }}
        >
          {/* A book that opens at a pair has a first page on the left that no
              sheet carries. */}
          {spreads[0].left ? (
            <li className="absolute inset-y-0 left-0 w-1/2" style={{ zIndex: 0 }}>
              <Face leaf={spreads[0].left} side="left" />
            </li>
          ) : null}

          {spreads.map((spread, k) => {
            const back = spreads[k + 1]?.left;
            if (!spread.right && !back) return null;
            const turned = k < index;
            return (
              <li
                key={spread.right?.src ?? back?.src ?? k}
                className="absolute inset-y-0 right-0 w-1/2 [transform-origin:left_center] [transform-style:preserve-3d]"
                style={{
                  transform: `rotateY(${turned ? -180 : 0}deg)`,
                  // A sheet changes sides half way through its turn, and goes
                  // from the top of one pile to the top of the other then.
                  zIndex: turned ? k + 1 : spreads.length - k,
                  transition: motion(`transform ${TURN_MS}ms ${EASE}, z-index 0s linear ${TURN_MS / 2}ms`),
                }}
              >
                {spread.right ? <Face leaf={spread.right} side="right" /> : null}
                {back ? <Face leaf={back} side="left" turned /> : null}
              </li>
            );
          })}

          {/* The shadow in the gutter, only while the book is open. */}
          <li
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 z-[100] w-10 -translate-x-1/2 bg-gradient-to-r from-transparent via-black/20 to-transparent"
            style={{ opacity: closed ? 0 : 1, transition: motion(`opacity ${TURN_MS}ms ${EASE}`) }}
          />
        </ul>
      </div>

      <div className="mx-auto mt-9 flex max-w-[52rem] items-center justify-between gap-4">
        <button type="button" onClick={() => turn(-1)} aria-disabled={index === 0} aria-label="Previous pages" className={arrow}>
          <ChevronLeft aria-hidden="true" className="size-5" />
        </button>

        <div className="min-w-0 flex-1 text-center">
          <p aria-live="polite" className="text-ui font-semibold text-content">
            {describe(here, total)}
          </p>
          {spreads.length > 1 ? (
            <ol className="mt-1 flex flex-wrap justify-center">
              {spreads.map((spread, i) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Show ${describe(spread, total).toLowerCase()}`}
                    aria-current={i === index}
                    className="group flex size-6 items-center justify-center"
                  >
                    <span
                      className={cn(
                        "block size-2.5 rounded-full transition-[background-color,transform]",
                        i === index ? "scale-125 bg-accent" : "bg-line group-hover:bg-content-subtle",
                      )}
                    />
                  </button>
                </li>
              ))}
            </ol>
          ) : null}
        </div>

        <button type="button" onClick={() => turn(1)} aria-disabled={index === last} aria-label="Next pages" className={arrow}>
          <ChevronRight aria-hidden="true" className="size-5" />
        </button>
      </div>

      {/* A page is too small to read at the size of a phone, so each one opens
          at full size in its own tab. */}
      <ul className="mt-3 flex flex-wrap justify-center gap-x-6">
        {visible.map((leaf) => (
          <li key={leaf.src}>
            <a
              href={leaf.src}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-ui font-semibold text-accent underline-offset-4 hover:underline"
            >
              Open the {leaf.name} at full size
              <ArrowUpRight aria-hidden="true" className="size-4" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * One printed page. A right-hand page has its spine on the left; a left-hand
 * one has it on the right. A left-hand page that sits on the back of a sheet
 * (`turned`) is drawn turned round, so it reads the right way once the sheet
 * has been swung over. The soft shade along the spine is what makes the two
 * read as a book rather than two pictures side by side.
 */
function Face({ leaf, side, turned = false }: { leaf: Leaf; side: "left" | "right"; turned?: boolean }) {
  const right = side === "right";
  return (
    <div
      className={cn(
        "absolute inset-0 overflow-hidden border border-line-card bg-surface-raised shadow-[0_16px_32px_-14px_rgb(24_24_24/0.45)]",
        right ? "rounded-r-md" : "rounded-l-md",
        // Only a page on a sheet needs to hide when the sheet shows its other side.
        (right || turned) && "[backface-visibility:hidden]",
        turned && "[transform:rotateY(180deg)]",
      )}
    >
      <Image
        src={leaf.src}
        alt={leaf.alt}
        fill
        sizes="(min-width: 1024px) 26rem, 46vw"
        draggable={false}
        className="object-cover"
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 w-[12%] from-black/15 to-transparent",
          right ? "left-0 bg-gradient-to-r" : "right-0 bg-gradient-to-l",
        )}
      />
    </div>
  );
}
