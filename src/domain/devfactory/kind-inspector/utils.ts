import { defineUtil } from "@/core/contracts";
import type { KindShape, KindSummary } from "./schema";

const list = (items: readonly string[]) => (items.length ? items.join(", ") : "none");

/** One table row per kind: its parts, presets (with what each sets), variant axes and states. */
export const summariseKinds = defineUtil({
  name: "summariseKinds",
  fn: (recipes: Readonly<Record<string, KindShape>>): KindSummary[] =>
    Object.entries(recipes).map(([kind, shape]) => ({
      id: kind,
      cells: {
        kind,
        parts: list(shape.parts),
        presets: list(
          Object.entries(shape.presets).map(
            ([name, values]) =>
              `${name} (${Object.entries(values)
                .map(([axis, value]) => `${axis}=${value}`)
                .join(" ")})`,
          ),
        ),
        variants: list(
          Object.entries(shape.axes).map(([axis, values]) => `${axis}: ${values.join("/")}`),
        ),
        states: list(shape.states),
      },
    })),
  examples: [
    {
      args: [
        {
          button: {
            parts: ["root"],
            axes: { tone: ["accent", "neutral"] },
            presets: { accent: { tone: "accent" } },
            states: ["hovered", "pressed"],
          },
          card: { parts: ["root"], axes: {}, presets: {}, states: [] },
        },
      ],
      returns: [
        {
          id: "button",
          cells: {
            kind: "button",
            parts: "root",
            presets: "accent (tone=accent)",
            variants: "tone: accent/neutral",
            states: "hovered, pressed",
          },
        },
        {
          id: "card",
          cells: { kind: "card", parts: "root", presets: "none", variants: "none", states: "none" },
        },
      ],
    },
  ],
});

/** The authored recipe files by kind, keyed from their paths (`/tokens/recipes/<kind>.json`). */
export const recipesByKind = defineUtil({
  name: "recipesByKind",
  fn: (files: Readonly<Record<string, unknown>>): Record<string, string> =>
    Object.fromEntries(
      Object.entries(files).map(([path, json]) => [
        path.replace(/^.*\//, "").replace(/\.json$/, ""),
        JSON.stringify(json, null, 2),
      ]),
    ),
  examples: [
    {
      args: [{ "/tokens/recipes/card.json": { component: "card" } }],
      returns: { card: '{\n  "component": "card"\n}' },
    },
  ],
});
