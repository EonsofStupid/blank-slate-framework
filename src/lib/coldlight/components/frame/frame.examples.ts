import type { FrameProps } from "./frame";

const rail = [
  { href: "/", label: "Overview", mark: "O", current: true },
  { href: "/posts", label: "Posts", mark: "P" },
  { href: "/settings", label: "Settings", mark: "S" },
];

/** Example props. Each must pass the schema and render; the developer screens draw them. */
export const examples: readonly FrameProps[] = [
  {
    title: "Every section",
    actions: "Top bar, right",
    rail,
    railLabel: "Example screens",
    children: "Main: the screen",
    panel: "Right panel",
    panelLabel: "Example panel",
    bottom: "Bottom bar",
    overlay: "Overlay slot",
    embedded: true,
  },
  {
    title: "Icon-only rail, no panel",
    rail,
    railLabel: "More example screens",
    railMode: "icons",
    children: "Main: the screen",
    embedded: true,
  },
];
