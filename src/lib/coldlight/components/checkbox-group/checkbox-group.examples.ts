import type { CheckboxGroupProps } from "./checkbox-group";
export const examples: readonly CheckboxGroupProps[] = [
  {
    label: "Categories",
    options: [
      {
        id: "news",
        label: "News",
      },
      {
        id: "arts",
        label: "Arts",
      },
    ],
    value: ["news"],
    onChange: () => {},
  },
  {
    label: "Row categories",
    options: [
      {
        id: "news",
        label: "News",
      },
      {
        id: "arts",
        label: "Arts",
      },
    ],
    value: ["news"],
    onChange: () => {},
    direction: "row",
  },
  {
    label: "Disabled categories",
    options: [
      {
        id: "news",
        label: "News",
      },
      {
        id: "arts",
        label: "Arts",
      },
    ],
    value: ["news"],
    onChange: () => {},
    isDisabled: true,
  },
  {
    label: "Invalid categories",
    options: [
      {
        id: "news",
        label: "News",
      },
      {
        id: "arts",
        label: "Arts",
      },
    ],
    value: ["news"],
    onChange: () => {},
    isInvalid: true,
  },
];
