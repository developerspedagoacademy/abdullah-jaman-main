import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { PressCard } from "@/components/media/PressCard";
import { Carousel } from "@/components/ui/Carousel";
import { Reveal } from "@/components/ui/Reveal";
import { SectionAction } from "@/components/ui/SectionAction";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SectionLink } from "@/components/ui/SectionLink";
import { articleItems } from "@/content/articles";
import { home } from "@/content/home";
import { distinctLabel } from "@/lib/emphasis";

/**
 * The articles, two at a time in the same slider as the books: a preview of
 * the Articles page, which is where they are edited and listed in full. Video
 * has its own sections further down the page (VideoShowcase), so this one
 * carries the written coverage only.
 */
export function ArticlesHighlights({ index }: { index?: string }) {
  const slides = articleItems.map((item, i) => <PressCard key={i} item={item} />);

  if (slides.length === 0) return null;

  const { marker, heading, linkLabel } = home.sections.media;

  return (
    <Section
      index={index}
      indexLabel={distinctLabel(marker, heading)}
      accent="red"
      spacing="tight"
      aria-labelledby="articles-heading"
    >
      <Container>
        <SectionHeading
          id="articles-heading"
          title={heading}
          aside={<SectionLink href="/articles">{linkLabel}</SectionLink>}
        />

        <Reveal className="mt-8 block lg:mt-10">
          <Carousel label="Articles" itemLabel="article" perView={2}>
            {slides}
          </Carousel>
        </Reveal>

        <SectionAction href="/articles">{linkLabel}</SectionAction>
      </Container>
    </Section>
  );
}
