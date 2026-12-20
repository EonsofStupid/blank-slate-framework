// The few keyboard and focus helpers the overlays need, written here so the overlays carry no
// borrowed behaviour. The interaction primitives own the general versions of these; when both
// exist, the overlays should import from there and this file shrinks to nothing.
import { useCallback, useEffect, useRef, useState } from "react";

const TABBABLE = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "iframe",
  "[contenteditable='']",
  "[contenteditable='true']",
  "[tabindex]",
].join(",");

/** The elements inside a container that Tab reaches, in document order. */
export function tabbables(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(TABBABLE)).filter(
    (element) =>
      element.tabIndex >= 0 &&
      !element.closest("[hidden],[inert]") &&
      element.getAttribute("aria-hidden") !== "true",
  );
}

/** Focuses an element without scrolling the page under an overlay that is still entering. */
export function focusElement(element: HTMLElement | null | undefined) {
  element?.focus({ preventScroll: true });
}

/**
 * The index to move to from `index` by `step` in a list of `count`, skipping indexes `skip`
 * refuses. `wrap` carries the move past either end. Returns `index` when nothing else qualifies.
 */
export function stepOverlayIndex(
  index: number,
  step: 1 | -1,
  count: number,
  wrap: boolean,
  skip: (index: number) => boolean = () => false,
): number {
  let next = index;
  for (let tries = 0; tries < count; tries += 1) {
    next += step;
    if (next < 0 || next >= count) {
      if (!wrap) return index;
      next = (next + count) % count;
    }
    if (!skip(next)) return next;
  }
  return index;
}

/** The first index from the start (or the end) that `skip` does not refuse, or -1. */
export function edgeIndex(
  from: "first" | "last",
  count: number,
  skip: (index: number) => boolean = () => false,
): number {
  for (let tries = 0; tries < count; tries += 1) {
    const index = from === "first" ? tries : count - 1 - tries;
    if (!skip(index)) return index;
  }
  return -1;
}

/** Whether a key is a printable character that typeahead should read. */
export const isTypeaheadKey = (event: {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
}) => event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;

/** How long typed characters join into one search, in milliseconds. */
export const TYPEAHEAD_WINDOW = 500;

/**
 * Typeahead per WAI-ARIA Authoring Practices: characters typed in quick succession build one
 * search; the match starts after the current item and wraps. One character repeated cycles
 * through the items starting with it.
 */
export function createTypeahead(now: () => number = () => Date.now()) {
  let buffer = "";
  let last = 0;
  return (
    character: string,
    labels: readonly string[],
    current: number,
    skip?: (index: number) => boolean,
  ) => {
    const time = now();
    buffer = time - last > TYPEAHEAD_WINDOW ? character : buffer + character;
    last = time;
    const search = buffer.toLowerCase();
    // "aaa" searches for "a" again from the next item, so repeating one key cycles.
    const repeated = search.split("").every((letter) => letter === search[0]);
    const needle = repeated ? (search[0] ?? "") : search;
    const start = repeated || buffer.length === 1 ? current + 1 : current;
    for (let offset = 0; offset < labels.length; offset += 1) {
      const index = (((start + offset) % labels.length) + labels.length) % labels.length;
      if (skip?.(index)) continue;
      if ((labels[index] ?? "").toLowerCase().startsWith(needle)) return index;
    }
    return -1;
  };
}

// Whether the last thing the person did was a key press. Focus that follows a key shows its
// ring; focus that follows a pointer does not.
let keyboardModality = false;
let listening = false;
function listenForModality() {
  if (listening || typeof document === "undefined") return;
  listening = true;
  document.addEventListener(
    "keydown",
    (event) => {
      if (!event.metaKey && !event.altKey && !event.ctrlKey) keyboardModality = true;
    },
    true,
  );
  for (const type of ["pointerdown", "mousedown", "touchstart"] as const)
    document.addEventListener(type, () => (keyboardModality = false), true);
}

/** True while the element has focus that arrived from the keyboard. */
export const focusFromKeyboard = () => keyboardModality;

/**
 * The states a trigger's recipe selects on: hovered, pressed, focused and focus-visible, as data
 * attributes, plus the handlers that keep them current.
 */
export function useTriggerStates() {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  useEffect(listenForModality, []);
  const release = useCallback(() => setPressed(false), []);
  useEffect(() => {
    if (!pressed) return;
    document.addEventListener("pointerup", release);
    return () => document.removeEventListener("pointerup", release);
  }, [pressed, release]);
  const attrs = {
    ...(hovered ? { "data-hovered": "true" } : {}),
    ...(pressed ? { "data-pressed": "true" } : {}),
    ...(focused ? { "data-focused": "true" } : {}),
    ...(visible ? { "data-focus-visible": "true" } : {}),
  };
  const handlers = {
    onPointerEnter: (event: { pointerType: string }) => {
      if (event.pointerType !== "touch") setHovered(true);
    },
    onPointerLeave: () => setHovered(false),
    onPointerDown: () => setPressed(true),
    onFocus: () => {
      setFocused(true);
      setVisible(keyboardModality);
    },
    onBlur: () => {
      setFocused(false);
      setVisible(false);
    },
  };
  return { attrs, handlers };
}

/** A ref that always holds the latest value, for listeners that must not re-subscribe. */
export function useLatest<T>(value: T) {
  const ref = useRef(value);
  ref.current = value;
  return ref;
}

/** An id safe to use in a CSS name. */
export const cssIdent = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, "");
