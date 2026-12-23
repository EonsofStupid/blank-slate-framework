import type { ComponentProps } from "react";
import { AriaSwitch } from "@/adapters/aria";
import type { Resolved } from "../../resolver";
import { paint } from "../style";
export function SwitchPrimitive({
  looks,
  children,
  ...props
}: ComponentProps<typeof AriaSwitch> & {
  looks: Record<"root" | "track" | "thumb" | "label", Resolved>;
}) {
  return (
    <AriaSwitch {...props} {...paint(looks.root)} className="inline-flex items-center gap-2">
      {({ isSelected: selected, isHovered, isPressed, isFocusVisible }) => (
        <>
          <span
            {...looks.track.dataAttrs}
            data-selected={selected || undefined}
            data-hovered={isHovered || undefined}
            data-pressed={isPressed || undefined}
            data-focus-visible={isFocusVisible || undefined}
            className={
              selected
                ? "inline-flex items-center justify-end"
                : "inline-flex items-center justify-start"
            }
          >
            <span {...looks.thumb.dataAttrs} aria-hidden="true"></span>
          </span>
          <span {...looks.label.dataAttrs}>{typeof children === "function" ? null : children}</span>
        </>
      )}
    </AriaSwitch>
  );
}
