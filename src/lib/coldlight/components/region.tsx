import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
  /** The region's name, read by screen readers. */
  label: "string > 0",
  "material?": "'flat' | 'glass'",
});

/** A named area of a screen, on a flat or a glass material. */
export const regionUi = defineUi({
  name: "Region",
  props: Props,
  render: ({ children, label, material = "flat" }) => (
    <Box
      as="section"
      look={renderForge({ kind: "region", preset: material })}
      layout="flex flex-col items-start gap-4"
      label={label}
    >
      {children}
    </Box>
  ),
  examples: [
    { children: "Flat", label: "Flat region" },
    { children: "Glass", label: "Glass region", material: "glass" },
  ],
});
export const Region = regionUi.Component;
