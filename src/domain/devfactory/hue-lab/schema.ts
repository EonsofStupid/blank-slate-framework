import { type } from "arktype";
import { HueSpecProps } from "@/lib/coldlight/patterns";

/** The largest chroma the field accepts, and its step. */
export const MAX_CHROMA = 0.37;
export const CHROMA_STEP = 0.005;

/** A hue being edited: its name and what the chroma scale needs to derive its ramp. */
export const HueDraft = type({
  name: "string",
  spec: HueSpecProps,
});
export type HueDraft = typeof HueDraft.infer;
