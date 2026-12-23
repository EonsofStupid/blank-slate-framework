import type { TableProps } from "./table";

/** Example props. Each must pass the schema and render; the developer screens draw them. */
export const examples: readonly TableProps[] = [
  {
    label: "Fruit",
    columns: [
      { id: "name", label: "Name" },
      { id: "count", label: "Count" },
    ],
    rows: [
      { id: "pear", cells: { name: "Pear", count: 12 } },
      { id: "apple", cells: { name: "Apple", count: 3 } },
      { id: "fig", cells: { name: "Fig", count: 40 } },
    ],
  },
  { label: "Empty table", columns: [{ id: "title", label: "Title" }], rows: [] },
];
