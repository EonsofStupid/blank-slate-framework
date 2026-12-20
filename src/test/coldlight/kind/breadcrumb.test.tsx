// The breadcrumb kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Breadcrumb } from "@/lib/coldlight/components";

describe("coldlight: breadcrumb", () => {
  it("draws its content inside the breadcrumb kind's root", () => {
    render(<Breadcrumb>Some content</Breadcrumb>);
    const root = screen.getByText("Some content");
    expect(root).toHaveAttribute("data-cl-component", "breadcrumb");
    expect(root).not.toHaveAttribute("data-cl-part");
  });
});
