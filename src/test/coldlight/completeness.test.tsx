import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { type } from "arktype";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { UNITS } from "@/lib/coldlight/components";
import { RECIPES } from "@/lib/coldlight/generated/recipes";
import { UNITS as PATTERNS } from "@/lib/coldlight/patterns";

afterEach(cleanup);
const keyOf = (name: string) => name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
const AXIS_PROPS: Record<string, Record<string, string>> = { frame: { mode: "railMode" } };
interface Shown {
  name: string;
  Component: (props: never) => ReactNode;
  props: (input: unknown) => unknown;
  examples: readonly unknown[];
}
const units: readonly Shown[] = [...Object.values(UNITS), ...Object.values(PATTERNS)];

for (const unit of units) {
  const kind = unit.name === "Text" ? "text-block" : keyOf(unit.name);
  const recipe = (
    RECIPES as Record<
      string,
      {
        parts: readonly string[];
        axes: Record<string, readonly string[]>;
        states: readonly string[];
        presets: Record<string, unknown>;
      }
    >
  )[kind];
  if (!recipe) continue;
  describe(`completeness: ${kind}`, () => {
    it("kind/part-drawn and kind/variant-drawn", async () => {
      const parts = new Set<string>();
      const axes: Record<string, Set<string>> = {};
      for (const example of unit.examples) {
        const Component = unit.Component as (props: object) => ReactNode;
        const view = render(<Component {...(example as object)} />);
        const gather = () => {
          for (const element of document.querySelectorAll(`[data-cl-component="${kind}"]`)) {
            parts.add(element.getAttribute("data-cl-part") ?? "root");
            for (const axis of Object.keys(recipe.axes)) {
              const value = element.getAttribute(`data-${axis}`);
              if (value) {
                axes[axis] ??= new Set();
                axes[axis]?.add(value);
              }
            }
          }
        };
        gather();
        if (kind === "select") {
          const button = view.container.querySelector("button");
          if (button) {
            fireEvent.click(button);
            gather();
          }
        }
        cleanup();
      }
      expect(
        recipe.parts.filter((part) => !parts.has(part)),
        `kind/part-drawn ${kind}: draw each recipe part in an example`,
      ).toEqual([]);
      for (const [axis, values] of Object.entries(recipe.axes))
        expect(
          values.filter((value) => !axes[axis]?.has(value)),
          `kind/variant-drawn ${kind}.${axis}: add an example for each value`,
        ).toEqual([]);
    });
    it("kind/state-reached", async () => {
      const reached = new Set<string>();
      const gather = () => {
        for (const element of document.querySelectorAll(`[data-cl-component="${kind}"]`))
          for (const state of recipe.states)
            if (element.hasAttribute(`data-${state}`)) reached.add(state);
      };
      for (const example of unit.examples) {
        const Component = unit.Component as (props: object) => ReactNode;
        const view = render(<Component {...(example as object)} />);
        gather();
        for (const element of [
          ...view.container.querySelectorAll<HTMLElement>(
            "button, input, textarea, a, [tabindex], label",
          ),
        ]) {
          await act(async () => {
            element.focus();
          });
          gather();
          fireEvent.mouseEnter(element);
          gather();
          fireEvent.mouseDown(element, { button: 0 });
          gather();
          fireEvent.keyDown(element, { key: " " });
          gather();
          fireEvent.keyUp(element, { key: " " });
          gather();
          fireEvent.mouseUp(element, { button: 0 });
          if (element.tagName !== "A") {
            fireEvent.click(element);
            gather();
          }
          fireEvent.mouseLeave(element);
        }
        gather();
        cleanup();
      }
      expect(
        recipe.states.filter((state) => !reached.has(state)),
        `kind/state-reached ${kind}: add a real interaction that reaches each missing state`,
      ).toEqual([]);
    });
    it("kind/props-match", () => {
      const first = unit.examples[0] as Record<string, unknown>;
      for (const [axis, values] of Object.entries(recipe.axes)) {
        const prop = AXIS_PROPS[kind]?.[axis] ?? axis;
        const domain = (
          unit.props as typeof unit.props & { get: (key: string) => { json: unknown } }
        ).get(prop).json;
        const branches = Array.isArray(domain) ? domain : [domain];
        const names = branches
          .map((branch) => (branch as { unit?: unknown }).unit)
          .filter((value) => value !== "undefined");
        expect(
          names.sort(),
          `kind/props-match ${kind}.${prop}: schema must enumerate exactly the recipe values`,
        ).toEqual([...values].sort());
        for (const value of values)
          expect(
            unit.props({ ...first, [prop]: value }),
            `kind/props-match ${kind}.${prop}: accept recipe value ${value}`,
          ).not.toBeInstanceOf(type.errors);
        expect(
          unit.props({ ...first, [prop]: "__not_a_variant__" }),
          `kind/props-match ${kind}.${prop}: reject names outside the recipe`,
        ).toBeInstanceOf(type.errors);
      }
    });
  });
}

it("every recipe has a rendered contract unit", () => {
  expect(Object.keys(RECIPES).sort()).toEqual(
    units
      .map((unit) => (unit.name === "Text" ? "text-block" : keyOf(unit.name)))
      .filter((kind) => Object.hasOwn(RECIPES, kind))
      .sort(),
  );
});
