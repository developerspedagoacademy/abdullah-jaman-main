import { z } from "zod";

import { picture, readContent } from "@/lib/cms";
import bannersData from "@/lib/data/banners.json";
import type { ImageAsset } from "./types";

/**
 * The banners in the slider at the top of the homepage, in the order shown,
 * edited in the CMS under "Homepage banners" (src/lib/data/banners.json).
 *
 * Each is wide (about 2.7:1) with its text set into the artwork, so the slider
 * shows each whole at that ratio and never crops; the alt text carries the
 * words, since a screen reader cannot read them off the picture.
 *
 * Banners for dated events come out once their day has passed and move to
 * "Past events" (see ./pastEvents.ts), which the homepage and the Media page show.
 */
export const banners: ImageAsset[] = readContent(
  "banners.json",
  z.object({ banners: z.array(picture).default([]) }),
  bannersData,
).banners;
