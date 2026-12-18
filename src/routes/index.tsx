import { createFileRoute } from "@tanstack/react-router";

import { token } from "@/lib/coldlight/generated/token-names";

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

// Colors come from generated tokens; no value is written here.
const surface = { background: token("surface-page"), color: token("text-primary") };

function Index() {
  return (
    <main data-testid="blank-foundation" className="min-h-screen" style={surface}>
      <h1>Blank foundation</h1>
      <p>Structure and governance are in place. Nothing else has been built yet.</p>
    </main>
  );
}
