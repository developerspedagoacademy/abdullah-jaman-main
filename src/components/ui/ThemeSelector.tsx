"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useSyncExternalStore } from "react";

import { cn } from "@/lib/cn";
import {
  THEME_EVENT,
  THEME_ORDER,
  THEME_STORAGE_KEY,
  type Theme,
} from "@/lib/theme";

const meta: Record<Theme, { label: string; hint: string; Icon: LucideIcon }> = {
  light: { label: "Light", hint: "Always light", Icon: Sun },
  system: { label: "System", hint: "Match my device", Icon: Monitor },
  dark: { label: "Dark", hint: "Always dark", Icon: Moon },
};

/**
 * The document itself is the source of truth — the blocking init script has
 * already written it before React runs. Reading through
 * `useSyncExternalStore` means no effect has to sync state after mount, so
 * there is no extra render and no hydration mismatch: the server snapshot is
 * "system", and React re-reads the real value immediately after hydrating.
 */
function subscribe(onChange: () => void) {
  window.addEventListener(THEME_EVENT, onChange);
  // Keep other tabs in step.
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getSnapshot(): Theme {
  const value = document.documentElement.getAttribute("data-theme");
  return value === "light" || value === "dark" ? value : "system";
}

function getServerSnapshot(): Theme {
  return "system";
}

/**
 * Switches through a View Transition where the browser has one, so the page
 * crossfades between themes instead of snapping. Skipped for reduced motion,
 * and anywhere the API is missing the change simply happens at once.
 */
function changeTheme(next: Theme) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && typeof document.startViewTransition === "function") {
    document.startViewTransition(() => applyTheme(next));
  } else {
    applyTheme(next);
  }
}

function applyTheme(next: Theme) {
  const root = document.documentElement;

  // "System" is the absence of the attribute, not a value of it. That is what
  // lets the CSS fall through to `prefers-color-scheme` on its own, and it is
  // why the system default is correct even when this file never loads.
  if (next === "system") {
    root.removeAttribute("data-theme");
  } else {
    root.setAttribute("data-theme", next);
  }

  try {
    if (next === "system") {
      localStorage.removeItem(THEME_STORAGE_KEY);
    } else {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    }
  } catch {
    // Private browsing or blocked storage: the choice still applies to this
    // page, it just will not be remembered. Not worth failing over.
  }

  window.dispatchEvent(new Event(THEME_EVENT));
}

/**
 * All three choices visible, each one click away.
 *
 * Built as a radio group rather than three buttons, because that is what it
 * is: one setting with three mutually exclusive values. The semantics are
 * worth the extra markup — a screen reader announces "Light, radio button, 1
 * of 3, not selected" instead of three unrelated buttons, and arrow keys move
 * between the options natively.
 *
 * The active marker is one absolutely positioned element that slides, not
 * three backgrounds fading in and out. Sliding is what makes the three read
 * as positions on a single control rather than as separate lit-up buttons —
 * and it is one transition instead of six.
 */
export function ThemeSelector({ className }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const activeIndex = THEME_ORDER.indexOf(theme as (typeof THEME_ORDER)[number]);

  return (
    <div
      role="radiogroup"
      aria-label="Colour theme"
      className={cn(
        // Quieter than it was. It sat in a bordered, filled tray next to the
        // page's one navigation action and read as a second control of equal
        // weight; a preference nobody changes twice should not compete with
        // the button that is the point of the header.
        //
        // Quieter again: it rests soft, with no fill, and comes up to full only
        // when a pointer or focus is on it. Not below 75%: under that the icons
        // fall short of 3:1 against the header and are hard to find at all.
        "relative inline-flex items-center rounded-full p-[2px] opacity-75 transition-opacity duration-300 hover:opacity-100 focus-within:opacity-100",
        className,
      )}
    >
      {/* Decorative: the selected state is announced by aria-checked, so the
          marker must not be reachable or readable on its own. The slot is as
          wide as a segment and slides by whole slots; the disc inside keeps
          its own size, so the marker stays a circle however wide the
          segments are allowed to grow. */}
      <span
        aria-hidden="true"
        className="absolute inset-y-[2px] left-[2px] flex w-[calc((100%-4px)/3)] items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ transform: `translateX(${activeIndex * 100}%)` }}
      >
        <span className="size-6 rounded-full bg-surface-soft sm:size-7" />
      </span>

      {THEME_ORDER.map((option) => {
        const { label, hint, Icon } = meta[option];
        const active = option === theme;

        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={active}
            // The icon alone is not a name, so the button carries one.
            aria-label={`${label} - ${hint.toLowerCase()}`}
            title={`${label} - ${hint.toLowerCase()}`}
            onClick={() => changeTheme(option)}
            className={cn(
              "relative z-10 inline-flex h-6 w-6 items-center justify-center rounded-full transition-colors duration-300 min-[360px]:w-8 sm:h-7 sm:w-9 lg:w-7",
              // The tap target is bigger than what is drawn.
              //
              // The disc behind the active icon stays 24-28px, which is what
              // keeps the control quiet. Around it the button is 24px wide
              // below 360px, where the header has about 45px of slack at 320;
              // 32px from 360px and 36px from `sm`, where there is room, and
              // back to 28px from `lg`, where a pointer is the likelier input
              // and a wider group would push the centred nav sideways. The
              // hit area grows vertically to 46-50px on top of that, which
              // costs nothing sideways, and keeps the width of its segment so
              // the three areas cannot overlap and steal each other's taps.
              "after:absolute after:inset-x-0 after:-inset-y-[11px] after:content-['']",
              active ? "text-content" : "text-content-subtle hover:text-content",
            )}
          >
            <Icon aria-hidden="true" strokeWidth={1.5} className="size-3" />
          </button>
        );
      })}
    </div>
  );
}
