import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { ICON_BOX, ICON_NAMES, ICONS, type IconName } from "../generated/icons";
import { IconPrimitive } from "../primitives";
import { renderForge } from "../resolver";

const Props = type({
  /** Which drawing: a name the media build wrote from the authored icons. */
  name: type.enumerated(...ICON_NAMES),
  /** What the icon means, read by screen readers. Left out, the icon is decoration. */
  "label?": "string > 0",
  /** `medium` matches body text. */
  "size?": "'small' | 'medium' | 'large'",
  /** `inherit` takes the colour of the text around it. */
  "tone?": "'inherit' | 'muted' | 'accent'",
});

/** A line icon. Its colour is the text's unless a tone is given, and its size comes from a token. */
export const iconUi = defineUi({
  name: "Icon",
  props: Props,
  render: ({ name, label, size = "medium", tone = "inherit" }) => (
    <IconPrimitive
      look={renderForge({ kind: "icon", preset: size, variants: { tone } })}
      box={ICON_BOX}
      shapes={ICONS[name as IconName]}
      label={label}
    />
  ),
  examples: [
    ...ICON_NAMES.map((name) => ({ name, label: name })),
    { name: "search" as IconName, size: "small" as const },
    { name: "star" as IconName, size: "large" as const, tone: "accent" as const, label: "Starred" },
    { name: "clock" as IconName, tone: "muted" as const, label: "Pending" },
  ],
});
export const Icon = iconUi.Component;
