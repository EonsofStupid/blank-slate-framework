import type { ShowcaseProps } from "./showcase";

const example: ShowcaseProps["retro"] = {
  heading: "A section",
  lead: "What this section is about.",
  points: [{ title: "A point", body: "One thing worth knowing." }],
};

/** Example props. Each must pass the schema and render; the developer screens draw them. */
export const examples: readonly ShowcaseProps[] = [
  {
    title: "A showcase",
    lead: "One set of components in three styles.",
    actions: [{ label: "Somewhere", href: "/" }],
    retro: example,
    splitRetro: example,
    splitGlass: example,
    flat: example,
    choiceLabel: "Size",
    choices: [
      { id: "small", label: "Small" },
      { id: "large", label: "Large" },
    ],
  },
];
