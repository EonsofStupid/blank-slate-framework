import { createFileRoute, notFound } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

import { developerScreens } from "@/lib/stage";

// On in development and staging. In production the template's code is never loaded and the
// path answers not-found (.ai/decisions/0023-stages.md).
const Showcase = developerScreens
  ? lazy(() =>
      import("@/lib/coldlight/templates").then((templates) => ({ default: templates.Showcase })),
    )
  : null;

const title = "ColdLight";
const description =
  "ColdLight: one set of components, restyled by the section it sits in. Retro, glass and flat.";

export const Route = createFileRoute("/dev/showcase")({
  beforeLoad: () => {
    if (!developerScreens) throw notFound();
  },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const SIZES = [
  { id: "small", label: "Small" },
  { id: "medium", label: "Medium" },
  { id: "large", label: "Large" },
];

// The page's words live here; every color, size and shape comes from the template's kinds.
function Index() {
  if (!Showcase) return null;
  return (
    <Suspense fallback={null}>
      <ShowcasePage Showcase={Showcase} />
    </Suspense>
  );
}

function ShowcasePage({ Showcase: Template }: { Showcase: NonNullable<typeof Showcase> }) {
  return (
    <Template
      title="ColdLight"
      lead="A design system where nobody writes CSS. Every value is a token, every component rule is generated, and a section restyles everything inside it."
      actions={[
        { label: "Every kind", href: "/dev/kinds" },
        { label: "Hue lab", href: "/dev/hues" },
      ]}
      retro={{
        heading: "Retro",
        lead: "Square corners, heavy lines, a hard shadow and a monospace face.",
        points: [
          { title: "Tokens", body: "Values are authored once, as JSON, in three tiers." },
          {
            title: "Recipes",
            body: "A recipe says which part reads which token. No rule is written by hand.",
          },
          {
            title: "Kinds",
            body: "Heading, card, link, grid, button, field and select are all kinds.",
          },
        ],
      }}
      splitRetro={{
        heading: "Retro half",
        lead: "The same components as its neighbour.",
        points: [
          { title: "Shape", body: "No rounding, heavy lines." },
          { title: "Depth", body: "A hard offset shadow." },
        ],
      }}
      splitGlass={{
        heading: "Glass half",
        lead: "Nothing here knows the style by name.",
        points: [
          { title: "Material", body: "See-through, with a blur behind." },
          { title: "Type", body: "A lighter weight on controls." },
        ],
      }}
      flat={{
        heading: "Flat",
        lead: "Small corners, no shadow, no edge, and a serif face.",
        points: [
          { title: "Scoped", body: "A style is a block of re-pointed tokens on the section." },
          { title: "Nested", body: "A section inside another takes nothing from it." },
          { title: "Checked", body: "Two styles must differ in shape, depth, material and type." },
        ],
      }}
      choiceLabel="Size"
      choices={SIZES}
    />
  );
}
