/**
 * Reveals whatever is already on screen before the JavaScript arrives.
 *
 * Reveal's IntersectionObserver only runs after hydration, so a block in the first
 * viewport sat at opacity 0 until the bundle had loaded and run — on a slow
 * phone that is seconds of a blank paragraph, and it is the paragraph search
 * engines measure as the page's largest paint. This runs inline at the end
 * of the body, marks the blocks the observer would reveal at once (the same
 * line, 12% above the fold), and leaves the rest to the observer, so the
 * entrance is unchanged and simply starts on the first frame.
 */
export const revealInitScript = `(function(){try{if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;var l=innerHeight*0.88;document.querySelectorAll(".reveal[data-reveal]").forEach(function(e){if(e.getBoundingClientRect().top<l)e.setAttribute("data-revealed","")})}catch(e){}})()`;
