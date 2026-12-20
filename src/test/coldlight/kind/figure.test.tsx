// The figure kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Figure } from "@/lib/coldlight/components";

describe("coldlight: figure", () => {
  it("is a figure named by its caption", () => {
    render(<Figure caption="A chart of builds">The chart</Figure>);
    const figure = screen.getByRole("figure", { name: "A chart of builds" });
    expect(figure).toHaveAttribute("data-cl-component", "figure");
    expect(within(figure).getByText("A chart of builds")).toHaveAttribute(
      "data-cl-part",
      "caption",
    );
    expect(figure).toHaveTextContent("The chart");
  });

  it("refuses a figure without a caption", () => {
    expect(() => render(<Figure caption="">x</Figure>)).toThrow(/props rejected/);
  });
});
