import { defineUtil } from "@/core/contracts";
import type { KindRow } from "./schema";

/** What the token build writes for one kind, as far as the table needs it. */
interface Shape {
  readonly parts: readonly string[];
  readonly axes: Readonly<Record<string, readonly string[]>>;
  readonly states: readonly string[];
}

/** One table row per kind in the generated recipes. */
export const kindRows = defineUtil({
  name: "kindRows",
  fn: (recipes: Readonly<Record<string, Shape>>): KindRow[] =>
    Object.entries(recipes).map(([kind, shape]) => ({
      id: kind,
      cells: {
        kind,
        parts: shape.parts.length,
        variants: Object.keys(shape.axes).join(", "),
        states: shape.states.length,
      },
    })),
  examples: [
    {
      args: [
        {
          button: { parts: ["root"], axes: { tone: ["accent", "neutral"] }, states: ["hovered"] },
          page: { parts: ["root"], axes: {}, states: [] },
        },
      ],
      returns: [
        { id: "button", cells: { kind: "button", parts: 1, variants: "tone", states: 1 } },
        { id: "page", cells: { kind: "page", parts: 1, variants: "", states: 0 } },
      ],
    },
  ],
});
