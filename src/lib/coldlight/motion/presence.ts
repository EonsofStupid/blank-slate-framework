// Presence: an element that enters when it is shown and leaves when it is hidden, and stays in
// the page until it has finished leaving. The states and the looks are plain data; play.ts
// plays them and react.tsx keeps the element mounted.

/** How visible and how large an element is, as fractions of its full look. */
export interface PresenceLook {
  opacity: number;
  scale: number;
}

/** Where an element is in its life on the page. */
export type PresenceState = "absent" | "entering" | "present" | "exiting";

/** What can happen to it: asked to show or hide, or its motion finished. */
export type PresenceEvent = "show" | "hide" | "finished";

/** The next state. An element that is exiting is still mounted; only `absent` is unmounted. */
export function nextPresence(state: PresenceState, event: PresenceEvent): PresenceState {
  if (event === "show") return state === "present" ? "present" : "entering";
  if (event === "hide") return state === "absent" ? "absent" : "exiting";
  if (state === "entering") return "present";
  if (state === "exiting") return "absent";
  return state;
}

/** True while the element must stay in the page. */
export const isMounted = (state: PresenceState) => state !== "absent";

/** The look a share `progress` of the way from one look to another; past 1 overshoots. */
export function mixLook(from: PresenceLook, to: PresenceLook, progress: number): PresenceLook {
  return {
    opacity: from.opacity + (to.opacity - from.opacity) * progress,
    scale: from.scale + (to.scale - from.scale) * progress,
  };
}

/** A look as one keyframe. */
export function lookKeyframe(look: PresenceLook): Keyframe {
  return { opacity: look.opacity, transform: `scale(${look.scale})` };
}

/** The motion from one look to another, as play.ts plays it. */
export function presenceMotion(from: PresenceLook, to: PresenceLook) {
  return (progress: number): Keyframe => lookKeyframe(mixLook(from, to, progress));
}
