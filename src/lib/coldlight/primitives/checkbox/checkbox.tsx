import type { ComponentProps } from "react";
import { AriaCheckbox } from "@/adapters/aria";
import type { Resolved } from "../../resolver";
import { paint } from "../style";
export function CheckboxPrimitive({
  looks,
  children,
  ...props
}: ComponentProps<typeof AriaCheckbox> & {
  looks: Record<"root" | "box" | "mark" | "label", Resolved>;
}) {
  return (
    <AriaCheckbox {...props} {...paint(looks.root)} className="inline-flex items-center gap-2">
      {({
        isSelected: selected,
        isIndeterminate: indeterminate,
        isHovered,
        isPressed,
        isFocusVisible,
        isInvalid,
      }) => (
        <>
          <span
            {...looks.box.dataAttrs}
            data-selected={selected || undefined}
            data-hovered={isHovered || undefined}
            data-pressed={isPressed || undefined}
            data-focus-visible={isFocusVisible || undefined}
            data-invalid={isInvalid || undefined}
            data-indeterminate={indeterminate || undefined}
            className="inline-flex items-center justify-center"
          >
            <span {...looks.mark.dataAttrs} aria-hidden="true">
              {indeterminate ? "−" : selected ? "✓" : ""}
            </span>
          </span>
          <span {...looks.label.dataAttrs}>{typeof children === "function" ? null : children}</span>
        </>
      )}
    </AriaCheckbox>
  );
}
