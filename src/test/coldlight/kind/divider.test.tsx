// The divider kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Divider } from "@/lib/coldlight/components";

describe("coldlight: divider", () => {
  it("draws its content inside the divider kind's root", () => {
    render(<Divider>Some content</Divider>);
    const root = screen.getByText("Some content");
    expect(root).toHaveAttribute("data-cl-component", "divider");
    expect(root).not.toHaveAttribute("data-cl-part");
  });
});
