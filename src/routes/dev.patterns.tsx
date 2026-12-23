import { createFileRoute, notFound } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

import { developerScreens } from "@/lib/stage";

const title = "Patterns";
const description = "Developer screen: every pattern and kind inside each section style.";

// On in development and staging. In production the screen's code is never loaded and the path
// answers not-found (.ai/decisions/0023-stages.md).
const Screen = developerScreens
  ? lazy(() =>
      import("@/domain/devfactory").then((domain) => ({
        default: domain.patternLibrary.PatternLibrary.Component,
      })),
    )
  : null;

export const Route = createFileRoute("/dev/patterns")({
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
  component: ScreenRoute,
});

function ScreenRoute() {
  return Screen ? (
    <Suspense fallback={null}>
      <Screen />
    </Suspense>
  ) : null;
}
