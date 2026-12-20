import { type } from "arktype";
import { HueSpecProps } from "@/lib/coldlight/patterns";
import { ScreenLink } from "../dev-frame";

/** The largest chroma the field accepts, and its step. */
export const MAX_CHROMA = 0.37;
export const CHROMA_STEP = 0.005;

/** A hue's name becomes a token name, so it follows the token build's name rule (RF004). */
export const HUE_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** A hue being edited: its name and what the chroma scale needs to derive its ramp. */
export const HueDraft = type({
  name: "string",
  spec: HueSpecProps,
});
export type HueDraft = typeof HueDraft.infer;

/** Where this screen lives and what the navigation calls it. */
export const screen = ScreenLink.assert({ path: "/dev/hues", title: "Hue lab" });
