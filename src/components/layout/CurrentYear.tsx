"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * The current year, by the visitor's clock. The pages are built once, so their
 * HTML carries the year of the build; the browser then puts in today's year,
 * and the footer moves on every 1 January without another build.
 */
export function CurrentYear({ buildYear }: { buildYear: number }) {
  const year = useSyncExternalStore(subscribe, () => new Date().getFullYear(), () => buildYear);
  return <>{year}</>;
}
