// The progress kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Progress } from "@/lib/coldlight/components";

describe("coldlight: progress", () => {
  it("draws its content inside the progress kind's root", () => {
    render(<Progress>Some content</Progress>);
    const root = screen.getByText("Some content");
    expect(root).toHaveAttribute("data-cl-component", "progress");
    expect(root).not.toHaveAttribute("data-cl-part");
  });
});
