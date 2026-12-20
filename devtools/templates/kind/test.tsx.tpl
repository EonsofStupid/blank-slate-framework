// The {{kind}} kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { {{Pascal}} } from "@/lib/coldlight/components";

describe("coldlight: {{kind}}", () => {
  it("draws its content inside the {{kind}} kind's root", () => {
    render(<{{Pascal}}>Some content</{{Pascal}}>);
    const root = screen.getByText("Some content");
    expect(root).toHaveAttribute("data-cl-component", "{{kind}}");
    expect(root).not.toHaveAttribute("data-cl-part");
  });
});
