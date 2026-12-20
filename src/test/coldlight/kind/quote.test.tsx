// The quote kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Quote } from "@/lib/coldlight/components";

describe("coldlight: quote", () => {
  it("draws its content inside the quote kind's root", () => {
    render(<Quote>Some content</Quote>);
    const root = screen.getByText("Some content");
    expect(root).toHaveAttribute("data-cl-component", "quote");
    expect(root).not.toHaveAttribute("data-cl-part");
  });
});
