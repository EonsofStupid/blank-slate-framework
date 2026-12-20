import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
  /** How many columns on a wide screen. A narrow screen always shows one. */
  "columns?": "'two' | 'three' | 'four'",
  "density?": "'roomy' | 'snug'",
});

const COLUMNS = {
  two: "grid w-full grid-cols-1 md:grid-cols-2",
  three: "grid w-full grid-cols-1 md:grid-cols-3",
  four: "grid w-full grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
} as const;

/** Equal columns that fold to one on a narrow screen. The gap comes from a token. */
export const gridUi = defineUi({
  name: "Grid",
  props: Props,
  render: ({ children, columns = "two", density = "roomy" }) => (
    <Box look={renderForge({ kind: "grid", preset: density })} layout={COLUMNS[columns]}>
      {children}
    </Box>
  ),
  examples: [
    { children: "Two columns" },
    { children: "Three snug columns", columns: "three", density: "snug" },
  ],
});
export const Grid = gridUi.Component;
