import { type } from "arktype";
import { defineUtil } from "@/core/contracts";
import type { FieldDef } from "./schema";

/** The address form of a name: lower-case words joined by hyphens. */
export const slugify = defineUtil({
  name: "slugify",
  fn: (text: string): string =>
    text
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80),
  examples: [
    { args: ["The Ferry Returns!"], returns: "the-ferry-returns" },
    { args: ["  Crème brûlée, ranked "], returns: "creme-brulee-ranked" },
    { args: ["???"], returns: "" },
  ],
});

// One schema per kind of field. A value is checked against its field's kind before it is stored.
const Link = type(/^(https?:\/\/|\/)\S+$/);
const VALUE = {
  text: type("string"),
  long_text: type("string"),
  number: type("number"),
  yes_no: type("boolean"),
  choice: type("string"),
  link: Link,
} as const;

const empty = (value: unknown) => value === undefined || value === null || value === "";

/** What is wrong with a set of custom field values, one sentence per problem; none when they are fine. */
export const fieldProblems = defineUtil({
  name: "fieldProblems",
  fn: (fields: readonly FieldDef[], values: Readonly<Record<string, unknown>>): string[] => {
    const known = new Set(fields.map((field) => field.key));
    const problems = Object.keys(values)
      .filter((key) => !known.has(key))
      .map((key) => `"${key}" is not a field.`);
    for (const field of fields) {
      const value = values[field.key];
      if (empty(value)) {
        if (field.required) problems.push(`${field.label} is needed.`);
        continue;
      }
      if (VALUE[field.type](value) instanceof type.errors)
        problems.push(`${field.label} has the wrong kind of value.`);
      else if (field.type === "choice" && !field.options.includes(String(value)))
        problems.push(`${field.label} must be one of: ${field.options.join(", ")}.`);
    }
    return problems;
  },
  examples: [
    {
      args: [
        [
          {
            key: "kind",
            label: "Kind of story",
            type: "choice",
            required: true,
            options: ["News", "Feature"],
            help: "",
            group: "Story details",
          },
          {
            key: "minutes",
            label: "Minutes to read",
            type: "number",
            required: false,
            options: [],
            help: "",
            group: "Story details",
          },
        ],
        { kind: "Gossip", minutes: "four", colour: "red" },
      ],
      returns: [
        '"colour" is not a field.',
        "Kind of story must be one of: News, Feature.",
        "Minutes to read has the wrong kind of value.",
      ],
    },
    { args: [[], {}], returns: [] },
  ],
});

/** A day as a reader sees it, the same on the server and in the browser. */
export const dayOf = defineUtil({
  name: "dayOf",
  fn: (iso: string): string => {
    const date = new Date(iso);
    return Number.isNaN(date.getTime())
      ? ""
      : date.toLocaleDateString("en-US", {
          timeZone: "UTC",
          year: "numeric",
          month: "long",
          day: "numeric",
        });
  },
  examples: [
    { args: ["2026-12-20T17:00:00.000Z"], returns: "December 20, 2026" },
    { args: ["not a date"], returns: "" },
  ],
});

type Meta =
  { title: string } | { name: string; content: string } | { property: string; content: string };

/** The tags a page puts in the document head. A page that did not load is kept out of search results. */
export const pageMeta = defineUtil({
  name: "pageMeta",
  fn: (
    page: { title: string; description: string; found: boolean } | undefined,
    type: string,
  ): Meta[] => {
    if (!page) return [{ title: "Page" }, { name: "robots", content: "noindex" }];
    return [
      { title: page.title },
      { name: "description", content: page.description },
      { property: "og:title", content: page.title },
      { property: "og:description", content: page.description },
      { property: "og:type", content: type },
      { name: "twitter:card", content: "summary" },
      ...(page.found ? [] : [{ name: "robots", content: "noindex" }]),
    ];
  },
  examples: [
    {
      args: [undefined, "website"],
      returns: [{ title: "Page" }, { name: "robots", content: "noindex" }],
    },
    {
      args: [{ title: "A post · A magazine", description: "About it.", found: true }, "article"],
      returns: [
        { title: "A post · A magazine" },
        { name: "description", content: "About it." },
        { property: "og:title", content: "A post · A magazine" },
        { property: "og:description", content: "About it." },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary" },
      ],
    },
  ],
});
