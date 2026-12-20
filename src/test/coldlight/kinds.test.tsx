// The kinds added for the showcase and the frame, whole chain each: data in, what is drawn,
// what a person does, what happens. What they look like is proven in the browser, not here:
// jsdom does not evaluate the cascade.
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Card, Frame, Grid, Heading, Link, Page, Table } from "@/lib/coldlight/components";
import { RECIPES } from "@/lib/coldlight/generated/recipes";
import { NavigationProvider } from "@/lib/coldlight/primitives";
import { Showcase, UNITS as TEMPLATES } from "@/lib/coldlight/templates";
import { describeModuleContracts } from "@/test/contracts/unit.contract";

describeModuleContracts("coldlight templates", TEMPLATES);

const kind = (element: Element) => element.getAttribute("data-cl-component");
const part = (element: Element) => element.getAttribute("data-cl-part");

describe("coldlight: heading, card, grid", () => {
  it("draws each heading level as its own element and variant", () => {
    render(
      <>
        <Heading level="display">Big</Heading>
        <Heading>Middle</Heading>
        <Heading level="section">Small</Heading>
      </>,
    );
    const levels = [
      [screen.getByRole("heading", { level: 1, name: "Big" }), "display"],
      [screen.getByRole("heading", { level: 2, name: "Middle" }), "title"],
      [screen.getByRole("heading", { level: 3, name: "Small" }), "section"],
    ] as const;
    for (const [element, level] of levels) {
      expect(kind(element)).toBe("heading");
      expect(element).toHaveAttribute("data-level", level);
      expect(RECIPES.heading.axes.level).toContain(level);
    }
  });

  it("draws a named card and a grid with the density asked for", () => {
    render(
      <Grid columns="three" density="snug">
        <Card label="First card">One</Card>
        <Card>Two</Card>
      </Grid>,
    );
    const card = screen.getByRole("article", { name: "First card" });
    expect(kind(card)).toBe("card");
    const grid = card.parentElement as HTMLElement;
    expect(kind(grid)).toBe("grid");
    expect(grid).toHaveAttribute("data-density", "snug");
    // The column count now comes from the recipe, not from a breakpoint class.
    expect(part(grid)).toBe("cells");
    expect(grid).toHaveAttribute("data-columns", "three");
    expect(within(grid).getAllByRole("article")).toHaveLength(2);
  });

  it("refuses a level, a column count or a density that does not exist", () => {
    expect(() => render(<Heading level={"huge" as "title"}>x</Heading>)).toThrow(/props rejected/);
    expect(() => render(<Grid columns={"nine" as "two"}>x</Grid>)).toThrow(/props rejected/);
    expect(() => render(<Grid density={"loose" as "snug"}>x</Grid>)).toThrow(/props rejected/);
  });
});

describe("coldlight: link", () => {
  it("is a real link, and moves through the app's navigation when pressed", () => {
    const navigate = vi.fn();
    render(
      <NavigationProvider navigate={navigate}>
        <Link href="/dev/kinds">Every kind</Link>
      </NavigationProvider>,
    );
    const link = screen.getByRole("link", { name: "Every kind" });
    expect(link).toHaveAttribute("href", "/dev/kinds");
    expect(kind(link)).toBe("link");
    expect(link).toHaveAttribute("data-standing", "inline");
    fireEvent.click(link);
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate.mock.calls[0]?.[0]).toBe("/dev/kinds");
  });

  it("marks the link to the screen being shown, and only that one", () => {
    render(
      <>
        <Link href="/a" standing="navigation" current>
          Here
        </Link>
        <Link href="/b" standing="navigation">
          There
        </Link>
      </>,
    );
    const here = screen.getByRole("link", { name: "Here" });
    const there = screen.getByRole("link", { name: "There" });
    expect(here).toHaveAttribute("aria-current", "page");
    expect(here).toHaveAttribute("data-current");
    expect(here).toHaveAttribute("data-standing", "navigation");
    expect(there).not.toHaveAttribute("aria-current");
    expect(there).not.toHaveAttribute("data-current");
    expect(RECIPES.link.states).toContain("current");
  });

  it("refuses a link that goes nowhere", () => {
    expect(() => render(<Link href="">x</Link>)).toThrow(/props rejected/);
  });
});

describe("coldlight: frame", () => {
  const frame = (props: { side?: string; embedded?: boolean }) =>
    render(
      <Frame
        header="Header text"
        navigation={<Link href="/x">A screen</Link>}
        navigationLabel="Screens"
        {...(props.side ? { side: props.side, sideLabel: "Details" } : {})}
        {...(props.embedded ? { embedded: true } : {})}
      >
        The screen
      </Frame>,
    );

  it("draws a header, a named navigation, the screen and a named side panel as landmarks", () => {
    frame({ side: "Panel text" });
    const parts = [
      [screen.getByRole("banner"), "header", "Header text"],
      [screen.getByRole("navigation", { name: "Screens" }), "navigation", "A screen"],
      [screen.getByRole("main"), "main", "The screen"],
      [screen.getByRole("complementary", { name: "Details" }), "side", "Panel text"],
    ] as const;
    for (const [element, name, text] of parts) {
      expect(kind(element)).toBe("frame");
      expect(part(element)).toBe(name);
      expect(element).toHaveTextContent(text);
      expect(RECIPES.frame.parts).toContain(name);
    }
  });

  it("draws no side panel when it is given none", () => {
    frame({});
    expect(screen.queryByRole("complementary")).toBeNull();
    expect(document.querySelector('[data-cl-part="side"]')).toBeNull();
  });

  it("adds no page landmark when it is drawn inside another screen", () => {
    render(
      <Page>
        <Frame header="h" navigation="n" navigationLabel="Inner" side="s" embedded>
          inner
        </Frame>
      </Page>,
    );
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(screen.queryByRole("banner")).toBeNull();
    expect(screen.queryByRole("navigation")).toBeNull();
    // header, navigation, main and side, inside the shell that lays them out.
    expect(document.querySelectorAll('[data-cl-component="frame"][data-cl-part]')).toHaveLength(5);
  });
});

describe("coldlight: table", () => {
  const columns = [
    { id: "name", label: "Name" },
    { id: "count", label: "Count" },
  ];
  const rows = [
    { id: "pear", cells: { name: "Pear", count: 12 } },
    { id: "apple", cells: { name: "Apple", count: 3 } },
    { id: "fig", cells: { name: "Fig", count: 40 } },
  ];
  const names = (table: HTMLElement) =>
    within(table)
      .getAllByRole("row")
      .slice(1)
      .map((row) => within(row).getAllByRole("cell")[0]?.textContent);
  const header = (table: HTMLElement, name: string) =>
    within(table).getByRole("columnheader", { name: new RegExp(`^${name}`) });
  const press = (table: HTMLElement, name: string) =>
    fireEvent.click(within(header(table, name)).getByRole("button"));

  it("draws every row in the order given, with its parts marked for the stylesheet", () => {
    render(<Table label="Fruit" columns={columns} rows={rows} />);
    const table = screen.getByRole("table", { name: "Fruit" });
    expect(names(table)).toEqual(["Pear", "Apple", "Fig"]);
    expect(screen.getByRole("status")).toHaveTextContent("3 of 3 rows");
    expect(kind(table.parentElement as HTMLElement)).toBe("table");
    expect(part(header(table, "Name"))).toBe("header");
    expect(part(within(table).getAllByRole("cell")[0] as HTMLElement)).toBe("cell");
    for (const name of ["header", "sort", "cell", "empty"])
      expect(RECIPES.table.parts).toContain(name);
  });

  it("orders by a column when its header is pressed: up, down, then as given", () => {
    render(<Table label="Fruit" columns={columns} rows={rows} />);
    const table = screen.getByRole("table", { name: "Fruit" });
    expect(header(table, "Name")).toHaveAttribute("aria-sort", "none");

    press(table, "Name");
    expect(names(table)).toEqual(["Apple", "Fig", "Pear"]);
    expect(header(table, "Name")).toHaveAttribute("aria-sort", "ascending");

    press(table, "Name");
    expect(names(table)).toEqual(["Pear", "Fig", "Apple"]);
    expect(header(table, "Name")).toHaveAttribute("aria-sort", "descending");

    press(table, "Name");
    expect(names(table)).toEqual(["Pear", "Apple", "Fig"]);
    expect(header(table, "Name")).toHaveAttribute("aria-sort", "none");
  });

  it("orders numbers as numbers, and one column at a time", () => {
    render(<Table label="Fruit" columns={columns} rows={rows} />);
    const table = screen.getByRole("table", { name: "Fruit" });
    press(table, "Name");
    press(table, "Count");
    expect(names(table)).toEqual(["Apple", "Pear", "Fig"]);
    expect(header(table, "Count")).toHaveAttribute("aria-sort", "ascending");
    expect(header(table, "Name")).toHaveAttribute("aria-sort", "none");
  });

  it("filters by text in any column, keeps the order, and says when nothing matches", () => {
    render(<Table label="Fruit" columns={columns} rows={rows} filterLabel="Filter fruit" />);
    const table = screen.getByRole("table", { name: "Fruit" });
    const filter = screen.getByLabelText("Filter fruit");
    press(table, "Name");

    fireEvent.change(filter, { target: { value: "P" } });
    expect(names(table)).toEqual(["Apple", "Pear"]);
    expect(screen.getByRole("status")).toHaveTextContent("2 of 3 rows");

    fireEvent.change(filter, { target: { value: "40" } });
    expect(names(table)).toEqual(["Fig"]);

    fireEvent.change(filter, { target: { value: "zzz" } });
    expect(within(table).getByRole("cell")).toHaveTextContent("No rows match the filter.");
    expect(part(within(table).getByRole("cell"))).toBe("empty");
    expect(screen.getByRole("status")).toHaveTextContent("0 of 3 rows");

    fireEvent.change(filter, { target: { value: "" } });
    expect(names(table)).toEqual(["Apple", "Fig", "Pear"]);
  });

  it("keeps each table's filter and order to itself", () => {
    render(
      <>
        <Table label="First" columns={columns} rows={rows} filterLabel="Filter first" />
        <Table label="Second" columns={columns} rows={rows} filterLabel="Filter second" />
      </>,
    );
    const first = screen.getByRole("table", { name: "First" });
    const second = screen.getByRole("table", { name: "Second" });
    fireEvent.change(screen.getByLabelText("Filter first"), { target: { value: "fig" } });
    press(second, "Count");
    expect(names(first)).toEqual(["Fig"]);
    expect(names(second)).toEqual(["Apple", "Pear", "Fig"]);
    expect(screen.getByLabelText("Filter second")).toHaveValue("");
    expect(header(first, "Count")).toHaveAttribute("aria-sort", "none");
  });
});

describe("coldlight: the showcase template", () => {
  const section = (heading: string) => ({
    heading,
    lead: `${heading} lead`,
    points: [{ title: `${heading} point`, body: "Body" }],
  });
  const show = (actions: { label: string; href: string }[]) =>
    render(
      <Showcase
        title="Shown"
        lead="Lead"
        actions={actions}
        retro={section("One")}
        splitRetro={section("Two")}
        splitGlass={section("Three")}
        flat={section("Four")}
        choiceLabel="Size"
        choices={[
          { id: "s", label: "Small" },
          { id: "l", label: "Large" },
        ]}
      />,
    );
  const STYLE = "data-cl-section-style";

  it("draws a retro section, a retro and glass split, and a flat section, in that order", () => {
    show([]);
    const styled = Array.from(document.querySelectorAll(`[${STYLE}]`)).map((element) => [
      element.getAttribute("aria-label"),
      element.getAttribute(STYLE),
    ]);
    expect(styled).toEqual([
      ["Retro section", "retro"],
      ["Split left, retro", "retro"],
      ["Split right, glass", "glass"],
      ["Flat section", "flat"],
    ]);
    const split = screen.getByRole("region", { name: "Split section" });
    expect(split).not.toHaveAttribute(STYLE);
    expect(split).toContainElement(screen.getByRole("region", { name: "Split left, retro" }));
    expect(split).toContainElement(screen.getByRole("region", { name: "Split right, glass" }));
  });

  it("puts its content where it belongs and draws the same kinds in every styled section", () => {
    show([]);
    expect(screen.getByRole("heading", { level: 1, name: "Shown" })).toBeInTheDocument();
    const kindsOf = (name: string) =>
      Array.from(screen.getByRole("region", { name }).querySelectorAll("[data-cl-component]")).map(
        (element) => `${kind(element)}:${part(element) ?? "root"}`,
      );
    const expected = kindsOf("Split left, retro");
    expect(expected).toContain("card:root");
    expect(expected).toContain("button:root");
    expect(kindsOf("Split right, glass")).toEqual(expected);
    const flat = screen.getByRole("region", { name: "Flat section" });
    expect(within(flat).getByRole("heading", { name: "Four" })).toBeInTheDocument();
    expect(within(flat).getByRole("article", { name: "Four point" })).toHaveTextContent("Body");
  });

  it("keeps each section's controls working on their own", () => {
    show([]);
    const retro = within(screen.getByRole("region", { name: "Retro section" }));
    const flat = within(screen.getByRole("region", { name: "Flat section" }));
    fireEvent.click(retro.getByRole("button", { name: "Save" }));
    expect(retro.getByRole("status")).toHaveTextContent("Saved 1 times");
    expect(flat.getByRole("status")).toHaveTextContent("Saved 0 times");
  });

  it("draws the links it is given, and no navigation when it is given none", () => {
    const view = show([{ label: "Kinds", href: "/dev/kinds" }]);
    const nav = screen.getByRole("navigation", { name: "Where to go next" });
    expect(within(nav).getByRole("link", { name: "Kinds" })).toHaveAttribute("href", "/dev/kinds");
    view.unmount();
    show([]);
    expect(screen.queryByRole("navigation")).toBeNull();
  });
});
