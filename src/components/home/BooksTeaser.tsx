import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { Carousel } from "@/components/ui/Carousel";
import { Reveal } from "@/components/ui/Reveal";
import { SectionAction } from "@/components/ui/SectionAction";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SectionLink } from "@/components/ui/SectionLink";
import { BookCard } from "@/components/books/BookCard";
import { booksIntro } from "@/content/books";
import { home } from "@/content/home";
import { books } from "@/data/books";
import { distinctLabel } from "@/lib/emphasis";

/**
 * Authorship on the homepage: a few words, then the books themselves.
 *
 * It opens the way every section with a slider does, the heading with its line
 * under it and the link to /books on the same row, and the titles from
 * src/lib/data/books.json run beneath as covers, three across on a wide
 * screen and two on a phone, with the rest a swipe or an arrow away. They are
 * the same cards as the Books page, so a reader who clicks through meets the
 * same thing they were shown.
 *
 * With no titles in the list, the covers are left out rather than shown as an
 * empty slider: the section still makes its case and links to /books.
 */
export function BooksTeaser({ index }: { index?: string }) {
  return (
    <Section
      index={index}
      indexLabel={distinctLabel(home.sections.books.marker, booksIntro.headline)}
      accent="gold"
      pattern
      aria-labelledby="books-teaser-heading"
    >
      <Container>
        <SectionHeading
          id="books-teaser-heading"
          title={booksIntro.headline}
          lede={booksIntro.lede}
          aside={<SectionLink href="/books">{home.sections.books.linkLabel}</SectionLink>}
        />

        {books.length > 0 ? (
          <Reveal step={1} className="mt-8 block min-w-0 lg:mt-10">
            <Carousel label="Books by Abdullah Jaman" itemLabel="book" perView={3} phoneView={2}>
              {books.map((book) => (
                <BookCard key={book.slug} book={book} compact />
              ))}
            </Carousel>
          </Reveal>
        ) : null}

        <SectionAction href="/books">{home.sections.books.linkLabel}</SectionAction>
      </Container>
    </Section>
  );
}
