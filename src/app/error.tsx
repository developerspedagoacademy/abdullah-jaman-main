"use client";

import { useEffect } from "react";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";

/**
 * Shown in place of a page that failed while running in the browser, inside
 * the site's own header and footer, instead of Next's bare "Application
 * error". Every page is built in advance, so this is rare: most likely a
 * script that failed to load on a poor connection, which reloading fixes.
 */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container className="flex min-h-[60vh] flex-col justify-center py-24">
      <title>Something went wrong</title>
      <Eyebrow>Error</Eyebrow>
      <h1 className="mt-7 max-w-2xl text-display-xl text-content">This page didn’t load properly.</h1>
      <p className="mt-7 max-w-lg text-lede text-content-muted">
        Something went wrong while showing it. Trying again usually fixes it; if not, reload the
        page.
      </p>
      <div className="mt-11 flex flex-col gap-3 sm:flex-row sm:gap-4">
        <button
          type="button"
          onClick={() => retry()}
          className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-control bg-action-inverse px-8 py-4 text-ui font-medium text-on-action-inverse shadow-card transition-[transform,background-color,box-shadow] hover:translate-y-[var(--hover-lift)] hover:bg-action-inverse-hover hover:shadow-card-hover active:translate-y-0 active:shadow-card"
        >
          Try again
        </button>
        <Button href="/" variant="secondary">
          Back to home
        </Button>
      </div>
    </Container>
  );
}
