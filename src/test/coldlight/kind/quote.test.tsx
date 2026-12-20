// The quote kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Quote } from "@/lib/coldlight/components";

describe("coldlight: quote", () => {
  it("is a figure holding the quotation and its source as the caption", () => {
    render(
      <Quote source="Edsger W. Dijkstra" cite="https://example.org/ewd">
        Simplicity is prerequisite for reliability.
      </Quote>,
    );
    const figure = screen.getByRole("figure", { name: "Edsger W. Dijkstra" });
    expect(figure).toHaveAttribute("data-cl-component", "quote");
    const body = within(figure).getByText("Simplicity is prerequisite for reliability.");
    expect(body.tagName).toBe("BLOCKQUOTE");
    expect(body).toHaveAttribute("cite", "https://example.org/ewd");
    expect(within(figure).getByText("Edsger W. Dijkstra").tagName).toBe("FIGCAPTION");
  });

  it("draws no caption when there is no source", () => {
    const { container } = render(<Quote>Alone.</Quote>);
    expect(container.querySelector("figcaption")).toBeNull();
  });
});
