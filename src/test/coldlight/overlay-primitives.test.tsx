// The overlay primitives on their own: placement maths, the keyboard helpers, and an element
// that plays in and out through the generated [data-entering] and [data-exiting] rules.
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, describe, expect, it } from "vitest";

import {
  createTypeahead,
  edgeIndex,
  longestTransition,
  place,
  stepOverlayIndex,
  usePresence,
} from "@/lib/coldlight/primitives";

const viewport = { width: 800, height: 600 };
const anchor = { x: 100, y: 100, width: 120, height: 40 };

describe("overlay placement", () => {
  it("sits below its anchor, aligned to its start, when there is room", () => {
    expect(place(anchor, { width: 200, height: 100 }, viewport, "bottom", "start")).toEqual({
      x: 100,
      y: 140,
      side: "bottom",
    });
  });

  it("flips above when it does not fit below, and back below when it does not fit above", () => {
    const low = { ...anchor, y: 540 };
    expect(place(low, { width: 200, height: 100 }, viewport, "bottom", "start")).toEqual({
      x: 100,
      y: 440,
      side: "top",
    });
    const high = { ...anchor, y: 10 };
    expect(place(high, { width: 200, height: 100 }, viewport, "top", "center").side).toBe("bottom");
  });

  it("centers on the anchor and shifts along the edge to stay in the viewport", () => {
    expect(place(anchor, { width: 60, height: 20 }, viewport, "top", "center")).toEqual({
      x: 130,
      y: 80,
      side: "top",
    });
    const right = { ...anchor, x: 760 };
    expect(place(right, { width: 200, height: 20 }, viewport, "bottom", "start").x).toBe(600);
    const left = { ...anchor, x: 0, width: 20 };
    expect(place(left, { width: 200, height: 20 }, viewport, "bottom", "center").x).toBe(0);
  });

  it("takes the side with more room when neither fits", () => {
    const tall = { width: 100, height: 700 };
    expect(place({ ...anchor, y: 100 }, tall, viewport, "top", "start").side).toBe("bottom");
    expect(place({ ...anchor, y: 500 }, tall, viewport, "bottom", "start")).toMatchObject({
      side: "top",
      y: 0,
    });
  });
});

describe("overlay keyboard helpers", () => {
  it("steps through a list, wrapping or stopping at the ends, and skips what it is told to", () => {
    expect(stepOverlayIndex(3, 1, 4, true)).toBe(0);
    expect(stepOverlayIndex(3, 1, 4, false)).toBe(3);
    expect(stepOverlayIndex(0, -1, 4, true)).toBe(3);
    expect(stepOverlayIndex(0, 1, 4, true, (index) => index === 1)).toBe(2);
    expect(edgeIndex("last", 4, (index) => index === 3)).toBe(2);
    expect(edgeIndex("first", 0)).toBe(-1);
  });

  it("matches typed characters per the APG: a word typed quickly, and one letter repeated cycles", () => {
    let now = 0;
    const find = createTypeahead(() => now);
    const labels = ["Apple", "Banana", "Blueberry", "Cherry"];
    expect(find("b", labels, 0)).toBe(1);
    now += 100;
    expect(find("l", labels, 1)).toBe(2);
    now += 1000;
    expect(find("b", labels, 1)).toBe(2);
    now += 100;
    expect(find("b", labels, 2)).toBe(1);
    now += 1000;
    expect(find("z", labels, 0)).toBe(-1);
  });
});

function Fading({ open }: { open: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const presence = usePresence(open, ref);
  return presence.mounted ? (
    <div ref={ref} data-testid="fading" data-cl-component="dialog" {...presence.attrs} />
  ) : null;
}

describe("overlay presence", () => {
  let sheet: HTMLStyleElement | undefined;
  afterEach(() => sheet?.remove());

  it("marks the element entering for its first frames, then drops the mark", async () => {
    render(<Fading open />);
    expect(screen.getByTestId("fading")).toHaveAttribute("data-entering");
    await act(() => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 40))));
    expect(screen.getByTestId("fading")).not.toHaveAttribute("data-entering");
  });

  it("unmounts at once when nothing transitions, as under reduced motion", () => {
    const view = render(<Fading open />);
    view.rerender(<Fading open={false} />);
    expect(screen.queryByTestId("fading")).toBeNull();
  });

  it("keeps a leaving element, marked exiting, until its transition ends", () => {
    // What the generated [data-exiting] rule gives the element: a time to play out.
    sheet = document.createElement("style");
    sheet.textContent = "[data-exiting] { transition-duration: 0.12s; }";
    document.head.append(sheet);
    const view = render(<Fading open />);
    view.rerender(<Fading open={false} />);
    const leaving = screen.getByTestId("fading");
    expect(leaving).toHaveAttribute("data-exiting");
    expect(longestTransition(leaving)).toBeCloseTo(0.12);
    fireEvent.transitionEnd(leaving);
    expect(screen.queryByTestId("fading")).toBeNull();
  });

  it("enters again when reopened while it is leaving", () => {
    sheet = document.createElement("style");
    sheet.textContent = "[data-exiting] { transition-duration: 1s; }";
    document.head.append(sheet);
    const view = render(<Fading open />);
    view.rerender(<Fading open={false} />);
    view.rerender(<Fading open />);
    const element = screen.getByTestId("fading");
    expect(element).not.toHaveAttribute("data-exiting");
    expect(element).toHaveAttribute("data-entering");
  });
});
