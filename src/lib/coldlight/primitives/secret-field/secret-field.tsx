import type { ComponentProps } from "react";
import { useState } from "react";
import { AriaButton, AriaInput, AriaLabel, AriaTextField } from "@/adapters/aria";
import type { Resolved } from "../../resolver";
import { paint } from "../style";
export function SecretFieldPrimitive({
  looks,
  label,
  note,
  ...props
}: ComponentProps<typeof AriaTextField> & {
  looks: Record<"root" | "label" | "control" | "reveal", Resolved>;
  label: string;
  note?: string | undefined;
}) {
  const [shown, setShown] = useState(false);
  return (
    <AriaTextField {...props} {...paint(looks.root)} className="flex w-full flex-col gap-1">
      <AriaLabel {...looks.label.dataAttrs}>{label}</AriaLabel>
      <AriaInput
        {...looks.control.dataAttrs}
        className="w-full"
        type={shown ? "text" : "password"}
      />
      <AriaButton
        {...looks.reveal.dataAttrs}
        aria-label={shown ? "Hide password" : "Show password"}
        onPress={() => setShown(!shown)}
        isDisabled={props.isDisabled === true}
      >
        {shown ? "Hide" : "Show"}
      </AriaButton>
    </AriaTextField>
  );
}
