// Layout moves by FLIP: measure where an element was (first), let layout put it somewhere new
// (last), invert the difference with a transform so it looks unmoved, then play the transform
// away. Pure maths on boxes; the DOM side is in play.ts.

/** A box on the page, in pixels from the viewport's top left. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The transform that puts an element laid out at `last` back where it was at `first`. */
export interface Inversion {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
}

/** How far, in pixels or as a share of scale, counts as no move at all. */
const STILL = 0.5;

const ratio = (before: number, after: number) => (after > 0 ? before / after : 1);

/** The inversion from `last` back to `first`, with the transform origin at the top left. */
export function invertBox(first: Box, last: Box): Inversion {
  return {
    x: first.x - last.x,
    y: first.y - last.y,
    scaleX: ratio(first.width, last.width),
    scaleY: ratio(first.height, last.height),
  };
}

/** True when the element did not move or change size enough to see. */
export function isStill(inversion: Inversion, last: Box): boolean {
  return (
    Math.abs(inversion.x) < STILL &&
    Math.abs(inversion.y) < STILL &&
    Math.abs(inversion.scaleX - 1) * last.width < STILL &&
    Math.abs(inversion.scaleY - 1) * last.height < STILL
  );
}

/** Where an inversion puts a box laid out at `last`: undoing it must give back `first`. */
export function applyInversion(inversion: Inversion, last: Box): Box {
  return {
    x: last.x + inversion.x,
    y: last.y + inversion.y,
    width: last.width * inversion.scaleX,
    height: last.height * inversion.scaleY,
  };
}

/** The inversion a share `progress` of the way home: 0 is the old box, 1 is the new one. */
export function mixInversion(inversion: Inversion, progress: number): Inversion {
  const left = 1 - progress;
  return {
    x: inversion.x * left,
    y: inversion.y * left,
    scaleX: 1 + (inversion.scaleX - 1) * left,
    scaleY: 1 + (inversion.scaleY - 1) * left,
  };
}

/** The CSS transform for an inversion. */
export function inversionTransform(inversion: Inversion): string {
  return `translate(${inversion.x}px, ${inversion.y}px) scale(${inversion.scaleX}, ${inversion.scaleY})`;
}

/** The motion of a layout move, as play.ts plays it: from the old box to the element's own place. */
export function flipMotion(first: Box, last: Box) {
  const inversion = invertBox(first, last);
  return (progress: number): Keyframe => ({
    transformOrigin: "0 0",
    transform: inversionTransform(mixInversion(inversion, progress)),
  });
}
