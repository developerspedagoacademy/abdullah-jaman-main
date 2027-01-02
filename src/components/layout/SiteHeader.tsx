"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  LazyMotion,
  domAnimation,
  m,
  useReducedMotion,
} from "motion/react";
import { Menu, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Container } from "./Container";
import { ThemeSelector } from "@/components/ui/ThemeSelector";
import { primaryNav, site } from "@/content/site";
import { cn } from "@/lib/cn";

export function SiteHeader() {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);

  // The overlay is stored with the route it was opened on, so navigating
  // simply derives it shut. Closing it from an effect on `pathname` would mean
  // a second render pass — and a frame of the old menu over the new page.
  const [menu, setMenu] = useState({ open: false, route: pathname });
  const menuOpen = menu.open && menu.route === pathname;

  const closeMenu = useCallback(
    () => setMenu({ open: false, route: pathname }),
    [pathname],
  );

  // The shadow arrives only once the page has moved, so at rest the header
  // sits flat on the page with only its brass rule beneath it.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen, closeMenu]);

  const isCurrent = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    /*
     * Always a solid ground, and that is a change forced by the hero.
     *
     * The header used to sit transparent on the page until it was scrolled,
     * which was a nice touch over a parchment hero and a bug over a navy one:
     * the logo and the nav are set in the page's dark ink, and on navy they
     * would simply not be there. A header whose legibility depends on what is
     * underneath it is a header that will eventually be invisible.
     *
     * The shadow below it still arrives on scroll, so the lift is not lost.
     */
    <header
      className={cn(
        "sticky top-0 z-50 bg-surface transition-shadow duration-500 ease-editorial",
        (scrolled || menuOpen) && "shadow-panel",
      )}
    >
      <Container className="flex h-20 items-center justify-between gap-4 sm:gap-8 lg:h-24">
        <Link
          href="/"
          className="whitespace-nowrap font-display text-lg font-semibold tracking-[-0.015em] text-content sm:text-xl xl:text-2xl"
        >
          {site.shortName}
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          {/* Set in the full ink at a medium weight, and spaced wider: the
              links are the header's only action now, so they carry it. The
              current page takes the brand blue and keeps its gold rule. */}
          <ul className="flex items-center gap-7 xl:gap-11">
            {primaryNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isCurrent(item.href) ? "page" : undefined}
                  // The rule under the current page is brass and two pixels:
                  // one of the four jobs the accent has, and at a hairline in
                  // the old blue it was not reading as a state at all.
                  className={cn(
                    "relative py-2 text-[0.975rem] font-medium tracking-[0.01em] transition-colors",
                    "after:absolute after:bottom-0 after:left-0 after:h-0.5 after:rounded-full after:bg-accent-solid after:transition-all after:duration-300 after:content-['']",
                    isCurrent(item.href)
                      ? "text-ink after:w-full"
                      : "text-content after:w-0 hover:text-ink hover:after:w-full",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeSelector />

          <button
            type="button"
            onClick={() => setMenu({ open: !menuOpen, route: pathname })}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            // 44px tall, 40px wide. The button draws no box of its own, so the
            // extra height is invisible and costs nothing horizontally — which
            // matters, because at 320px the header has almost no slack left.
            className="-mr-2 inline-flex h-11 w-10 items-center justify-center text-content sm:size-11 lg:hidden"
          >
            <span className="sr-only">
              {menuOpen ? "Close menu" : "Open menu"}
            </span>
            {menuOpen ? (
              <X aria-hidden="true" strokeWidth={1.5} className="size-6" />
            ) : (
              <Menu aria-hidden="true" strokeWidth={1.5} className="size-6" />
            )}
          </button>
        </div>
      </Container>

      {/* The header's lower edge: a thin brass rule, brightest at the centre,
          on every page. It separates the header from whatever opens the page
          — banner, navy band or paper — without a shadow at rest. */}
      <span
        aria-hidden="true"
        className="block h-1 bg-[linear-gradient(90deg,var(--brass-700),var(--brass-500)_22%,#f3d27e_50%,var(--brass-500)_78%,var(--brass-700))]"
      />

      {/* Framer Motion is loaded here and nowhere else: the overlay is the one
          place an exit animation is worth shipping JavaScript for.
          `domAnimation` plus `strict` keeps it to the DOM feature set. */}
      <LazyMotion features={domAnimation} strict>
        <AnimatePresence>
          {menuOpen ? (
            <m.div
              id="mobile-navigation"
              key="mobile-navigation"
              initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }
              }
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 top-full h-[calc(100dvh-5.25rem)] overflow-y-auto bg-surface lg:hidden"
            >
              <Container as="nav" aria-label="Primary" className="py-10">
                {/* Numbered, in brass, in the display face — the same marker
                    every section on every page opens with. The menu is the
                    site's table of contents and should look like one rather
                    than like a list of six words. */}
                <ol className="flex flex-col">
                  {primaryNav.map((item, i) => (
                    <li key={item.href} className="border-b border-line">
                      <Link
                        href={item.href}
                        aria-current={isCurrent(item.href) ? "page" : undefined}
                        className="group/row flex items-baseline gap-5 py-5"
                      >
                        <span
                          aria-hidden="true"
                          className="w-7 shrink-0 text-sm font-semibold tabular-nums text-accent"
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={cn(
                            "font-display text-display-md transition-colors",
                            isCurrent(item.href)
                              ? "text-accent"
                              : "text-content group-hover/row:text-accent",
                          )}
                        >
                          {item.label}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>

              </Container>
            </m.div>
          ) : null}
        </AnimatePresence>
      </LazyMotion>
    </header>
  );
}
