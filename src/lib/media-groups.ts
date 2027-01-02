/**
 * The five groups on the Media page: Past events, Promo Videos, Press and
 * Media, Talkshow, Review. The homepage previews each one and links to its place on
 * /media with a "View all" button, so the page ids are defined once, here.
 */

/** The id of a group's section on /media, which a link can scroll to. */
export const mediaGroupId = (key: string) => `media-${key}`;

/** Where a homepage "View all" button goes: the group's place on the Media page. */
export const mediaGroupHref = (key: string) => `/media#${mediaGroupId(key)}`;
