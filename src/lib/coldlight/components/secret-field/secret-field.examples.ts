import type { SecretFieldProps } from "./secret-field";
export const examples: readonly SecretFieldProps[] = [
  {
    label: "SecretField example",
    value: "Example text",
    onChange: () => {},
  },
  {
    label: "SecretField disabled",
    value: "Cannot edit",
    onChange: () => {},
    isDisabled: true,
  },
  {
    label: "SecretField invalid",
    value: "Needs attention",
    onChange: () => {},
    isInvalid: true,
  },
];
