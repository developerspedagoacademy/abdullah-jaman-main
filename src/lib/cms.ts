import { z } from "zod";

import imageSizes from "@/lib/data/image-sizes.json";
import type { ImageAsset } from "@/content/types";

/**
 * Shared by the content modules that read what the CMS at /admin saves.
 *
 * The CMS can save anything an editor types, and a JSON file is not checked by
 * TypeScript, so each file is read through a schema. A mistake then fails the
 * build with the file and field named, and the live site keeps its last good
 * version, rather than a broken page going out.
 *
 * Two rules the schemas follow, because of how the editor behaves:
 *  - A cleared optional field is saved as "" (or null), not left out, so empty
 *    values are treated as absent. So is one left with only spaces in it,
 *    which would otherwise show as an empty line.
 *  - Lists may always be empty. An empty list hides its section.
 */

/** Text that may be blank: "", null and a box of spaces all mean "not set". */
export const optionalText = z
  .union([z.string(), z.null()])
  .optional()
  .transform((value) => (value?.trim() ? value : undefined));

/** A link that may be blank, and otherwise must be a web address. */
export const optionalUrl = z
  .union([z.string(), z.null()])
  .optional()
  .transform((value) => (value ? value : undefined))
  .refine((value) => value === undefined || /^https?:\/\//.test(value), {
    message: "must be a full web address starting with https://",
  });

/** A number the editor may leave empty. */
export const optionalNumber = z
  .union([z.number(), z.string(), z.null()])
  .optional()
  .transform((value) => (value === "" || value === null || value === undefined ? undefined : Number(value)))
  .refine((value) => value === undefined || Number.isFinite(value), { message: "must be a number" });

/** Text that must be filled in. */
export const text = z.string().trim().min(1, "can't be left empty");

/**
 * How a page appears in Google and in link previews. The title is the page's
 * own name; whether the site name is added after it is decided by the page.
 */
export const seoText = z.object({ title: text, description: text });

/**
 * One section's small numbered label (`marker`), its heading and, where the
 * section shows one, the line under the heading. A heading may put *one word*
 * between asterisks to stress it (italic; red too in a page title).
 */
export const sectionText = z.object({ marker: text, heading: text, intro: optionalText });

/** A list of paragraphs or lines. Empty is fine. */
export const lines = z.array(z.string()).default([]);

/**
 * A picture chosen in the CMS: the file, the description for screen readers,
 * and (rarely) where to centre a crop. Its width and height are looked up from
 * the file itself, never typed. A decorative picture has an empty `alt`.
 */
export const picture = z
  .object({
    src: text,
    alt: z.string().default(""),
    position: optionalText,
    // Older entries carried their own size; it is ignored in favour of the file's.
    width: z.unknown().optional(),
    height: z.unknown().optional(),
  })
  .transform((value, context): ImageAsset => {
    const size = (imageSizes as Record<string, { width: number; height: number }>)[value.src];
    if (!size) {
      context.addIssue({
        code: "custom",
        message: `the picture ${value.src} was not found. Upload it again as a JPG, PNG or WebP file.`,
      });
      return z.NEVER;
    }
    return { src: value.src, alt: value.alt, width: size.width, height: size.height, ...(value.position ? { position: value.position } : {}) };
  });

/**
 * An optional picture. An editor who never touches it may still get `{}` or a
 * picture with an empty file saved, and that means "no picture", not a mistake.
 */
export const optionalPicture = z.preprocess(
  (value) => {
    if (value === null || value === undefined) return undefined;
    if (typeof value === "object" && !(value as { src?: unknown }).src) return undefined;
    return value;
  },
  picture.optional(),
);

/**
 * Parses `data` with `schema`, and on a mistake throws one message that names
 * the file and the field, e.g. `home.json › hero › headline: can't be left empty`.
 */
export function readContent<T extends z.ZodType>(file: string, schema: T, data: unknown): z.output<T> {
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  const problems = result.error.issues
    .map((issue) => `${file} › ${issue.path.map(String).join(" › ") || "(file)"}: ${issue.message}`)
    .join("\n");
  throw new Error(`The content has a mistake the site can't build with:\n${problems}`);
}
