import type { Metadata } from "next";

import { Container } from "@/components/layout/Container";
import { emphasise } from "@/lib/emphasis";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/layout/Section";
import { ContactForm } from "@/components/contact/ContactForm";
import { Panel } from "@/components/ui/Panel";
import { Reveal } from "@/components/ui/Reveal";
import {
  contactChannels,
  contactForm,
  contactIntro,
  contactSections,
  contactSeo,
} from "@/content/contact";
import { SocialList } from "@/components/ui/SocialIcons";
import { contactEmail, socialLinks } from "@/content/contactDetails";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: contactSeo.title,
  description: contactSeo.description,
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Contact", path: "/contact" }])} />
      <PageHeader
        eyebrow={contactIntro.eyebrow}
        title={contactIntro.headline}
        lede={contactIntro.lede}
        pattern
      />

      <Section tone="soft" divider={false} index="01" indexLabel={contactSections.marker}>
        <Container>
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-14">
            {/* The form first, and the widest thing on the page: it is the one
                action the page exists for. */}
            <div className="lg:col-span-8">
              <Reveal from="scale">
                <Panel padding="md" className="max-sm:p-6! lg:p-12!">
                  <h2 className="font-display text-display-md text-content">
                    {emphasise(contactSections.form.heading)}
                  </h2>
                  <p className="mt-3 max-w-xl leading-relaxed text-content-muted">
                    {contactSections.form.intro}
                  </p>
                  <div className="mt-9 border-t border-line pt-9">
                    <ContactForm topics={contactForm.topics} fallbackEmail={contactEmail} />
                  </div>
                </Panel>
              </Reveal>
            </div>

            {/* A ruled list, not cards: three kinds of enquiry, one line each,
                beside the form rather than competing with it. */}
            <aside className="lg:col-span-4 lg:pt-4">
              <Reveal from="right">
                <h2 className="font-display text-2xl text-content">
                  {emphasise(contactSections.channelsHeading)}
                </h2>
              </Reveal>

              <ol className="mt-7">
                {contactChannels.map((channel, i) => (
                  <li key={channel.label} className="group/row">
                    <Reveal from="right" step={i + 1}>
                      <div className="flex gap-5 border-t border-line py-6">
                        <span
                          aria-hidden="true"
                          className="mt-0.5 text-sm tabular-nums text-content-subtle transition-colors group-hover/row:text-accent"
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-xl leading-snug text-content">
                            {channel.label}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-content-muted">
                            {channel.description}
                          </p>
                        </div>
                      </div>
                    </Reveal>
                  </li>
                ))}
              </ol>

              {socialLinks.length > 0 ? (
                <Reveal from="right" step={4}>
                  <div className="border-t border-line pt-7">
                    <h3 className="font-sans text-eyebrow font-bold uppercase text-accent">
                      {contactSections.elsewhereHeading}
                    </h3>
                    <SocialList className="mt-5" />
                  </div>
                </Reveal>
              ) : null}
            </aside>
          </div>
        </Container>
      </Section>
    </>
  );
}
