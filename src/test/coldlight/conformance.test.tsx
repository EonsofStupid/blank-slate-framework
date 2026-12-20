// The kind conformance suite. Every kind the token build knows passes it, found automatically:
// a new kind is under it the moment its recipe exists. A kind is whole when its recipe is valid
// and reads only its own tokens, the code that draws it holds no style value, it has examples,
// every example renders with ColdLight's attribute on its root, and it shows on /dev/kinds.
import { readdirSync, readFileSync } from "node:fs";
import { act, render } from "@testing-library/react";
import { type } from "arktype";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { kindGallery } from "@/domain/devfactory";
import { UNITS } from "@/lib/coldlight/components";
import { RECIPES } from "@/lib/coldlight/generated/recipes";
import { UNITS as PATTERNS } from "@/lib/coldlight/patterns";
import { Recipe } from "../../../devtools/renderforge";

interface Shown {
  readonly name: string;
  readonly examples: readonly unknown[];
  readonly Component: (props: never) => ReactNode;
  readonly props: (value: unknown) => unknown;
}

const KINDS = Object.keys(RECIPES).sort();
const SHOWN: readonly Shown[] = [...Object.values(UNITS), ...Object.values(PATTERNS)];
const DRAWING = ["src/lib/coldlight/components", "src/lib/coldlight/patterns"].flatMap((folder) =>
  readdirSync(folder)
    .filter((name) => /\.tsx?$/.test(name) && name !== "index.ts")
    .map((name) => `${folder}/${name}`),
);
const source = (file: string) => readFileSync(file, "utf8");
const drawers = (kind: string) =>
  DRAWING.filter((file) => source(file).includes(`kind: "${kind}"`));
const json = (path: string) => JSON.parse(readFileSync(path, "utf8")) as Record<string, unknown>;

/** Token paths under a DTCG group, as `a.b.c`. */
function tokenPaths(group: Record<string, unknown>, prefix: string): string[] {
  return Object.entries(group).flatMap(([key, value]) => {
    if (key.startsWith("$") || typeof value !== "object" || value === null) return [];
    const path = `${prefix}.${key}`;
    return "$value" in value ? [path] : tokenPaths(value as Record<string, unknown>, path);
  });
}

/** Every string a recipe holds as a value, at any depth. */
function values(node: unknown): string[] {
  if (typeof node === "string") return [node];
  if (Array.isArray(node)) return node.flatMap(values);
  if (typeof node === "object" && node !== null) return Object.values(node).flatMap(values);
  return [];
}

/** Code with comments removed, so a sentence about a size is not read as a size. */
const code = (text: string) =>
  text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

// A style value written in code: a color, a length, an arbitrary Tailwind value, or a Tailwind
// class that sets color, type, shadow, corner or border color. Layout classes are allowed.
const STYLE_VALUES: readonly [string, RegExp][] = [
  ["a hex color", /["'`\s]#[0-9a-fA-F]{3,8}\b/],
  ["a color function", /\b(rgba?|hsla?|oklch|oklab|lab|lch|color-mix)\(/],
  ["a length", /\b\d+(\.\d+)?(px|rem|em|vh|vw|pt)\b/],
  ["an arbitrary Tailwind value", /\b[a-z-]+-\[[^\]]+\]/],
  [
    "a Tailwind look class",
    /["'`\s](bg|shadow|rounded|ring|fill|stroke|decoration|font|leading|tracking)-[a-z0-9]|["'`\s]text-(xs|sm|base|lg|[0-9]xl|[a-z]+-\d{2,3}|white|black)\b|["'`\s]border-[a-z]+-\d{2,3}\b/,
  ],
];

let roots: Set<string> | undefined;
/** Every kind drawn as a root (not a part) by any unit's examples. Rendered once. */
function drawnRoots(): Set<string> {
  if (roots) return roots;
  const found = new Set<string>();
  roots = found;
  const collect = () => {
    // Overlays draw into a portal on document.body, not inside the render container.
    for (const element of document.body.querySelectorAll("[data-cl-component]:not([data-cl-part])"))
      found.add(element.getAttribute("data-cl-component") ?? "");
  };
  for (const unit of SHOWN) {
    const Component = unit.Component as (props: unknown) => ReactNode;
    const accepts = (props: object) => !(unit.props(props) instanceof type.errors);
    for (const example of unit.examples) {
      // An overlay is closed in its example; open it the ways its props allow.
      const tries = [
        example as object,
        { ...(example as object), defaultOpen: true },
        { ...(example as object), open: true },
      ].filter(accepts);
      for (const props of tries) {
        const view = render(<Component {...props} />);
        collect();
        // A tooltip opens on focus: focus each control in turn.
        for (const control of view.container.querySelectorAll<HTMLElement>(
          "button, a[href], [tabindex]",
        )) {
          act(() => control.focus());
          collect();
        }
        view.unmount();
      }
    }
  }
  return found;
}

describe.each(KINDS)("conformance: %s", (kind) => {
  it("has a valid recipe that reads only its own component tokens", () => {
    const recipe = json(`tokens/recipes/${kind}.json`) as { component?: unknown; parts?: unknown };
    expect(Recipe.allows(recipe), `tokens/recipes/${kind}.json`).toBe(true);
    expect(recipe.component).toBe(kind);
    const own = new Set(
      tokenPaths(json(`tokens/component/${kind}.json`), "").map((p) => p.slice(1)),
    );
    expect(own.size).toBeGreaterThan(0);
    for (const value of values(recipe.parts))
      for (const [, name] of value.matchAll(/\{([a-z0-9.-]+)\}/g)) {
        expect(name?.startsWith(`${kind}.`), `${value} reads another kind's token`).toBe(true);
        expect(own.has(name ?? ""), `${value} reads a token the kind does not declare`).toBe(true);
      }
  });

  it("is drawn by code that holds no style value", () => {
    const files = drawers(kind);
    expect(files.length, "no component or pattern draws it").toBeGreaterThan(0);
    for (const file of files) {
      // `sizes` tells the browser which image file to fetch; it is a resource hint, not a look.
      const lines = code(source(file))
        .split("\n")
        .filter((line) => !/\bsizes\b/.test(line));
      for (const [what, pattern] of STYLE_VALUES)
        for (const line of lines)
          expect(pattern.test(line), `${file} holds ${what}: ${line.trim()}`).toBe(false);
    }
  });

  it("has an example whose root is drawn as this kind", () => {
    expect([...drawnRoots()]).toContain(kind);
  });
});

/**
 * Components whose outermost element does not carry the attribute yet, each with its reason.
 * The list only shrinks: a listed component that passes fails here until it is taken off.
 */
const NOT_YET: Readonly<Record<string, string>> = {
  // The filter field and the table sit in an unpainted layout wrapper; the table kind should own it.
  Table: "an unpainted layout wrapper around the filter and the table",
};

/** The outermost element, looking through <picture>, which draws no box of its own. */
function outermost(container: HTMLElement): Element | null {
  const first = container.firstElementChild;
  return first?.tagName === "PICTURE" ? first.querySelector("img") : first;
}

describe("conformance: every unit", () => {
  it.each(SHOWN.map((unit) => [unit.name, unit] as const))(
    "%s has examples, and each renders something",
    (_name, unit) => {
      expect(unit.examples.length).toBeGreaterThanOrEqual(1);
      const Component = unit.Component as (props: unknown) => ReactNode;
      for (const example of unit.examples) {
        const view = render(<Component {...(example as object)} />);
        expect(view.container.firstElementChild, `${unit.name} rendered nothing`).not.toBeNull();
        view.unmount();
      }
    },
  );

  // A component is one kind drawn, so its root is that kind's root. A pattern composes kinds
  // and may lay them out in an unpainted wrapper.
  it.each(Object.values(UNITS).map((unit) => [unit.name, unit as Shown] as const))(
    "component %s carries data-cl-component on its outermost element in every example",
    (name, unit) => {
      const Component = unit.Component as (props: unknown) => ReactNode;
      const carried = unit.examples.map((example) => {
        const view = render(<Component {...(example as object)} />);
        const outer = outermost(view.container);
        const ok = outer?.hasAttribute("data-cl-component") === true;
        view.unmount();
        return ok;
      });
      if (name in NOT_YET)
        expect(carried.every(Boolean), `${name} now passes: take it off NOT_YET`).toBe(false);
      else expect(carried, name).toEqual(carried.map(() => true));
    },
  );
});

describe("conformance: the gallery", () => {
  it("draws every kind on /dev/kinds, from the units' own examples", () => {
    const Gallery = kindGallery.KindGallery.Component as (props: object) => ReactNode;
    const view = render(<Gallery />);
    const drawn = new Set(
      Array.from(view.container.querySelectorAll("[data-cl-component]")).map((element) =>
        element.getAttribute("data-cl-component"),
      ),
    );
    for (const kind of KINDS) expect(drawn.has(kind), kind).toBe(true);
    for (const unit of SHOWN)
      expect(view.getAllByTestId(`example-${unit.name}`)).toHaveLength(unit.examples.length);
  });
});
