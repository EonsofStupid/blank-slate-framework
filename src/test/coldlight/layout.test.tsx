// The layout kinds, whole chain: props go in; the element tree and the data attributes the
// generated stylesheet selects on come out; the stylesheet holds the rules those attributes
// reach. How the rules lay a page out is proven in a browser, not here: jsdom has no layout.
import { readFileSync } from "node:fs";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { kindGallery } from "@/domain/devfactory";
import {
  Card,
  Cluster,
  Frame,
  Grid,
  GridArea,
  Layer,
  Stack,
  UNITS,
} from "@/lib/coldlight/components";
import { RECIPES } from "@/lib/coldlight/generated/recipes";

const RULES = readFileSync("src/styles/components.css", "utf8");
const TOKENS = readFileSync("src/styles/tokens.css", "utf8");
const kind = (element: Element) => element.getAttribute("data-cl-component");
const part = (element: Element) => element.getAttribute("data-cl-part");
const SOURCES = ["stack", "cluster", "layer", "grid", "frame"].map((name) =>
  readFileSync(`src/lib/coldlight/components/${name}.tsx`, "utf8"),
);

/**
 * The declarations of a selector's top-level rules, its variable block included. Given a
 * position, the one rule that opens there or after it, such as one inside a container query.
 */
const ruleOf = (selector: string, from?: number) => {
  const blocks: string[] = [];
  let at = RULES.indexOf(`${selector} {`, from ?? 0);
  while (at >= 0) {
    const nested = RULES.slice(RULES.lastIndexOf("\n", at) + 1, at) === "    ";
    if (from !== undefined || !nested) blocks.push(RULES.slice(at, RULES.indexOf("}", at)));
    if (from !== undefined) break;
    at = RULES.indexOf(`${selector} {`, at + 1);
  }
  return blocks.join("\n");
};
/** A length the token stylesheet declares for a primitive. */
const lengthOf = (name: string) =>
  new RegExp(`--cl-${name}: ([0-9.]+rem);`).exec(TOKENS)?.[1] ?? "missing";

describe("layout: stack and cluster", () => {
  it("draws a stack with its direction, fluid gap and alignment as variants", () => {
    render(
      <Stack direction="inline" gap="loose" align="center" justify="space-between" label="Row">
        <Card>A</Card>
        <Card>B</Card>
      </Stack>,
    );
    const stack = screen.getByLabelText("Row");
    expect(kind(stack)).toBe("stack");
    for (const [axis, value] of [
      ["direction", "inline"],
      ["gap", "loose"],
      ["align", "center"],
      ["justify", "space-between"],
    ] as const) {
      expect(stack).toHaveAttribute(`data-${axis}`, value);
      expect((RECIPES.stack.axes as Record<string, readonly string[]>)[axis]).toContain(value);
    }
    expect(within(stack).getAllByRole("article")).toHaveLength(2);
  });

  it("flows a stack down the page with the base gap unless asked otherwise", () => {
    render(<Stack label="Column">x</Stack>);
    const stack = screen.getByLabelText("Column");
    expect(stack).toHaveAttribute("data-direction", "block");
    expect(stack).toHaveAttribute("data-gap", "base");
    const root = ruleOf('[data-cl-component="stack"]:not([data-cl-part])');
    expect(root).toContain("flex-direction: column;");
    expect(root).toContain("row-gap: var(--cl-stack-gap-base-block);");
    expect(root).toContain("column-gap: var(--cl-stack-gap-base-inline);");
    expect(root).not.toContain("flex-wrap");
  });

  it("wraps a cluster, its gaps from the fluid space scale on both axes", () => {
    render(
      <Cluster gap="snug" label="Tags">
        <Card>A</Card>
      </Cluster>,
    );
    expect(kind(screen.getByLabelText("Tags"))).toBe("cluster");
    const root = ruleOf('[data-cl-component="cluster"]:not([data-cl-part])');
    expect(root).toContain("flex-wrap: wrap;");
    expect(RULES).toContain("--cl-cluster-gap-snug-block: var(--cl-space-block-snug);");
    expect(RULES).toContain("--cl-cluster-gap-snug-inline: var(--cl-space-inline-snug);");
    expect(TOKENS).toMatch(/--cl-space-block-snug: clamp\([^;]+vb[^;]+\);/);
    expect(TOKENS).toMatch(/--cl-space-inline-snug: clamp\([^;]+vi[^;]+\);/);
  });

  it("refuses a gap, direction or anchor that does not exist", () => {
    expect(() => render(<Stack gap={"huge" as "base"}>x</Stack>)).toThrow(/props rejected/);
    expect(() => render(<Stack direction={"diagonal" as "block"}>x</Stack>)).toThrow(
      /props rejected/,
    );
    expect(() =>
      render(<Layer overlays={[{ id: "a", anchor: "left" as "center", content: "x" }]}>x</Layer>),
    ).toThrow(/props rejected/);
  });
});

describe("layout: layer", () => {
  it("draws the content and each overlay in one shared grid area, overlays last", () => {
    render(
      <Layer
        overlays={[
          { id: "badge", anchor: "top-end", content: "New", label: "Badge" },
          { id: "note", anchor: "bottom-start", content: "Note" },
        ]}
      >
        <Card label="Under">Underneath</Card>
      </Layer>,
    );
    const content = screen.getByRole("article", { name: "Under" }).parentElement as HTMLElement;
    expect(part(content)).toBe("content");
    const layer = content.parentElement as HTMLElement;
    expect(kind(layer)).toBe("layer");
    const children = Array.from(layer.children);
    expect(children.map(part)).toEqual(["content", "overlay", "overlay"]);
    expect(children.map((child) => child.getAttribute("data-anchor"))).toEqual([
      null,
      "top-end",
      "bottom-start",
    ]);
    expect(screen.getByLabelText("Badge")).toHaveTextContent("New");

    expect(ruleOf('[data-cl-component="layer"]:not([data-cl-part])')).toContain(
      'grid-template-areas: "layer";',
    );
    for (const name of ["content", "overlay"])
      expect(ruleOf(`[data-cl-component="layer"][data-cl-part="${name}"]`)).toContain(
        "grid-area: layer;",
      );
    expect(ruleOf('[data-cl-component="layer"][data-cl-part="overlay"]')).toContain(
      "z-index: var(--cl-layer-overlay-level);",
    );
  });

  it("places by alignment only: no offsets, no positioning", () => {
    const layerRules = RULES.split("\n").filter((line) => line.includes("layer"));
    expect(layerRules.length).toBeGreaterThan(0);
    for (const anchor of RECIPES.layer.axes.anchor)
      expect(
        ruleOf(`[data-cl-component="layer"][data-cl-part="overlay"][data-anchor="${anchor}"]`) ||
          anchor,
      ).not.toMatch(/position|inset|top:|left:|translate/);
  });
});

describe("layout: grid", () => {
  it("puts the cells inside a container, so the grid folds by its own width", () => {
    render(
      <Grid columns="four">
        <Card label="Only">x</Card>
      </Grid>,
    );
    const cells = screen.getByRole("article", { name: "Only" }).parentElement as HTMLElement;
    const root = cells.parentElement as HTMLElement;
    expect([kind(root), part(root)]).toEqual(["grid", null]);
    expect([kind(cells), part(cells)]).toEqual(["grid", "cells"]);
    expect(cells).toHaveAttribute("data-columns", "four");
    expect(ruleOf('[data-cl-component="grid"]:not([data-cl-part])')).toContain(
      "container-type: inline-size;",
    );
    expect(
      ruleOf('[data-cl-component="grid"][data-cl-part="cells"][data-columns="four"]'),
    ).toContain("repeat(auto-fill, minmax(min(100%, max(var(--cl-grid-item-narrow)");
  });

  it("fits as many columns as the item width allows when asked to fit", () => {
    render(
      <Grid columns="fit" itemWidth="wide">
        <Card label="Fit">x</Card>
      </Grid>,
    );
    const cells = screen.getByRole("article", { name: "Fit" }).parentElement as HTMLElement;
    expect(cells).toHaveAttribute("data-item", "wide");
    expect(cells).not.toHaveAttribute("data-columns");
    expect(ruleOf('[data-cl-component="grid"][data-cl-part="cells"][data-item="wide"]')).toContain(
      "grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--cl-grid-item-wide)), 1fr));",
    );
  });

  it("places children in named areas, and folds the areas into one column below a token's width", () => {
    render(
      <Grid template="split">
        <GridArea place="lead">
          <Card label="Lead">l</Card>
        </GridArea>
        <GridArea place="aside">
          <Card label="Aside">a</Card>
        </GridArea>
      </Grid>,
    );
    const lead = screen.getByRole("article", { name: "Lead" }).parentElement as HTMLElement;
    expect([kind(lead), part(lead), lead.getAttribute("data-place")]).toEqual([
      "grid",
      "area",
      "lead",
    ]);
    expect(lead.parentElement).toHaveAttribute("data-template", "split");

    const split = '[data-cl-component="grid"][data-cl-part="cells"][data-template="split"]';
    expect(ruleOf(split)).toContain('grid-template-areas: "lead lead" "main aside";');
    const fold = `@container (inline-size < ${lengthOf("container-compact")}) {\n    ${split} {`;
    expect(RULES).toContain(fold);
    expect(ruleOf(split, RULES.indexOf(fold))).toContain(
      'grid-template-areas: "lead" "main" "aside";',
    );
    for (const place of RECIPES.grid.axes.place)
      expect(
        ruleOf(`[data-cl-component="grid"][data-cl-part="area"][data-place="${place}"]`),
      ).toContain(`grid-area: ${place};`);
  });
});

describe("layout: frame regions", () => {
  const frame = (overlay: boolean) =>
    render(
      <Frame
        header="Head"
        navigation="Nav"
        navigationLabel="Screens"
        side="Side"
        sideLabel="Details"
        {...(overlay ? { overlay: "Saved", overlayLabel: "Notices" } : {})}
      >
        Body
      </Frame>,
    );

  it("lays its parts in one grid shell, each in its named area, the overlay over all of them", () => {
    frame(true);
    const shell = screen.getByRole("main").parentElement as HTMLElement;
    expect([kind(shell), part(shell)]).toEqual(["frame", "shell"]);
    expect(Array.from(shell.children).map(part)).toEqual([
      "header",
      "navigation",
      "main",
      "side",
      "overlay",
    ]);
    const notices = screen.getByRole("region", { name: "Notices" });
    expect(part(notices)).toBe("overlay");
    expect(notices).toHaveTextContent("Saved");

    expect(ruleOf('[data-cl-component="frame"][data-cl-part="shell"]')).toContain(
      'grid-template-areas: "header header header" "navigation main side";',
    );
    for (const name of ["header", "navigation", "main", "side"])
      expect(ruleOf(`[data-cl-component="frame"][data-cl-part="${name}"]`)).toContain(
        `grid-area: ${name};`,
      );
    const overlay = ruleOf('[data-cl-component="frame"][data-cl-part="overlay"]');
    expect(overlay).toContain("grid-row: 1 / -1;");
    expect(overlay).toContain("grid-column: 1 / -1;");
  });

  it("draws no overlay when it is given none", () => {
    frame(false);
    expect(document.querySelector('[data-cl-part="overlay"]')).toBeNull();
  });

  it("is its own container and stacks its parts in one column below the narrow width token", () => {
    expect(ruleOf('[data-cl-component="frame"]:not([data-cl-part])')).toContain(
      "container-type: inline-size;",
    );
    const at = `@container (inline-size < ${lengthOf("container-narrow")}) {`;
    const shell = '[data-cl-component="frame"][data-cl-part="shell"]';
    const folded = ruleOf(shell, RULES.indexOf(`${at}\n    ${shell}`));
    expect(folded).toContain('grid-template-areas: "header" "navigation" "main" "side";');
    for (const name of ["navigation", "side"])
      expect(RULES).toContain(`${at}\n    [data-cl-component="frame"][data-cl-part="${name}"] {`);
  });

  it("uses no viewport breakpoint and no measured width in any layout component", () => {
    for (const source of SOURCES) {
      expect(source).not.toMatch(/\b(sm|md|lg|xl|2xl):/);
      expect(source).not.toMatch(/\b[wh]-\[|\b[0-9.]+(px|rem|em)\b/);
    }
  });
});

describe("layout: the developer screens", () => {
  it("draws every example of every layout kind on /dev/kinds", () => {
    const KindGallery = kindGallery.KindGallery.Component;
    render(<KindGallery />);
    for (const unit of [
      UNITS.stackUi,
      UNITS.clusterUi,
      UNITS.layerUi,
      UNITS.gridUi,
      UNITS.gridAreaUi,
      UNITS.frameUi,
    ]) {
      const region = screen.getByRole("region", { name: `${unit.name} examples` });
      expect(within(region).getAllByTestId(`example-${unit.name}`)).toHaveLength(
        unit.examples.length,
      );
    }
    for (const name of ["stack", "cluster", "layer"])
      expect(document.querySelector(`[data-cl-component="${name}"]`), name).not.toBeNull();
  });
});
