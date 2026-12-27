import type { ReactNode } from "react";
 
import { AboutTeaser } from "@/components/home/AboutTeaser";
import { ArticlesHighlights } from "@/components/home/ArticlesHighlights";
import { Awards } from "@/components/home/Awards";
import { BooksTeaser } from "@/components/home/BooksTeaser";
import { ClosingStatement } from "@/components/home/ClosingStatement";
import { ContactCta } from "@/components/home/ContactCta";
import { Credibility } from "@/components/home/Credibility";
import { FounderMessage } from "@/components/home/FounderMessage";
import { Hero } from "@/components/home/Hero";
import { HomeBanners } from "@/components/home/HomeBanners";
import { KeyStats } from "@/components/home/KeyStats";
import { LeadershipTeaser } from "@/components/home/LeadershipTeaser";
import { PastEvents } from "@/components/home/PastEvents";
import { VideoShowcase } from "@/components/home/VideoShowcase";
import { mediaGroupHref } from "@/lib/media-groups";
import { awards } from "@/content/achievements";
import { home } from "@/content/home";
import { articleItems } from "@/content/articles";
import { pastEvents } from "@/content/pastEvents";
import { arrangeHomeSections } from "@/content/homeSections";
import { organizations } from "@/content/profile";
import { reviewSection, videoSections } from "@/content/videoSections";

/**
 * The homepage introduces and routes. It does not try to contain the site.
 *
 * The order is the narrative the site is built to tell — who he is and the
 * figures behind it, where he leads, his own words, where he has been heard,
 * how he runs schools, what he believes, what he has written — so a reader who
 * goes no further still leaves with the shape of it. Nothing near the top
 * repeats the hero: the facts strip and the "In brief" panel that did were
 * cut, and their detail lives on the About page.
 *
 * Several sections still remove themselves for want of verified content, and
 * the CMS can switch or reorder any of them, so the list is not a fixed
 * sequence. That is why the homepage labels its sections without numbering
 * them: "01 / 02 / 03" promises a count the page cannot keep, and a reader
 * scrolling a long page gains nothing from knowing which of nine they are on.
 * The inner pages, whose sections are fixed, keep their numbers. Each
 * component still guards itself; this list decides what appears.
 */
const sections: Array<{ key: string; show: boolean; render: () => ReactNode }> = [
  {
    key: "schools",
    show: organizations.length > 0,
    render: () => <Credibility />,
  },
  { key: "message", show: true, render: () => <FounderMessage /> },
  {
    key: "media",
    show: articleItems.length > 0,
    render: () => <ArticlesHighlights />,
  },
  // Review takes the fourth place, on a navy band between the Articles and
  // the Awards. It is not one of the three video bands near the foot (see
  // `videoSections`), so it has its own entry here.
  {
    key: "review",
    show: reviewSection.videos.length > 0,
    render: () => (
      <VideoShowcase
        section={reviewSection}
        tone="inverse"
        slider
        viewAll={{ href: mediaGroupHref(reviewSection.key), label: home.sections.viewAllLabel }}
      />
    ),
  },
  // The Leadership section, kept for the CMS: it is switched off in
  // homeSections.json (Homepage → Order of the sections) and comes back with
  // its switch.
  {
    key: "leadership",
    show: true,
    render: () => <LeadershipTeaser />,
  },
  {
    key: "awards",
    show: awards.length > 0,
    render: () => <Awards />,
  },
  { key: "philosophy", show: true, render: () => <AboutTeaser /> },
  // Authorship is confirmed even though the bibliography is not, so this one
  // does not wait on `books` having entries — see the note in BooksTeaser.
  { key: "books", show: true, render: () => <BooksTeaser /> },
  {
    key: "past-events",
    show: pastEvents.length > 0,
    render: () => (
      <PastEvents
        slider
        viewAll={{ href: mediaGroupHref("past-events"), label: home.sections.viewAllLabel }}
      />
    ),
  },
  // The three video sections, near the foot of the page: Promo Videos on the
  // navy band, then Press and Media and Talkshow on paper and soft paper, so
  // each reads as its own band before the closing statement's navy.
  ...videoSections.map((section, i) => ({
    key: `videos-${section.key}`,
    show: section.videos.length + section.articles.length > 0,
    render: () => (
      <VideoShowcase
        section={section}
        tone={(["inverse", "base", "soft"] as const)[i % 3]}
        slider
        viewAll={{ href: mediaGroupHref(section.key), label: home.sections.viewAllLabel }}
      />
    ),
  })),
  { key: "closing", show: true, render: () => <ClosingStatement /> },
  { key: "contact", show: true, render: () => <ContactCta /> },
];

/**
 * The order and the on/off switches come from the CMS (homeSections.json). A
 * section is shown only when its switch is on AND it has something to show,
 * which is the `show` above: the switch can hide a section, never force an
 * empty one onto the page.
 */
const usualOrder = sections.map((section) => section.key);
const videoKeys = videoSections.map((section) => `videos-${section.key}`);

export default function HomePage() {
  const byKey = new Map(sections.map((section) => [section.key, section]));
  const visible = arrangeHomeSections(usualOrder, videoKeys)
    .filter((entry) => entry.enabled)
    .map((entry) => byKey.get(entry.key))
    .filter((section): section is (typeof sections)[number] => Boolean(section?.show));

  return (
    <>
      <HomeBanners />
      <Hero />
      <KeyStats strip />
      {visible.map((section) => (
        <div key={section.key}>{section.render()}</div>
      ))}
    </>
  );
}
