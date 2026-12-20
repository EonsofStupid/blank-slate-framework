// The divider kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Divider } from "@/lib/coldlight/components";

describe("coldlight: divider", () => {
  it("is a separator, horizontal by default", () => {
    render(<Divider />);
    const line = screen.getByRole("separator");
    expect(line.tagName).toBe("HR");
    expect(line).toHaveAttribute("data-cl-component", "divider");
    expect(line).toHaveAttribute("data-orientation", "horizontal");
    expect(line).not.toHaveAttribute("aria-orientation");
  });

  it("tells screen readers when it stands upright", () => {
    render(<Divider orientation="vertical" />);
    const line = screen.getByRole("separator");
    expect(line).toHaveAttribute("aria-orientation", "vertical");
    expect(line).toHaveAttribute("data-orientation", "vertical");
  });
});
