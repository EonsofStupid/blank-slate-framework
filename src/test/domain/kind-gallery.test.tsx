// The kinds screen, whole chain: the generated recipes and every unit's own examples go in;
// a table of kinds and one drawn example per declared example come out; the table filters and
// sorts when a person uses it.
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { kindGallery } from "@/domain/devfactory";
import { UNITS } from "@/lib/coldlight/components";
import { RECIPES } from "@/lib/coldlight/generated/recipes";
import { UNITS as PATTERNS } from "@/lib/coldlight/patterns";

const KindGallery = kindGallery.KindGallery.Component;
const kinds = Object.keys(RECIPES);
const firstCells = (table: HTMLElement) =>
  within(table)
    .getAllByRole("row")
    .slice(1)
    .map((row) => within(row).getAllByRole("cell")[0]?.textContent);

describe("kind gallery", () => {
  it("lists every kind the token build wrote, with what its recipe declares", () => {
    render(<KindGallery />);
    const table = screen.getByRole("table", { name: "Kinds" });
    expect(firstCells(table)).toEqual(kinds);
    const row = within(table).getByRole("cell", { name: "button" }).closest("tr") as HTMLElement;
    expect(
      within(row)
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    ).toEqual([
      "button",
      String(RECIPES.button.parts.length),
      Object.keys(RECIPES.button.axes).join(", "),
      String(RECIPES.button.states.length),
    ]);
  });

  it("draws every example of every component and pattern, by the unit itself", () => {
    render(<KindGallery />);
    const units = [...Object.values(UNITS), ...Object.values(PATTERNS)];
    expect(units.length).toBeGreaterThanOrEqual(13);
    for (const unit of units) {
      const region = screen.getByRole("region", { name: `${unit.name} examples` });
      const drawn = within(region).getAllByTestId(`example-${unit.name}`);
      expect(drawn, unit.name).toHaveLength(unit.examples.length);
      for (const example of drawn)
        expect(example.querySelector("[data-cl-component]")).not.toBeNull();
    }
    // Every kind with a recipe is drawn somewhere on the screen.
    const shown = new Set(
      Array.from(document.querySelectorAll("[data-cl-component]")).map((element) =>
        element.getAttribute("data-cl-component"),
      ),
    );
    for (const kind of kinds) expect([...shown], kind).toContain(kind);
  });

  it("adds no second page landmark, so it can sit inside the frame", () => {
    render(<KindGallery />);
    expect(screen.queryByRole("main")).toBeNull();
    expect(screen.queryByRole("banner")).toBeNull();
  });

  it("filters the kinds by text and sorts them by a column", () => {
    render(<KindGallery />);
    const table = screen.getByRole("table", { name: "Kinds" });
    fireEvent.change(screen.getByLabelText("Filter kinds"), { target: { value: "text" } });
    expect(firstCells(table)).toEqual(kinds.filter((kind) => kind.includes("text")));

    fireEvent.change(screen.getByLabelText("Filter kinds"), { target: { value: "" } });
    const parts = within(table).getByRole("columnheader", { name: /^Parts/ });
    fireEvent.click(within(parts).getByRole("button"));
    fireEvent.click(within(parts).getByRole("button"));
    expect(parts).toHaveAttribute("aria-sort", "descending");
    const counts = within(table)
      .getAllByRole("row")
      .slice(1)
      .map((row) => Number(within(row).getAllByRole("cell")[1]?.textContent));
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
    expect(counts[0]).toBe(
      Math.max(...kinds.map((kind) => RECIPES[kind as keyof typeof RECIPES].parts.length)),
    );
  });
});
