// The kbd kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Kbd } from "@/lib/coldlight/components";

describe("coldlight: kbd", () => {
  it("nests each key of a combination inside one kbd, joined by plus signs", () => {
    const { container } = render(<Kbd keys={["Ctrl", "Shift", "Q"]} />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.tagName).toBe("KBD");
    expect(root).toHaveAttribute("data-cl-component", "kbd");
    expect(root).toHaveTextContent("Ctrl+Shift+Q");
    const keys = within(root).getAllByText(/^(Ctrl|Shift|Q)$/);
    expect(keys).toHaveLength(3);
    for (const key of keys) {
      expect(key.tagName).toBe("KBD");
      expect(key).toHaveAttribute("data-cl-part", "key");
    }
    expect(screen.getByText("Q")).toBeInTheDocument();
  });

  it("refuses no keys", () => {
    expect(() => render(<Kbd keys={[]} />)).toThrow(/props rejected/);
  });
});
