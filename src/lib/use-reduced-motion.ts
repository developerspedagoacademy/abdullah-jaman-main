"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

const getSnapshot = () => window.matchMedia(QUERY).matches;

/** The server cannot know the setting, so it renders as if there were none. */
const getServerSnapshot = () => false;

/**
 * Whether the reader has asked for reduced motion, safe to use for anything
 * that changes what is rendered.
 *
 * `useReducedMotion` from `motion/react` reads the media query during the
 * first client render, so for a reader who prefers reduced motion that render
 * differs from the server's HTML (which cannot know) and React throws away the
 * server markup with hydration error #418. This hook reads it through
 * `useSyncExternalStore`: React hydrates with the server snapshot, then
 * re-renders at once with the real value, so the markup always matches.
 *
 * Reach for `useReducedMotion` only where the setting changes animation
 * parameters and never the elements or text that come out.
 */
export function useReducedMotionSafe(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
