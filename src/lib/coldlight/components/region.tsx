import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { SECTION_STYLES } from "../generated/section-styles";
import { Box, SectionStyleScope } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  children: type("unknown").as<ReactNode>(),
  /** The region's name, read by screen readers. */
  label: "string > 0",
  "material?": "'flat' | 'glass'",
  /** Restyles the region and every component inside it. */
  "sectionStyle?": type.enumerated(...SECTION_STYLES),
});

/** A named area of a screen. With a section style, everything inside takes that style. */
export const regionUi = defineUi({
  name: "Region",
  props: Props,
  render: ({ children, label, material = "flat", sectionStyle }) => {
    const region = (
      <Box
        as="section"
        look={renderForge({ kind: "region", preset: material, sectionStyle })}
        layout="flex flex-col items-start gap-block-base"
        label={label}
      >
        {children}
      </Box>
    );
    return sectionStyle ? (
      <SectionStyleScope name={sectionStyle}>{region}</SectionStyleScope>
    ) : (
      region
    );
  },
  examples: [
    { children: "Flat", label: "Flat region" },
    { children: "Glass", label: "Glass region", material: "glass" },
    { children: "Retro", label: "Retro section", sectionStyle: "retro" },
  ],
});
export const Region = regionUi.Component;
