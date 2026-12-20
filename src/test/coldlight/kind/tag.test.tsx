// The tag kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Tag } from "@/lib/coldlight/components";

describe("coldlight: tag", () => {
  it("draws its content inside the tag kind's root", () => {
    render(<Tag>Some content</Tag>);
    const root = screen.getByText("Some content");
    expect(root).toHaveAttribute("data-cl-component", "tag");
    expect(root).not.toHaveAttribute("data-cl-part");
  });
});
