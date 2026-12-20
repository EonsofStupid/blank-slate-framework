// The motion adapter and the one pattern that uses it, whole chain: generated tokens go in, a
// person presses a button, a card springs out or the cards glide to a new order. The spring's
// look is proven in the browser, not here: jsdom runs no layout.
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SpringPresence, springTransition } from "@/adapters/motion";
import { DURATIONS, NUMBERS } from "@/lib/coldlight/generated/numbers";
import { MotionStack, UNITS as PATTERNS } from "@/lib/coldlight/patterns";
import {
  HIDDEN,
  LAYOUT_SPRING,
  PRESENCE_SPRING,
  REDUCED_SECONDS,
  SHOWN,
} from "@/lib/coldlight/primitives";
import { describeModuleContracts } from "@/test/contracts/unit.contract";

describeModuleContracts("coldlight patterns", PATTERNS);

const titles = () =>
  within(screen.getByRole("list", { name: "Cards" }))
    .getAllByRole("article")
    .map((card) => card.getAttribute("aria-label"));

describe("motion: timing comes from the tokens", () => {
  it("reads every time, bounce and look from the generated tokens", () => {
    expect(PRESENCE_SPRING).toEqual({
      seconds: DURATIONS["cl-motion-spring-duration"],
      bounce: NUMBERS["cl-motion-spring-bounce"],
    });
    expect(LAYOUT_SPRING).toEqual({
      seconds: DURATIONS["cl-motion-layout-duration"],
      bounce: NUMBERS["cl-motion-layout-bounce"],
    });
    expect(REDUCED_SECONDS).toBe(DURATIONS["cl-motion-reduced-duration"]);
    expect(REDUCED_SECONDS).toBe(0);
    expect(HIDDEN.opacity).toBeLessThan(SHOWN.opacity);
    expect(HIDDEN.scale).toBeLessThan(SHOWN.scale);
  });

  it("plays a spring, and a tween of the reduced length when less motion is asked for", () => {
    expect(springTransition(PRESENCE_SPRING, REDUCED_SECONDS, false)).toEqual({
      type: "spring",
      visualDuration: PRESENCE_SPRING.seconds,
      bounce: PRESENCE_SPRING.bounce,
    });
    expect(springTransition(PRESENCE_SPRING, REDUCED_SECONDS, true)).toEqual({
      type: "tween",
      duration: 0,
    });
  });
});

describe("motion: the adapter", () => {
  it("keeps a leaving child in the page until it has left, then removes it", async () => {
    const draw = (show: boolean) => (
      <SpringPresence
        show={show}
        timing={PRESENCE_SPRING}
        reducedSeconds={REDUCED_SECONDS}
        hidden={HIDDEN}
        shown={SHOWN}
        attrs={{ "data-cl-component": "card" }}
      >
        <p>Here</p>
      </SpringPresence>
    );
    const { rerender } = render(draw(true));
    const holder = screen.getByText("Here").parentElement as HTMLElement;
    expect(holder).toHaveAttribute("data-cl-component", "card");
    // No inline style but what the library plays.
    expect(holder.getAttribute("style") ?? "").not.toMatch(/color|px|rem/);
    rerender(draw(false));
    await waitFor(() => expect(screen.queryByText("Here")).toBeNull(), { timeout: 3000 });
    rerender(draw(true));
    expect(screen.getByText("Here")).toBeInTheDocument();
  });
});

describe("motion: MotionStack on /dev/kinds", () => {
  it("moves the first card last when asked, and every card stays a ColdLight card", () => {
    render(<MotionStack items={["First", "Second", "Third"]} note="A note" />);
    expect(titles()).toEqual(["First", "Second", "Third"]);
    fireEvent.click(screen.getByRole("button", { name: "Move the first card last" }));
    expect(titles()).toEqual(["Second", "Third", "First"]);
    for (const card of screen.getAllByRole("article"))
      expect(card).toHaveAttribute("data-cl-component", "card");
  });

  it("springs the note out and back in", async () => {
    render(<MotionStack items={["One"]} note="A note" />);
    expect(screen.getByRole("article", { name: "Note" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Hide the note" }));
    await waitFor(() => expect(screen.queryByRole("article", { name: "Note" })).toBeNull(), {
      timeout: 3000,
    });
    fireEvent.click(screen.getByRole("button", { name: "Show the note" }));
    expect(screen.getByRole("article", { name: "Note" })).toBeInTheDocument();
  });

  it("refuses an empty stack", () => {
    expect(() => render(<MotionStack items={[]} note="A note" />)).toThrow(/props rejected/);
  });
});
