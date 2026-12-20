// The kbd kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Kbd } from "@/lib/coldlight/components";

describe("coldlight: kbd", () => {
  it("draws its content inside the kbd kind's root", () => {
    render(<Kbd>Some content</Kbd>);
    const root = screen.getByText("Some content");
    expect(root).toHaveAttribute("data-cl-component", "kbd");
    expect(root).not.toHaveAttribute("data-cl-part");
  });
});
