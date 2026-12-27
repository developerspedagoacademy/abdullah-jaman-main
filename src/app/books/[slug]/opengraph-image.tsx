import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";
import sharp from "sharp";

import { site } from "@/content/site";
import { books, getBook } from "@/data/books";
import { coverExists } from "@/lib/book-cover";
import { brand } from "@/lib/brand";

export const alt = `A book by ${site.name}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Every card is drawn at build time, one per title, like the pages
 * themselves: the covers are WebP, which the card renderer cannot read, so
 * each is converted to PNG first, and that conversion belongs in the build
 * rather than in a request.
 */
export function generateStaticParams() {
  return books.map((book) => ({ slug: book.slug }));
}

/**
 * Any other address is a 404, like the book page itself, rather than a card
 * drawn on request for a book that doesn't exist.
 */
export const dynamicParams = false;

const fraunces = await readFile(
  join(process.cwd(), "assets", "fonts", "Fraunces-SemiBold.ttf"),
);

/**
 * The card a book's link unfurls into: the cover on the left, the English
 * title and the author on the right, on the site's navy.
 *
 * The cover is the whole point, so it is read from /public and inlined; the
 * Bengali title is already printed on it, which is why the type beside it is
 * the English one and the card needs no Bengali font. A title whose cover is
 * not in place yet gets the same card without the picture.
 */
export default async function BookOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const book = getBook(slug);
  const title = book?.titleEn ?? site.name;

  const cover =
    book && coverExists(book.coverImage)
      ? `data:image/png;base64,${(
          await sharp(join(process.cwd(), "public", book.coverImage))
            .resize(768, 1024, { fit: "cover" })
            .png()
            .toBuffer()
        ).toString("base64")}`
      : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 64,
          backgroundColor: "#ffffff",
          color: brand.navy,
          padding: "60px 80px",
          fontFamily: "Fraunces",
        }}
      >
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser
          <img
            src={cover}
            alt=""
            width={384}
            height={512}
            style={{
              borderRadius: 14,
              border: "2px solid rgba(201,162,74,0.7)",
              objectFit: "cover",
            }}
          />
        ) : null}

        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ width: 48, height: 2, backgroundColor: "#c9a24a" }} />
            <div
              style={{
                fontSize: 22,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "#8a6a1f",
              }}
            >
              {book?.subjectEn ?? "Books"}
            </div>
          </div>
          <div
            style={{
              marginTop: 30,
              fontSize: title.length > 32 ? 58 : 72,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
            }}
          >
            {title}
          </div>
          <div style={{ marginTop: 34, fontSize: 30, color: "#5a6478" }}>
            {`by ${site.name}`}
          </div>
          {book ? (
            <div
              style={{
                marginTop: 44,
                display: "flex",
                gap: 28,
                fontSize: 22,
                color: "#8a6a1f",
                borderTop: "1px solid rgba(30,42,66,0.18)",
                paddingTop: 24,
              }}
            >
              <div>{String(book.year)}</div>
              {book.format ? <div>{book.format}</div> : null}
              <div>{`${book.pages} pages`}</div>
            </div>
          ) : null}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Fraunces", data: fraunces, style: "normal", weight: 600 }],
    },
  );
}
