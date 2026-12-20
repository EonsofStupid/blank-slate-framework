// Places a floating element against the element that opened it. Where the browser supports CSS
// anchor positioning, the browser places it, flips it and keeps it in view. Elsewhere a small
// function measures both boxes, puts the element on the preferred side, flips it to the other
// side when it does not fit, and shifts it along the edge to stay inside the viewport.
//
// Coordinates reach the element as ColdLight variables (`--cl-overlay-x`, `--cl-overlay-y`,
// `--cl-overlay-width`) that the element's layout classes read. In anchor mode the anchoring
// properties are structure, not look: they name which element to follow and which side to sit.
import { type RefObject, useEffect, useLayoutEffect } from "react";
import { cssIdent, useLatest } from "./keyboard";

export type Side = "top" | "bottom";
export type Align = "start" | "center";

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Placement {
  x: number;
  y: number;
  side: Side;
}

/**
 * Where the floating box goes. `floating` is its outer size, margins included, so a gap set by
 * the recipe as a margin is kept on either side.
 */
export function place(
  anchor: Box,
  floating: { width: number; height: number },
  viewport: { width: number; height: number },
  side: Side,
  align: Align,
): Placement {
  const below = anchor.y + anchor.height;
  const above = anchor.y - floating.height;
  const fitsBelow = below + floating.height <= viewport.height;
  const fitsAbove = above >= 0;
  let chosen = side;
  if (side === "bottom" && !fitsBelow && fitsAbove) chosen = "top";
  if (side === "top" && !fitsAbove && fitsBelow) chosen = "bottom";
  // Neither side fits: the side with more room wins.
  if (!fitsBelow && !fitsAbove) chosen = viewport.height - below >= anchor.y ? "bottom" : "top";
  const y = chosen === "bottom" ? below : above;
  const wanted = align === "start" ? anchor.x : anchor.x + anchor.width / 2 - floating.width / 2;
  // Shift along the edge to stay in view; a box wider than the viewport starts at its edge.
  const x = Math.max(0, Math.min(wanted, viewport.width - floating.width));
  return { x, y: Math.max(0, y), side: chosen };
}

/** Whether the browser places elements against an anchor by itself. */
export const supportsAnchor = () =>
  typeof CSS !== "undefined" &&
  typeof CSS.supports === "function" &&
  CSS.supports("anchor-name: --cl-anchor") &&
  CSS.supports("position-area: block-end");

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const outerSize = (element: HTMLElement) => {
  const style = getComputedStyle(element);
  const margin = (a: string, b: string) =>
    (Number.parseFloat(a) || 0) + (Number.parseFloat(b) || 0);
  return {
    width: element.offsetWidth + margin(style.marginLeft, style.marginRight),
    height: element.offsetHeight + margin(style.marginTop, style.marginBottom),
  };
};

export interface PositionOptions {
  /** Whether the floating element is in the page. */
  active: boolean;
  side: Side;
  align: Align;
  /** A name unique to this pair, used as the anchor's CSS name. */
  id: string;
  /** Makes the floating element at least as wide as the anchor, as a list under a select is. */
  matchWidth?: boolean | undefined;
}

const AREA: Record<Side, Record<Align, string>> = {
  bottom: { start: "block-end span-inline-end", center: "block-end" },
  top: { start: "block-start span-inline-end", center: "block-start" },
};

/** Keeps a floating element placed against its anchor while both are in the page. */
export function usePosition(
  anchor: RefObject<HTMLElement | null>,
  floating: RefObject<HTMLElement | null>,
  options: PositionOptions,
) {
  const latest = useLatest(options);
  const { active } = options;

  useBrowserLayoutEffect(() => {
    const target = anchor.current;
    const element = floating.current;
    if (!active || !target || !element) return;
    const { side, align, id, matchWidth } = latest.current;
    const set = (name: string, value: string) => element.style.setProperty(name, value);

    if (supportsAnchor()) {
      const name = `--cl-anchor-${cssIdent(id)}`;
      target.style.setProperty("anchor-name", name);
      set("position-anchor", name);
      set("position-area", AREA[side][align]);
      set("position-try-fallbacks", "flip-block, flip-inline");
      if (matchWidth) set("--cl-overlay-width", "anchor-size(width)");
      element.setAttribute("data-side", side);
      return () => target.style.removeProperty("anchor-name");
    }

    let frame = 0;
    const measure = () => {
      const box = target.getBoundingClientRect();
      if (matchWidth) set("--cl-overlay-width", `${box.width}px`);
      const at = place(
        { x: box.left, y: box.top, width: box.width, height: box.height },
        outerSize(element),
        { width: document.documentElement.clientWidth, height: window.innerHeight },
        side,
        align,
      );
      set("--cl-overlay-x", `${at.x}px`);
      set("--cl-overlay-y", `${at.y}px`);
      element.setAttribute("data-side", at.side);
    };
    // Placed before the first paint, then again at most once a frame while anything moves.
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(update);
    observer?.observe(element);
    observer?.observe(target);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      observer?.disconnect();
    };
  }, [active, anchor, floating, latest]);
}

/** The layout classes a placed element needs: fixed, at the coordinates the hook sets. */
export const PLACED = "fixed left-(--cl-overlay-x) top-(--cl-overlay-y)";
export const PLACED_WIDE = `${PLACED} min-w-(--cl-overlay-width)`;
