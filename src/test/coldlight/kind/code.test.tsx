// The code kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Code } from "@/lib/coldlight/components";

describe("coldlight: code", () => {
  it("draws its content inside the code kind's root", () => {
    render(<Code>Some content</Code>);
    const root = screen.getByText("Some content");
    expect(root).toHaveAttribute("data-cl-component", "code");
    expect(root).not.toHaveAttribute("data-cl-part");
  });
});
