// Plays motion on an element with the Web Animations API. A motion is a function from progress
// (0 to 1, past 1 when a spring overshoots) to a keyframe; a spring is played as a CSS
// `linear()` curve where the browser has one, and as sampled keyframes where it does not.
// Under reduced motion nothing moves: only opacity changes, over the reduced-motion time, and
// with that time at zero the result is instant.
import { linearCurve, type SpringTiming, sampleSpring } from "./spring";

/** How a motion is played: as a spring, or (reduced motion) without movement. */
export type MotionPlan =
  { kind: "spring"; timing: SpringTiming } | { kind: "reduced"; seconds: number };

/** A motion: the keyframe at a share of the way through it. */
export type Motion = (progress: number) => Keyframe;

/** A motion that is playing. `finished` is true when it ran to the end, false when cancelled. */
export interface Playing {
  finished: Promise<boolean>;
  cancel: () => void;
}

const MILLISECONDS = 1000;

/** The spring, or the reduced-motion time when the person has asked for less motion. */
export function planMotion(
  timing: SpringTiming,
  reducedSeconds: number,
  reduce: boolean,
): MotionPlan {
  return reduce ? { kind: "reduced", seconds: reducedSeconds } : { kind: "spring", timing };
}

/** True when the person has asked their system for less motion. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Calls `listener` whenever the reduced-motion setting changes; returns the unsubscribe. */
export function watchReducedMotion(listener: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {};
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener?.("change", listener);
  return () => query.removeEventListener?.("change", listener);
}

/** True where the browser plays a `linear()` curve. */
export function supportsLinearCurve(): boolean {
  return typeof CSS !== "undefined" && typeof CSS.supports === "function"
    ? CSS.supports("animation-timing-function", "linear(0, 1)")
    : false;
}

const done: Playing = { finished: Promise.resolve(true), cancel: () => {} };

const still = (frame: Keyframe): Keyframe => {
  const { transform: _transform, transformOrigin: _origin, ...rest } = frame;
  return rest;
};

/** The keyframes and timing a plan plays, or `undefined` when the result is instant. */
export function frames(
  motion: Motion,
  plan: MotionPlan,
  linear: boolean,
): { keyframes: Keyframe[]; options: KeyframeAnimationOptions } | undefined {
  if (plan.kind === "reduced") {
    if (plan.seconds <= 0) return undefined;
    return {
      keyframes: [still(motion(0)), still(motion(1))],
      options: { duration: plan.seconds * MILLISECONDS, easing: "linear" },
    };
  }
  const sampled = sampleSpring(plan.timing);
  const duration = sampled.seconds * MILLISECONDS;
  if (linear)
    return {
      keyframes: [motion(0), motion(1)],
      options: { duration, easing: linearCurve(sampled.points) },
    };
  const last = sampled.points.length - 1;
  return {
    keyframes: sampled.points.map((point, index) => ({ ...motion(point), offset: index / last })),
    options: { duration, easing: "linear" },
  };
}

/**
 * Plays `motion` on `element`. With nothing to play (reduced motion at zero time, or no Web
 * Animations API) it finishes at once and the element simply shows its own style.
 */
export function play(
  element: Element,
  motion: Motion,
  plan: MotionPlan,
  fill: FillMode = "none",
): Playing {
  const planned = frames(motion, plan, supportsLinearCurve());
  if (!planned || typeof element.animate !== "function") return done;
  const animation = element.animate(planned.keyframes, { ...planned.options, fill });
  let cancelled = false;
  const finished = animation.finished.then(
    () => !cancelled,
    () => false,
  );
  return {
    finished,
    cancel: () => {
      cancelled = true;
      animation.cancel();
    },
  };
}
