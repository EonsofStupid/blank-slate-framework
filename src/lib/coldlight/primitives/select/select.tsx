import {
  AriaButton,
  type AriaKey,
  AriaLabel,
  AriaListBox,
  AriaListBoxItem,
  AriaPopover,
  AriaSelect,
  AriaSelectValue,
} from "@/adapters/aria";
import type { Resolved } from "../../resolver";
import { paint } from "../style";

export interface Option {
  id: string;
  label: string;
}

export function SelectPrimitive({
  look,
  labelLook,
  controlLook,
  popoverLook,
  itemLook,
  layout,
  label,
  options,
  selected,
  onSelect,
}: {
  look: Resolved;
  labelLook: Resolved;
  controlLook: Resolved;
  popoverLook: Resolved;
  itemLook: Resolved;
  layout: string;
  label: string;
  options: readonly Option[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <AriaSelect
      {...paint(look)}
      className={layout}
      selectedKey={selected}
      onSelectionChange={(key: AriaKey | null) => {
        if (key !== null) onSelect(String(key));
      }}
    >
      <AriaLabel {...labelLook.dataAttrs}>{label}</AriaLabel>
      <AriaButton {...controlLook.dataAttrs} className="flex w-full items-center justify-between">
        <AriaSelectValue />
        <span aria-hidden="true">▾</span>
      </AriaButton>
      <AriaPopover {...paint(popoverLook)} className="min-w-(--trigger-width) overflow-auto">
        <AriaListBox className="flex flex-col outline-hidden">
          {options.map((option) => (
            <AriaListBoxItem key={option.id} id={option.id} {...paint(itemLook)}>
              {option.label}
            </AriaListBoxItem>
          ))}
        </AriaListBox>
      </AriaPopover>
    </AriaSelect>
  );
}
