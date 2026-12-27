/**
 * The 11-character video id from any of the links YouTube hands out: youtu.be,
 * watch?v=, embed, and the Shorts and Live links its Share button gives.
 */
export function youtubeId(href: string): string | null {
  const match = href.match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live|v)\/)([\w-]{11})(?![\w-])/);
  return match ? match[1] : null;
}

const YOUTUBE_HOST = /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/;
const FACEBOOK_HOST = /(^|\.)(facebook\.com|fb\.watch|fb\.com)$/;

/**
 * Where a video lives, from its link alone: the player for one site can't
 * play the other's videos, so this is never left to a separate setting.
 * Null for a link to anywhere else.
 */
export function videoSource(href: string): "youtube" | "facebook" | null {
  let host: string;
  try {
    host = new URL(href).hostname.toLowerCase();
  } catch {
    return null;
  }
  if (YOUTUBE_HOST.test(host)) return "youtube";
  if (FACEBOOK_HOST.test(host)) return "facebook";
  return null;
}

/**
 * The player URL for a video, started on load: the iframe only exists once
 * someone has pressed play, so autoplay is that press carried through.
 *
 * YouTube goes through its no-cookie domain. Facebook's player draws itself at
 * the `width` it is given rather than filling the frame, so the caller passes
 * the frame's measured width.
 */
export function embedUrl(source: "youtube" | "facebook", href: string, width: number): string | null {
  if (source === "youtube") {
    const id = youtubeId(href);
    return id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1` : null;
  }
  const w = Math.min(Math.max(Math.round(width), 220), 1280);
  return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(href)}&show_text=false&autoplay=true&width=${w}`;
}
