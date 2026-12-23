import type { ListProps } from "./list";
export const examples: readonly ListProps[] = [
  {
    label: "Stories",
    onSelect: () => {},
    items: [
      {
        id: "river",
        label: "Along the river",
        lead: "1",
        trail: "Published",
      },
      {
        id: "market",
        label: "The morning market",
        lead: "2",
        trail: "Draft",
      },
    ],
  },
  {
    label: "Compact stories",
    onSelect: () => {},
    items: [
      {
        id: "river",
        label: "Along the river",
        lead: "1",
        trail: "Published",
      },
      {
        id: "market",
        label: "The morning market",
        lead: "2",
        trail: "Draft",
      },
    ],
    density: "snug",
    selected: "river",
  },
];
