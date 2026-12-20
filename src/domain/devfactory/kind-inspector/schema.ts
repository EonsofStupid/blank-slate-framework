import { type } from "arktype";

/** One kind as the generated recipe registry (src/lib/coldlight/generated/recipes.ts) describes it. */
export interface KindShape {
  readonly parts: readonly string[];
  readonly axes: Readonly<Record<string, readonly string[]>>;
  readonly presets: Readonly<Record<string, Readonly<Record<string, string>>>>;
  readonly states: readonly string[];
}

/** One row of the kinds table. */
export const KindSummary = type({
  id: "string > 0",
  cells: {
    kind: "string > 0",
    parts: "string",
    presets: "string",
    variants: "string",
    states: "string",
  },
});
export type KindSummary = typeof KindSummary.infer;

/** The columns of the kinds table, in order. */
export const SUMMARY_COLUMNS = [
  { id: "kind", label: "Kind" },
  { id: "parts", label: "Parts" },
  { id: "presets", label: "Presets" },
  { id: "variants", label: "Variants" },
  { id: "states", label: "States" },
];
