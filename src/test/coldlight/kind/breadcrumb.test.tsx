// The breadcrumb kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Breadcrumb } from "@/lib/coldlight/components";

const steps = [
  { label: "Home", href: "/" },
  { label: "Developer", href: "/dev" },
  { label: "Kinds", href: "/dev/kinds" },
];

describe("coldlight: breadcrumb", () => {
  it("is a named navigation holding an ordered list of links up to the current page", () => {
    render(<Breadcrumb steps={steps} />);
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(nav).toHaveAttribute("data-cl-component", "breadcrumb");
    const list = within(nav).getByRole("list");
    expect(list.tagName).toBe("OL");
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
    const links = within(nav).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual(["/", "/dev"]);
    for (const link of links) expect(link).toHaveAttribute("data-cl-part", "link");
  });

  it("marks the last step as the current page, as text, and hides the separators", () => {
    const { container } = render(<Breadcrumb steps={steps} label="Trail" />);
    const current = screen.getByText("Kinds");
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current.closest("a")).toBeNull();
    const separators = container.querySelectorAll('[data-cl-part="separator"]');
    expect(separators).toHaveLength(2);
    for (const separator of separators) expect(separator).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("navigation", { name: "Trail" })).toBeInTheDocument();
  });

  it("refuses an empty trail", () => {
    expect(() => render(<Breadcrumb steps={[]} />)).toThrow(/props rejected/);
  });
});
