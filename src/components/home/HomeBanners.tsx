import { banners } from "@/content/banners";

import { BannerSlider } from "./BannerSlider";

/**
 * The announcement banners, full width between the header's brass rule and
 * the navy hero. No frame and no margin: each banner is already a composed
 * picture, and a card around it read as a second, smaller page.
 */
export function HomeBanners() {
  if (banners.length === 0) return null;

  return (
    // Raised above the hero, which follows it: the slider's progress bars hang
    // just below the banner, over the top of the hero's navy band.
    // Unnamed, so not a landmark itself: the slider inside is the
    // "Announcements" region.
    <section className="relative z-10">
      <BannerSlider slides={banners} />
    </section>
  );
}
