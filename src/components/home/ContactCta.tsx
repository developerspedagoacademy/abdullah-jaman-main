import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { contactCta } from "@/content/contact";
import { emphasise } from "@/lib/emphasis";
import { contactEmail } from "@/content/contactDetails";

/**
 * The invitation at the foot of the homepage, kept as small as it can be.
 *
 * It used to close every inner page too, as a full-height brass band with a
 * display-size heading. That was a lot of page to spend on one line and one
 * button, and it repeated on six pages that each already end on the way to the
 * next page and carry the contact details in the footer. It now appears once,
 * on the homepage, as a single slim strip: the line and its button on one row
 * from `sm` up, stacked on a phone, where the line under the heading is left
 * out: the heading and the button say it, and the line wraps to two more rows.
 *
 * No section number and no marker. A strip this size is a sign-off, not a
 * section of the page's argument, and a numbered label above it would double
 * its height.
 *
 * The emphasised word stays full navy here and leans on the italic alone.
 * Brass is the accent everywhere else on the site; on a brass ground there is
 * nothing to change to, and dropping its opacity instead just made one word
 * look faded.
 */
export function ContactCta() {
  return (
    <Section
      tone="gold"
      spacing="compact"
      accent="gold"
      aria-labelledby="contact-cta-heading"
    >
      <Container>
        <Reveal>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
            <div className="min-w-0">
              <h2
                id="contact-cta-heading"
                className="text-2xl leading-tight tracking-[-0.015em] text-on-gold [&_em]:text-on-gold sm:text-[1.75rem]"
              >
                {emphasise(contactCta.headline)}
              </h2>
              <p className="mt-1.5 hidden max-w-xl text-sm text-on-gold-muted sm:block">
                {contactCta.lede}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-3">
              <Button href="/contact" variant="onGold" size="sm" className="whitespace-nowrap">
                {contactCta.buttonLabel}
              </Button>
              {contactEmail ? (
                <a
                  href={`mailto:${contactEmail}`}
                  className="border-b border-on-gold/40 pb-0.5 text-sm text-on-gold transition-colors hover:border-on-gold"
                >
                  {contactEmail}
                </a>
              ) : null}
            </div>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
