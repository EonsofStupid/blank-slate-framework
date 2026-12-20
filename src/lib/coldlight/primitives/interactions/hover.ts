// Hover: true while a mouse or pen is over the element. A touch screen sends a mouse event
// after every tap to keep old pages working; that event is not a hover and is ignored, so a
// tapped button does not stay lit.
import { type MouseEvent, type PointerEvent, useEffect, useState } from "react";

// After a touch ends, the browser's emulated mouse events arrive within a few frames.
const EMULATED_WINDOW_MS = 50;
let touchEndedAt = -Infinity;
let listening = false;

function listenForTouch() {
  if (listening || typeof document === "undefined") return;
  listening = true;
  const mark = () => {
    touchEndedAt = Date.now();
  };
  document.addEventListener("touchend", mark, { capture: true, passive: true });
  document.addEventListener(
    "pointerup",
    (event) => {
      if (event.pointerType === "touch") mark();
    },
    true,
  );
}

/** True when a mouse event now is one the browser made up after a touch. */
export const isEmulatedMouse = () => Date.now() - touchEndedAt < EMULATED_WINDOW_MS;

export interface HoverProps {
  onPointerEnter?: (event: PointerEvent<Element>) => void;
  onPointerLeave?: (event: PointerEvent<Element>) => void;
  onMouseEnter?: (event: MouseEvent<Element>) => void;
  onMouseLeave?: (event: MouseEvent<Element>) => void;
}

export function useHover({ isDisabled = false }: { isDisabled?: boolean | undefined } = {}): {
  hoverProps: HoverProps;
  isHovered: boolean;
} {
  const [isHovered, setHovered] = useState(false);
  useEffect(listenForTouch, []);
  // A control disabled under the pointer stops looking hovered.
  useEffect(() => {
    if (isDisabled) setHovered(false);
  }, [isDisabled]);

  if (typeof PointerEvent !== "undefined")
    return {
      isHovered,
      hoverProps: {
        onPointerEnter: (event) => {
          if (!isDisabled && event.pointerType !== "touch") setHovered(true);
        },
        onPointerLeave: () => setHovered(false),
      },
    };
  return {
    isHovered,
    hoverProps: {
      onMouseEnter: () => {
        if (!isDisabled && !isEmulatedMouse()) setHovered(true);
      },
      onMouseLeave: () => setHovered(false),
    },
  };
}
