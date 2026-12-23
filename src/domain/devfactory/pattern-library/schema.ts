import { type } from "arktype";
import { SECTION_STYLES } from "@/lib/coldlight/generated/section-styles";
import { ScreenLink } from "../dev-frame";

export const screen = ScreenLink.assert({ path: "/dev/patterns", title: "Patterns" });

/** Which section styles the screen draws: one of them, or all of them one under another. */
export const StyleChoice = type.enumerated("all", ...SECTION_STYLES);
export type StyleChoice = typeof StyleChoice.infer;

/** Which units the screen draws. */
export const GroupChoice = type("'patterns' | 'kinds'");
export type GroupChoice = typeof GroupChoice.infer;

export const STYLE_OPTIONS = [
  { id: "all", label: "Every style" },
  ...SECTION_STYLES.map((style) => ({ id: style, label: style })),
];

export const GROUP_OPTIONS = [
  { id: "patterns", label: "Patterns" },
  { id: "kinds", label: "Kinds" },
];
