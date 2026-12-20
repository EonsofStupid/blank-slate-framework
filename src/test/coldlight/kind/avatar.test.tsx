// The avatar kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Avatar } from "@/lib/coldlight/components";
import { initialsOf } from "@/lib/coldlight/components/avatar";

describe("coldlight: avatar", () => {
  it("is an image named for its person, drawing hidden initials when there is no picture", () => {
    render(<Avatar name="Ada Lovelace" size="large" />);
    const root = screen.getByRole("img", { name: "Ada Lovelace" });
    expect(root).toHaveAttribute("data-cl-component", "avatar");
    expect(root).toHaveAttribute("data-size", "large");
    const initials = within(root).getByText("AL");
    expect(initials).toHaveAttribute("data-cl-part", "initials");
    expect(initials).toHaveAttribute("aria-hidden", "true");
  });

  it("draws the picture without a second name when it has one", () => {
    const { container } = render(<Avatar name="Dawn" src="/media/dawn-320.png" />);
    const picture = container.querySelector("img") as HTMLImageElement;
    expect(picture).toHaveAttribute("src", "/media/dawn-320.png");
    expect(picture).toHaveAttribute("alt", "");
    expect(picture).toHaveAttribute("data-cl-part", "image");
    expect(screen.getAllByRole("img", { name: "Dawn" })).toHaveLength(1);
  });

  it("takes the first letter of the first two words", () => {
    expect(initialsOf("grace brewster hopper")).toBe("GB");
    expect(initialsOf("  Plato ")).toBe("P");
  });
});
