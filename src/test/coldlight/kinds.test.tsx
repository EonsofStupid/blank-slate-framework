// The kinds added for the showcase and the frame, whole chain each: data in, what is drawn,
// what a person does, what happens. What they look like is proven in the browser, not here:
// jsdom does not evaluate the cascade.
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Card, Frame, Grid, Heading, Link, Page, Table } from "@/lib/coldlight/components";
import { RECIPES } from "@/lib/coldlight/generated/recipes";
import { TOKEN_NAMES } from "@/lib/coldlight/generated/token-names";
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
    expect(grid.className).toContain("md:grid-cols-3");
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
  const rail = [
    { href: "/x", label: "A screen", mark: "A", current: true },
    { href: "/y", label: "Another", mark: "An" },
  ];
  const frame = (props: Partial<Parameters<typeof Frame>[0]> = {}) =>
    render(
      <Frame title="Top text" rail={rail} railLabel="Screens" {...props}>
        The screen
      </Frame>,
    );

  it("draws every section it is given as a landmark and as a part of the frame", () => {
    frame({
      actions: "Top right",
      panel: "Panel text",
      panelLabel: "Details",
      bottom: "Bottom text",
      overlay: "Overlay text",
    });
    const overlay = screen.getByText("Overlay text");
    const parts = [
      [screen.getByRole("banner"), "top", "Top textTop right"],
      [screen.getByRole("navigation", { name: "Screens" }), "rail", "AA screenAnAnother"],
      [screen.getByRole("main"), "main", "The screen"],
      [screen.getByRole("complementary", { name: "Details" }), "panel", "Panel text"],
      [screen.getByRole("contentinfo"), "bottom", "Bottom text"],
      [overlay, "overlay", "Overlay text"],
    ] as const;
    for (const [element, name, text] of parts) {
      expect(kind(element)).toBe("frame");
      expect(part(element)).toBe(name);
      expect(element).toHaveTextContent(text);
      expect(RECIPES.frame.parts).toContain(name);
    }
  });

  it("draws only the top bar, the rail and the screen when given nothing more", () => {
    frame();
    expect(screen.queryByRole("complementary")).toBeNull();
    expect(screen.queryByRole("contentinfo")).toBeNull();
    for (const name of ["panel", "bottom", "overlay"])
      expect(document.querySelector(`[data-cl-part="${name}"]`)).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("names each rail link by its label, hides its mark from screen readers and marks the current one", () => {
    frame();
    const nav = within(screen.getByRole("navigation", { name: "Screens" }));
    const here = nav.getByRole("link", { name: "A screen" });
    const other = nav.getByRole("link", { name: "Another" });
    expect(here).toHaveAttribute("href", "/x");
    expect(here).toHaveAttribute("aria-current", "page");
    expect(other).not.toHaveAttribute("aria-current");
    expect(here).toHaveAttribute("data-standing", "navigation");
    const mark = here.querySelector('[data-cl-part="mark"]');
    expect(mark).toHaveTextContent("A");
    expect(mark).toHaveAttribute("aria-hidden", "true");
  });

  it("shrinks the rail to marks only: the labels leave the screen and stay for screen readers", () => {
    const full = frame();
    const fullRail = screen.getByRole("navigation", { name: "Screens" });
    expect(fullRail).toHaveAttribute("data-mode", "full");
    expect(fullRail.className).toContain("md:w-(--cl-frame-rail-width)");
    expect(screen.getByText("Another").className).not.toContain("sr-only");
    full.unmount();

    frame({ railMode: "icons" });
    const iconRail = screen.getByRole("navigation", { name: "Screens" });
    expect(iconRail).toHaveAttribute("data-mode", "icons");
    expect(iconRail.className).toContain("md:w-(--cl-frame-rail-width-icons)");
    expect(screen.getByText("Another").className).toContain("sr-only");
    const link = screen.getByRole("link", { name: "Another" });
    const mark = link.querySelector('[data-cl-part="mark"]');
    expect(mark).toHaveTextContent("An");
    // With the label off screen, resting the pointer on the mark shows it.
    expect(mark).toHaveAttribute("title", "Another");
  });

  it("offers a rail switch and a panel switch only when it is told who to tell", () => {
    const onRailModeChange = vi.fn();
    const onPanelOpenChange = vi.fn();
    const first = frame({ onRailModeChange, panel: "Panel text", onPanelOpenChange });
    fireEvent.click(screen.getByRole("button", { name: "Icons only" }));
    expect(onRailModeChange).toHaveBeenLastCalledWith("icons");
    fireEvent.click(screen.getByRole("button", { name: "Hide panel" }));
    expect(onPanelOpenChange).toHaveBeenLastCalledWith(false);
    first.unmount();

    frame({
      railMode: "icons",
      onRailModeChange,
      panel: "Panel text",
      panelOpen: false,
      onPanelOpenChange,
    });
    expect(screen.queryByText("Panel text")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Show labels" }));
    expect(onRailModeChange).toHaveBeenLastCalledWith("full");
    fireEvent.click(screen.getByRole("button", { name: "Show panel" }));
    expect(onPanelOpenChange).toHaveBeenLastCalledWith(true);
  });

  it("offers no panel switch when there is no panel to switch", () => {
    frame({ onPanelOpenChange: vi.fn() });
    expect(screen.queryByRole("button", { name: /panel/ })).toBeNull();
  });

  it("reads every measure it lays out with from a frame token that exists", () => {
    const { container } = frame({
      railMode: "icons",
      panel: "p",
      bottom: "b",
      overlay: "o",
    });
    const full = frame();
    const used = new Set(
      [...container.querySelectorAll("[class]"), ...full.container.querySelectorAll("[class]")]
        .flatMap((element) => [...element.className.matchAll(/\(--(cl-[a-z0-9-]+)\)/g)])
        .map((match) => match[1]),
    );
    expect([...used].sort()).toEqual([
      "cl-frame-bar-height",
      "cl-frame-bottom-height",
      "cl-frame-layer-bar",
      "cl-frame-layer-overlay",
      "cl-frame-overlay-gap",
      "cl-frame-panel-width",
      "cl-frame-rail-width",
      "cl-frame-rail-width-icons",
    ]);
    for (const name of used) expect(TOKEN_NAMES).toContain(name);
  });

  it("refuses a rail item with no mark, or a mark longer than two characters", () => {
    expect(() => frame({ rail: [{ href: "/x", label: "X", mark: "" }] })).toThrow(/props rejected/);
    expect(() => frame({ rail: [{ href: "/x", label: "X", mark: "Xyz" }] })).toThrow(
      /props rejected/,
    );
  });

  it("adds no page landmark when it is drawn inside another screen", () => {
    render(
      <Page>
        <Frame title="h" rail={rail} railLabel="Inner" panel="s" bottom="b" embedded>
          inner
        </Frame>
      </Page>,
    );
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(screen.queryByRole("banner")).toBeNull();
    expect(screen.queryByRole("navigation")).toBeNull();
    expect(screen.queryByRole("contentinfo")).toBeNull();
    expect(
      [...document.querySelectorAll('[data-cl-component="frame"][data-cl-part]')]
        .map(part)
        .filter((name) => name !== "mark"),
    ).toEqual(["top", "rail", "main", "panel", "bottom"]);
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
