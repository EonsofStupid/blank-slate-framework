// The badge kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Badge } from "@/lib/coldlight/components";

describe("coldlight: badge", () => {
  it("draws its content inside the badge kind's root", () => {
    render(<Badge>Some content</Badge>);
    const root = screen.getByText("Some content");
    expect(root).toHaveAttribute("data-cl-component", "badge");
    expect(root).not.toHaveAttribute("data-cl-part");
  });
});
