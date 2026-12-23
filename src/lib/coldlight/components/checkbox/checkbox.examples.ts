import type { CheckboxProps } from "./checkbox";
export const examples: readonly CheckboxProps[] = [
  {
    label: "Checkbox off",
  },
  {
    label: "Checkbox on",
    isSelected: true,
  },
  {
    label: "Checkbox disabled",
    isDisabled: true,
  },
  {
    label: "Indeterminate",
    isIndeterminate: true,
  },
  {
    label: "Invalid checkbox",
    isInvalid: true,
  },
];
