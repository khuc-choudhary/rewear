import seed from "./seed.json";

/**
 * Real product photos are hot-linked from Unsplash (free to use under the Unsplash License,
 * https://unsplash.com/license). Photo 2 is a zoomed-in crop of the same photo, like the
 * "detail" shot on a Flipkart/Meesho listing. If a photo ever fails to load, the generated
 * illustration in /public/items is shown instead (see PhotoFallback).
 */
const base = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&q=80&fit=crop`;

export function photoUrls(itemId: string, aspect = 0.8) {
  const s = seed.items.find((i) => i.id === itemId);
  if (!s?.photo) return [`/items/${itemId}-1.svg`, `/items/${itemId}-2.svg`];
  const w = 800;
  const h = Math.round(w / aspect);
  return [`${base(s.photo)}&w=${w}&h=${h}`, `${base(s.photo)}&w=${w}&h=${h}&crop=focalpoint&fp-x=0.5&fp-y=0.55&fp-z=1.9`];
}

/** Main photo of an item, for decorative spots (hero, bento, login collage). */
export const photoOf = (itemId: string, aspect = 0.8) => photoUrls(itemId, aspect)[0];

/** Map of every photo URL → its illustrated fallback. */
export const FALLBACKS: Record<string, string> = Object.fromEntries(
  seed.items.flatMap((s) =>
    [0.8, 600 / s.h].flatMap((a) => {
      const [p1, p2] = photoUrls(s.id, a);
      return [
        [p1, `/items/${s.id}-1.svg`],
        [p2, `/items/${s.id}-2.svg`],
      ];
    })
  )
);
