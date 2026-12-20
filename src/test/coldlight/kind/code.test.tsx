// The code kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Code } from "@/lib/coldlight/components";

describe("coldlight: code", () => {
  it("is a code element in running text", () => {
    render(<Code>bun run gen</Code>);
    const code = screen.getByText("bun run gen");
    expect(code.tagName).toBe("CODE");
    expect(code).toHaveAttribute("data-cl-component", "code");
    expect(code).toHaveAttribute("data-standing", "inline");
  });

  it("keeps a named block's lines and lets the keyboard reach it to scroll", () => {
    render(
      <Code standing="block" label="Example">
        {"one\ntwo"}
      </Code>,
    );
    const block = screen.getByRole("region", { name: "Example" });
    expect(block.tagName).toBe("PRE");
    expect(block).toHaveAttribute("tabindex", "0");
    expect(block).toHaveAttribute("data-standing", "block");
    expect(within(block).getByText(/one/).tagName).toBe("CODE");
  });

  it("does not take focus as a block with no name", () => {
    const { container } = render(<Code standing="block">x</Code>);
    expect(container.querySelector("pre")).not.toHaveAttribute("tabindex");
    expect(screen.queryByRole("region")).toBeNull();
  });
});
