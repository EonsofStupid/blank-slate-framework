// A tooltip, per the WAI-ARIA Authoring Practices tooltip pattern: a short description of the
// element it is attached to, shown when that element is focused, or hovered for the delay the
// motion tokens give. It never takes focus; Escape hides it. The element it describes points at
// it with aria-describedby, and the pointer can move onto it without it vanishing (WCAG 1.4.13).
import { type ReactNode, useCallback, useEffect, useId, useRef, useState } from "react";
import type { Resolved } from "../../resolver";
import { tabbables, useLatest } from "./keyboard";
import { paintLook } from "./look";
import { useOverlay } from "./overlay";
import { Portal } from "./portal";
import { PLACED, type Side, usePosition } from "./position";

export function TooltipPrimitive({
  look,
  anchorLook,
  text,
  delay,
  grace,
  side = "top",
  children,
}: {
  look: Resolved;
  anchorLook: Resolved;
  text: string;
  /** Seconds the pointer rests on the element before the tooltip shows. */
  delay: number;
  /** Seconds the tooltip waits after the pointer leaves, so it can be reached. */
  grace: number;
  side?: Side | undefined;
  /** The element described. Its first focusable element is the one given the description. */
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const id = useId();
  const tipId = `${id}-tooltip`;
  const timing = useLatest({ delay, grace });

  const later = useCallback((next: boolean, seconds: number) => {
    clearTimeout(timer.current);
    if (seconds <= 0) setOpen(next);
    else timer.current = setTimeout(() => setOpen(next), seconds * 1000);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  const overlay = useOverlay(bubble, {
    open,
    takeFocus: false,
    outside: false,
    onDismiss: () => {
      clearTimeout(timer.current);
      setOpen(false);
    },
  });
  usePosition(anchor, bubble, { active: overlay.mounted, side, align: "center", id });

  // The description goes on the element that takes focus, not on the wrapper around it.
  useEffect(() => {
    const target = anchor.current
      ? (tabbables(anchor.current)[0] ?? anchor.current.firstElementChild)
      : null;
    if (!target) return;
    const before = target.getAttribute("aria-describedby");
    const own = (before ?? "").split(" ").filter((name) => name && name !== tipId);
    if (open) target.setAttribute("aria-describedby", [...own, tipId].join(" "));
    else if (own.length > 0) target.setAttribute("aria-describedby", own.join(" "));
    else target.removeAttribute("aria-describedby");
  }, [open, tipId]);

  // The wrapper listens for what reaches it from the element inside: the pointer entering and
  // leaving, and focus arriving and going (focusin and focusout bubble up to it).
  useEffect(() => {
    const element = anchor.current;
    if (!element) return;
    const enter = (event: PointerEvent) => {
      if (event.pointerType !== "touch") later(true, timing.current.delay);
    };
    const leave = () => later(false, timing.current.grace);
    const focus = () => later(true, 0);
    const blur = () => later(false, 0);
    element.addEventListener("pointerenter", enter);
    element.addEventListener("pointerleave", leave);
    element.addEventListener("focusin", focus);
    element.addEventListener("focusout", blur);
    return () => {
      element.removeEventListener("pointerenter", enter);
      element.removeEventListener("pointerleave", leave);
      element.removeEventListener("focusin", focus);
      element.removeEventListener("focusout", blur);
    };
  }, [timing, later]);

  return (
    <span ref={anchor} {...paintLook(anchorLook)} className="inline-flex">
      {children}
      {overlay.mounted ? (
        <Portal>
          <div
            ref={bubble}
            id={tipId}
            role="tooltip"
            {...paintLook(look)}
            {...overlay.attrs}
            className={PLACED}
            onPointerEnter={() => clearTimeout(timer.current)}
            onPointerLeave={() => later(false, timing.current.grace)}
          >
            {text}
          </div>
        </Portal>
      ) : null}
    </span>
  );
}
