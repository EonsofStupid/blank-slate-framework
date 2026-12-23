import type { ComponentProps } from "react";
import { AriaLabel, AriaText, AriaTextArea, AriaTextField } from "@/adapters/aria";
import type { Resolved } from "../../resolver";
import { paint } from "../style";
export function TextAreaPrimitive({
  looks,
  label,
  note,
  ...props
}: ComponentProps<typeof AriaTextField> & {
  looks: Record<"root" | "label" | "control" | "note", Resolved>;
  label: string;
  note?: string | undefined;
}) {
  return (
    <AriaTextField {...props} {...paint(looks.root)} className="flex w-full flex-col gap-1">
      <AriaLabel {...looks.label.dataAttrs}>{label}</AriaLabel>
      <AriaTextArea {...looks.control.dataAttrs} className="w-full" />
      <AriaText slot="description" {...looks.note.dataAttrs}>
        {note}
      </AriaText>
    </AriaTextField>
  );
}
