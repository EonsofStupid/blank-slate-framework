// The pagination kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Pagination } from "@/lib/coldlight/components";
import { pageWindow } from "@/lib/coldlight/components/pagination";

describe("coldlight: pagination", () => {
  it("is a named navigation of real links, the current page marked", () => {
    render(<Pagination page={6} pages={12} href="/posts?page={page}" />);
    const nav = screen.getByRole("navigation", { name: "Pagination" });
    expect(nav).toHaveAttribute("data-cl-component", "pagination");
    const links = within(nav).getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual([
      "Previous",
      "1",
      "5",
      "6",
      "7",
      "12",
      "Next",
    ]);
    expect(within(nav).getByRole("link", { name: "Previous" })).toHaveAttribute(
      "href",
      "/posts?page=5",
    );
    const current = within(nav).getByRole("link", { name: "6" });
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current).toHaveAttribute("href", "/posts?page=6");
    expect(links.filter((link) => link.hasAttribute("aria-current"))).toHaveLength(1);
    expect(nav.querySelectorAll('[data-cl-part="gap"]')).toHaveLength(2);
  });

  it("leaves out the way back on the first page and the way on at the last", () => {
    const first = render(<Pagination page={1} pages={3} href="/p/{page}" />);
    expect(screen.queryByRole("link", { name: "Previous" })).toBeNull();
    expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute("href", "/p/2");
    first.unmount();
    render(<Pagination page={3} pages={3} href="/p/{page}" label="Pages" />);
    expect(screen.queryByRole("link", { name: "Next" })).toBeNull();
    expect(screen.getByRole("navigation", { name: "Pages" })).toBeInTheDocument();
  });

  it("works out the pages to show", () => {
    expect(pageWindow(1, 1)).toEqual([1]);
    expect(pageWindow(2, 4)).toEqual([1, 2, 3, 4]);
    expect(pageWindow(1, 9)).toEqual([1, 2, "gap", 9]);
  });

  it("refuses an address with nowhere to put the page, and a page below one", () => {
    expect(() => render(<Pagination page={1} pages={2} href="/posts" />)).toThrow(/props rejected/);
    expect(() => render(<Pagination page={0} pages={2} href="/{page}" />)).toThrow(
      /props rejected/,
    );
  });
});
