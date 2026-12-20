// Reduced motion, in its own file: the setting is stubbed before the engine is loaded, so it is
// in place before anything from it runs.
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: query.includes("prefers-reduced-motion"),
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});

const { planMotion, usePrefersReducedMotion } = await import("@/lib/coldlight/motion");
const { PRESENCE_SPRING, REDUCED_SECONDS } = await import("@/lib/coldlight/primitives");

function Probe() {
  const reduce = usePrefersReducedMotion();
  const plan = planMotion(PRESENCE_SPRING, REDUCED_SECONDS, reduce);
  return <p>{`${String(reduce)} ${plan.kind}`}</p>;
}

describe("motion: a person who asks for less motion", () => {
  it("is seen by the engine, which then plays the reduced time instead of the spring", () => {
    render(<Probe />);
    expect(screen.getByText("true reduced")).toBeInTheDocument();
  });
});
