// The pattern library screen, whole chain: every pattern's and every kind's own examples go
// in; each is drawn once per section style, inside that style; and choosing a style or a group
// changes what is drawn.
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { devFrame, patternLibrary } from "@/domain/devfactory";
import { registry } from "@/domain/registry.gen";
import { UNITS as KINDS } from "@/lib/coldlight/components";
import { SECTION_STYLES } from "@/lib/coldlight/generated/section-styles";
import { UNITS as PATTERNS } from "@/lib/coldlight/patterns";

const PatternLibrary = patternLibrary.PatternLibrary.Component;
const patterns = Object.values(PATTERNS);
const kinds = Object.values(KINDS);

/** Picks an option of a labelled select the way a person does: open it, press the option. */
function choose(label: string, option: string) {
  fireEvent.click(screen.getByRole("button", { name: new RegExp(label) }));
  fireEvent.click(screen.getByRole("option", { name: option }));
}

describe("pattern library", () => {
  it("opens on every pattern, drawn once in each section style", () => {
    render(<PatternLibrary />);
    expect(patterns.map((unit) => unit.name).sort()).toEqual([
      "HuePreview",
      "LeadStory",
      "StoryList",
      "TopicRail",
    ]);
    expect(SECTION_STYLES.length).toBeGreaterThanOrEqual(3);
    for (const style of SECTION_STYLES) {
      const region = screen.getByRole("region", { name: `${style} style` });
      expect(region).toHaveAttribute("data-cl-section-style", style);
      for (const unit of patterns) {
        const drawn = within(region).getAllByTestId(`example-${style}-${unit.name}`);
        expect(drawn, `${style} ${unit.name}`).toHaveLength(unit.examples.length);
        for (const example of drawn)
          expect(example.querySelector("[data-cl-component]")).not.toBeNull();
      }
    }
    expect(
      screen.getByText(`${patterns.length} patterns in ${SECTION_STYLES.length} styles`),
    ).toBeInTheDocument();
  });

  it("draws the magazine's patterns with the words their examples hold", () => {
    render(<PatternLibrary sectionStyle="retro" />);
    const region = within(screen.getByRole("region", { name: "retro style" }));
    expect(
      region.getByRole("heading", { level: 1, name: "The ferry returns to the island" }),
    ).toBeInTheDocument();
    expect(region.getByText("Nothing matched.")).toBeInTheDocument();
    expect(region.getAllByRole("link", { name: "harbour" })[0]).toHaveAttribute(
      "href",
      "/tag/harbour",
    );
  });

  it("draws one style only when one is chosen, and all of them again on request", () => {
    render(<PatternLibrary />);
    choose("Section style", "glass");
    expect(screen.getAllByRole("region", { name: /style$/ })).toHaveLength(1);
    expect(screen.getByRole("region", { name: "glass style" })).toHaveAttribute(
      "data-cl-section-style",
      "glass",
    );
    expect(screen.getByText(`${patterns.length} patterns in 1 style`)).toBeInTheDocument();
    choose("Section style", "Every style");
    expect(screen.getAllByRole("region", { name: /style$/ })).toHaveLength(SECTION_STYLES.length);
  });

  it("swaps patterns for kinds when asked, every kind from its own examples", () => {
    render(<PatternLibrary sectionStyle="flat" />);
    expect(screen.queryByTestId("unit-flat-Button")).toBeNull();
    choose("Show", "Kinds");
    const region = within(screen.getByRole("region", { name: "flat style" }));
    for (const unit of kinds)
      expect(region.getAllByTestId(`example-flat-${unit.name}`), unit.name).toHaveLength(
        unit.examples.length,
      );
    expect(screen.queryByTestId("unit-flat-StoryList")).toBeNull();
    expect(screen.getByText(`${kinds.length} kinds in 1 style`)).toBeInTheDocument();
  });

  it("adds no page landmark of its own, so it can sit inside the frame", () => {
    render(<PatternLibrary group="kinds" />);
    expect(screen.queryByRole("main")).toBeNull();
    expect(screen.queryByRole("banner")).toBeNull();
  });

  it("is listed in the developer navigation at the path its route answers", () => {
    const listed = devFrame.screensOf
      .fn(registry)
      .find((entry) => entry.path === patternLibrary.screen.path);
    expect(listed).toEqual({
      path: "/dev/patterns",
      title: "Patterns",
      summary: patternLibrary.feature.summary,
    });
  });
});
