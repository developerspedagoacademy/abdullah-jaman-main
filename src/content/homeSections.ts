import { z } from "zod";

import { readContent, text } from "@/lib/cms";
import homeSectionsData from "@/lib/data/homeSections.json";

/**
 * The order of the homepage's sections, and which are switched on, edited in
 * the CMS under "Homepage sections" (src/lib/data/homeSections.json).
 *
 * Built so an editor cannot get it wrong:
 *  - A section left out of the list, or deleted from it, comes back in its
 *    usual place and switched on. Hiding is done with the switch.
 *  - An entry for a section that no longer exists is ignored.
 *  - A switch only ever hides. A section with nothing to show (no awards yet,
 *    say) stays hidden whatever the switch says; see `hasContent` in page.tsx.
 */
const stored = readContent(
  "homeSections.json",
  z
    .object({ sections: z.array(z.object({ key: text, show: z.boolean().default(true) })).default([]) })
    .superRefine((value, context) => {
      const seen = new Set<string>();
      value.sections.forEach((section, index) => {
        if (seen.has(section.key)) {
          context.addIssue({ code: "custom", path: ["sections", index, "key"], message: `"${section.key}" is listed twice` });
        }
        seen.add(section.key);
      });
    }),
  homeSectionsData,
).sections;

/**
 * `usual` is the default order. Keys the editor has not mentioned slot in after
 * whatever precedes them in `usual`; a new video section (not in `usual`) goes
 * after the last video section.
 */
export function arrangeHomeSections(usual: string[], videoKeys: string[]): Array<{ key: string; enabled: boolean }> {
  const lastVideo = usual.map((key) => key.startsWith("videos-")).lastIndexOf(true);
  const extra = videoKeys.filter((key) => !usual.includes(key));
  const all = [...usual.slice(0, lastVideo + 1), ...extra, ...usual.slice(lastVideo + 1)];

  const known = new Set(all);
  const result = stored.filter((section) => known.has(section.key)).map((section) => ({ key: section.key, enabled: section.show }));

  all.forEach((key, index) => {
    if (result.some((entry) => entry.key === key)) return;
    let after = -1;
    for (let before = index - 1; before >= 0 && after < 0; before -= 1) {
      after = result.findIndex((entry) => entry.key === all[before]);
    }
    result.splice(after + 1, 0, { key, enabled: true });
  });
  return result;
}
