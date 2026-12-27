import type { Metadata } from "next";
import { PenLine } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/layout/Section";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { Reveal } from "@/components/ui/Reveal";
import { JsonLd } from "@/components/seo/JsonLd";
import { MediaEntry } from "@/components/media/MediaEntry";
import { articleItems, articlesComingSoon, articlesIntro, articlesSeo } from "@/content/articles";
import { emphasise } from "@/lib/emphasis";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

/**
 * Kept out of search, and out of the sitemap, while there is nothing to list:
 * an indexed page with nothing on it is a thin page against the site's name.
 * It comes back in on its own as soon as the first article is added.
 */
export const metadata: Metadata = pageMetadata({
  title: articlesSeo.title,
  description: articlesSeo.description,
  path: "/articles",
  noIndex: articleItems.length === 0,
});

export default function ArticlesPage() {
  const [leadItem, ...otherItems] = articleItems;

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Articles", path: "/articles" }])} />
      <PageHeader
        eyebrow={articlesIntro.eyebrow}
        title={articlesIntro.headline}
        lede={articlesIntro.lede}
        pattern
      />

      {leadItem ? (
        <Section tone="soft" divider={false} aria-label="Articles">
          <Container>
            {/* The lead item runs the full width; the rest follow in two columns. */}
            <Reveal from="scale">
              <MediaEntry item={leadItem} lead headingLevel={2} />
            </Reveal>

            {otherItems.length > 0 ? (
              <ul className="mt-5 grid gap-5 md:grid-cols-2">
                {otherItems.map((item, i) => (
                  <li key={item.title} className="min-w-0">
                    <Reveal step={i} className="block h-full">
                      <MediaEntry item={item} headingLevel={2} />
                    </Reveal>
                  </li>
                ))}
              </ul>
            ) : null}
          </Container>
        </Section>
      ) : (
        <Section tone="soft" divider={false}>
          <Container>
            <Reveal from="scale">
              <Panel padding="lg" pattern className="mx-auto max-w-3xl text-center">
                <div className="flex flex-col items-center">
                  <span className="relative flex size-20 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <PenLine aria-hidden="true" className="size-8" strokeWidth={1.5} />
                  </span>

                  <p className="mt-8 inline-flex items-center gap-2 rounded-chip border border-line-accent px-4 py-1.5 text-eyebrow font-bold uppercase text-accent">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-accent-solid" />
                    {articlesComingSoon.badge}
                  </p>

                  <h2 className="mt-7 font-display text-display-md text-content">
                    {emphasise(articlesComingSoon.heading)}
                  </h2>
                  <p className="mt-4 max-w-md leading-relaxed text-content-muted">
                    {articlesComingSoon.message}
                  </p>

                  <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:gap-4">
                    <Button href="/books">{articlesComingSoon.booksButton}</Button>
                    <Button href="/contact" variant="secondary">
                      {articlesComingSoon.contactButton}
                    </Button>
                  </div>
                </div>
              </Panel>
            </Reveal>
          </Container>
        </Section>
      )}
    </>
  );
}
