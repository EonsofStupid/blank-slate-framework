// One hook that makes an element an overlay: it plays in and out, joins the layer stack (so
// Escape and a press outside close the top one first), moves focus in and back, and, when modal,
// keeps Tab inside, makes the page inert and stops it scrolling.
import { type RefObject, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFocusScope } from "./focus-scope";
import { useLatest } from "./keyboard";
import { type DismissReason, isTopLayer, type Layer, pushLayer } from "./layers";
import { usePresence } from "./presence";

export interface OverlayOptions {
  open: boolean;
  /** Called when the person dismisses the overlay; the owner sets `open` to false. */
  onDismiss: (reason: DismissReason) => void;
  /** Inert page, locked scroll, Tab kept inside. */
  modal?: boolean | undefined;
  /** Keeps Tab inside without making the page inert, as a popover with a form does. */
  contain?: boolean | undefined;
  /** Escape closes it. Default true. */
  escape?: boolean | undefined;
  /** A press outside closes it. Default true. */
  outside?: boolean | undefined;
  /** Focus leaving the overlay closes it, as a menu or a list does. Default false. */
  closeOnBlur?: boolean | undefined;
  /** Moves focus in on open. Default true; a tooltip leaves focus where it is. */
  takeFocus?: boolean | undefined;
  /** Elements that count as part of the overlay for a press outside, such as its trigger. */
  inside?: (() => readonly (HTMLElement | null)[]) | undefined;
  initialFocus?: (() => HTMLElement | null | undefined) | undefined;
  returnFocus?: (() => HTMLElement | null | undefined) | undefined;
}

export function useOverlay(ref: RefObject<HTMLElement | null>, options: OverlayOptions) {
  const { open, modal = false } = options;
  const presence = usePresence(open, ref);
  const latest = useLatest(options);
  const layerRef = useRef<Layer | null>(null);

  const layer = useMemo<Layer>(
    () => ({
      element: () => ref.current,
      inside: () => latest.current.inside?.() ?? [],
      modal,
      get escape() {
        return latest.current.escape ?? true;
      },
      get outside() {
        return latest.current.outside ?? true;
      },
      dismiss: (reason) => latest.current.onDismiss(reason),
    }),
    [ref, latest, modal],
  );
  layerRef.current = layer;

  // The layer joins the stack once the element is in the page, so inert can spare it.
  useEffect(() => {
    if (!open || !presence.mounted) return;
    return pushLayer(layer);
  }, [open, presence.mounted, layer]);

  useFocusScope(ref, {
    open: open && (latest.current.takeFocus ?? true),
    mounted: presence.mounted,
    contain: modal || (options.contain ?? false),
    isTop: () => (layerRef.current ? isTopLayer(layerRef.current) : true),
    initialFocus: options.initialFocus,
    returnFocus: options.returnFocus,
  });

  // A list or a menu closes when focus moves anywhere that is not part of it.
  useEffect(() => {
    if (!open || !presence.mounted || !latest.current.closeOnBlur) return;
    const element = ref.current;
    if (!element) return;
    const onFocusOut = (event: FocusEvent) => {
      const next = event.relatedTarget;
      if (!(next instanceof Node)) return;
      const inside = [element, ...(latest.current.inside?.() ?? [])];
      if (inside.some((candidate) => candidate?.contains(next))) return;
      latest.current.onDismiss("blur");
    };
    element.addEventListener("focusout", onFocusOut);
    return () => element.removeEventListener("focusout", onFocusOut);
  }, [open, presence.mounted, ref, latest]);

  return {
    mounted: presence.mounted,
    phase: presence.phase,
    /** Spread on the overlay's element: its phase, and inert while it leaves. */
    attrs: {
      ...presence.attrs,
      ...(presence.leaving ? { inert: true } : {}),
    },
  };
}

/**
 * Open state that the owner may control (`open` and `onOpenChange`) or leave to the overlay
 * (`defaultOpen`). Returns the state and the function that changes it.
 */
export function useOpenState(
  open: boolean | undefined,
  defaultOpen: boolean | undefined,
  onOpenChange: ((open: boolean) => void) | undefined,
) {
  const [own, setOwn] = useState(defaultOpen ?? false);
  const controlled = open !== undefined;
  const value = controlled ? open : own;
  const latest = useLatest({ controlled, onOpenChange });
  const set = useCallback(
    (next: boolean) => {
      if (!latest.current.controlled) setOwn(next);
      latest.current.onOpenChange?.(next);
    },
    [latest],
  );
  return [value, set] as const;
}
