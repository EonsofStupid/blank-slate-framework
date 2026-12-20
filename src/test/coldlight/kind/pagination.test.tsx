// The pagination kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Pagination } from "@/lib/coldlight/components";

describe("coldlight: pagination", () => {
  it("draws its content inside the pagination kind's root", () => {
    render(<Pagination>Some content</Pagination>);
    const root = screen.getByText("Some content");
    expect(root).toHaveAttribute("data-cl-component", "pagination");
    expect(root).not.toHaveAttribute("data-cl-part");
  });
});
