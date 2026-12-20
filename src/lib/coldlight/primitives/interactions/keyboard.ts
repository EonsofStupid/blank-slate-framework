// Keyboard maps: a widget names the keys it answers and what each does. A key in the map is
// handled and its browser default stopped; any other key passes through untouched, so Tab
// still leaves the widget.
import type { KeyboardEvent } from "react";

export type KeyMap = Readonly<
  Record<string, ((event: KeyboardEvent<Element>) => void) | undefined>
>;

/** A keydown handler from a map of key names (`ArrowLeft`, `Home`, `" "`) to actions. */
export function onKeys(map: KeyMap) {
  return (event: KeyboardEvent<Element>) => {
    // A key held with a command modifier belongs to the browser or the page, not the widget.
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const action = map[event.key];
    if (!action) return;
    event.preventDefault();
    action(event);
  };
}

/** Whether the element is laid out right to left, so Left and Right swap meaning. */
export const isRightToLeft = (element: Element | null) =>
  element !== null && getComputedStyle(element).direction === "rtl";

export type Orientation = "horizontal" | "vertical";

/** The keys that step forward and back along an orientation, in the element's direction. */
export function arrowKeys(orientation: Orientation | "both", rtl: boolean) {
  const left = rtl ? "ArrowRight" : "ArrowLeft";
  const right = rtl ? "ArrowLeft" : "ArrowRight";
  const forward = orientation === "vertical" ? ["ArrowDown"] : [right];
  const back = orientation === "vertical" ? ["ArrowUp"] : [left];
  if (orientation === "both") {
    forward.push("ArrowDown");
    back.push("ArrowUp");
  }
  return { forward, back };
}
