import { AriaInput, AriaLabel, AriaTextField } from "@/adapters/aria";
import type { Resolved } from "../../resolver";
import { paint } from "../style";

export function TextFieldPrimitive({
  look,
  labelLook,
  controlLook,
  layout,
  label,
  value,
  onChange,
  type,
  inputMode,
  min,
  max,
  step,
}: {
  look: Resolved;
  labelLook: Resolved;
  controlLook: Resolved;
  layout: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "number" | undefined;
  inputMode?: "text" | "decimal" | undefined;
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
}) {
  return (
    <AriaTextField {...paint(look)} className={layout} value={value} onChange={onChange}>
      <AriaLabel {...labelLook.dataAttrs}>{label}</AriaLabel>
      <AriaInput
        {...controlLook.dataAttrs}
        className="w-full"
        type={type ?? "text"}
        inputMode={inputMode ?? "text"}
        min={min}
        max={max}
        step={step}
      />
    </AriaTextField>
  );
}
