// The skeleton kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Skeleton } from "@/lib/coldlight/components";

describe("coldlight: skeleton", () => {
  it("is drawn in the shape asked for and hidden from screen readers", () => {
    const { container } = render(<Skeleton shape="round" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute("data-cl-component", "skeleton");
    expect(root).toHaveAttribute("data-shape", "round");
    expect(root).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("img")).toBeNull();
  });
});
