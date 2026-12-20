// The skeleton kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Skeleton } from "@/lib/coldlight/components";

describe("coldlight: skeleton", () => {
  it("draws its content inside the skeleton kind's root", () => {
    render(<Skeleton>Some content</Skeleton>);
    const root = screen.getByText("Some content");
    expect(root).toHaveAttribute("data-cl-component", "skeleton");
    expect(root).not.toHaveAttribute("data-cl-part");
  });
});
