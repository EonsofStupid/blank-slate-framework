import type { TextAreaProps } from "./text-area";
export const examples: readonly TextAreaProps[] = [
  {
    label: "TextArea example",
    value: "Example text",
    onChange: () => {},
  },
  {
    label: "Tall text area",
    value: "Several lines of text",
    onChange: () => {},
    size: "tall",
  },
  {
    label: "TextArea disabled",
    value: "Cannot edit",
    onChange: () => {},
    isDisabled: true,
  },
  {
    label: "TextArea invalid",
    value: "Needs attention",
    onChange: () => {},
    isInvalid: true,
  },
];
