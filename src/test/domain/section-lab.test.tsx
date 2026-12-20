// The section lab, whole chain: the screen is rendered, each section must carry the style it
// names, the nested halves must each carry their own, the components inside must be the same
// kinds in every section and must work, and a select opened inside a section must hand its
// list that section's style. What the styles look like is proven in the browser, not here:
// jsdom does not evaluate the cascade.
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { sectionLab } from "@/domain/devfactory";
import { SECTION_STYLES } from "@/lib/coldlight/generated/section-styles";

const SectionLab = sectionLab.SectionLab.Component;
const region = (name: string) => screen.getByRole("region", { name });
const STYLE = "data-cl-section-style";
const PANELS = [
  ["Retro section", "retro"],
  ["Split left, retro", "retro"],
  ["Split right, glass", "glass"],
  ["Flat section", "flat"],
] as const;

/** The kinds drawn inside an element, in order, leaving out the element itself. */
const kindsIn = (element: HTMLElement) =>
  Array.from(element.querySelectorAll("[data-cl-component]")).map(
    (found) =>
      `${found.getAttribute("data-cl-component")}:${found.getAttribute("data-cl-part") ?? "root"}`,
  );

describe("section lab", () => {
  it("draws a retro section, a split section and a flat section, each marked with its style", () => {
    render(<SectionLab />);
    for (const [name, style] of PANELS) expect(region(name)).toHaveAttribute(STYLE, style);
    // Every authored style is on the screen, and nothing carries a style that was not authored.
    const shown = Array.from(document.querySelectorAll(`[${STYLE}]`)).map((element) =>
      element.getAttribute(STYLE),
    );
    expect(shown).toEqual(["retro", "retro", "glass", "flat"]);
    expect([...new Set(shown)].sort()).toEqual([...SECTION_STYLES]);
  });

  it("splits one section into a retro half and a glass half, side by side and not nested in each other", () => {
    render(<SectionLab />);
    const split = region("Split section");
    expect(split).not.toHaveAttribute(STYLE);
    const left = region("Split left, retro");
    const right = region("Split right, glass");
    expect(split.contains(left)).toBe(true);
    expect(split.contains(right)).toBe(true);
    expect(left.contains(right)).toBe(false);
    expect(right.contains(left)).toBe(false);
    expect(left.parentElement).toBe(right.parentElement);
    // Neither half sits inside another styled section, so each takes only its own style.
    expect(left.parentElement?.closest(`[${STYLE}]`)).toBeNull();
  });

  it("draws the same kinds in every styled section, and only kinds that already existed", () => {
    render(<SectionLab />);
    const first = kindsIn(region("Retro section"));
    expect(first).toEqual([
      "text-block:root",
      "text-block:root",
      "text-field:root",
      "text-field:label",
      "text-field:control",
      "select:root",
      "select:label",
      "select:control",
      "button:root",
      "button:root",
      "text-block:root",
    ]);
    for (const [name] of PANELS) expect(kindsIn(region(name)), name).toEqual(first);
  });

  it("keeps each section's controls working on their own", () => {
    render(<SectionLab />);
    const retro = within(region("Retro section"));
    const flat = within(region("Flat section"));
    fireEvent.click(retro.getByRole("button", { name: "Save" }));
    fireEvent.click(retro.getByRole("button", { name: "Save" }));
    expect(retro.getByText("Saved 2 times")).toBeInTheDocument();
    expect(flat.getByText("Saved 0 times")).toBeInTheDocument();
    fireEvent.change(flat.getByLabelText("Name"), { target: { value: "Grace" } });
    expect(flat.getByLabelText("Name")).toHaveValue("Grace");
    expect(retro.getByLabelText("Name")).toHaveValue("Ada");
  });

  it.each(PANELS)("opens the select in %s and gives its list the %s style", (name, style) => {
    render(<SectionLab />);
    const section = region(name);
    const trigger = within(section).getByRole("button", { name: /Size/ });
    expect(trigger).toHaveTextContent("Medium");
    fireEvent.click(trigger);
    const list = screen.getByRole("listbox");
    const popover = list.closest("[data-cl-part='popover']");
    // The list is outside the section in the page, so it must carry the style itself.
    expect(section.contains(list)).toBe(false);
    expect(popover).toHaveAttribute(STYLE, style);
    fireEvent.click(within(list).getByRole("option", { name: "Large" }));
    expect(within(section).getByRole("button", { name: /Size/ })).toHaveTextContent("Large");
  });
});
