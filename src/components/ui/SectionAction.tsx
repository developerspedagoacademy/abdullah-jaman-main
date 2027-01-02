import { Reveal } from "./Reveal";
import { SectionLink } from "./SectionLink";

/**
 * A section's link on a phone, under its cards.
 *
 * From `sm` up the same link sits on the heading's row (SectionHeading's
 * `aside`), so a section does not spend a whole row of the page on one button.
 * Only one of the two is ever displayed, so a keyboard or a screen reader
 * meets the link once, in the place it is drawn.
 */
export function SectionAction({
  href,
  children,
  tone = "base",
}: {
  href: string;
  children: string;
  tone?: "base" | "inverse";
}) {
  return (
    <Reveal className="mt-8 block sm:hidden">
      <SectionLink href={href} tone={tone}>
        {children}
      </SectionLink>
    </Reveal>
  );
}
