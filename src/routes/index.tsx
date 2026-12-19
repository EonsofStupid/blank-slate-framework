import { createFileRoute } from "@tanstack/react-router";

import { Page, Text } from "@/lib/coldlight/components";

const title = "Blank foundation";
const description = "An empty starting point with structure and governance in place.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

// The page's colors and type come from the Page and Text recipes; no value is written here.
function Index() {
  return (
    <Page>
      <div data-testid="blank-foundation" className="flex flex-col gap-2">
        <Text level="title">Blank foundation</Text>
        <Text>Structure and governance are in place. Nothing else has been built yet.</Text>
      </div>
    </Page>
  );
}
