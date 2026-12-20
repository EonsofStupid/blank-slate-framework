// The list kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { List } from "@/lib/coldlight/components";

describe("coldlight: list", () => {
  it("is an unordered list of its entries by default", () => {
    render(<List items={["One", "Two"]} />);
    const list = screen.getByRole("list");
    expect(list.tagName).toBe("UL");
    expect(list).toHaveAttribute("data-marker", "bullet");
    expect(
      within(list)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["One", "Two"]);
  });

  it("is an ordered list when numbered, and keeps the list role with no marker", () => {
    const numbered = render(<List items={["a"]} marker="number" />);
    expect(screen.getByRole("list").tagName).toBe("OL");
    numbered.unmount();
    render(<List items={["a"]} marker="none" />);
    expect(screen.getByRole("list")).toHaveAttribute("role", "list");
  });

  it("refuses an empty list", () => {
    expect(() => render(<List items={[]} />)).toThrow(/props rejected/);
  });
});
