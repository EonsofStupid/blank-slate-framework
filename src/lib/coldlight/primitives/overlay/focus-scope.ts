// Focus while an overlay is open: it moves in when the overlay opens, Tab can be kept inside,
// and it returns to where it came from when the overlay closes.
import { type RefObject, useEffect, useRef } from "react";
import { focusElement, tabbables, useLatest } from "./keyboard";

export interface FocusScopeOptions {
  /** Whether the overlay is open. Focus moves in when it turns true. */
  open: boolean;
  /** Whether the overlay's element is in the page yet. */
  mounted: boolean;
  /** Keeps Tab and Shift+Tab inside the overlay. */
  contain: boolean;
  /** Where focus goes first. Left out: the first element Tab reaches, else the overlay itself. */
  initialFocus?: (() => HTMLElement | null | undefined) | undefined;
  /** Whether this overlay is the top one. Only the top one keeps focus inside itself. */
  isTop?: (() => boolean) | undefined;
  /** Where focus returns. Left out: the element that had focus when the overlay opened. */
  returnFocus?: (() => HTMLElement | null | undefined) | undefined;
}

export function useFocusScope(ref: RefObject<HTMLElement | null>, options: FocusScopeOptions) {
  const { open, mounted, contain } = options;
  const latest = useLatest(options);
  const cameFrom = useRef<HTMLElement | null>(null);

  // Remember where focus was the moment the overlay opens, before anything moves it.
  if (open && cameFrom.current === null && typeof document !== "undefined")
    cameFrom.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

  // Runs after every render until focus has moved in once: the element may arrive a render after
  // the overlay opens (a portal waits for hydration).
  const movedIn = useRef(false);
  useEffect(() => {
    if (!open || !mounted) {
      movedIn.current = false;
      return;
    }
    const element = ref.current;
    if (movedIn.current || !element) return;
    movedIn.current = true;
    if (element.contains(document.activeElement)) return;
    focusElement(latest.current.initialFocus?.() ?? tabbables(element)[0] ?? element);
  });

  // On close, focus goes back, unless the person has already put it somewhere else on purpose.
  useEffect(() => {
    if (open) return;
    const from = cameFrom.current;
    cameFrom.current = null;
    if (from === null) return;
    const element = ref.current;
    const active = document.activeElement;
    const lost =
      active === null || active === document.body || (element?.contains(active) ?? false);
    if (lost) focusElement(latest.current.returnFocus?.() ?? from);
  }, [open, ref, latest]);

  useEffect(() => {
    if (!open || !mounted || !contain) return;
    const element = ref.current;
    if (!element) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey) return;
      const stops = tabbables(element);
      const first = stops[0];
      const last = stops[stops.length - 1];
      const active = document.activeElement;
      if (!first || !last) {
        event.preventDefault();
        return;
      }
      if (event.shiftKey && (active === first || active === element)) {
        event.preventDefault();
        focusElement(last);
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        focusElement(first);
      }
    };
    // Focus that lands outside a contained overlay, by script or a press, is brought back.
    const onFocusIn = (event: FocusEvent) => {
      if (latest.current.isTop && !latest.current.isTop()) return;
      if (event.target instanceof Node && !element.contains(event.target))
        focusElement(tabbables(element)[0] ?? element);
    };
    element.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      element.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, [open, mounted, contain, ref, latest]);
}
