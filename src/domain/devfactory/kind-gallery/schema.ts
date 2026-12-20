import { type } from "arktype";
import { ScreenLink } from "../dev-frame";

export const screen = ScreenLink.assert({ path: "/dev/kinds", title: "Kinds" });

/** One row of the kinds table: a kind and what its recipe declares. */
export const KindRow = type({
  id: "string > 0",
  cells: {
    kind: "string > 0",
    parts: "number >= 1",
    variants: "string",
    states: "number >= 0",
  },
});
export type KindRow = typeof KindRow.infer;

/** The columns of the kinds table, in order. */
export const KIND_COLUMNS = [
  { id: "kind", label: "Kind" },
  { id: "parts", label: "Parts" },
  { id: "variants", label: "Variants" },
  { id: "states", label: "States" },
];
