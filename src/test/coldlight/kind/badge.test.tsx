// The badge kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Badge } from "@/lib/coldlight/components";
import { RECIPES } from "@/lib/coldlight/generated/recipes";

describe("coldlight: badge", () => {
  it("draws its text in the badge root with the tone asked for", () => {
    render(<Badge tone="success">Passing</Badge>);
    const root = screen.getByText("Passing");
    expect(root).toHaveAttribute("data-cl-component", "badge");
    expect(root).toHaveAttribute("data-tone", "success");
    expect([...RECIPES.badge.axes.tone].sort()).toEqual([
      "accent",
      "danger",
      "neutral",
      "success",
      "warning",
    ]);
  });

  it("is named by its label when the text alone is a bare count", () => {
    render(<Badge label="3 failures">3</Badge>);
    expect(screen.getByRole("img", { name: "3 failures" })).toHaveTextContent("3");
  });

  it("refuses a tone that does not exist", () => {
    expect(() => render(<Badge tone={"loud" as "accent"}>x</Badge>)).toThrow(/props rejected/);
  });
});
