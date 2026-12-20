// The list kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { List } from "@/lib/coldlight/components";

describe("coldlight: list", () => {
  it("draws its content inside the list kind's root", () => {
    render(<List>Some content</List>);
    const root = screen.getByText("Some content");
    expect(root).toHaveAttribute("data-cl-component", "list");
    expect(root).not.toHaveAttribute("data-cl-part");
  });
});
