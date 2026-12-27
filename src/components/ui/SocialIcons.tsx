import { ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/cn";
import { socialLinks, type SocialLink } from "@/content/contactDetails";

/**
 * The brand marks, drawn inline: the icon set the site uses carries no
 * brand logos. Each is the network's own glyph at a 24px grid.
 */
const glyphs: Record<SocialLink["network"], string> = {
  facebook:
    "M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.971h-1.513c-1.491 0-1.956.93-1.956 1.886v2.264h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z",
  linkedin:
    "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  x: "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z",
  youtube:
    "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
};

/** A row of round icon links to his profiles, for the navy band or paper. */
export function SocialIcons({
  tone = "inverse",
  className,
}: {
  tone?: "inverse" | "base";
  className?: string;
}) {
  if (socialLinks.length === 0) return null;
  const inverse = tone === "inverse";

  return (
    <ul className={cn("flex items-center gap-3", className)}>
      {socialLinks.map((link) => (
        <li key={link.network}>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${link.label} (opens in a new tab)`}
            className={cn(
              "flex size-11 items-center justify-center rounded-full border transition-[transform,background-color,border-color,color] duration-300 hover:-translate-y-0.5 active:translate-y-0",
              inverse
                ? "border-line-inverse text-on-inverse hover:border-accent-on-inverse hover:bg-accent-on-inverse hover:text-surface-inverse"
                : "border-line-strong text-content hover:border-action hover:bg-action hover:text-on-action",
            )}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[1.15rem]" fill="currentColor">
              <path d={glyphs[link.network]} />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Each network's own colour, for the tile behind its glyph. */
const brandColours: Record<SocialLink["network"], string> = {
  facebook: "#1877f2",
  linkedin: "#0a66c2",
  x: "#000000",
  youtube: "#ff0000",
};

const verbs: Record<SocialLink["network"], string> = {
  facebook: "Follow on Facebook",
  linkedin: "Connect on LinkedIn",
  x: "Follow on X",
  youtube: "Watch on YouTube",
};

/**
 * The same profiles as full-width rows, one per network: the brand tile, what
 * to do there, the handle, and an arrow that leaves the site. For the contact
 * page, where the icons alone left a reader guessing which was which.
 */
export function SocialList({ className }: { className?: string }) {
  if (socialLinks.length === 0) return null;

  return (
    <ul className={cn("flex flex-col gap-3", className)}>
      {socialLinks.map((link) => (
        <li key={link.network}>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-4 rounded-2xl border border-line bg-surface-raised px-4 py-3.5 shadow-card transition-[transform,border-color,box-shadow] duration-300 ease-editorial hover:-translate-y-0.5 hover:border-line-strong hover:shadow-card-hover active:translate-y-0"
          >
            <span
              className="flex size-11 shrink-0 items-center justify-center rounded-xl text-white transition-transform duration-300 ease-editorial group-hover:scale-105 group-hover:-rotate-3"
              style={{ backgroundColor: brandColours[link.network] }}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="currentColor">
                <path d={glyphs[link.network]} />
              </svg>
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block text-ui font-semibold text-content">{verbs[link.network]}</span>
              <span className="mt-1 block truncate text-sm text-content-muted">{link.handle}</span>
            </span>
            <ArrowUpRight
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-5 shrink-0 text-content-subtle transition-[transform,color] duration-300 ease-editorial group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
            />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
