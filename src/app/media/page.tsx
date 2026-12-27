import type { Metadata } from "next";
import { Fragment, type ReactNode } from "react";

import { PastEvents } from "@/components/home/PastEvents";
import { VideoShowcase } from "@/components/home/VideoShowcase";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/layout/Section";
import { MediaEntry } from "@/components/media/MediaEntry";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { mediaFeature, mediaIntro, mediaSections, mediaSeo, publications } from "@/content/media";
import { pastEvents } from "@/content/pastEvents";
import { reviewSection, videoSections } from "@/content/videoSections";
import { JsonLd } from "@/components/seo/JsonLd";
import { distinctLabel } from "@/lib/emphasis";
import { mediaGroupId } from "@/lib/media-groups";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: mediaSeo.title,
  description: mediaSeo.description,
  path: "/media",
});

const videoGroup = (key: string) => {
  const section = videoSections.find((candidate) => candidate.key === key);
  if (!section) throw new Error(`The Media page has no "${key}" video group.`);
  return section;
};

/**
 * The page is five groups, in this order, then any publications. Each group's
 * section has an id (`media-<group>`) so the homepage's "View all" buttons can
 * scroll straight to it. The groups are numbered as they appear, so a group
 * with nothing in it leaves no gap in the sequence.
 */
export default function MediaPage() {
  const promo = videoGroup("promo");
  const press = videoGroup("press");
  const talkshow = videoGroup("talkshow");

  const groups: Array<{ key: string; show: boolean; render: (index: string, first: boolean) => ReactNode }> = [
    {
      key: "past-events",
      show: pastEvents.length > 0,
      render: (index, first) => (
        <PastEvents index={index} tone="base" id={mediaGroupId("past-events")} divider={!first} />
      ),
    },
    {
      key: "promo",
      show: promo.videos.length > 0,
      render: (index, first) => (
        <VideoShowcase section={promo} index={index} tone="inverse" id={mediaGroupId("promo")} divider={!first} />
      ),
    },
    {
      key: "press",
      show: press.videos.length + press.articles.length > 0,
      render: (index, first) => (
        <VideoShowcase section={press} index={index} tone="base" id={mediaGroupId("press")} divider={!first} />
      ),
    },
    {
      key: "talkshow",
      show: talkshow.videos.length > 0,
      render: (index, first) => (
        <VideoShowcase section={talkshow} index={index} tone="soft" id={mediaGroupId("talkshow")} divider={!first} />
      ),
    },
    {
      key: "review",
      show: reviewSection.videos.length > 0,
      render: (index, first) => (
        <VideoShowcase section={reviewSection} index={index} tone="base" id={mediaGroupId("review")} divider={!first} />
      ),
    },
    {
      key: "publications",
      show: publications.length > 0,
      render: (index, first) => (
        <Section
          tone="soft"
          divider={!first}
          index={index}
          indexLabel={distinctLabel(mediaSections.publications.marker, mediaSections.publications.heading)}
          accent="gold"
          separator="band"
          aria-labelledby="publications-heading"
        >
          <Container>
            <SectionHeading
              id="publications-heading"
              title={mediaSections.publications.heading}
              accent="gold"
            />

            <ul className="mt-10 grid gap-5 lg:mt-12">
              {publications.map((item, i) => (
                <li key={item.title}>
                  <Reveal from="scale" step={i}>
                    <MediaEntry item={item} />
                  </Reveal>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      ),
    },
  ];

  const visible = groups.filter((group) => group.show);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Media", path: "/media" }])} />
      <PageHeader
        eyebrow={mediaIntro.eyebrow}
        title={mediaIntro.headline}
        lede={mediaIntro.lede}
        variant="photo"
        photoAside
        image={mediaFeature}
      />

      {visible.map((group, i) => (
        <Fragment key={group.key}>{group.render(String(i + 1).padStart(2, "0"), i === 0)}</Fragment>
      ))}
    </>
  );
}
