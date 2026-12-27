import { cn } from "@/lib/cn";
import { accentMark, accentText, type Accent } from "@/lib/accent";

type EyebrowProps = {
  /** Optional so a numbered marker can stand on its own if a label is absent. */
  children?: string;
  className?: string;
  /**
   * Which ground it sits on. `inverse` is the navy band, where the accent
   * flips to its light value; `gold` is the invitation band, where brass on
   * brass would be invisible and everything is navy instead.
   */
  tone?: "base" | "inverse" | "gold";
  accent?: Accent;
  /**
   * Two-digit section number, e.g. "03". Renders as `03 / LABEL`, with the
   * number set in the display face.
   */
  index?: string;
  id?: string;
  /**
   * A pill with a dot instead of the leading rule, after the
   * reference. Used on page mastheads.
   */
  pill?: boolean;
  /** Set false to keep the rule still, e.g. in the homepage hero. */
  drawRule?: boolean;
  /**
   * `center` for a section whose content is centred: the label sits on the
   * same axis, with a rule either side so it stays balanced on it.
   */
  align?: "start" | "center";
};

/**
 * The small line above every heading on the site.
 *
 * One component for all of them, numbered or not, so a section marker and a
 * standalone label can never drift apart in size, tracking, colour or the
 * length of their leading rule.
 *
 * The label is brass now, and larger. It used to be 11px slate — a footnote
 * above a seventy-pixel headline, which at a glance simply was not there. At
 * 13px in the accent it reads as a label the heading below belongs to, and it
 * is one of the four places the accent does its work: eyebrows, section
 * numbers, the rule under the active nav item, and the arrow on a link.
 */
export function Eyebrow({
  children,
  className,
  tone = "base",
  accent = "gold",
  index,
  id,
  pill = false,
  drawRule = true,
  align = "start",
}: EyebrowProps) {
  const inverse = tone === "inverse";
  const gold = tone === "gold";

  if (pill) {
    return (
      <p
        id={id}
        className={cn(
          "inline-flex items-center gap-2.5 rounded-full border px-4 py-1.5 text-eyebrow font-semibold uppercase",
          inverse
            ? "border-line-inverse bg-scrim/30 text-accent-on-inverse"
            : "border-line-card bg-ink-soft text-ink",
          className,
        )}
      >
        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-emphasis-solid" />
        {children}
      </p>
    );
  }

  const centered = align === "center";
  const rule = (
    <span
      aria-hidden="true"
      className={cn(
        drawRule && "eyebrow-rule",
        "h-0.5 shrink-0",
        centered ? "w-8" : "w-10",
        gold
          ? "bg-on-gold"
          : inverse
            ? accentMark(accent, true)
            : "bg-[linear-gradient(90deg,var(--emphasis-solid),var(--warm))]",
      )}
    />
  );

  return (
    <p
      id={id}
      // With neither number nor label the rule stands alone: a mark, with
      // nothing for a screen reader to stop on.
      aria-hidden={!index && !children ? true : undefined}
      className={cn(
        // The minimum height is one line, so a rule on its own takes the same
        // room as a label and the heading below keeps its place.
        "flex min-h-[1.3em] items-center gap-3 text-eyebrow font-semibold uppercase",
        centered && "justify-center",
        gold ? "text-on-gold" : inverse ? accentText(accent, true) : "text-ink",
        className,
      )}
    >
      {rule}
      {index ? (
        <span className="text-sm font-semibold tabular-nums">{index}</span>
      ) : null}
      {index && children ? (
        <span aria-hidden="true" className="opacity-40">
          /
        </span>
      ) : null}
      {children}
      {centered ? rule : null}
    </p>
  );
}
