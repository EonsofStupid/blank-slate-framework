// The tag kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Tag } from "@/lib/coldlight/components";

describe("coldlight: tag", () => {
  it("draws a static keyword with its tone, and nothing a person can press", () => {
    render(<Tag tone="accent">tokens</Tag>);
    const root = screen.getByText("tokens");
    expect(root).toHaveAttribute("data-cl-component", "tag");
    expect(root).toHaveAttribute("data-tone", "accent");
    expect(screen.queryByRole("button")).toBeNull();
    expect(root.tagName).toBe("SPAN");
  });
});
