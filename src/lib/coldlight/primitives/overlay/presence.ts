// Keeps an overlay mounted while it plays in and out. It is marked `data-entering` for its first
// frames and `data-exiting` once it is asked to leave; the generated stylesheet's rules for those
// attributes give the look to transition from and to. It unmounts when the transition ends, or at
// once when the element has no transition (reduced motion, or no stylesheet at all).
import { type RefObject, useEffect, useLayoutEffect, useState } from "react";

// useLayoutEffect warns on the server; nothing here runs before the page is in a browser.
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const seconds = (value: string) =>
  value
    .split(",")
    .map((part) => part.trim())
    .map((part) =>
      part.endsWith("ms") ? Number.parseFloat(part) / 1000 : Number.parseFloat(part) || 0,
    );

/** The longest transition on an element, delay included, in seconds. */
export function longestTransition(element: Element): number {
  const style = getComputedStyle(element);
  const durations = seconds(style.transitionDuration || "0s");
  const delays = seconds(style.transitionDelay || "0s");
  return Math.max(
    0,
    ...durations.map((duration, index) => duration + (delays[index % delays.length] ?? 0)),
  );
}

export type Phase = "entering" | "shown" | "exiting";

/** Whether to render the element, and the data attribute its phase sets. */
export function usePresence(open: boolean, ref: RefObject<HTMLElement | null>) {
  const [mounted, setMounted] = useState(open);
  const [phase, setPhase] = useState<Phase>("entering");

  useBrowserLayoutEffect(() => {
    if (open) {
      setMounted(true);
      setPhase("entering");
    } else setPhase((current) => (current === "exiting" ? current : "exiting"));
  }, [open]);

  // Two frames: one to paint the entering look, one to start the transition away from it.
  useEffect(() => {
    if (!mounted || phase !== "entering") return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setPhase("shown"));
    });
    return () => cancelAnimationFrame(frame);
  }, [mounted, phase]);

  useEffect(() => {
    if (!mounted || phase !== "exiting") return;
    const element = ref.current;
    const wait = element ? longestTransition(element) : 0;
    const finish = () => setMounted(false);
    if (!element || wait === 0) {
      finish();
      return;
    }
    const onEnd = (event: Event) => {
      if (event.target === element) finish();
    };
    element.addEventListener("transitionend", onEnd);
    // A transition that never starts sends no event; the timer is the floor.
    const timer = setTimeout(finish, wait * 1000 + 50);
    return () => {
      element.removeEventListener("transitionend", onEnd);
      clearTimeout(timer);
    };
  }, [mounted, phase, ref]);

  // The phase as drawn: a closed overlay is leaving, and one reopened mid-exit enters again.
  const current: Phase = !open ? "exiting" : phase === "exiting" ? "entering" : phase;
  const attrs =
    current === "entering"
      ? { "data-entering": "true" }
      : current === "exiting"
        ? { "data-exiting": "true" }
        : {};
  return { mounted: mounted || open, phase: current, attrs, leaving: !open && mounted };
}
