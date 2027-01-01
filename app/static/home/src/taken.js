// Which block of the triangle a theme's picture in the gallery is of (src/blocks.js draws it, src/gallery.js flies it): one of its
// corners, which bear no work's mark. The third is the one lit from above.
const USUAL = 12, TAKEN = { elements: 0, jelly: 0, lantern: 0, lego: 0, minecraft: 0, ukiyo: 0 };
export const taken = (theme) => TAKEN[theme] ?? USUAL;
/** The axis that block stands on: the one that points up in its picture. */
export const upright = (theme) => (taken(theme) === USUAL ? 1 : 2);
