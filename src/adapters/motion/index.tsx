// Library adapter for motion: the one file that imports it. CSS plays ColdLight's transitions;
// this folder is for the two things CSS cannot do well: a spring, and moving an element from
// where it was to where layout puts it. Every time and curve is handed in by the caller from
// generated tokens, and a person who asks for less motion gets the reduced time instead.
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

/** A spring, as the tokens describe it: how long it appears to take, and how far it overshoots. */
export interface SpringTiming {
  /** Seconds. */
  seconds: number;
  /** 0 is no overshoot; 1 is very bouncy. */
  bounce: number;
}

/** How visible and how large an element is, as fractions of its full look. */
export interface PresenceLook {
  opacity: number;
  scale: number;
}

type DataAttrs = Record<`data-${string}`, string>;

/** The transition to play: the spring, or a tween of the reduced length under reduced motion. */
export function springTransition(timing: SpringTiming, reducedSeconds: number, reduce: boolean) {
  return reduce
    ? { type: "tween" as const, duration: reducedSeconds }
    : { type: "spring" as const, visualDuration: timing.seconds, bounce: timing.bounce };
}

/** True when the person has asked their system for less motion. */
export function usePrefersReducedMotion(): boolean {
  return useReducedMotion() ?? false;
}

/**
 * Shows its child while `show` is true. It springs from `hidden` to `shown` and back out to
 * `hidden`, staying in the page until it has left.
 */
export function SpringPresence({
  show,
  timing,
  reducedSeconds,
  hidden,
  shown,
  attrs,
  className,
  children,
}: {
  show: boolean;
  timing: SpringTiming;
  reducedSeconds: number;
  /** Before it has entered and once it has left. */
  hidden: PresenceLook;
  /** While it is present. */
  shown: PresenceLook;
  attrs?: DataAttrs | undefined;
  className?: string | undefined;
  children: ReactNode;
}) {
  const transition = springTransition(timing, reducedSeconds, usePrefersReducedMotion());
  return (
    <AnimatePresence initial={false}>
      {show ? (
        <motion.div
          key="present"
          {...attrs}
          className={className}
          initial={{ ...hidden }}
          animate={{ ...shown }}
          exit={{ ...hidden }}
          transition={transition}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/** Ties the layout moves of the items inside together, so a change to one moves the rest. */
export function LayoutScope({ id, children }: { id: string; children: ReactNode }) {
  return <LayoutGroup id={id}>{children}</LayoutGroup>;
}

/** An element that glides from its old place to its new one when layout moves it. */
export function LayoutItem({
  timing,
  reducedSeconds,
  attrs,
  className,
  children,
}: {
  timing: SpringTiming;
  reducedSeconds: number;
  attrs?: DataAttrs | undefined;
  className?: string | undefined;
  children: ReactNode;
}) {
  const transition = springTransition(timing, reducedSeconds, usePrefersReducedMotion());
  return (
    <motion.div layout {...attrs} className={className} transition={transition}>
      {children}
    </motion.div>
  );
}
