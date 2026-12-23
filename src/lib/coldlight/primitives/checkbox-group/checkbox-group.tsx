import type { ComponentProps } from "react";
import { AriaCheckboxGroup, AriaLabel, AriaText } from "@/adapters/aria";
import type { Resolved } from "../../resolver";
import { paint } from "../style";
export function CheckboxGroupPrimitive({
  looks,
  label,
  note,
  direction,
  children,
  ...props
}: ComponentProps<typeof AriaCheckboxGroup> & {
  looks: Record<"root" | "label" | "items" | "note", Resolved>;
  label: string;
  note?: string | undefined;
  direction: "row" | "column";
}) {
  return (
    <AriaCheckboxGroup {...props} {...paint(looks.root)} className="flex flex-col gap-2">
      <AriaLabel {...looks.label.dataAttrs}>{label}</AriaLabel>
      <div
        {...looks.items.dataAttrs}
        className={direction === "row" ? "flex flex-wrap gap-3" : "flex flex-col gap-2"}
      >
        {typeof children === "function" ? null : children}
      </div>
      <AriaText slot="description" {...looks.note.dataAttrs}>
        {note}
      </AriaText>
    </AriaCheckboxGroup>
  );
}
